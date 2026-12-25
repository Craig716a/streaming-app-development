/**
 * On-demand title page function.
 *
 * vercel.json rewrites /title/:mediaType/:id to this function, but only after Vercel has
 * checked the filesystem — so titles prerendered at build time are still served as static
 * files, while a title released after the last deploy (or any other title missing from the
 * static set) gets the same full HTML page generated here and cached on the CDN.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { DEFAULT_SITE_URL } from '../src/lib/seo/catalog.js';
import { headToHtml, notFoundHead, siteUrlFor } from '../src/lib/seo/head.js';
import { getTmdb, mapTitle, mapTitleProviders, TmdbError } from './shared/tmdb.js';
import { escapeHtml, renderShellHtml, renderTitlePage } from './shared/title-page.js';

const SHELL_FILE = 'app-shell.txt';
const SHELL_CANDIDATES = [path.join(process.cwd(), 'dist', SHELL_FILE), path.join(process.cwd(), SHELL_FILE)];
const HTML_TYPE = 'text/html; charset=utf-8';
const MAX_TITLE_ID = 100_000_000;

const siteUrl = siteUrlFor(process.env.PRERENDER_SITE_URL || DEFAULT_SITE_URL);

let shellPromise = null;

async function readShellFromDisk() {
  for (const candidate of SHELL_CANDIDATES) {
    try {
      return await readFile(candidate, 'utf8');
    } catch {
      /* try the next location */
    }
  }
  throw new Error('App shell not found on disk');
}

async function fetchShellOverHttp(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  if (!host) throw new Error('Request host is unavailable');
  const response = await fetch(`${proto}://${host}/${SHELL_FILE}`, {
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`App shell request failed with ${response.status}`);
  return response.text();
}

function loadShell(req) {
  if (!shellPromise) {
    shellPromise = readShellFromDisk()
      .catch(() => fetchShellOverHttp(req))
      .catch((error) => {
        shellPromise = null;
        throw error;
      });
  }
  return shellPromise;
}

function send(req, res, { status = 200, body, contentType = HTML_TYPE, cacheControl, cdnCacheControl }) {
  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', cacheControl);
  if (cdnCacheControl) res.setHeader('CDN-Cache-Control', cdnCacheControl);
  res.end(req.method === 'HEAD' ? undefined : body);
}

function sendShellFallback(req, res, template) {
  return send(req, res, {
    status: 200,
    body: template,
    cacheControl: 'no-store',
  });
}

async function sendNotFound(req, res) {
  const template = await loadShell(req);
  const head = headToHtml(notFoundHead(siteUrl), { siteUrl });
  const html = renderShellHtml(template, { head, body: '', state: null });
  return send(req, res, {
    status: 404,
    body: html,
    cacheControl: 'public, max-age=0, must-revalidate',
    cdnCacheControl: 'public, s-maxage=3600, stale-while-revalidate=86400',
  });
}

function sendUnavailable(req, res) {
  return send(req, res, {
    status: 503,
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex" /><title>${escapeHtml(
      'Temporarily unavailable – RebelStream',
    )}</title></head><body><p>This page is temporarily unavailable. Please retry shortly.</p></body></html>`,
    cacheControl: 'no-store',
  });
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return send(req, res, { status: 405, body: 'Method Not Allowed', contentType: 'text/plain; charset=utf-8', cacheControl: 'no-store' });
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const mediaType = url.searchParams.get('mediaType') === 'tv' ? 'tv' : 'movie';
  const id = Number(url.searchParams.get('id'));
  const validId = Number.isInteger(id) && id > 0 && id <= MAX_TITLE_ID;

  if (!validId) {
    try {
      return await sendNotFound(req, res);
    } catch {
      return sendUnavailable(req, res);
    }
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    // Without TMDb credentials the client app still renders the page through /api/tmdb,
    // so serve the shell uncached instead of an error.
    const template = await loadShell(req).catch(() => null);
    return template ? sendShellFallback(req, res, template) : sendUnavailable(req, res);
  }

  let rawTitle;
  let rawProviders;
  try {
    [rawTitle, rawProviders] = await Promise.all([
      getTmdb(apiKey, `/${mediaType}/${id}`, { append_to_response: 'credits,videos' }),
      getTmdb(apiKey, `/${mediaType}/${id}/watch/providers`).catch(() => null),
    ]);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) {
      try {
        return await sendNotFound(req, res);
      } catch {
        return sendUnavailable(req, res);
      }
    }
    console.error(`[title-page] TMDb failed for ${mediaType}/${id}:`, error.message);
    const template = await loadShell(req).catch(() => null);
    return template ? sendShellFallback(req, res, template) : sendUnavailable(req, res);
  }

  try {
    const title = mapTitle(rawTitle, mediaType);
    if (!title.id) return await sendNotFound(req, res);
    const providers = rawProviders ? mapTitleProviders(rawProviders) : [];
    const template = await loadShell(req);
    const html = renderTitlePage({ template, title, siteUrl, providers });
    return send(req, res, {
      status: 200,
      body: html,
      cacheControl: 'public, max-age=0, must-revalidate',
      cdnCacheControl: 'public, s-maxage=86400, stale-while-revalidate=604800',
    });
  } catch (error) {
    console.error(`[title-page] render failed for ${mediaType}/${id}:`, error.message);
    const template = await loadShell(req).catch(() => null);
    return template ? sendShellFallback(req, res, template) : sendUnavailable(req, res);
  }
}
