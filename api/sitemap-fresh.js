/**
 * Live "new releases" sitemap.
 *
 * The static sitemap.xml only knows titles that existed at build time. This endpoint asks
 * TMDb for movies and series released (or about to be released) inside a rolling window, so
 * search engines learn about the on-demand pages generated for new titles without a redeploy.
 * It is referenced from robots.txt and cached on the CDN for an hour.
 */
import { DEFAULT_SITE_URL } from '../src/lib/seo/catalog.js';
import { siteUrlFor } from '../src/lib/seo/head.js';
import { getTmdb } from './shared/tmdb.js';

const LOOKBACK_DAYS = Number(process.env.SITEMAP_LOOKBACK_DAYS || 120);
const LOOKAHEAD_DAYS = Number(process.env.SITEMAP_LOOKAHEAD_DAYS || 45);
const PAGES_PER_TYPE = 5;

const siteUrl = siteUrlFor(process.env.PRERENDER_SITE_URL || DEFAULT_SITE_URL);
const today = new Date().toISOString().slice(0, 10);
const shiftDays = (days) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const escapeXml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const releaseDateOf = (entry) => entry.release_date || entry.first_air_date || '';

async function fetchFresh(apiKey, mediaType) {
  const dateField = mediaType === 'tv' ? 'first_air_date' : 'primary_release_date';
  const params = {
    sort_by: 'popularity.desc',
    include_adult: false,
    [`${dateField}.gte`]: shiftDays(-LOOKBACK_DAYS),
    [`${dateField}.lte`]: shiftDays(LOOKAHEAD_DAYS),
    page: 1,
  };

  const first = await getTmdb(apiKey, `/discover/${mediaType}`, params);
  const totalPages = Math.min(Math.max(1, Number(first.total_pages) || 1), PAGES_PER_TYPE);
  const pages = [first];

  for (let page = 2; page <= totalPages; page += 1) {
    try {
      pages.push(await getTmdb(apiKey, `/discover/${mediaType}`, { ...params, page }));
    } catch (error) {
      console.warn(`[sitemap-fresh] ${mediaType} page ${page} skipped: ${error.message}`);
    }
  }

  const seen = new Set();
  return pages
    .flatMap((page) => (Array.isArray(page.results) ? page.results : []))
    .filter((entry) => {
      const id = Number(entry && entry.id);
      if (!Number.isInteger(id) || id <= 0 || seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .map((entry) => ({ id: Number(entry.id), mediaType, releaseDate: releaseDateOf(entry) }));
}

function toUrlEntry({ id, mediaType, releaseDate }) {
  const lastmod = releaseDate && releaseDate <= today ? releaseDate : today;
  return `  <url><loc>${escapeXml(`${siteUrl}/title/${mediaType}/${id}`)}</loc><lastmod>${lastmod}</lastmod></url>`;
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    res.setHeader('Cache-Control', 'no-store');
    return res.end('Method Not Allowed');
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    return res.end('TMDb API key is not configured.');
  }

  try {
    const results = await Promise.all([
      fetchFresh(apiKey, 'movie').catch((error) => {
        console.warn(`[sitemap-fresh] movie catalogue failed: ${error.message}`);
        return [];
      }),
      fetchFresh(apiKey, 'tv').catch((error) => {
        console.warn(`[sitemap-fresh] tv catalogue failed: ${error.message}`);
        return [];
      }),
    ]);

    const titles = results.flat();
    if (!titles.length) throw new Error('No fresh titles could be loaded from TMDb');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${titles
      .map(toUrlEntry)
      .join('\n')}\n</urlset>\n`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.end(req.method === 'HEAD' ? undefined : xml);
  } catch (error) {
    console.error('[sitemap-fresh] failed:', error.message);
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    return res.end('Sitemap temporarily unavailable');
  }
}
