import { Link, useParams } from 'react-router-dom';
import Seo, { siteUrl } from '@/components/Seo';
import Breadcrumbs from '@/components/stream/Breadcrumbs';
import PageHeading from '@/components/stream/PageHeading';
import LoadingGrid from '@/components/stream/LoadingGrid';
import QueryError from '@/components/stream/QueryError';
import PosterGrid from '@/components/stream/PosterGrid';
import EmptyState from '@/components/stream/EmptyState';
import RelatedLinks from '@/components/stream/RelatedLinks';
import { useCatalog } from '@/hooks/useTmdb';
import {
  collectionBySlug,
  collectionCopy,
  collectionFilter,
  collectionStats,
  relatedCollections,
} from '@/lib/seo/collections';
import { collectionHead, notFoundHead } from '@/lib/seo/head';

const periodText = (collection) => {
  if (collection.kind === 'year') return String(collection.year);
  if (collection.kind === 'decade') return `the ${collection.decade}s`;
  return 'top rated';
};

export default function Collection() {
  const { slug } = useParams();
  const collection = collectionBySlug(slug);

  const result = useCatalog(
    collection ? collectionFilter(collection) : { mediaType: 'movie' },
    { enabled: Boolean(collection) },
  );

  if (!collection) {
    return (
      <div className="page-wrap">
        <Seo page={notFoundHead(siteUrl())} />
        <EmptyState title="Collection unavailable" copy="This collection is not part of the catalogue." />
        <div className="text-link-row">
          <Link className="link-chip" to="/collections">
            Browse all collections
          </Link>
        </div>
      </div>
    );
  }

  const items = result.data?.results || [];
  const stats = collectionStats(items, result.data?.totalResults || 0);
  const copy = collectionCopy(collection, stats);
  const links = relatedCollections(collection);
  const totalPages = Math.min(result.data?.totalPages || 1, 500);
  const visibleTotal = result.data?.totalResults || 0;

  return (
    <div className="page-wrap genre-page collection-page">
      <Seo page={collectionHead(collection, siteUrl(), items)} />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Collections', to: '/collections' },
          { label: collection.heading },
        ]}
      />
      <PageHeading
        eyebrow={`${collection.mediaType === 'tv' ? 'TV & Series' : 'Movies'} · ${periodText(collection)}`}
        title={collection.heading}
      />

      <div className="seo-intro">
        {copy.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      <div className="section-toolbar">
        <h2>{collection.heading}</h2>
        <span className="results-meta-inline">
          {visibleTotal ? `${stats.count} of ${visibleTotal.toLocaleString()} titles` : 'Ranked for you'}
        </span>
      </div>

      {result.isLoading ? (
        <LoadingGrid />
      ) : result.isError ? (
        <QueryError retry={result.refetch} />
      ) : (
        <PosterGrid
          items={items}
          className="category-grid"
          emptyTitle="No titles in this collection yet"
          emptyCopy="Try another year or browse the full category instead."
        />
      )}

      {result.data && totalPages > 1 ? (
        <p className="collection-note">
          Showing the first {items.length} of {visibleTotal.toLocaleString()} titles in this collection. Open the{' '}
          <Link to={`/genre/${collection.genreSlug}`}>full {collection.display.toLowerCase()} category</Link> to browse the rest.
        </p>
      ) : null}

      {copy.sections.map((section) => (
        <section className="seo-section" key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </section>
      ))}

      {copy.faqs.length ? (
        <section className="seo-faq">
          <h2>Questions about {collection.label}</h2>
          <dl>
            {copy.faqs.map((faq) => (
              <div key={faq.question}>
                <dt>{faq.question}</dt>
                <dd>{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <RelatedLinks title="More collections" links={links} />
      <div className="text-link-row">
        <Link className="link-chip" to="/collections">
          All collections
        </Link>
        <Link className="link-chip" to="/guides">
          Streaming guides
        </Link>
      </div>
    </div>
  );
}
