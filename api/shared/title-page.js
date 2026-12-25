/**
 * Title-page HTML renderer shared by the build-time prerender script and the on-demand
 * /api/title-page function. Both paths emit the same head, structured data, body copy and
 * hydration state, so a title released after the last deploy looks identical to a title
 * that was prerendered at build time.
 */
import { collectionsForTitle, languageName } from '../../src/lib/seo/collections.js';
import { headToHtml, titleHead } from '../../src/lib/seo/head.js';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
const PRIMARY_REGIONS = ['US', 'GB', 'CA', 'AU'];

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const posterUrl = (posterPath, size = 'w500') => `${TMDB_IMAGE_BASE}/${size}${posterPath}`;

const yearOf = (date) => (date ? String(date).slice(0, 4) : '');
const todayIso = () => new Date().toISOString().slice(0, 10);

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
};

const regionName = (code) => {
  if (!code || code === 'WW') return 'Worldwide';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
};

const sentenceList = (values) => {
  const list = values.filter(Boolean);
  if (list.length <= 1) return list.join('');
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
};

/* ---------------------------------------------------------------- shell */

const HEAD_STRIP_PATTERNS = [
  /[ \t]*<title>[\s\S]*?<\/title>\r?\n?/i,
  /[ \t]*<meta\s+name="(?:description|robots)"[\s\S]*?\/?>\r?\n?/gi,
  /[ \t]*<meta\s+property="og:[^"]*"[\s\S]*?\/?>\r?\n?/gi,
  /[ \t]*<meta\s+name="twitter:[^"]*"[\s\S]*?\/?>\r?\n?/gi,
  /[ \t]*<link\s+rel="canonical"[^>]*\/?>\r?\n?/gi,
  /[ \t]*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\r?\n?/gi,
  /[ \t]*<script>window\.__PRERENDER_STATE__[\s\S]*?<\/script>\r?\n?/gi,
];

