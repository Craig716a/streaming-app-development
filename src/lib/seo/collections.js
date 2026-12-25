import { GENRES, SITE_NAME, genreBySlug, guidesForGenre } from './catalog.js';

export const COLLECTION_START_YEAR = 1990;
export const COLLECTION_DECADES = [1970, 1980, 1990, 2000, 2010, 2020];
export const COLLECTION_MIN_ITEMS = 8;

const META = {
  movies: { base: 'movies', display: 'Movies', noun: 'movies', singular: 'movie' },
  'tv-shows': { base: 'tv-series', display: 'TV Series', noun: 'series', singular: 'series' },
  action: { base: 'action-movies', display: 'Action Movies', noun: 'movies', singular: 'movie' },
  comedy: { base: 'comedy-movies', display: 'Comedy Movies', noun: 'movies', singular: 'movie' },
  drama: { base: 'drama-movies', display: 'Drama Movies', noun: 'movies', singular: 'movie' },
  romance: { base: 'romance-movies', display: 'Romance Movies', noun: 'movies', singular: 'movie' },
  horror: { base: 'horror-movies', display: 'Horror Movies', noun: 'movies', singular: 'movie' },
  thriller: { base: 'thriller-movies', display: 'Thriller Movies', noun: 'movies', singular: 'movie' },
  'science-fiction': { base: 'sci-fi-movies', display: 'Sci-Fi Movies', noun: 'movies', singular: 'movie' },
  fantasy: { base: 'fantasy-movies', display: 'Fantasy Movies', noun: 'movies', singular: 'movie' },
  animation: { base: 'animated-movies', display: 'Animated Movies', noun: 'movies', singular: 'movie' },
  cartoons: { base: 'cartoon-series', display: 'Cartoon Series', noun: 'series', singular: 'series' },
  anime: { base: 'anime-series', display: 'Anime Series', noun: 'series', singular: 'series' },
  documentaries: { base: 'documentaries', display: 'Documentaries', noun: 'documentaries', singular: 'documentary' },
  family: { base: 'family-movies', display: 'Family Movies', noun: 'movies', singular: 'movie' },
  'korean-dramas': { base: 'korean-dramas', display: 'Korean Dramas', noun: 'dramas', singular: 'drama' },
};

const yearOfDate = (date) => {
  const year = Number(String(date || '').slice(0, 4));
  return Number.isInteger(year) && year > 1800 ? year : null;
};

const decorate = (collection) => {
  const { display, kind, year, decade } = collection;
  const displayLower = display.toLowerCase();
  const decadeLabel = decade ? `${decade}s` : '';

  let title;
  let heading;
  let description;
  let label;

  if (kind === 'year') {
    heading = `${display} from ${year}`;
    label = `${displayLower} from ${year}`;
    title = `${display} from ${year} – Most-Rated Picks & Where to Watch | ${SITE_NAME}`;
    description = `Browse ${displayLower} from ${year} ranked by how many TMDb members rated each title, with synopses, ratings, genres and where to watch.`;
  } else if (kind === 'decade') {
    heading = `${display} from the ${decadeLabel}`;
    label = `${displayLower} from the ${decadeLabel}`;
    title = `${display} from the ${decadeLabel} – Standout Titles & Where to Watch | ${SITE_NAME}`;
    description = `Browse ${displayLower} from the ${decadeLabel} ranked by TMDb rating counts, with synopses, ratings, genres and where each title is streaming.`;
  } else {
    heading = `Best ${display}`;
    label = `the best ${displayLower}`;
    title = `Best ${display} – Top Rated Picks & Where to Watch | ${SITE_NAME}`;
    description = `The highest rated ${displayLower} in the RebelStream catalogue, limited to titles with a strong number of TMDb ratings, with synopses and where to watch.`;
  }

  return {
    ...collection,
    displayLower,
    heading,
    label,
    title,
    description,
    path: `/collection/${collection.slug}`,
  };
};

