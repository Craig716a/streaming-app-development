import crypto from 'node:crypto';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 10000,
});
const ADMIN_USER = 'rebelstream';
const COOKIE = 'rebel_admin';
const EVENT_TYPES = new Set(['visit', 'heartbeat', 'watch', 'progress']);
const MAX_BATCH = 50;
const QUOTA_BLOCK_MS = 10 * 60 * 1000;

let schemaReady = null;
let quotaBlockedUntil = 0;

function quotaBlocked() {
  return Date.now() < quotaBlockedUntil;
}

function noteDatabaseError(error) {
  if (error?.code === '53000') quotaBlockedUntil = Date.now() + QUOTA_BLOCK_MS;
}

function ensureSchema() {
  if (!schemaReady) {
    schemaReady = createSchema().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

async function createSchema() {
  const { rows } = await pool.query(`SELECT
    to_regclass('public.stream_analytics_events') IS NOT NULL AS has_table,
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'stream_analytics_events' AND column_name = 'country_code') AS has_country,
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'stream_analytics_events' AND column_name = 'city') AS has_city`);
  if (rows[0]?.has_table && rows[0]?.has_country && rows[0]?.has_city) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS stream_analytics_events (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    title_id TEXT,
    title_name TEXT,
    media_type TEXT,
    season_number INTEGER,
    episode_number INTEGER,
    seconds INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS stream_analytics_created_idx ON stream_analytics_events (created_at)');
  await pool.query('ALTER TABLE stream_analytics_events ADD COLUMN IF NOT EXISTS country_code TEXT');
  await pool.query('ALTER TABLE stream_analytics_events ADD COLUMN IF NOT EXISTS city TEXT');
  await pool.query('CREATE INDEX IF NOT EXISTS stream_analytics_title_idx ON stream_analytics_events (title_id, created_at)');
}

const EVENT_COLUMNS = ['event_type', 'visitor_id', 'title_id', 'title_name', 'media_type', 'season_number', 'episode_number', 'seconds', 'country_code', 'city'];
const EVENT_TYPES_SQL = ['text[]', 'text[]', 'text[]', 'text[]', 'text[]', 'int[]', 'int[]', 'int[]', 'text[]', 'text[]'];

function toEvent(input, visitorId, location) {
  if (!EVENT_TYPES.has(input?.eventType)) return null;
  const wholeNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.trunc(number) : null;
  };
  return {
    event_type: input.eventType,
    visitor_id: visitorId,
    title_id: input?.titleId ? String(input.titleId) : null,
    title_name: input?.titleName ? String(input.titleName).slice(0, 300) : null,
    media_type: input?.mediaType ? String(input.mediaType) : null,
    season_number: input?.seasonNumber != null && input.seasonNumber !== '' ? wholeNumber(input.seasonNumber) : null,
    episode_number: input?.episodeNumber != null && input.episodeNumber !== '' ? wholeNumber(input.episodeNumber) : null,
    seconds: Math.min(Math.max(Math.round(Number(input?.seconds) || 0), 0), 3600),
    country_code: location.country,
    city: location.city,
  };
}

async function insertEvents(events) {
  if (!events.length) return;
  const values = EVENT_COLUMNS.map((column) => events.map((event) => event[column]));
  const placeholders = EVENT_TYPES_SQL.map((type, index) => `$${index + 1}::${type}`).join(', ');
  // Visits are deduplicated per visitor per day inside the insert so a page load
  // costs a single round trip to the database.
  await pool.query(
    `INSERT INTO stream_analytics_events (${EVENT_COLUMNS.join(', ')})
     SELECT ${EVENT_COLUMNS.join(', ')} FROM UNNEST(${placeholders}) AS incoming(${EVENT_COLUMNS.join(', ')})
     WHERE NOT (incoming.event_type = 'visit' AND EXISTS (
       SELECT 1 FROM stream_analytics_events existing
       WHERE existing.event_type = 'visit' AND existing.visitor_id = incoming.visitor_id AND existing.created_at >= CURRENT_DATE
     ))`,
    values,
  );
}

function readCookie(req, name) {
  const raw = req.headers?.cookie || '';
  const match = raw.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  Object.entries({ 'content-type': 'application/json', ...headers }).forEach(([key, value]) => res.setHeader(key, value));
  res.end(JSON.stringify(body));
}

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
}

function sameSecret(a, b) {
  const left = crypto.createHash('sha256').update(String(a ?? '')).digest();
  const right = crypto.createHash('sha256').update(String(b ?? '')).digest();
  return crypto.timingSafeEqual(left, right);
}

function credentialsValid(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return sameSecret(input.username, ADMIN_USER) && sameSecret(input.password, expected);
}

function token() {
  const value = `${ADMIN_USER}:${Date.now()}`;
  const signature = crypto.createHmac('sha256', process.env.BETTER_AUTH_SECRET).update(value).digest('hex');
  return Buffer.from(`${value}:${signature}`).toString('base64url');
}

function isAdmin(req) {
  const raw = req.headers?.cookie || '';
  const match = raw.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  if (!match) return false;
  const decoded = Buffer.from(match.slice(COOKIE.length + 1), 'base64url').toString();
  const [user, timestamp, signature] = decoded.split(':');
  if (user !== ADMIN_USER || !timestamp || !signature || Date.now() - Number(timestamp) > 1000 * 60 * 60 * 24 * 7) return false;
  const expected = crypto.createHmac('sha256', process.env.BETTER_AUTH_SECRET).update(`${user}:${timestamp}`).digest('hex');
  return sameSecret(signature, expected);
}

function rangeStart(range) {
  const days = { day: 1, week: 7, month: 30, year: 365, all: 36500 }[range] || 7;
  return new Date(Date.now() - days * 86400000);
}

export default async function handler(req, res) {
  try {
    const input = await body(req);
    // Login only checks the credentials, so it still answers when the database is unreachable.
    if (input.action === 'login') {
      if (!credentialsValid(input)) return send(res, 401, { error: 'Invalid credentials' });
      return send(res, 200, { ok: true }, { 'set-cookie': `${COOKIE}=${token()}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800` });
    }
    if ((input.action === 'reset' || input.action === 'metrics') && !isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
    if (quotaBlocked()) {
      return send(res, 503, { error: 'The analytics database has exceeded its usage quota.' }, { 'retry-after': '3600' });
    }
    await ensureSchema();
    if (input.action === 'event' || input.action === 'events') {
      const visitorId = readCookie(req, 'stream_visitor') || crypto.randomUUID();
      const visitorCookie = `stream_visitor=${encodeURIComponent(visitorId)}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`;
      const location = {
        country: req.headers?.['x-vercel-ip-country'] || req.headers?.['x-country'] || 'Unknown',
        city: req.headers?.['x-vercel-ip-city'] || null,
      };
      const incoming = (Array.isArray(input.events) ? input.events : [input]).filter(Boolean).slice(0, MAX_BATCH);
      const events = incoming.map((item) => toEvent(item, visitorId, location)).filter(Boolean);
      if (!events.length) return send(res, 400, { error: 'No events' });
      await insertEvents(events);
      return send(res, 200, { ok: true }, { 'set-cookie': visitorCookie });
    }
    if (input.action === 'reset') {
      if (input.confirmation !== 'RESET_ANALYTICS') return send(res, 400, { error: 'Confirmation required' });
      await pool.query('TRUNCATE TABLE stream_analytics_events RESTART IDENTITY');
      return send(res, 200, { ok: true });
    }
    if (input.action === 'metrics') {
      const start = rangeStart(input.range);
      const params = [start];
      const totals = await pool.query(`SELECT COUNT(*) FILTER (WHERE event_type = 'visit')::int AS visits, COUNT(DISTINCT visitor_id)::int AS unique_users, COALESCE(SUM(seconds) FILTER (WHERE event_type = 'heartbeat'), 0)::int AS seconds FROM stream_analytics_events WHERE created_at >= $1`, params);
      const top = await pool.query(`SELECT title_id AS id, MAX(title_name) AS title, COUNT(*) FILTER (WHERE event_type = 'watch')::int AS watches, COALESCE(SUM(seconds) FILTER (WHERE event_type = 'progress'),0)::int AS seconds FROM stream_analytics_events WHERE created_at >= $1 AND title_id IS NOT NULL GROUP BY title_id ORDER BY watches DESC, seconds DESC`, params);
      const locations = await pool.query(`SELECT COALESCE(country_code, 'Unknown') AS country, COUNT(DISTINCT visitor_id)::int AS users FROM stream_analytics_events WHERE event_type = 'visit' AND created_at >= $1 GROUP BY country_code ORDER BY users DESC`, params);
      const totalUsers = locations.rows.reduce((sum, row) => sum + row.users, 0);
      return send(res, 200, { ...totals.rows[0], hours: Math.round(Number(totals.rows[0].seconds) / 3600 * 10) / 10, top: top.rows, locations: locations.rows.map((row) => ({ ...row, percentage: totalUsers ? Math.round(row.users / totalUsers * 1000) / 10 : 0 })) });
    }
    return send(res, 400, { error: 'Unknown action' });
  } catch (error) {
    console.error('[analytics]', error);
    if (error?.code === '53000') {
      noteDatabaseError(error);
      return send(res, 503, { error: 'The analytics database has exceeded its usage quota.' }, { 'retry-after': '3600' });
    }
    return send(res, 500, { error: 'Analytics unavailable' });
  }
}
