/**
 * Build-time prerender for the RebelStream catalogue.
 *
 * Vite emits a single-page app. This script runs after `vite build` and writes a static
 * HTML file for every indexable route (titles, genres, collections, guides and hubs) into
 * dist/, with real head tags, structured data and body content, plus sitemap.xml and
 * robots.txt. Each prerendered HTML file also carries the query data the page needs so the
 * client renders instantly when React mounts.
 *
 * Pages that cannot be fetched (TMDb hiccup, missing metadata) fall back to the SPA
 * rewrite, so a partial prerender never breaks the build.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_SITE_URL,
  GENRES,
  GUIDES,
  SITE_INTRO,
  SITE_NAME,
  SITE_TITLE,
  genreBySlug,
  genresForSlugs,
  guidesForGenre,
  guidesForSlugs,
} from '../src/lib/seo/catalog.js';
import {
  COLLECTIONS,
  collectionCopy,
  collectionFilter,
  collectionStats,
  collectionsForGenre,
  collectionsForTitle,
  relatedCollections,
} from '../src/lib/seo/collections.js';
import {
  categoriesHead,
  collectionHead,
  collectionsHubHead,
  genreHead,
  guideHead,
  guidesHubHead,
  headToHtml,
  homeHead,
  siteUrlFor,
  streamingHead,
  titleHead,
} from '../src/lib/seo/head.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

const siteUrl = siteUrlFor(process.env.PRERENDER_SITE_URL || DEFAULT_SITE_URL);
const apiKey = process.env.TMDB_API_KEY || '';
const titlePageLimit = Number(process.env.PRERENDER_TITLE_PAGES || 250);
const collectionLimit = Number(process.env.PRERENDER_COLLECTIONS || 0) || COLLECTIONS.length;
const concurrency = Number(process.env.PRERENDER_CONCURRENCY || 8);
const TMDB_BASE = 'https://api.themoviedb.org/3';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const GENRE_NAMES = {
  12: 'Adventure',
  14: 'Fantasy',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  37: 'Western',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Science Fiction',
  9648: 'Mystery',
  10402: 'Music',
  10749: 'Romance',
  10751: 'Family',
  10752: 'War',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
  10770: 'TV Movie',
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const yearOf = (date) => (date ? String(date).slice(0, 4) : '');
const posterUrl = (posterPath, size = 'w500') => `https://image.tmdb.org/t/p/${size}${posterPath}`;

async function tmdb(endpoint, params = {}) {
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  url.searchParams.set('api_key', apiKey);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
      if (response.ok) return await response.json();
      if (response.status === 429 || response.status >= 500) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      const error = new Error(`TMDb ${response.status} on ${endpoint}`);
      error.retryable = false;
      throw error;
    } catch (error) {
      if (error.retryable === false || attempt === 4) throw error;
      await sleep(500 * (attempt + 1));
    }
  }
  throw new Error(`TMDb request failed: ${endpoint}`);
}

async function mapPool(items, worker, limit = concurrency) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(Math.max(1, limit), items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await worker(items[index], index);
    }
  });
  await Promise.all(runners);
}

const mapMedia = (raw, fallbackType) => ({
  id: Number(raw.id) || 0,
  mediaType: raw.media_type === 'tv' || (!raw.media_type && fallbackType === 'tv') ? 'tv' : 'movie',
  title: raw.title ?? raw.name ?? 'Untitled',
  overview: typeof raw.overview === 'string' ? raw.overview : '',
  posterPath: raw.poster_path || null,
  backdropPath: raw.backdrop_path || null,
  voteAverage: Number(raw.vote_average) || 0,
  voteCount: Number(raw.vote_count) || 0,
  popularity: Number(raw.popularity) || 0,
  releaseDate: raw.release_date ?? raw.first_air_date ?? null,
  genreIds: Array.isArray(raw.genre_ids) ? raw.genre_ids.filter((id) => typeof id === 'number') : [],
  originalLanguage: raw.original_language || 'en',
});

const catalogParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null));

async function fetchCatalogPage(params) {
  const mediaType = params.mediaType === 'tv' ? 'tv' : 'movie';
  const query = {
    sort_by: mediaType === 'tv' && params.sortBy === 'release_date.desc' ? 'first_air_date.desc' : params.sortBy || 'popularity.desc',
    page: params.page || 1,
    with_genres: params.genreId || undefined,
    with_original_language: params.originalLanguage || undefined,
    primary_release_year: mediaType === 'movie' && params.year ? params.year : undefined,
    first_air_date_year: mediaType === 'tv' && params.year ? params.year : undefined,
    'primary_release_date.lte': mediaType === 'movie' ? params.releaseDateLte : undefined,
    'first_air_date.lte': mediaType === 'tv' ? params.releaseDateLte : undefined,
    'primary_release_date.gte': mediaType === 'movie' ? params.releaseDateGte : undefined,
    'first_air_date.gte': mediaType === 'tv' ? params.releaseDateGte : undefined,
    'vote_count.gte': params.voteCountGte || undefined,
    include_adult: 'false',
  };
  const raw = await tmdb(`/discover/${mediaType}`, query);
  return {
    page: Number(raw.page) || 1,
    totalPages: Number(raw.total_pages) || 1,
    totalResults: Number(raw.total_results) || 0,
    results: (Array.isArray(raw.results) ? raw.results : [])
      .filter((entry) => entry && entry.media_type !== 'person')
      .map((entry) => mapMedia(entry, mediaType)),
  };
}

/* ---------------------------------------------------------------- templates */