export function buildCollections(currentYear = new Date().getFullYear()) {
  const list = [];

  for (const genre of GENRES) {
    const meta = META[genre.slug];
    if (!meta) continue;

    const shared = {
      base: meta.base,
      display: meta.display,
      noun: meta.noun,
      singular: meta.singular,
      genreSlug: genre.slug,
      genreName: genre.name,
      mediaType: genre.mediaType,
      genreId: genre.genreId || null,
      originalLanguage: genre.originalLanguage || null,
    };

    for (let year = COLLECTION_START_YEAR; year <= currentYear; year += 1) {
      list.push(
        decorate({
          ...shared,
          kind: 'year',
          slug: `${meta.base}-${year}`,
          year,
          decade: Math.floor(year / 10) * 10,
          sortBy: 'vote_count.desc',
          minVotes: 20,
        }),
      );
    }

    for (const decade of COLLECTION_DECADES) {
      if (decade > currentYear) continue;
      list.push(
        decorate({
          ...shared,
          kind: 'decade',
          slug: `${meta.base}-${decade}s`,
          year: null,
          decade,
          sortBy: 'vote_count.desc',
          minVotes: 50,
        }),
      );
    }

    list.push(
      decorate({
        ...shared,
        kind: 'best',
        slug: `best-${meta.base}`,
        year: null,
        decade: null,
        sortBy: 'vote_average.desc',
        minVotes: genre.mediaType === 'tv' ? 200 : 500,
      }),
    );
  }

  return list;
}

export const COLLECTIONS = buildCollections();

const bySlug = new Map(COLLECTIONS.map((collection) => [collection.slug, collection]));

export const collectionBySlug = (slug) => bySlug.get(slug) || null;

export const collectionPath = (collection) => collection.path;

export function collectionFilter(collection) {
  if (!collection) return null;
  const filter = {
    mediaType: collection.mediaType,
    sortBy: collection.sortBy,
    voteCountGte: collection.minVotes,
    page: 1,
  };
  if (collection.genreId) filter.genreId = collection.genreId;
  if (collection.originalLanguage) filter.originalLanguage = collection.originalLanguage;
  if (collection.kind === 'year') filter.year = collection.year;
  if (collection.kind === 'decade') {
    filter.releaseDateGte = `${collection.decade}-01-01`;
    filter.releaseDateLte = `${collection.decade + 9}-12-31`;
  }
  return filter;
}

export function collectionTmdbQuery(collection) {
  const filter = collectionFilter(collection);
  const params = {
    sort_by: filter.sortBy,
    page: 1,
    include_adult: 'false',
    with_genres: filter.genreId,
    with_original_language: filter.originalLanguage,
    'vote_count.gte': filter.voteCountGte,
  };
  if (collection.mediaType === 'tv') {
    if (filter.year) params.first_air_date_year = filter.year;
    if (filter.releaseDateGte) params['first_air_date.gte'] = filter.releaseDateGte;
    if (filter.releaseDateLte) params['first_air_date.lte'] = filter.releaseDateLte;
  } else {
    if (filter.year) params.primary_release_year = filter.year;
    if (filter.releaseDateGte) params['primary_release_date.gte'] = filter.releaseDateGte;
    if (filter.releaseDateLte) params['primary_release_date.lte'] = filter.releaseDateLte;
  }
  return params;
}

const languageNames = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' });
  } catch {
    return null;
  }
})();

export function languageName(code) {
  if (!code) return '';
  if (code === 'en') return 'English';
  try {
    const name = languageNames?.of(code);
    if (name && name.toLowerCase() !== code.toLowerCase()) return name;
  } catch {
    /* unknown language code */
  }
  return String(code).toUpperCase();
}

const sentenceList = (values) => {
  const list = values.filter(Boolean);
  if (list.length <= 1) return list.join('');
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
};

const score = (item) => (item.voteAverage > 0 ? item.voteAverage.toFixed(1) : null);
const itemYear = (item) => yearOfDate(item.releaseDate);

export function collectionStats(items = [], total = 0) {
  const list = Array.isArray(items) ? items : [];
  const rated = list.filter((item) => item.voteAverage > 0);
  const average = rated.length ? rated.reduce((sum, item) => sum + item.voteAverage, 0) / rated.length : 0;
  const byRating = [...rated].sort((a, b) => b.voteAverage - a.voteAverage);
  const byVotes = [...list].sort((a, b) => (b.voteCount || 0) - (a.voteCount || 0));
  const years = list.map(itemYear).filter(Boolean).sort((a, b) => a - b);
  const languages = [...new Set(list.map((item) => item.originalLanguage).filter(Boolean))].map(languageName);

  return {
    count: list.length,
    total: Math.max(total || 0, list.length),
    average,
    highest: byRating[0] || null,
    top: byRating.slice(0, 3),
    mostVoted: byVotes[0] || null,
    yearMin: years[0] || null,
    yearMax: years[years.length - 1] || null,
    languages,
  };
}

