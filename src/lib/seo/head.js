import {
  DEFAULT_SITE_URL,
  GENRES,
  GUIDES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
} from './catalog.js';

export const DEFAULT_OG_IMAGE = '/og-image.png';
export const INDEX_ROBOTS = 'index,follow,max-image-preview:large';
export const NOINDEX_ROBOTS = 'noindex,follow';

export const resolveSiteUrl = (value) => {
  const raw = typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
};

const clip = (value, max) => {
  const textValue = String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (textValue.length <= max) return textValue;
  const cut = textValue.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?-]+$/, '')}…`;
};

export const yearOf = (date) => (date ? String(date).slice(0, 4) : '');

const absolute = (siteUrl, pathname) => `${siteUrl}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
const imageUrl = (siteUrl, path) => (path ? absolute(siteUrl, path) : absolute(siteUrl, DEFAULT_OG_IMAGE));

const breadcrumbLd = (siteUrl, items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absolute(siteUrl, item.path),
  })),
});

const organizationLd = (siteUrl) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: SITE_NAME,
  url: `${siteUrl}/`,
  logo: absolute(siteUrl, '/icon-512.png'),
});

const websiteLd = (siteUrl) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: SITE_NAME,
  url: `${siteUrl}/`,
  description: SITE_DESCRIPTION,
  inLanguage: 'en',
  publisher: { '@id': `${siteUrl}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/search/{search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
});

const webPageLd = (siteUrl, { path, name, description, type = 'WebPage', hasBreadcrumb }) => ({
  '@context': 'https://schema.org',
  '@type': type,
  '@id': `${absolute(siteUrl, path)}#webpage`,
  url: absolute(siteUrl, path),
  name,
  description,
  isPartOf: { '@id': `${siteUrl}/#website` },
  inLanguage: 'en',
  ...(hasBreadcrumb ? { breadcrumb: { '@id': `${absolute(siteUrl, path)}#breadcrumb` } } : {}),
});

const itemListLd = (siteUrl, { path, name, items }) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': `${absolute(siteUrl, path)}#titles`,
  name,
  numberOfItems: items.length,
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: absolute(siteUrl, `/title/${item.mediaType}/${item.id}`),
    name: item.name || item.title,
  })),
});

const head = ({ title, description, canonical, robots = INDEX_ROBOTS, type = 'website', image, jsonLd = [] }) => ({
  title,
  description,
  canonical,
  robots,
  type,
  image,
  jsonLd: jsonLd.filter(Boolean),
});

export function homeHead(siteUrl) {
  return head({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    canonical: `${siteUrl}/`,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      websiteLd(siteUrl),
      organizationLd(siteUrl),
      webPageLd(siteUrl, { path: '/', name: SITE_TITLE, description: SITE_DESCRIPTION }),
    ],
  });
}

export function categoriesHead(siteUrl) {
  const name = 'Browse Movies and TV Shows by Genre and Year';
  const description =
    'Filter the RebelStream catalogue by format, genre, release year and sort order to narrow thousands of movies and series down to something you want to watch.';
  return head({
    title: `${name} | ${SITE_NAME}`,
    description,
    canonical: `${siteUrl}/categories`,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path: '/categories', name, description, type: 'CollectionPage' }),
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Categories', path: '/categories' },
      ]),
    ],
  });
}

export function streamingHead(siteUrl) {
  const name = 'Streaming Services and Providers';
  const description =
    'See which streaming services carry movies and series in your region, browse provider catalogues and jump straight to the titles available on each service.';
  return head({
    title: `${name} | ${SITE_NAME}`,
    description,
    canonical: `${siteUrl}/streaming`,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path: '/streaming', name, description, type: 'CollectionPage' }),
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Streaming', path: '/streaming' },
      ]),
    ],
  });
}

export function guidesHubHead(siteUrl) {
  const name = 'Streaming Guides and Discovery Pages';
  const description =
    'Guides for finding something to watch: genre explainers for action, comedy, horror, sci-fi, animation, anime, documentaries and Korean dramas.';
  return head({
    title: `${name} | ${SITE_NAME}`,
    description,
    canonical: `${siteUrl}/guides`,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path: '/guides', name, description, type: 'CollectionPage' }),
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'RebelStream guides',
        itemListElement: GUIDES.map((guide, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absolute(siteUrl, `/guides/${guide.slug}`),
          name: guide.heading,
        })),
      },
    ],
  });
}

export function genreHead(genre, siteUrl, items = []) {
  const path = `/genre/${genre.slug}`;
  return head({
    title: genre.title,
    description: genre.description,
    canonical: absolute(siteUrl, path),
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path, name: genre.heading, description: genre.description, type: 'CollectionPage' }),
      items.length ? itemListLd(siteUrl, { path, name: genre.itemListName || genre.heading, items }) : null,
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Genres', path: '/categories' },
        { name: genre.name, path },
      ]),
    ],
  });
}

export function guideHead(guide, siteUrl, items = []) {
  const path = `/guides/${guide.slug}`;
  return head({
    title: guide.title,
    description: guide.description,
    canonical: absolute(siteUrl, path),
    type: 'article',
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path, name: guide.heading, description: guide.description, type: 'Article' }),
      items.length ? itemListLd(siteUrl, { path, name: guide.itemListName || guide.heading, items }) : null,
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: guide.heading, path },
      ]),
    ],
  });
}

export function collectionHead(collection, siteUrl, items = []) {
  const path = `/collection/${collection.slug}`;
  return head({
    title: collection.title,
    description: collection.description,
    canonical: absolute(siteUrl, path),
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path, name: collection.heading, description: collection.description, type: 'CollectionPage' }),
      items.length ? itemListLd(siteUrl, { path, name: collection.heading, items }) : null,
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Collections', path: '/categories' },
        { name: collection.heading, path },
      ]),
    ],
  });
}

