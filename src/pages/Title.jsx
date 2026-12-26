import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bookmark, CircleHelp, Share2 } from 'lucide-react';
import Seo, { siteUrl } from '@/components/Seo';
import Breadcrumbs from '@/components/stream/Breadcrumbs';
import LoadingGrid from '@/components/stream/LoadingGrid';
import QueryError from '@/components/stream/QueryError';
import EmptyState from '@/components/stream/EmptyState';
import PosterCard from '@/components/stream/PosterCard';
import TitlePlayer from '@/components/stream/TitlePlayer';
import EpisodePicker from '@/components/stream/EpisodePicker';
import TitleProviders from '@/components/stream/TitleProviders';
import CastRow from '@/components/stream/CastRow';
import RelatedLinks from '@/components/stream/RelatedLinks';
import { useRecommendations, useSeason, useTitle, useTitleProviders } from '@/hooks/useTmdb';
import useLocalData from '@/hooks/useLocalData';
import useWatchProgress from '@/hooks/useWatchProgress';
import { initialProviderRegion, yearOf } from '@/lib/media';
import { collectionsForTitle } from '@/lib/seo/collections';
import { notFoundHead, titleHead } from '@/lib/seo/head';

const toCard = (title) => ({
  id: title.id,
  mediaType: title.mediaType,
  title: title.title,
  overview: title.overview,
  posterPath: title.posterPath,
  backdropPath: title.backdropPath,
  voteAverage: title.voteAverage,
  releaseDate: title.releaseDate,
  genreIds: (title.genres || []).map((genre) => genre.id),
  originalLanguage: title.originalLanguage || '',
});

