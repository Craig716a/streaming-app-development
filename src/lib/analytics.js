const visitorKey = 'stream-world-visitor-id';
const FLUSH_INTERVAL = 60000;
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
  const visitorId = getVisitorId();
  if (!visitorId || !events.length) return;
  const payload = JSON.stringify({ action: 'events', visitorId, events });
  if (beacon && navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }));
    return;
  }
  fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
}

export function recordActiveSeconds(seconds) {
  const value = Math.round(Number(seconds) || 0);
  if (value <= 0) return;
  pendingSeconds += value;
  scheduleFlush();
}

export function trackEvent(event) {
  if (!event) return;
  if (event.eventType === 'heartbeat') {
    recordActiveSeconds(event.seconds);
    return;
  }
  queue.push(event);
  if (event.eventType === 'visit' || event.eventType === 'watch' || queue.length >= MAX_QUEUED_EVENTS) {
    flushAnalytics();
    return;
  }
  scheduleFlush();
}