export function collectionsHubHead(siteUrl) {
  const name = 'Collections by Genre, Year and Decade';
  const description =
    'Browse RebelStream collections: the best movies and series by genre, every release year from 1990 to today, and decade round-ups ranked by TMDb ratings.';
  return head({
    title: `${name} | ${SITE_NAME}`,
    description,
    canonical: `${siteUrl}/collections`,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
    jsonLd: [
      webPageLd(siteUrl, { path: '/collections', name, description, type: 'CollectionPage' }),
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Collections', path: '/collections' },
      ]),
    ],
  });
}

export function titleHead(title, siteUrl) {
  const mediaType = title.mediaType === 'tv' ? 'tv' : 'movie';
  const name = title.title || 'Untitled';
  const year = yearOf(title.releaseDate);
  const path = `/title/${mediaType}/${title.id}`;
  const label = mediaType === 'tv' ? 'Series' : 'Movie';
  const pageTitle =
    mediaType === 'tv'
      ? `${name}${year ? ` (${year})` : ''} – Seasons, Episodes & Where to Watch | ${SITE_NAME}`
      : `${name}${year ? ` (${year})` : ''} – Synopsis, Cast & Where to Watch | ${SITE_NAME}`;
  const overview = clip(title.overview, 152);
  const description = overview
    ? `${overview}`
    : `${name}${year ? ` (${year})` : ''} on ${SITE_NAME}: synopsis, cast, genres and the streaming providers listed for your region.`;
  const genreNames = (title.genres || []).map((genre) => genre.name).filter(Boolean);
  const image = title.posterPath
    ? `https://image.tmdb.org/t/p/w500${title.posterPath}`
    : imageUrl(siteUrl, DEFAULT_OG_IMAGE);

  const mediaLd = {
    '@context': 'https://schema.org',
    '@type': mediaType === 'tv' ? 'TVSeries' : 'Movie',
    '@id': `${absolute(siteUrl, path)}#title`,
    url: absolute(siteUrl, path),
    name,
    description: clip(title.overview, 400) || description,
    image,
    ...(title.releaseDate ? { datePublished: title.releaseDate } : {}),
    ...(genreNames.length ? { genre: genreNames } : {}),
    ...(title.originalLanguage ? { inLanguage: title.originalLanguage } : {}),
    ...(mediaType === 'tv'
      ? {
          ...(title.numberOfSeasons ? { numberOfSeasons: title.numberOfSeasons } : {}),
          ...(title.numberOfEpisodes ? { numberOfEpisodes: title.numberOfEpisodes } : {}),
        }
      : { ...(title.runtime ? { duration: `PT${title.runtime}M` } : {}) }),
  };

  return head({
    title: pageTitle,
    description,
    canonical: absolute(siteUrl, path),
    type: mediaType === 'tv' ? 'video.tv_show' : 'video.movie',
    image,
    jsonLd: [
      webPageLd(siteUrl, { path, name: `${name} – ${label}`, description, type: 'ItemPage' }),
      mediaLd,
      breadcrumbLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: mediaType === 'tv' ? 'TV Shows' : 'Movies', path: `/genre/${mediaType === 'tv' ? 'tv-shows' : 'movies'}` },
        { name, path },
      ]),
    ],
  });
}

export function notFoundHead(siteUrl) {
  return head({
    title: `Page not found | ${SITE_NAME}`,
    description: 'The page you were looking for is not available on RebelStream. Browse movies, TV shows, cartoons and anime instead.',
    canonical: `${siteUrl}/`,
    robots: NOINDEX_ROBOTS,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
  });
}

export function noIndexHead({ title, description }, siteUrl) {
  return head({
    title: `${title} | ${SITE_NAME}`,
    description,
    canonical: `${siteUrl}/`,
    robots: NOINDEX_ROBOTS,
    image: imageUrl(siteUrl, DEFAULT_OG_IMAGE),
  });
}

export const GENRE_SITEMAP_COUNT = GENRES.length;
export const GUIDE_SITEMAP_COUNT = GUIDES.length;

const escapeAttribute = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const serialiseJsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

export function headToHtml(page, { siteUrl }) {
  const tags = [
    `<title>${escapeAttribute(page.title)}</title>`,
    `<meta name="description" content="${escapeAttribute(page.description)}" />`,
    `<meta name="robots" content="${escapeAttribute(page.robots)}" />`,
    `<link rel="canonical" href="${escapeAttribute(page.canonical)}" />`,
    `<meta property="og:title" content="${escapeAttribute(page.title)}" />`,
    `<meta property="og:description" content="${escapeAttribute(page.description)}" />`,
    `<meta property="og:url" content="${escapeAttribute(page.canonical)}" />`,
    `<meta property="og:type" content="${escapeAttribute(page.type)}" />`,
    `<meta property="og:site_name" content="${escapeAttribute(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:image" content="${escapeAttribute(page.image)}" />`,
    `<meta property="og:image:alt" content="${escapeAttribute(`${SITE_NAME} – ${page.title}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttribute(page.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttribute(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttribute(page.image)}" />`,
  ];
  for (const entry of page.jsonLd || []) {
    tags.push(`<script type="application/ld+json">${serialiseJsonLd(entry)}</script>`);
  }
  return tags.join('\n    ');
}

export const siteUrlFor = (siteUrl) => `${resolveSiteUrl(siteUrl)}`;
