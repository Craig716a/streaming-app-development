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
import { genresForSlugs, guideBySlug, guidesForSlugs } from '@/lib/seo/catalog';
import { guideHead, notFoundHead } from '@/lib/seo/head';

export default function Guide() {
  const { slug } = useParams();
  const guide = guideBySlug(slug);

  const result = useCatalog(
    guide ? { ...guide.filter, page: 1 } : { mediaType: 'movie' },
    { enabled: Boolean(guide) },
  );

  if (!guide) {
    return (
      <div className="page-wrap">
        <Seo page={notFoundHead(siteUrl())} />
        <EmptyState title="Guide unavailable" copy="This guide is not published yet." />
        <div className="text-link-row">
          <Link className="link-chip" to="/guides">
            All streaming guides
          </Link>
        </div>
      </div>
    );
  }

  const items = result.data?.results || [];
  const relatedGenres = genresForSlugs(guide.relatedGenres || []).map((genre) => ({
    to: `/genre/${genre.slug}`,
    label: genre.heading,
  }));
  const relatedGuides = guidesForSlugs(guide.relatedGuides || []).map((entry) => ({
    to: `/guides/${entry.slug}`,
    label: entry.heading,
  }));

  return (
    <div className="page-wrap guide-page">
      <Seo page={guideHead(guide, siteUrl(), items)} />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Guides', to: '/guides' },
          { label: guide.heading },
        ]}
      />
      <PageHeading eyebrow="Streaming guide" title={guide.heading} />

      <div className="seo-intro">
        {guide.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      {guide.sections.map((section) => (
        <section className="seo-section" key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </section>
      ))}


      <div className="section-toolbar">
        <h2>{guide.itemListName}</h2>
        <span className="results-meta-inline">Updated as the catalogue changes</span>
      </div>

      {result.isLoading ? (
        <LoadingGrid />
      ) : result.isError ? (
        <QueryError retry={result.refetch} />
      ) : (
        <PosterGrid items={items} className="category-grid" />
      )}

      <RelatedLinks title="Related categories" links={relatedGenres} />
      <RelatedLinks title="Keep reading" links={relatedGuides} />
      <div className="text-link-row">
        <Link className="link-chip" to="/guides">
          All streaming guides
        </Link>
        <Link className="link-chip" to="/collections">
          Browse collections
        </Link>
      </div>
    </div>
  );
}
