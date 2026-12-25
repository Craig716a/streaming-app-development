import { Link } from 'react-router-dom';
import Seo, { siteUrl } from '@/components/Seo';
import Breadcrumbs from '@/components/stream/Breadcrumbs';
import PageHeading from '@/components/stream/PageHeading';
import RelatedLinks from '@/components/stream/RelatedLinks';
import { GENRES, GUIDES } from '@/lib/seo/catalog';
import { guidesHubHead } from '@/lib/seo/head';

export default function GuidesHub() {
  const genreLinks = GENRES.map((genre) => ({ to: `/genre/${genre.slug}`, label: genre.heading }));
  const collectionLinks = [
    { to: '/collections', label: 'All collections by genre and year' },
    { to: '/categories', label: 'Browse the full catalogue' },
    { to: '/streaming', label: 'Streaming services by region' },
  ];

  return (
    <div className="page-wrap hub-page">
      <Seo page={guidesHubHead(siteUrl())} />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Guides' },
        ]}
      />
      <PageHeading eyebrow="Discovery guides" title="Guides for finding something to watch" />

      <div className="seo-intro">
        <p>
          These guides turn a vague mood into a shortlist. Each one explains what to look for in a genre or format, then lists
          titles from the catalogue you can open straight away — with synopsis, cast, seasons and the streaming providers
          recorded for your region.
        </p>
        <p>
          Start with the general guide if you are stuck, or jump to a genre explainer when you already know the direction you
          want. Every guide links to its genre page, the collections built around it and related guides.
        </p>
      </div>

      <section className="seo-section hub-list">
        <h2>All guides</h2>
        <ul className="hub-card-grid">
          {GUIDES.map((guide) => (
            <li key={guide.slug} className="hub-card">
              <h3>
                <Link to={`/guides/${guide.slug}`}>{guide.heading}</Link>
              </h3>
              <p>{guide.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="seo-section">
        <h2>Browse by genre</h2>
        <ul className="link-chip-row">
          {genreLinks.slice(0, 8).map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="link-chip">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <RelatedLinks title="Keep exploring" links={collectionLinks} />
    </div>
  );
}