const breadcrumbs = (items) =>
  `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items
    .map((item, index) =>
      index === items.length - 1
        ? `<li><span aria-current="page">${esc(item.label)}</span></li>`
        : `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`,
    )
    .join('')}</ol></nav>`;

const chipLinks = (links) =>
  links.length
    ? `<ul class="link-chip-row">${links
        .map(
          (link) =>
            `<li><a class="link-chip${link.strong ? ' link-chip-strong' : ''}" href="${esc(link.href)}"${
              link.ariaLabel ? ` aria-label="${esc(link.ariaLabel)}"` : ''
            }>${esc(link.label)}</a></li>`,
        )
        .join('')}</ul>`
    : '';

const posterGrid = (items) =>
  `<div class="poster-grid category-grid">${items
    .map(
      (item) =>
        `<article class="poster-card"><a class="poster-link" href="/title/${item.mediaType}/${item.id}"><div class="poster-frame">${
          item.posterPath
            ? `<img src="${esc(posterUrl(item.posterPath))}" alt="${esc(item.title)} poster" loading="lazy" />`
            : `<div class="poster-fallback"><span>${esc(item.title)}</span></div>`
        }<span class="poster-rating">★ ${item.voteAverage ? item.voteAverage.toFixed(1) : '—'}</span></div><div class="poster-copy"><strong>${esc(
          item.title,
        )}</strong><span>${item.mediaType === 'tv' ? 'Series' : 'Movie'} · ${esc(yearOf(item.releaseDate) || '—')}</span></div></a></article>`,
    )
    .join('')}</div>`;

const seoIntro = (paragraphs) => `<div class="seo-intro">${paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}</div>`;

const seoSections = (sections) =>
  sections
    .map(
      (section) =>
        `<section class="seo-section"><h2>${esc(section.heading)}</h2>${section.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}</section>`,
    )
    .join('');

const seoFaqs = (faqs, subject) =>
  faqs.length
    ? `<section class="seo-faq"><h2>Questions about ${esc(subject)}</h2><dl>${faqs
        .map((faq) => `<div><dt>${esc(faq.question)}</dt><dd>${esc(faq.answer)}</dd></div>`)
        .join('')}</dl></section>`
    : '';

const relatedBlock = (heading, links) =>
  links.length
    ? `<section class="related-links"><div class="section-toolbar"><h2>${esc(heading)}</h2></div>${chipLinks(links)}</section>`
    : '';

const pageWrap = (inner, className = 'page-wrap') => `<div class="app-shell"><main class="main-content"><div class="${className}">${inner}</div></main></div>`;

const pageHeading = (eyebrow, title) =>
  `<div class="page-heading"><div>${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h1>${esc(title)}</h1></div></div>`;

/* ---------------------------------------------------------------- html shell */

let template = '';

async function loadTemplate() {
  template = await readFile(path.join(distDir, 'index.html'), 'utf8');
}