const ratingSentence = (stats) => {
  const { average, highest, mostVoted, top } = stats;
  if (!highest) return '';
  const topTitle = `${highest.title}${itemYear(highest) ? ` (${itemYear(highest)})` : ''}`;
  const parts = [];
  if (average > 0) parts.push(`Ratings across this set average ${average.toFixed(1)} out of 10`);
  parts.push(`${topTitle} scores highest here at ${score(highest)}`);

  const voted = mostVoted && mostVoted.id !== highest.id ? mostVoted : null;
  if (voted) {
    parts.push(
      voted.voteCount
        ? `${voted.title} has drawn the most votes (${voted.voteCount.toLocaleString('en-US')})`
        : `${voted.title} has drawn the most votes`,
    );
  }

  const runnersUp = top.slice(1).map((item) => `${item.title} (${score(item)})`);
  const followUp = runnersUp.length ? ` Next in the ranking: ${sentenceList(runnersUp)}.` : '';
  return `${parts.join(', ')}.${followUp}`;
};

export function collectionCopy(collection, stats) {
  const { kind, display, displayLower, year, decade, noun, singular } = collection;
  const { count, total, highest, mostVoted, yearMin, yearMax, languages } = stats;

  if (!count) {
    return {
      intro: [
        `${display} matching this filter are not listed yet. The catalogue updates as titles are added, so check back, or browse the full category to see everything that is available now.`,
      ],
      sections: [],
      faqs: [],
    };
  }

  const languageLine =
    languages.length > 1
      ? `Original languages on this page include ${sentenceList(languages.slice(0, 4))}.`
      : languages.length === 1
        ? `Every title here was originally produced in ${languages[0]}.`
        : '';

  const intro = [];
  const sections = [];
  const faqs = [];

  if (kind === 'year') {
    intro.push(
      `${display} from ${year}: this page lists ${count} ${noun} released in ${year}, ordered by how many TMDb members have rated each one, so the titles with the widest audience come first. Every entry links to a full page with the synopsis, genres, runtime and the streaming providers recorded for your region.`,
    );
    intro.push(ratingSentence(stats) || `The list is refreshed as ratings and new releases come in.`);
    if (languageLine) intro.push(languageLine);

    const best = stats.top;
    sections.push({
      heading: `A shortlist of ${displayLower} from ${year}`,
      paragraphs: [
        best.length
          ? `If you only want three options, start with ${sentenceList(best.map((item) => `${item.title} (${score(item)})`))}. Those three combine the strongest ratings in this ${year} group with enough votes to be a dependable guide.`
          : `Use the list above to compare the titles from ${year} side by side.`,
        `Titles released in ${year} are still recent enough that critical opinion is unsettled, so compare the rating with the number of votes before committing to a two-hour film or a full season.`,
      ],
    });
    sections.push({
      heading: `Where to watch ${displayLower} from ${year}`,
      paragraphs: [
        `Streaming rights move between services and differ by country, so each title page lists the providers recorded for your region, separating subscription streaming from rental and purchase options.`,
        `If a title is not listed on a service where you are, the related titles row on its page points to films or series from the same genre that are easier to find.`,
      ],
    });

    faqs.push({
      question: `How many ${displayLower} from ${year} are listed here?`,
      answer: `This page lists ${count} ${noun} from ${year}, ranked by how many TMDb members have rated each title${total > count ? `, out of ${total} matching releases in the TMDb catalogue` : ''}.`,
    });
    if (highest) {
      faqs.push({
        question: `What is the highest rated ${singular} from ${year} on this list?`,
        answer: `${highest.title}${itemYear(highest) ? ` (${itemYear(highest)})` : ''} holds the highest TMDb average here at ${score(highest)} out of 10.`,
      });
    }
  } else if (kind === 'decade') {
    intro.push(
      `${display} from the ${decade}s: ${count} ${noun} released between ${decade} and ${decade + 9}, ranked by how many TMDb members have rated them. Ten years of releases in one list makes it easy to see how the genre changed across the decade.`,
    );
    intro.push(ratingSentence(stats) || `The list is ordered by rating activity, with the best-known titles first.`);
    if (languageLine) intro.push(languageLine);

    sections.push({
      heading: `What this ${decade}s list covers`,
      paragraphs: [
        `Only titles released between ${yearMin || decade} and ${yearMax || decade + 9} appear here, so everything on the page shares the production values, pacing and release context of the ${decade}s.`,
        stats.top.length
          ? `The highest rated entries are ${sentenceList(stats.top.map((item) => `${item.title} (${itemYear(item) || decade}, ${score(item)})`))}, which is a practical place to start if you are new to the decade.`
          : `Work down the list from the top to see the titles with the strongest rating activity first.`,
      ],
    });
    sections.push({
      heading: `${display} from the ${decade}s and where to find them`,
      paragraphs: [
        `Older titles rotate in and out of streaming services more often than new releases, and the picture differs from country to country. Each title page lists subscription, rental and purchase options for your region.`,
        `If something from the ${decade}s is unavailable where you are, the related titles row on the title page stays inside the same genre and era.`,
      ],
    });

    faqs.push({
      question: `How many ${displayLower} from the ${decade}s are listed here?`,
      answer: `This page lists ${count} ${noun} released between ${decade} and ${decade + 9}, ordered by how many TMDb members have rated each one.`,
    });
    if (highest) {
      faqs.push({
        question: `What is the highest rated ${singular} from the ${decade}s on this list?`,
        answer: `${highest.title}${itemYear(highest) ? ` (${itemYear(highest)})` : ''} tops the ${decade}s group here with a TMDb average of ${score(highest)}.`,
      });
    }
  } else {
    intro.push(
      `The best ${displayLower} in the catalogue by TMDb rating, limited to titles with at least ${collection.minVotes.toLocaleString('en-US')} ratings so that obscure releases with a handful of votes cannot crowd the top. The ranking runs from the highest average score downwards.`,
    );
    intro.push(ratingSentence(stats) || `The list is ordered by average rating.`);
    if (languageLine) intro.push(languageLine);

    sections.push({
      heading: 'How the ranking is built',
      paragraphs: [
        `A high average from a small number of voters is unreliable, so every title on this page has crossed a minimum vote threshold before it is considered. That keeps the list to ${displayLower} that a large audience has actually seen and scored.`,
        `Scores are supplied by TMDb members and reflect audience opinion rather than awards or critic scores, so treat the ranking as a starting point and read the synopsis before choosing.`,
      ],
    });
    sections.push({
      heading: `Finding ${displayLower} to watch`,
      paragraphs: [
        `Open any title to see the synopsis, genres, runtime or season count, cast list and the streaming providers recorded for your region. Rental and purchase options are listed separately from subscription services.`,
        `Rights change often and vary by country, so the provider list on the title page is the reliable check before you start watching.`,
      ],
    });

    faqs.push({
      question: `What is the best ${singular} on this list?`,
      answer: highest
        ? `${highest.title}${itemYear(highest) ? ` (${itemYear(highest)})` : ''} sits at the top with a TMDb average of ${score(highest)} from a substantial number of ratings.`
        : `The ranking is refreshed as ratings change.`,
    });
    if (mostVoted) {
      faqs.push({
        question: `Which ${singular} has the most ratings?`,
        answer: `${mostVoted.title}${itemYear(mostVoted) ? ` (${itemYear(mostVoted)})` : ''} has attracted the most votes in this group${mostVoted.voteCount ? `, with ${mostVoted.voteCount.toLocaleString('en-US')} ratings` : ''}.`,
      });
    }
  }

  return { intro, sections, faqs };
}

