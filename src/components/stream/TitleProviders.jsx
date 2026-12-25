import { ExternalLink } from 'lucide-react';
import { posterUrl } from '@/lib/media';

export default function TitleProviders({ regions, loading, regionCode, onRegionChange }) {
  const selected = (regions || []).find((region) => region.iso3166_1 === regionCode);
  const seen = new Set();
  const combined = selected
    ? [...selected.flatrate, ...selected.rent, ...selected.buy]
        .filter((provider) => {
          if (seen.has(provider.providerId)) return false;
          seen.add(provider.providerId);
          return true;
        })
        .slice(0, 8)
    : [];
  const link = selected?.link || '';
  const Tile = link ? 'a' : 'div';
  const linkProps = link ? { href: link, target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <section className="title-providers">
      <div className="title-provider-heading">
        <h2>Where to watch</h2>
        <label className="title-region-select">
          <span>Region</span>
          <select value={regionCode} onChange={(event) => onRegionChange(event.target.value)} aria-label="Select availability region">
            <option value="WW">Worldwide</option>
            {(regions || [])
              .filter((region) => region.iso3166_1 !== 'WW')
              .map((region) => (
                <option key={region.iso3166_1} value={region.iso3166_1}>
                  {region.iso3166_1}
                </option>
              ))}
          </select>
        </label>
      </div>
      <div className="provider-row">
        {combined.length ? (
          combined.map((provider) => (
            <Tile className="provider-tile provider-link" key={provider.providerId} {...linkProps}>
              {provider.logoPath ? <img src={posterUrl(provider.logoPath)} alt="" loading="lazy" /> : <span className="provider-initial">{provider.name.slice(0, 1)}</span>}
              <span>{provider.name}</span>
            </Tile>
          ))
        ) : (
          <p className="muted">
            {loading ? 'Loading availability…' : `No official provider listings for ${regionCode === 'WW' ? 'Worldwide' : regionCode}.`}
          </p>
        )}
      </div>
      {link ? (
        <a className="provider-watch-link" href={link} target="_blank" rel="noopener noreferrer">
          Compare all official options <ExternalLink size={13} aria-hidden="true" />
        </a>
      ) : (
        <p className="provider-watch-note">Availability comes from TMDb and opens on the official service.</p>
      )}
    </section>
  );
}
