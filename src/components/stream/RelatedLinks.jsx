import { Link } from 'react-router-dom';

export default function RelatedLinks({ title, links = [] }) {
  if (links.length === 0) return null;
  return (
    <section className="related-links">
      <div className="section-toolbar">
        <h2>{title}</h2>
      </div>
      <ul className="link-chip-row">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="link-chip">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