function renderHtml({ head, body, state }) {
  let html = template;
  html = html.replace(/[ \t]*<title>[\s\S]*?<\/title>\r?\n?/i, '');
  html = html.replace(/[ \t]*<meta\s+name="(?:description|robots)"[\s\S]*?\/?>\r?\n?/gi, '');
  html = html.replace(/[ \t]*<meta\s+property="og:[^"]*"[\s\S]*?\/?>\r?\n?/gi, '');
  html = html.replace(/[ \t]*<meta\s+name="twitter:[^"]*"[\s\S]*?\/?>\r?\n?/gi, '');
  html = html.replace('</head>', `${head}\n  </head>`);
  html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">${body}</div>`);
  if (state) {
    const payload = JSON.stringify(state).replace(/</g, '\\u003c');
    html = html.replace('</body>', `<script>window.__PRERENDER_STATE__=${payload}</script>\n  </body>`);
  }
  return html;
}

const written = [];

async function writeRoute(route, html) {
  const relative = route === '/' ? 'index.html' : `${route.replace(/^\//, '')}/index.html`;
  const file = path.join(distDir, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  written.push(route);
}

/* ---------------------------------------------------------------- page builders */

async function buildHubs() {
  const home = renderHtml({
    head: headToHtml(homeHead(siteUrl), { siteUrl }),
    body: pageWrap(
      `<h1 class="sr-only">${esc(SITE_TITLE)}</h1>
      <section class="home-browse-section" style="border-top:0;margin-top:0">
        <div class="section-toolbar"><h2>Browse the catalogue</h2></div>
        ${seoIntro(SITE_INTRO)}
        ${chipLinks(GENRES.map((genre) => ({ href: `/genre/${genre.slug}`, label: genre.name })))}
        ${chipLinks([
          { href: '/guides', label: 'Guides' },
          { href: '/collections', label: 'Collections by year' },
          { href: '/categories', label: 'All categories' },
          { href: '/streaming', label: 'Streaming services' },
        ])}
      </section>`,
    ),
  });
  await writeRoute('/', home);

  await writeRoute(
    '/categories',
    renderHtml({
      head: headToHtml(categoriesHead(siteUrl), { siteUrl }),
      body: pageWrap(
        `${pageHeading('Filters', 'Categories')}
        ${seoIntro([
          'Filter the RebelStream catalogue by format, genre, release year and sort order. Formats separate films from series; genres narrow the mood; years let you jump straight to new releases or a specific period.',
          'Every title opens a page with its synopsis, cast, runtime or episode count, and the streaming providers recorded for your region.',
        ])}
        ${relatedBlock(
          'Genre pages',
          GENRES.map((genre) => ({ href: `/genre/${genre.slug}`, label: genre.heading })),
        )}
        ${relatedBlock('More ways to browse', [
          { href: '/collections', label: 'Collections by year and decade' },
          { href: '/guides', label: 'Discovery guides' },
          { href: '/streaming', label: 'Streaming services' },
        ])}`,
        'page-wrap categories-page',
      ),
    }),
  );
}

async function buildStreaming() {
  await writeRoute(
    '/streaming',
    renderHtml({
      head: headToHtml(streamingHead(siteUrl), { siteUrl }),
      body: pageWrap(
        `${pageHeading('Providers', 'Streaming')}
        ${seoIntro([
          'See which streaming services carry movies and series in your region, and jump into the titles available on each one. Provider listings come from TMDb and reflect subscription, rental and purchase options separately.',
          'Pick a service to browse its catalogue, or use a genre page when you would rather start from a mood than a subscription.',
        ])}
        ${relatedBlock(
          'Browse by genre',
          GENRES.map((genre) => ({ href: `/genre/${genre.slug}`, label: genre.name })),
        )}`,
        'page-wrap streaming-page',
      ),
    }),
  );
}

async function buildGuidesHub() {
  const cards = GUIDES.map(
    (guide) =>
      `<li class="hub-card"><h3><a href="/guides/${guide.slug}">${esc(guide.heading)}</a></h3><p>${esc(guide.description)}</p></li>`,
  ).join('');

  await writeRoute(
    '/guides',
    renderHtml({
      head: headToHtml(guidesHubHead(siteUrl), { siteUrl }),
      body: pageWrap(
        `${pageHeading('Discovery guides', 'Guides for finding something to watch')}
        ${seoIntro([
          'These guides turn a vague mood into a shortlist. Each one explains what to look for in a genre or format, then lists titles from the catalogue you can open straight away — with synopsis, cast, seasons and official streaming availability.',
          'Start with the general guide if you are stuck, or jump to a genre explainer when you already know the direction you want.',
        ])}
        <section class="seo-section hub-list"><h2>All guides</h2><ul class="hub-card-grid">${cards}</ul></section>
        ${relatedBlock(
          'Browse by genre',
          GENRES.slice(0, 8).map((genre) => ({ href: `/genre/${genre.slug}`, label: genre.heading })),
        )}
        ${relatedBlock('Keep exploring', [
          { href: '/collections', label: 'Collections by year and decade' },
          { href: '/categories', label: 'Browse the catalogue' },
          { href: '/streaming', label: 'Streaming services by region' },
        ])}`,
        'page-wrap hub-page',
      ),
    }),
  );
}

async function buildCollectionsHub() {
  const groups = GENRES.map((genre) => ({
    genre,
    best: COLLECTIONS.find((collection) => collection.genreSlug === genre.slug && collection.kind === 'best'),
    decades: COLLECTIONS.filter((collection) => collection.genreSlug === genre.slug && collection.kind === 'decade').sort((a, b) => b.decade - a.decade),
    years: COLLECTIONS.filter((collection) => collection.genreSlug === genre.slug && collection.kind === 'year').sort((a, b) => b.year - a.year),
  })).filter((group) => group.best);

  const sections = groups
    .map(({ genre, best, decades, years }) => {
      const genreLink = genreBySlug(genre.slug);
      return `<section class="seo-section hub-collection-group"><div class="section-toolbar"><h2><a href="/genre/${genre.slug}">${esc(genre.name)}</a></h2><span class="results-meta-inline">${years.length} year shelves</span></div>
        ${chipLinks([
          ...(best ? [{ href: best.path, label: best.heading, strong: true }] : []),
          ...decades.map((collection) => ({ href: collection.path, label: `${collection.decade}s` })),
        ])}
        ${chipLinks(
          years.map((collection) => ({ href: collection.path, label: String(collection.year), ariaLabel: collection.heading })),
        )}
        ${genreLink ? `<p class="collection-note">Every collection above is built from the <a href="/genre/${genre.slug}">${esc(genreLink.heading)}</a> catalogue.</p>` : ''}
      </section>`;
    })
    .join('');

  const yearCount = COLLECTIONS.filter((collection) => collection.kind === 'year').length;
  const decadeCount = COLLECTIONS.filter((collection) => collection.kind === 'decade').length;

  await writeRoute(
    '/collections',
    renderHtml({
      head: headToHtml(collectionsHubHead(siteUrl), { siteUrl }),
      body: pageWrap(
        `${pageHeading('Curated shelves', 'Collections by genre, year and decade')}
        ${seoIntro([
          `Collections are ready-made shortlists from the catalogue: the highest rated picks in a genre, everything from a single release year, and decade round-ups that show what people still rate years later. There are ${COLLECTIONS.length} shelves here — ${yearCount} year lists, ${decadeCount} decade lists and a top-rated shelf for each genre.`,
          'Each collection ranks titles by how many TMDb members rated them, so a small film with a handful of votes cannot sit above a widely seen one. Open a shelf, scan the grid for tone and cast, then visit the title page for the synopsis and where to watch.',
        ])}
        ${sections}
        ${chipLinks([
          { href: '/guides', label: 'Discovery guides' },
          { href: '/categories', label: 'Browse the catalogue' },
        ])}`,
        'page-wrap hub-page',
      ),
    }),
  );
}

async function buildGenres() {
  await mapPool(GENRES, async (genre) => {
    const params = catalogParams({
      mediaType: genre.mediaType || 'movie',
      genreId: genre.genreId || undefined,
      originalLanguage: genre.originalLanguage || undefined,
      sortBy: genre.sortBy || 'popularity.desc',
      page: 1,
    });

    let data = null;
    try {
      data = await fetchCatalogPage(params);
    } catch (error) {
      console.warn(`[prerender] genre ${genre.slug} skipped catalog: ${error.message}`);
    }
    const items = data?.results || [];

    const related = [
      ...genresForSlugs(genre.related).map((entry) => ({ href: `/genre/${entry.slug}`, label: entry.heading })),
      ...guidesForGenre(genre).map((guide) => ({ href: `/guides/${guide.slug}`, label: guide.heading })),
      ...collectionsForGenre(genre).map((link) => ({ href: link.to, label: link.label })),
    ];

    const body = pageWrap(
      `${breadcrumbs([
        { href: '/', label: 'Home' },
        { href: '/categories', label: 'Categories' },
        { label: genre.name },
      ])}
      ${pageHeading(genre.name, genre.heading)}
      ${seoIntro(genre.intro || [genre.description])}
      ${
        items.length
          ? `<div class="section-toolbar"><h2>${esc(genre.itemListName || genre.heading)}</h2><span class="results-meta-inline">${
              data.totalResults ? `${data.totalResults.toLocaleString()} titles` : ''
            }</span></div>${posterGrid(items)}`
          : ''
      }
      ${relatedBlock('Related pages', related)}
      ${chipLinks([
        { href: '/collections', label: 'Collections' },
        { href: '/guides', label: 'Guides' },
        { href: '/categories', label: 'All categories' },
      ])}`,
      'page-wrap genre-page',
    );

    await writeRoute(
      `/genre/${genre.slug}`,
      renderHtml({
        head: headToHtml(genreHead(genre, siteUrl, items), { siteUrl }),
        body,
        state: data ? { queries: [{ key: ['tmdb', 'catalog', params], data }] } : null,
      }),
    );
  });
}

async function buildGuides() {
  await mapPool(GUIDES, async (guide) => {
    const params = catalogParams({ ...guide.filter, page: 1 });
    let data = null;
    try {
      data = await fetchCatalogPage(params);
    } catch (error) {
      console.warn(`[prerender] guide ${guide.slug} skipped catalog: ${error.message}`);
    }
    const items = data?.results || [];

    const related = [
      ...genresForSlugs(guide.relatedGenres).map((entry) => ({ href: `/genre/${entry.slug}`, label: entry.heading })),
      ...guidesForSlugs(guide.relatedGuides).map((entry) => ({ href: `/guides/${entry.slug}`, label: entry.heading })),
    ];

    const body = pageWrap(
      `${breadcrumbs([
        { href: '/', label: 'Home' },
        { href: '/guides', label: 'Guides' },
        { label: guide.heading },
      ])}
      ${pageHeading('Guide', guide.heading)}
      ${seoIntro(guide.intro || [guide.description])}
      ${
        items.length
          ? `<div class="section-toolbar"><h2>${esc(guide.itemListName || 'Titles to start with')}</h2></div>${posterGrid(items)}`
          : ''
      }
      ${seoSections(guide.sections || [])}
      ${relatedBlock('Related pages', related)}
      ${chipLinks([
        { href: '/guides', label: 'All guides' },
        { href: '/collections', label: 'Collections' },
      ])}`,
      'page-wrap guide-page',
    );

    await writeRoute(
      `/guides/${guide.slug}`,
      renderHtml({
        head: headToHtml(guideHead(guide, siteUrl, items), { siteUrl }),
        body,
        state: data ? { queries: [{ key: ['tmdb', 'catalog', params], data }] } : null,
      }),
    );
  });
}

async function buildCollections() {
  const targets = COLLECTIONS.slice(0, collectionLimit);
  let done = 0;

  await mapPool(targets, async (collection) => {
    const filter = collectionFilter(collection);
    const params = catalogParams(filter);
    let data = null;
    try {
      data = await fetchCatalogPage(filter);
    } catch (error) {
      console.warn(`[prerender] collection ${collection.slug} skipped catalog: ${error.message}`);
    }
    const items = data?.results || [];
    const stats = collectionStats(items, data?.totalResults || 0);
    const copy = collectionCopy(collection, stats);
    const links = relatedCollections(collection).map((link) => ({ href: link.to, label: link.label }));

    const body = pageWrap(
      `${breadcrumbs([
        { href: '/', label: 'Home' },
        { href: '/collections', label: 'Collections' },
        { label: collection.heading },
      ])}
      ${pageHeading(`${collection.mediaType === 'tv' ? 'TV & Series' : 'Movies'} · ${
        collection.kind === 'year' ? collection.year : collection.kind === 'decade' ? `the ${collection.decade}s` : 'top rated'
      }`, collection.heading)}
      ${seoIntro(copy.intro)}
      ${
        items.length
          ? `<div class="section-toolbar"><h2>${esc(collection.heading)}</h2><span class="results-meta-inline">${
              data.totalResults ? `${stats.count} of ${data.totalResults.toLocaleString()} titles` : ''
            }</span></div>${posterGrid(items)}`
          : ''
      }
      ${
        data && data.totalPages > 1
          ? `<p class="collection-note">Showing the first ${items.length} of ${data.totalResults.toLocaleString()} titles in this collection. Open the <a href="/genre/${collection.genreSlug}">full ${esc(collection.displayLower)} category</a> to browse the rest.</p>`
          : ''
      }
      ${seoSections(copy.sections)}
      ${seoFaqs(copy.faqs, collection.label)}
      ${relatedBlock('More collections', links)}
      ${chipLinks([
        { href: '/collections', label: 'All collections' },
        { href: '/guides', label: 'Guides' },
      ])}`,
      'page-wrap genre-page collection-page',
    );

    await writeRoute(
      `/collection/${collection.slug}`,
      renderHtml({
        head: headToHtml(collectionHead(collection, siteUrl, items), { siteUrl }),
        body,
        state: data ? { queries: [{ key: ['tmdb', 'catalog', params], data }] } : null,
      }),
    );

    done += 1;
    if (done % 100 === 0) console.log(`[prerender] collections ${done}/${targets.length}`);
  });
}

async function fetchCatalogDump(mediaType, maxPages) {
  const shared = { sort_by: 'popularity.desc', include_adult: false, 'vote_count.gte': 10 };
  const first = await tmdb(`/discover/${mediaType}`, { ...shared, page: 1 });
  const totalPages = Math.min(Math.max(1, Number(first.total_pages) || 1), 500, Math.max(1, maxPages));
  const pages = [{ page: 1, raw: first }];

  const remaining = Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => index + 2);
  await mapPool(
    remaining,
    async (page) => {
      try {
        const raw = await tmdb(`/discover/${mediaType}`, { ...shared, page });
        pages.push({ page, raw });
      } catch (error) {
        console.warn(`[prerender] ${mediaType} discover page ${page} failed: ${error.message}`);
      }
    },
    concurrency,
  );

  pages.sort((a, b) => a.page - b.page);
  return pages.flatMap(({ raw }) =>
    (Array.isArray(raw.results) ? raw.results : [])
      .filter((entry) => entry && entry.media_type !== 'person')
      .map((entry) => mapMedia(entry, mediaType)),
  );
}

