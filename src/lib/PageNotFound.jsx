import { Link } from 'react-router-dom';
import Seo, { siteUrl } from '@/components/Seo';
import { notFoundHead } from '@/lib/seo/head';

export default function PageNotFound() {
  return (
    <div className="page-wrap not-found-page">
      <Seo page={notFoundHead(siteUrl())} />
      <span className="eyebrow">Error 404</span>
      <h1>This page is not in the catalogue</h1>
      <p className="muted">The link may be out of date, or the title may have left the catalogue. These pages are a good place to pick up again:</p>
      <div className="text-link-row">
        <Link className="link-chip" to="/">
          Home
        </Link>
        <Link className="link-chip" to="/categories">
          Browse categories
        </Link>
        <Link className="link-chip" to="/collections">
          Collections
        </Link>
        <Link className="link-chip" to="/guides">
          Guides
        </Link>
        <Link className="link-chip" to="/streaming">
          Streaming services
        </Link>
      </div>
    </div>
  );
}
