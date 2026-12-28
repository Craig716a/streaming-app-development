const visitorKey = 'stream-world-visitor-id';
const pausedKey = 'stream-analytics-paused-until';
// Activity checkpoints are batched for 15 minutes so analytics never keeps the
// serverless database compute awake around the clock.
const FLUSH_INTERVAL = 15 * 60 * 1000;
const PAUSE_DURATION = 6 * 60 * 60 * 1000;
const MAX_QUEUED_EVENTS = 25;

let queue = [];
let pendingSeconds = 0;
let flushTimer = null;

export function getVisitorId() {
  try {
    let id = localStorage.getItem(visitorKey);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(visitorKey, id);
    }
    return id;
  } catch {
    return null;
  }
}

function isPaused() {
  try {
    return Number(localStorage.getItem(pausedKey) || 0) > Date.now();
  } catch {
    return false;
  }
}

function pauseTracking() {
  try {
    localStorage.setItem(pausedKey, String(Date.now() + PAUSE_DURATION));
  } catch {
    // Storage unavailable: tracking simply continues on the next flush.
  }
}

function scheduleFlush(delay = FLUSH_INTERVAL) {
  if (flushTimer) return;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    flushAnalytics();
  }, delay);
}

export function flushAnalytics({ beacon = false } = {}) {
  if (flushTimer) {
    window.clearTimeout(flushTimer);
    flushTimer = null;
  }
  const events = queue;
  queue = [];
  if (pendingSeconds > 0) {
    events.push({ eventType: 'heartbeat', seconds: pendingSeconds });
    pendingSeconds = 0;
  }
  if (!events.length || isPaused()) return;
  const visitorId = getVisitorId();
  if (!visitorId) return;
  const payload = JSON.stringify({ action: 'events', visitorId, events });
  if (beacon && navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }));
    return;
  }
  fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true })
    .then((response) => {
      if (response.status === 503) pauseTracking();
    })
    .catch(() => {});
}

export function recordActiveSeconds(seconds) {
  if (isPaused()) return;
  const value = Math.round(Number(seconds) || 0);
  if (value <= 0) return;
  pendingSeconds += value;
  scheduleFlush();
}

export function trackEvent(event) {
  if (!event || isPaused()) return;
  if (event.eventType === 'heartbeat') {
    recordActiveSeconds(event.seconds);
    return;
  }
  queue.push(event);
  if (queue.length > MAX_QUEUED_EVENTS) queue = queue.slice(-MAX_QUEUED_EVENTS);
  if (event.eventType === 'visit' || event.eventType === 'watch' || queue.length >= MAX_QUEUED_EVENTS) {
    flushAnalytics();
    return;
  }
  scheduleFlush();
}