const serialiseState = (state) =>
  JSON.stringify(state)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export function renderShellHtml(template, { head, body, state }) {
  let html = template;
  for (const pattern of HEAD_STRIP_PATTERNS) html = html.replace(pattern, '');
  html = html.replace('</head>', () => `${head}\n  </head>`);
  html = html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${body}</div>`);
  if (state) {
    const payload = serialiseState(state);
    html = html.replace('</body>', () => `<script>window.__PRERENDER_STATE__=${payload}</script>\n  </body>`);
  }
  return html;
}

/* ---------------------------------------------------------------- copy builders */

const breadcrumbs = (items) =>
  `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items
    .map((item, index) =>
      index === items.length - 1
        ? `<li><span aria-current="page">${escapeHtml(item.label)}</span></li>`
        : `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`,
    )
    .join('')}</ol></nav>`;

const chipLinks = (links) =>
  links.length
    ? `<ul class="link-chip-row">${links
        .map((link) => `<li><a class="link-chip" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`)
        .join('')}</ul>`
    : '';

const relatedBlock = (heading, links) =>
  links.length
    ? `<section class="related-links"><div class="section-toolbar"><h2>${escapeHtml(heading)}</h2></div>${chipLinks(links)}</section>`
    : '';

const faqSection = (faqs, subject) =>
  faqs.length
    ? `<section class="seo-faq"><h2>Questions about ${escapeHtml(subject)}</h2><dl>${faqs
        .map((faq) => `<div><dt>${escapeHtml(faq.question)}</dt><dd>${escapeHtml(faq.answer)}</dd></div>`)
        .join('')}</dl></section>`
    : '';

/* ---------------------------------------------------------------- providers */

const hasProviders = (region) =>
  Boolean(region && ((region.flatrate || []).length || (region.rent || []).length || (region.buy || []).length));

const pickPrimaryRegion = (providers = []) => {
  for (const code of PRIMARY_REGIONS) {
    const match = providers.find((region) => region.iso3166_1 === code && hasProviders(region));
    if (match) return match;
  }
  return providers.find(hasProviders) || null;
};

const uniqueProviders = (region) => {
  const seen = new Set();
  return [...(region.flatrate || []), ...(region.rent || []), ...(region.buy || [])].filter((provider) => {
    if (!provider || seen.has(provider.providerId)) return false;
    seen.add(provider.providerId);
    return true;
  });
};

function providersSection(title, providers) {
  const heading = '<div class="title-provider-heading"><h2>Where to watch</h2></div>';

  // `null` means availability was not fetched (build-time prerender); an array means it was.
  if (!Array.isArray(providers)) {
    return `<section class="title-providers">${heading}<p class="provider-watch-note">Official streaming availability for ${escapeHtml(
      title.title,
    )} by region is loaded on this page from TMDb, with subscription, rental and purchase options listed separately.</p></section>`;
  }

  const region = pickPrimaryRegion(providers);
  if (!region) {
    return `<section class="title-providers">${heading}<div class="provider-row"><p class="muted">No official streaming listings for ${escapeHtml(
      title.title,
    )} yet. Availability is tracked by TMDb and appears here as soon as a provider is recorded.</p></div></section>`;
  }

  const tiles = uniqueProviders(region)
    .slice(0, 8)
    .map((provider) => {
      const inner = `${
        provider.logoPath
          ? `<img src="${escapeHtml(posterUrl(provider.logoPath))}" alt="" loading="lazy" />`
          : `<span class="provider-initial">${escapeHtml((provider.name || '?').slice(0, 1))}</span>`
      }<span>${escapeHtml(provider.name)}</span>`;
      return region.link
        ? `<a class="provider-tile provider-link" href="${escapeHtml(region.link)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : `<div class="provider-tile">${inner}</div>`;
    })
    .join('');

  return `<section class="title-providers">${heading}<p class="muted">Official options in ${escapeHtml(regionName(region.iso3166_1))}</p><div class="provider-row">${tiles}</div>${
    region.link
      ? `<a class="provider-watch-link" href="${escapeHtml(region.link)}" target="_blank" rel="noopener noreferrer">Compare all official options</a>`
      : ''
  }<p class="provider-watch-note">Availability comes from TMDb and opens on the official service.</p></section>`;
}

/* ---------------------------------------------------------------- body */

const seasonsSection = (title) => {
  if (title.mediaType !== 'tv') return '';
  const seasons = (title.seasons || []).filter((season) => season.seasonNumber > 0);
  if (!seasons.length) return '';
  return `<section class="seo-section title-seasons"><h2>Seasons and episodes</h2><dl class="title-facts">${seasons
    .map((season) => {
      const detail = [season.episodeCount ? `${season.episodeCount} episodes` : '', season.airDate ? `first aired ${formatDate(season.airDate)}` : '']
        .filter(Boolean)
        .join(' · ');
      return `<div><dt>Season ${escapeHtml(season.seasonNumber)}</dt><dd>${escapeHtml(detail || 'Details to be announced')}</dd></div>`;
    })
    .join('')}</dl></section>`;
};

const castSection = (cast = []) =>
  cast.length
    ? `<section class="cast-section"><div class="section-toolbar"><div><span class="eyebrow">The people behind it</span><h2>Cast</h2></div></div><div class="cast-row">${cast
        .map(
          (person) =>
            `<div class="cast-card"><div class="cast-avatar">${
              person.profilePath ? `<img src="${escapeHtml(posterUrl(person.profilePath))}" alt="" loading="lazy" />` : ''
            }</div><strong>${escapeHtml(person.name)}</strong><span>${escapeHtml(person.character || '')}</span></div>`,
        )
        .join('')}</div></section>`
    : '';