export function relatedCollections(collection, currentYear = new Date().getFullYear()) {
  const links = [];
  const push = (slug, label) => {
    const target = collectionBySlug(slug);
    if (target) links.push({ to: target.path, label });
  };

  push(`best-${collection.base}`, `Best ${collection.display}`);
  push(`${collection.base}-${Math.floor(currentYear / 10) * 10}s`, `${collection.display} from the ${Math.floor(currentYear / 10) * 10}s`);

  if (collection.kind === 'year') {
    push(`${collection.base}-${collection.decade}s`, `${collection.display} from the ${collection.decade}s`);
    if (collection.year > COLLECTION_START_YEAR) push(`${collection.base}-${collection.year - 1}`, `${collection.display} from ${collection.year - 1}`);
    if (collection.year < currentYear) push(`${collection.base}-${collection.year + 1}`, `${collection.display} from ${collection.year + 1}`);
  } else if (collection.kind === 'decade') {
    const mid = collection.decade + 4;
    if (mid >= COLLECTION_START_YEAR && mid <= currentYear) push(`${collection.base}-${mid}`, `${collection.display} from ${mid}`);
    if (collection.decade + 9 >= COLLECTION_START_YEAR && collection.decade + 9 <= currentYear) {
      push(`${collection.base}-${collection.decade + 9}`, `${collection.display} from ${collection.decade + 9}`);
    }
  }

  const genre = genreBySlug(collection.genreSlug);
  if (genre) links.push({ to: `/genre/${genre.slug}`, label: `All ${collection.display}` });
  for (const guide of guidesForGenre(genre || { slug: collection.genreSlug }).slice(0, 2)) {
    links.push({ to: `/guides/${guide.slug}`, label: guide.heading });
  }

  const seen = new Set();
  return links.filter((link) => (seen.has(link.to) ? false : seen.add(link.to)));
}

