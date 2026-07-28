import { Link } from 'react-router-dom';
import { Star, Play, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Movie, tmdb } from '@/lib/tmdb';
import { slugify, getQualityTag } from '@/lib/utils';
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
  
  const year = releaseDate ? new Date(releaseDate).getFullYear() : 'N/A';
  const slug = slugify(title);
  const quality = getQualityTag(releaseDate, mediaType);
  const isPriority = index < 6;
  const delay = Math.min(index, 8) * 0.04;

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

  return (
    <div
      className="opacity-0 animate-fade-in-up"
      style={{ animationDelay: `${delay}s` }}
    >
      <Link to={`/${mediaType}/${movie.id}/${slug}`} className="block">
        <div className="group relative overflow-hidden rounded-xl shadow-card transition-smooth hover:scale-[1.03] hover:shadow-glow hover:shadow-primary/30 hover:ring-1 hover:ring-primary/50">
          <div className="aspect-[2/3] relative overflow-hidden bg-muted">
            <img
              src={tmdb.getPosterUrl(movie.poster_path)}
              alt={title}
              loading={isPriority ? 'eager' : 'lazy'}
              fetchpriority={isPriority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-smooth group-hover:scale-[1.08]"
            />
            {/* Quality Badge */}
            {quality === 'CAM' && (
              <div className="absolute top-2 left-2 z-10">
                <span className="px-2 py-1 text-[10px] font-bold rounded shadow-sm bg-destructive/90 text-destructive-foreground">
                  CAM
                </span>
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-smooth" />
            
            {/* Center play */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth pointer-events-none">
              <div className="gradient-brand backdrop-blur-sm rounded-full p-4 shadow-glow transition-transform group-hover:scale-110">
                <Play className="h-8 w-8 text-white fill-white" />
              </div>
            </div>

            {/* Add to list */}
            <button
              onClick={handleAdd}
              aria-label={inList ? 'Remove from My List' : 'Add to My List'}
              className="absolute top-10 left-2 h-9 w-9 rounded-full bg-black/70 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth hover:bg-primary hover:border-primary hover:scale-110"
            >
              {inList ? (
                <Check className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
            </button>

            {/* Rating badge */}
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/80 backdrop-blur-sm rounded-full px-2 py-1">
              <Star className="h-3 w-3 text-accent fill-accent" />
              <span className="text-xs font-semibold text-white">{movie.vote_average.toFixed(1)}</span>
            </div>

            {/* Bottom info on hover */}
            <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-smooth">
              <h3 className="font-bold text-sm text-white line-clamp-2 mb-1 text-shadow-hero">{title}</h3>
              <p className="text-xs text-gray-300">{year} • {mediaType === 'tv' ? 'TV' : 'Movie'}</p>
            </div>
          </div>

          {/* Default label below card */}
          <div className="p-3 bg-card">
            <h3 className="font-semibold text-sm line-clamp-1 mb-1">{title}</h3>
            { (movie as any).lastSeason && (movie as any).lastEpisode ? (
              <p className="text-xs font-medium text-primary mt-1">
                S{(movie as any).lastSeason} E{(movie as any).lastEpisode}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">{year}</p>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};
