import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Movie, tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { useMyList } from '@/hooks/use-my-list';

interface MovieCardProps {
  movie: Movie;
  index?: number;
  mediaType?: 'movie' | 'tv';
}

export const MovieCard = ({ movie, index = 0, mediaType: overrideType }: MovieCardProps) => {
  const title = movie.title || movie.name || '';
  const releaseDate = movie.release_date || movie.first_air_date;
  const mediaType = (overrideType || movie.media_type || 'movie') as 'movie' | 'tv';

  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const slug = slugify(title);
  const isPriority = index < 6;
  const delay = Math.min(index, 8) * 0.035;

  const { isInList, toggle } = useMyList();
  const inList = isInList(movie.id, mediaType);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(movie, mediaType);
    toast(added ? 'Added to My List ✓' : 'Removed from My List', {
      description: title,
    });
  };

  const extendedMovie = movie as Movie & { lastSeason?: number; lastEpisode?: number };

  return (
    <div
      className="flicx-card group opacity-0 animate-fade-in-up"
      style={{ animationDelay: `${delay}s` }}
    >
      <Link to={`/${mediaType}/${movie.id}/${slug}`} aria-label={title} className="block">
        <div className="card-art card-poster">
          <span className="card-pic">
            <img
              src={tmdb.getPosterUrl(movie.poster_path)}
              alt={title}
              loading={isPriority ? 'eager' : 'lazy'}
              fetchpriority={isPriority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </span>

          {/* Continue Watching Episode Progress Badge */}
          {extendedMovie.lastSeason && extendedMovie.lastEpisode && (
            <span className="absolute bottom-2.5 left-2.5 z-10 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums transition-opacity duration-200 group-hover:opacity-0">
              S{extendedMovie.lastSeason} · E{extendedMovie.lastEpisode}
            </span>
          )}

          {/* Flicx Hover Scrim Overlay (.card-over) */}
          <span className="card-over">
            <span className="card-over-title">{title}</span>
            <span className="card-over-meta">
              <span>{mediaType === 'tv' ? 'TV Series' : 'Movie'}</span>
              {year && (
                <>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span>{year}</span>
                </>
              )}
              {movie.vote_average > 0 && (
                <>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span className="text-amber-400 font-semibold">
                    {movie.vote_average.toFixed(1)} ★
                  </span>
                </>
              )}
            </span>
          </span>
        </div>
      </Link>

      {/* Top-right circular Add to My List button (.cover-add) */}
      <button
        type="button"
        onClick={handleAdd}
        aria-pressed={inList}
        aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
        title={inList ? 'In My List' : 'Add to My List'}
        className="cover-add"
      >
        {inList ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
