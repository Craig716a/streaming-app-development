const upsertMeta = (attribute, key, content) => {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content || '');
};

const upsertCanonical = (href) => {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
};

export function applyHeadToDocument(page) {
  if (typeof document === 'undefined' || !page) return;

  document.title = page.title;
  upsertMeta('name', 'description', page.description);
  upsertMeta('name', 'robots', page.robots);
  upsertCanonical(page.canonical);

  upsertMeta('property', 'og:title', page.title);
  upsertMeta('property', 'og:description', page.description);
  upsertMeta('property', 'og:url', page.canonical);
  upsertMeta('property', 'og:type', page.type);
  upsertMeta('property', 'og:image', page.image);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', page.title);
  upsertMeta('name', 'twitter:description', page.description);
  upsertMeta('name', 'twitter:image', page.image);

  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((node) => node.remove());
  for (const entry of page.jsonLd || []) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(entry).replace(/</g, '\\u003c');
    document.head.appendChild(script);
  }
}
