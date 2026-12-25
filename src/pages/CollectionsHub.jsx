import { Link } from 'react-router-dom';
import Seo, { siteUrl } from '@/components/Seo';
import Breadcrumbs from '@/components/stream/Breadcrumbs';
import PageHeading from '@/components/stream/PageHeading';
import { GENRES, genreBySlug } from '@/lib/seo/catalog';
import { COLLECTIONS } from '@/lib/seo/collections';
import { collectionsHubHead } from '@/lib/seo/head';

const groups = GENRES.map((genre) => ({
  genre,
  best: COLLECTIONS.find((collection) => collection.genreSlug === genre.slug && collection.kind === 'best'),
  decades: COLLECTIONS.filter((collection) => collection.genreSlug === genre.slug && collection.kind === 'decade').sort((a, b) => b.decade - a.decade),
  years: COLLECTIONS.filter((collection) => collection.genreSlug === genre.slug && collection.kind === 'year').sort((a, b) => b.year - a.year),
})).filter((group) => group.best);

export default function CollectionsHub() {
  const yearCount = COLLECTIONS.filter((collection) => collection.kind === 'year').length;
  const decadeCount = COLLECTIONS.filter((collection) => collection.kind === 'decade').length;

  return (
    <div className="page-wrap hub-page">
      <Seo page={collectionsHubHead(siteUrl())} />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Collections' },
        ]}
      />
      <PageHeading eyebrow="Curated shelves" title="Collections by genre, year and decade" />

      <div className="seo-intro">
        <p>
          Collections are ready-made shortlists from the catalogue: the highest rated picks in a genre, everything from a single
          release year, and decade round-ups that show what people still rate years later. There are {COLLECTIONS.length}{' '}
          shelves here — {yearCount} year lists, {decadeCount} decade lists and a top-rated shelf for each genre.
        </p>
        <p>
          Each collection ranks titles by how many TMDb members rated them, so a small film with a handful of votes cannot sit
          above a widely seen one. Open a shelf, scan the grid for tone and cast, then visit the title page for the synopsis and
          where to watch.
        </p>
      </div>

      {groups.map(({ genre, best, decades, years }) => {
        const genreLink = genreBySlug(genre.slug);
        return (
          <section className="seo-section hub-collection-group" key={genre.slug}>
            <div className="section-toolbar">
              <h2>
                <Link to={`/genre/${genre.slug}`}>{genre.name}</Link>
              </h2>
              <span className="results-meta-inline">{years.length} year shelves</span>
            </div>

            <ul className="link-chip-row hub-collection-row">
              {best ? (
                <li>
                  <Link to={best.path} className="link-chip link-chip-strong">
                    {best.heading}
                  </Link>
                </li>
              ) : null}
              {decades.map((collection) => (
                <li key={collection.slug}>
                  <Link to={collection.path} className="link-chip">
                    {collection.decade}s
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="link-chip-row hub-year-row">
              {years.map((collection) => (
                <li key={collection.slug}>
                  <Link to={collection.path} className="link-chip link-chip-year" aria-label={collection.heading}>
                    {collection.year}
                  </Link>
                </li>
              ))}
            </ul>

            {genreLink ? (
              <p className="collection-note">
                Every collection above is built from the <Link to={`/genre/${genre.slug}`}>{genreLink.heading}</Link> catalogue.
              </p>
            ) : null}
          </section>
        );
      })}

      <div className="text-link-row">
        <Link className="link-chip" to="/guides">
          Discovery guides
        </Link>
        <Link className="link-chip" to="/categories">
          Browse the catalogue
        </Link>
      </div>
    </div>
  );
}