const buildFaqs = (title, providers) => {
  const displayName = String(title.title || 'This title').replace(/[?!.]+$/, '');
  const isTv = title.mediaType === 'tv';
  const year = yearOf(title.releaseDate);
  const genreNames = (title.genres || []).map((genre) => genre.name).filter(Boolean);
  const faqs = [];

  if (Array.isArray(providers)) {
    const region = pickPrimaryRegion(providers);
    const options = region ? uniqueProviders(region).slice(0, 6) : [];
    faqs.push(
      options.length
        ? {
            question: `Where can I watch ${displayName}?`,
            answer: `According to TMDb's watch data for ${regionName(region.iso3166_1)}, ${displayName} is available through ${sentenceList(
              options.map((provider) => provider.name),
            )}. Availability varies by country and changes over time, so confirm the current listing before you start watching.`,
          }
        : {
            question: `Where can I watch ${displayName}?`,
            answer: `TMDb does not list an official streaming option for ${displayName} yet. Availability is tracked per country and usually appears close to release, so check the official providers for your region or browse the related titles on this page in the meantime.`,
          },
    );
  }

  if (title.releaseDate && formatDate(title.releaseDate)) {
    const formatted = formatDate(title.releaseDate);
    const upcoming = title.releaseDate > todayIso();
    faqs.push({
      question: upcoming
        ? isTv
          ? `When does ${displayName} premiere?`
          : `When is ${displayName} released?`
        : isTv
          ? `When did ${displayName} premiere?`
          : `When was ${displayName} released?`,
      answer: upcoming
        ? `${displayName} is scheduled to ${isTv ? 'premiere' : 'release'} on ${formatted}.`
        : `${displayName} ${isTv ? 'premiered' : 'was released'} on ${formatted}.`,
    });
  }

  if (isTv && (title.numberOfSeasons || title.numberOfEpisodes)) {
    const parts = [];
    if (title.numberOfSeasons) parts.push(`${title.numberOfSeasons} ${title.numberOfSeasons === 1 ? 'season' : 'seasons'}`);
    if (title.numberOfEpisodes) parts.push(`${title.numberOfEpisodes} ${title.numberOfEpisodes === 1 ? 'episode' : 'episodes'}`);
    faqs.push({
      question: `How many seasons of ${displayName} are there?`,
      answer: `${displayName} has ${sentenceList(parts)}${
        title.status ? ` and TMDb currently lists its status as ${title.status.toLowerCase()}` : ''
      }. Season and episode details are listed on this page.`,
    });
  } else if (!isTv && title.runtime) {
    const hours = Math.floor(title.runtime / 60);
    const minutes = title.runtime % 60;
    const length = hours ? `${hours}h${minutes ? ` ${minutes}m` : ''}` : `${minutes}m`;
    faqs.push({
      question: `How long is ${displayName}?`,
      answer: `${displayName} runs for ${title.runtime} minutes (${length}).`,
    });
  }

  if (genreNames.length) {
    faqs.push({
      question: `What genre is ${displayName}?`,
      answer: `${displayName}${year ? ` (${year})` : ''} is listed under ${sentenceList(genreNames)}${
        title.originalLanguage ? ` and was originally produced in ${languageName(title.originalLanguage)}` : ''
      }.`,
    });
  }

  return faqs.slice(0, 4);
};

const faqPageLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
});

function fallbackSynopsis(title, genreNames) {
  const year = yearOf(title.releaseDate);
  return `${title.title}${year ? ` (${year})` : ''} is a ${title.mediaType === 'tv' ? 'series' : 'film'}${
    genreNames.length ? ` in ${genreNames.join(', ')}` : ''
  }. A synopsis has not been published for it yet — check the streaming providers on this page for where to watch.`;
}