async function buildTitles() {
  if (!apiKey || titlePageLimit <= 0) {
    console.warn('[prerender] skipping title pages (no TMDB_API_KEY or PRERENDER_TITLE_PAGES=0)');
    return;
  }

  const [movies, series] = await Promise.all([
    fetchCatalogDump('movie', titlePageLimit).catch((error) => {
      console.warn(`[prerender] movie dump failed: ${error.message}`);
      return [];
    }),
    fetchCatalogDump('tv', titlePageLimit).catch((error) => {
      console.warn(`[prerender] tv dump failed: ${error.message}`);
      return [];
    }),
  ]);

  const seen = new Set();
  const titles = [...movies, ...series].filter((item) => {
    if (!item.id) return false;
    const key = `${item.mediaType}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  let done = 0;
  await mapPool(
    titles,
    async (item) => {
      const genres = item.genreIds.map((id) => ({ id, name: GENRE_NAMES[id] })).filter((genre) => genre.name);
      const genreNames = genres.map((genre) => genre.name);
      const year = yearOf(item.releaseDate);
      const label = item.mediaType === 'tv' ? 'TV Series' : 'Movie';
      const synopsis =
        item.overview ||
        `${item.title}${year ? ` (${year})` : ''} is a ${item.mediaType === 'tv' ? 'series' : 'film'}${
          genreNames.length ? ` in ${genreNames.join(', ')}` : ''
        }. A synopsis has not been published for it yet — check the streaming providers on this page for where to watch.`;

      const seededTitle = {
        id: item.id,
        mediaType: item.mediaType,
        title: item.title,
        overview: item.overview,
        posterPath: item.posterPath,
        backdropPath: item.backdropPath,
        voteAverage: item.voteAverage,
        releaseDate: item.releaseDate,
        originalLanguage: item.originalLanguage,
        trailerKey: null,
        trailerName: null,
        genres,
        runtime: null,
        numberOfSeasons: null,
        numberOfEpisodes: null,
        lastEpisodeNumber: null,
        lastEpisodeName: null,
        status: null,
        seasons: [],
        cast: [],
      };

      const related = collectionsForTitle({
        mediaType: item.mediaType,
        genreIds: item.genreIds,
        originalLanguage: item.originalLanguage,
        releaseDate: item.releaseDate || '',
      }).map((link) => ({ href: link.to, label: link.label }));

      const body = `<div class="app-shell"><main class="main-content"><div class="title-page title-detail-page">${
        item.backdropPath
          ? `<div class="title-hero"><img src="${esc(posterUrl(item.backdropPath, 'w1280'))}" alt="" /></div>`
          : ''
      }<div class="title-detail-body">
        ${breadcrumbs([
          { href: '/', label: 'Home' },
          { href: `/genre/${item.mediaType === 'tv' ? 'tv-shows' : 'movies'}`, label: item.mediaType === 'tv' ? 'TV Shows' : 'Movies' },
          { label: item.title },
        ])}
        <div class="title-intro-label"><span>${item.mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}</span></div>
        <h1 class="title-detail-name">${esc(item.title)}</h1>
        <p class="title-detail-meta">${esc(year || '—')} <i></i> ${esc(genreNames.join(' / ') || label)}${
          item.voteAverage ? ` <i></i> TMDb ${item.voteAverage.toFixed(1)}` : ''
        }</p>
        <section class="title-synopsis"><h2>Synopsis</h2><p>${esc(synopsis)}</p>
          <dl class="title-facts">
            <div><dt>Release year</dt><dd>${esc(year || 'Announced')}</dd></div>
            <div><dt>Type</dt><dd>${label}</dd></div>
            ${genreNames.length ? `<div><dt>Genres</dt><dd>${esc(genreNames.join(', '))}</dd></div>` : ''}
            ${item.voteAverage ? `<div><dt>TMDb rating</dt><dd>${item.voteAverage.toFixed(1)} / 10</dd></div>` : ''}
          </dl>
        </section>
        <section class="title-providers"><div class="title-provider-heading"><h2>Where to watch</h2></div><p class="provider-watch-note">Official streaming availability for ${esc(
          item.title,
        )} by region is loaded on this page from TMDb, with subscription, rental and purchase options listed separately.</p></section>
        ${relatedBlock('Browse related pages', related)}
      </div></div></main></div>`;

      const head = titleHead(seededTitle, siteUrl);

      await writeRoute(
        `/title/${item.mediaType}/${item.id}`,
        renderHtml({
          head: headToHtml(head, { siteUrl }),
          body,
          state: { queries: [{ key: ['tmdb', 'title', { mediaType: item.mediaType, id: item.id }], data: seededTitle, stale: true }] },
        }),
      );

      done += 1;
      if (done % 1000 === 0) console.log(`[prerender] titles ${done}/${titles.length}`);
    },
    40,
  );
}

/* ---------------------------------------------------------------- sitemap etc */

async function writeSitemaps() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [...new Set(written)].sort();
  const entries = urls
    .map((route) => `  <url><loc>${esc(`${siteUrl}${route === '/' ? '/' : route}`)}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  await writeFile(path.join(distDir, 'sitemap.xml'), sitemap);
  await writeFile(path.join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  return urls.length;
}

async function main() {
  if (!apiKey) console.warn('[prerender] TMDB_API_KEY is not set — title, genre, guide and collection pages will render without catalogue data');
  await loadTemplate();

  await buildHubs();
  await buildStreaming();
  await buildGuidesHub();
  await buildCollectionsHub();
  await buildGenres();
  await buildGuides();
  await buildCollections();
  await buildTitles();

  const total = await writeSitemaps();
  console.log(`[prerender] wrote ${total} routes + sitemap.xml + robots.txt for ${SITE_NAME} (${siteUrl})`);
}

main().catch((error) => {
  console.error('[prerender] failed:', error);
  process.exitCode = 1;
});