export default function Title() {
  const params = useParams();
  const mediaType = params.mediaType === 'tv' ? 'tv' : 'movie';
  const id = Number(params.id);
  const validId = Number.isInteger(id) && id > 0;
  const navigate = useNavigate();

  const [seasonNumber, setSeasonNumber] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [track, setTrack] = useState('cinesrc');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [regionCode, setRegionCode] = useState(initialProviderRegion);

  const details = useTitle(mediaType, id, { enabled: validId });
  const title = details.data;
  const firstSeason = title?.seasons?.find((season) => season.seasonNumber > 0)?.seasonNumber || 1;
  const selectedSeason = title?.seasons?.some((season) => season.seasonNumber === seasonNumber) ? seasonNumber : firstSeason;

  const season = useSeason('tv', id, selectedSeason, { enabled: mediaType === 'tv' && validId });
  const providers = useTitleProviders(mediaType, id, { enabled: validId });
  const recommendations = useRecommendations(mediaType, id, { enabled: validId });
  const { favorites, toggleFavorite, addHistory } = useLocalData();
  const { progress } = useWatchProgress(mediaType, id);

  useEffect(() => {
    if (!progress) return;
    if (mediaType === 'tv') {
      if (progress.seasonNumber) setSeasonNumber(progress.seasonNumber);
      if (progress.episodeNumber) setSelectedEpisode(progress.episodeNumber);
    }
  }, [mediaType, progress?.seasonNumber, progress?.episodeNumber]);

  useEffect(() => {
    if (!title) return;
    addHistory(toCard(title));
  }, [title?.id, mediaType]);

  if (!validId) {
    return (
      <div className="page-wrap">
        <Seo page={notFoundHead(siteUrl())} />
        <EmptyState title="Title unavailable" copy="This title link is not valid." />
        <div className="text-link-row">
          <Link className="link-chip" to="/categories">
            Browse all categories
          </Link>
        </div>
      </div>
    );
  }

  if (details.isLoading) {
    return (
      <div className="title-page title-loading">
        <div className="hero-skeleton" />
        <div className="page-wrap">
          <LoadingGrid count={6} />
        </div>
      </div>
    );
  }

  if (details.isError || !title) {
    return (
      <div className="page-wrap">
        <Seo page={notFoundHead(siteUrl())} />
        <QueryError retry={details.refetch} />
      </div>
    );
  }

  const favorite = favorites.some((item) => item.id === title.id && item.mediaType === title.mediaType);
  const activePlayer = track;
  const play = (episodeNumber = selectedEpisode) =>
    navigate(`/player/${mediaType}/${id}/${selectedSeason}/${episodeNumber}?player=${activePlayer}`);
  const regionList = providers.data || [];
  const activeRegion = regionList.some((region) => region.iso3166_1 === regionCode)
    ? regionCode
    : regionList[0]?.iso3166_1 || regionCode;
  const genreNames = (title.genres || []).map((genre) => genre.name).filter(Boolean);
  const relatedLinks = collectionsForTitle({
    mediaType,
    genreIds: (title.genres || []).map((genre) => genre.id),
    originalLanguage: title.originalLanguage || '',
    releaseDate: title.releaseDate || '',
  });
  const year = yearOf(title.releaseDate);
  const fallbackSynopsis = `${title.title}${year ? ` (${year})` : ''} is a ${mediaType === 'tv' ? 'series' : 'film'}${
    genreNames.length ? ` in ${genreNames.join(', ')}` : ''
  }. A synopsis has not been published for it yet — check the streaming providers below for where to watch.`;

  const shareTitle = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: title.title, text: `Where to watch ${title.title} on RebelStream`, url });
      else await navigator.clipboard.writeText(url);
    } catch {
      /* share sheet dismissed */
    }
  };

  return (
    <div className="title-page title-detail-page">
      <Seo page={titleHead(title, siteUrl())} />

      <TitlePlayer mediaType={mediaType} id={id} seasonNumber={selectedSeason} episodeNumber={selectedEpisode} player={activePlayer} />

      <div className="title-detail-body">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: mediaType === 'tv' ? 'TV Shows' : 'Movies', to: `/genre/${mediaType === 'tv' ? 'tv-shows' : 'movies'}` },
            { label: title.title },
          ]}
        />
        <div className="title-intro-label">
          <span>{mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}</span>
        </div>
        <h1 className="title-detail-name">{title.title}</h1>
        <p className="title-detail-meta">
          {year} <i /> {genreNames.join(' / ') || (mediaType === 'tv' ? 'Series' : 'Movie')}
          {title.voteAverage ? (
            <>
              <i /> TMDb {title.voteAverage.toFixed(1)}
            </>
          ) : null}
        </p>

        <div className="title-quick-actions">
          <button type="button" className={favorite ? 'quick-action selected' : 'quick-action'} onClick={() => toggleFavorite(toCard(title))}>
            <Bookmark size={19} fill={favorite ? 'currentColor' : 'none'} />
            <span>Favorite</span>
          </button>
          <button type="button" className="quick-action" onClick={() => setFeedbackOpen((open) => !open)}>
            <CircleHelp size={19} />
            <span>Feedback</span>
          </button>
          <button type="button" className="quick-action" onClick={shareTitle}>
            <Share2 size={19} />
            <span>Share</span>
          </button>
        </div>

        {feedbackOpen ? (
          <form
            className="title-feedback"
            onSubmit={(event) => {
              event.preventDefault();
              if (!feedback.trim()) return;
              setFeedbackSent(true);
              setFeedback('');
            }}
          >
            <textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Tell us what you think…" aria-label="Title feedback" />
            <button type="submit" className="button-secondary">
              {feedbackSent ? 'Sent' : 'Send feedback'}
            </button>
          </form>
        ) : null}

        <div className="audio-track-row">
          <span>Servers</span>
          <div className="track-switch">
            {[
              { value: 'cinesrc', label: 'Server 1' },
              { value: 'vidspeed', label: 'Server 2' },
              { value: 'vidspark', label: 'Server 3' },
            ].map(({ value, label }) => (
              <button key={value} type="button" className={track === value ? 'selected' : ''} onClick={() => setTrack(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <section className="title-synopsis">
          <h2>Synopsis</h2>
          <p>{title.overview || fallbackSynopsis}</p>
          <dl className="title-facts">
            <div>
              <dt>Release year</dt>
              <dd>{year !== '—' ? year : 'Announced'}</dd>
            </div>
            {genreNames.length ? (
              <div>
                <dt>Genres</dt>
                <dd>{genreNames.join(', ')}</dd>
              </div>
            ) : null}
            {mediaType === 'tv' && title.numberOfSeasons ? (
              <div>
                <dt>Seasons</dt>
                <dd>{title.numberOfSeasons}</dd>
              </div>
            ) : null}
            {mediaType === 'tv' && title.numberOfEpisodes ? (
              <div>
                <dt>Episodes</dt>
                <dd>{title.numberOfEpisodes}</dd>
              </div>
            ) : null}
            {title.runtime ? (
              <div>
                <dt>Runtime</dt>
                <dd>{title.runtime} min</dd>
              </div>
            ) : null}
            {title.status ? (
              <div>
                <dt>Status</dt>
                <dd>{title.status}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        {mediaType === 'tv' ? (
          <EpisodePicker
            seasons={title.seasons || []}
            season={season}
            seasonNumber={selectedSeason}
            onSeasonChange={(value) => {
              setSeasonNumber(value);
              setSelectedEpisode(1);
            }}
            selectedEpisode={selectedEpisode}
            onSelectEpisode={setSelectedEpisode}
            onPlay={play}
          />
        ) : null}

        <TitleProviders regions={providers.data} loading={providers.isLoading} regionCode={activeRegion} onRegionChange={setRegionCode} />

        <CastRow cast={title.cast} />

        <section className="similar-section title-more-like">
          <div className="section-toolbar">
            <h2>More Like This</h2>
          </div>
          {recommendations.isLoading ? (
            <LoadingGrid count={6} />
          ) : recommendations.isError ? (
            <QueryError retry={recommendations.refetch} />
          ) : (
            <div className="horizontal-posters title-similar-row">
              {(recommendations.data?.results || [])
                .filter((item) => !(item.id === id && item.mediaType === mediaType))
                .slice(0, 8)
                .map((item) => (
                  <PosterCard key={`${item.mediaType}-${item.id}`} item={item} />
                ))}
            </div>
          )}
        </section>

        <RelatedLinks title="Browse related pages" links={relatedLinks} />
      </div>
    </div>
  );
}