export function collectionsForGenre(genre, currentYear = new Date().getFullYear()) {
  if (!genre) return [];
  const meta = META[genre.slug];
  if (!meta) return [];
  const links = [];
  const push = (slug, label) => {
    const target = collectionBySlug(slug);
    if (target) links.push({ to: target.path, label });
  };
  push(`best-${meta.base}`, `Best ${meta.display}`);
  push(`${meta.base}-${Math.floor(currentYear / 10) * 10}s`, `${meta.display} from the ${Math.floor(currentYear / 10) * 10}s`);
  push(`${meta.base}-${currentYear - 1}`, `${meta.display} from ${currentYear - 1}`);
  push(`${meta.base}-${currentYear}`, `${meta.display} from ${currentYear}`);
  return links;
}

const GENRE_IDS_BY_SLUG = {
  action: [28, 10759],
  comedy: [35],
  drama: [18],
  romance: [10749],
  horror: [27],
  thriller: [53, 9648],
  'science-fiction': [878, 10765],
  fantasy: [14, 10765],
  animation: [16],
  cartoons: [16],
  anime: [16],
  documentaries: [99],
  family: [10751, 10762],
  'korean-dramas': [18],
};

export function genreSlugForTitle(mediaType, genreIds = [], originalLanguage = '') {
  if (mediaType === 'tv') {
    if (genreIds.includes(16) && originalLanguage === 'ja') return 'anime';
    if (genreIds.includes(18) && originalLanguage === 'ko') return 'korean-dramas';
    if (genreIds.includes(16)) return 'cartoons';
    if (genreIds.includes(18) || genreIds.includes(35) || genreIds.includes(9648)) return 'drama';
    return 'tv-shows';
  }
  const order = ['action', 'horror', 'thriller', 'science-fiction', 'fantasy', 'animation', 'romance', 'comedy', 'family', 'documentaries', 'drama'];
  for (const slug of order) {
    const ids = GENRE_IDS_BY_SLUG[slug] || [];
    if (ids.some((id) => genreIds.includes(id))) return slug;
  }
  return 'movies';
}

export function collectionsForTitle({ mediaType, genreIds = [], originalLanguage = '', releaseDate = '' }, currentYear = new Date().getFullYear()) {
  const slug = genreSlugForTitle(mediaType, genreIds, originalLanguage);
  const genre = genreBySlug(slug);
  const links = [];

  if (genre) links.push({ to: `/genre/${genre.slug}`, label: genre.heading });

  const meta = mediaType === 'tv' && slug === 'drama' ? META['tv-shows'] : META[slug];
  const year = yearOfDate(releaseDate);
  const yearInRange = year && year >= COLLECTION_START_YEAR && year <= currentYear;

  if (meta) {
    links.push({ to: `/collection/best-${meta.base}`, label: `Best ${meta.display}` });
    if (yearInRange) {
      const decadeSlug = `${meta.base}-${Math.floor(year / 10) * 10}s`;
      links.push({ to: `/collection/${meta.base}-${year}`, label: `${meta.display} from ${year}` });
      if (collectionBySlug(decadeSlug)) {
        links.push({ to: `/collection/${decadeSlug}`, label: `${meta.display} from the ${Math.floor(year / 10) * 10}s` });
      }
    }
  }

  if (yearInRange) {
    const formatBase = mediaType === 'tv' ? 'tv-series' : 'movies';
    links.push({ to: `/collection/${formatBase}-${year}`, label: `${mediaType === 'tv' ? 'TV Series' : 'Movies'} from ${year}` });
  }

  const seen = new Set();
  return links.filter((link) => (seen.has(link.to) ? false : seen.add(link.to)));
}
