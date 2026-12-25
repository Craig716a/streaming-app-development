import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Seo, { siteUrl } from '@/components/Seo';
import Breadcrumbs from '@/components/stream/Breadcrumbs';
import PageHeading from '@/components/stream/PageHeading';
import LoadingGrid from '@/components/stream/LoadingGrid';
import QueryError from '@/components/stream/QueryError';
import PosterGrid from '@/components/stream/PosterGrid';
import EmptyState from '@/components/stream/EmptyState';
import RelatedLinks from '@/components/stream/RelatedLinks';
import { useCatalog } from '@/hooks/useTmdb';
import { genreBySlug, genresForSlugs, guidesForGenre } from '@/lib/seo/catalog';
import { genreHead, notFoundHead } from '@/lib/seo/head';

export default function Genre() {
  const { slug } = useParams();
  const genre = genreBySlug(slug);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  const result = useCatalog(
    {
      mediaType: genre?.mediaType || 'movie',
      genreId: genre?.genreId || undefined,
      originalLanguage: genre?.originalLanguage || undefined,
      sortBy: genre?.sortBy || 'popularity.desc',
      page,
    },
    { enabled: Boolean(genre) },
  );

  if (!genre) {
    return (
      <div className="page-wrap">
        <Seo page={notFoundHead(siteUrl())} />
        <EmptyState title="Category unavailable" copy="This genre page is not part of the catalogue." />
        <div className="text-link-row">
          <a className="link-chip" href="/categories">
            Browse all categories
          </a>
        </div>
      </div>
    );
  }

  const relatedGenres = genresForSlugs(genre.related).map((entry) => ({ to: `/genre/${entry.slug}`, label: entry.heading }));
  const relatedGuides = guidesForGenre(genre).map((guide) => ({ to: `/guides/${guide.slug}`, label: guide.heading }));
  const totalPages = Math.min(result.data?.totalPages || 1, 500);

  return (
    <div className="page-wrap genre-page">
      <Seo page={genreHead(genre, siteUrl())} />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Categories', to: '/categories' },
          { label: genre.name },
        ]}
      />
      <PageHeading eyebrow={genre.mediaType === 'tv' ? 'TV & Series' : 'Movies'} title={genre.heading} />
      <div className="seo-intro">
        {genre.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      <div className="section-toolbar">
        <h2>{genre.itemListName}</h2>
        <span className="results-meta-inline">
          {result.data?.totalResults ? `${result.data.totalResults.toLocaleString()} titles` : 'Curated for you'}
        </span>
      </div>

      {result.isLoading ? (
        <LoadingGrid />
      ) : result.isError ? (
        <QueryError retry={result.refetch} />
      ) : (
        <PosterGrid items={result.data?.results || []} className="category-grid" />
      )}

      {result.data && totalPages > 1 ? (
        <div className="pagination">
          <button type="button" className="button-secondary" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
            <ChevronLeft size={16} /> Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button type="button" className="button-secondary" disabled={page >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>
            Next <ChevronRight size={16} />
          </button>
        </div>
      ) : null}

      <RelatedLinks title="Related categories" links={relatedGenres} />
      <RelatedLinks title="Guides for this category" links={relatedGuides} />
    </div>
  );
}