function buildTitleBody(title, { providers = null, faqs = [] } = {}) {
  const mediaType = title.mediaType === 'tv' ? 'tv' : 'movie';
  const label = mediaType === 'tv' ? 'TV Series' : 'Movie';
  const year = yearOf(title.releaseDate);
  const genreNames = (title.genres || []).map((genre) => genre.name).filter(Boolean);
  const synopsis = title.overview || fallbackSynopsis(title, genreNames);
  const related = collectionsForTitle({
    mediaType,
    genreIds: (title.genres || []).map((genre) => genre.id),
    originalLanguage: title.originalLanguage || '',
    releaseDate: title.releaseDate || '',
  }).map((link) => ({ href: link.to, label: link.label }));

  const facts = [
    { label: 'Release year', value: year || 'Announced' },
    { label: 'Type', value: label },
    genreNames.length ? { label: 'Genres', value: genreNames.join(', ') } : null,
    mediaType === 'tv' && title.numberOfSeasons ? { label: 'Seasons', value: String(title.numberOfSeasons) } : null,
    mediaType === 'tv' && title.numberOfEpisodes ? { label: 'Episodes', value: String(title.numberOfEpisodes) } : null,
    mediaType === 'movie' && title.runtime ? { label: 'Runtime', value: `${title.runtime} min` } : null,
    title.status ? { label: 'Status', value: title.status } : null,
    title.voteAverage ? { label: 'TMDb rating', value: `${title.voteAverage.toFixed(1)} / 10` } : null,
  ].filter(Boolean);

  return `<div class="app-shell"><main class="main-content"><div class="title-page title-detail-page">${
    title.backdropPath ? `<div class="title-hero"><img src="${escapeHtml(posterUrl(title.backdropPath, 'w1280'))}" alt="" /></div>` : ''
  }<div class="title-detail-body">
        ${breadcrumbs([
          { href: '/', label: 'Home' },
          { href: `/genre/${mediaType === 'tv' ? 'tv-shows' : 'movies'}`, label: mediaType === 'tv' ? 'TV Shows' : 'Movies' },
          { label: title.title },
        ])}
        <div class="title-intro-label"><span>${mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}</span></div>
        <h1 class="title-detail-name">${escapeHtml(title.title)}</h1>
        <p class="title-detail-meta">${escapeHtml(year || '—')} <i></i> ${escapeHtml(genreNames.join(' / ') || label)}${
          title.voteAverage ? ` <i></i> TMDb ${title.voteAverage.toFixed(1)}` : ''
        }</p>
        <section class="title-synopsis"><h2>Synopsis</h2><p>${escapeHtml(synopsis)}</p>
          <dl class="title-facts">${facts.map((fact) => `<div><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`).join('')}</dl>
        </section>
        ${seasonsSection(title)}
        ${providersSection(title, providers)}
        ${castSection(title.cast)}
        ${faqSection(faqs, title.title)}
        ${relatedBlock('Browse related pages', related)}
      </div></div></main></div>`;
}

/* ---------------------------------------------------------------- public API */

export function titleHydrationState(title, providers = null) {
  const queries = [
    {
      key: ['tmdb', 'title', { mediaType: title.mediaType, id: title.id }],
      data: title,
      stale: true,
    },
  ];
  if (Array.isArray(providers)) {
    queries.push({
      key: ['tmdb', 'titleProviders', { mediaType: title.mediaType, id: title.id }],
      data: providers,
      stale: true,
    });
  }
  return { queries };
}

export function renderTitlePage({ template, title, siteUrl, providers = null }) {
  const normalized = {
    ...title,
    mediaType: title.mediaType === 'tv' ? 'tv' : 'movie',
    genres: Array.isArray(title.genres) ? title.genres : [],
    seasons: Array.isArray(title.seasons) ? title.seasons : [],
    cast: Array.isArray(title.cast) ? title.cast : [],
  };
  const faqs = buildFaqs(normalized, providers);
  const head = titleHead(normalized, siteUrl);
  if (faqs.length) head.jsonLd.push(faqPageLd(faqs));

  return renderShellHtml(template, {
    head: headToHtml(head, { siteUrl }),
    body: buildTitleBody(normalized, { providers, faqs }),
    state: titleHydrationState(normalized, providers),
  });
}
