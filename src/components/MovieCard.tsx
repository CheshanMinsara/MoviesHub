import { Link } from 'react-router-dom';
import { Star, Play, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Movie, tmdb } from '@/lib/tmdb';
import { slugify} from '@/lib/utils';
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
        <div className="group relative overflow-hidden transition-smooth">
          <div className="aspect-[2/3] relative overflow-hidden rounded-xl shadow-card ring-1 ring-white/5 group-hover:ring-primary/50 transition-smooth mb-2">
            <img
              src={tmdb.getPosterUrl(movie.poster_path)}
              alt={title}
              loading={isPriority ? 'eager' : 'lazy'}
              fetchpriority={isPriority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-smooth group-hover:scale-[1.08]"
            />
            
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-smooth" />
            
            {/* Center play */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth pointer-events-none z-10">
              <div className="gradient-brand backdrop-blur-sm rounded-full p-4 shadow-glow transition-transform group-hover:scale-110 group-hover:animate-glow-pulse">
                <Play className="h-8 w-8 text-white fill-white" />
              </div>
            </div>

            {/* Add to list */}
            <button
              onClick={handleAdd}
              aria-label={inList ? 'Remove from My List' : 'Add to My List'}
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth hover:bg-primary hover:border-primary hover:scale-110 z-10"
            >
              {inList ? (
                <Check className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
            </button>

            {/* Rating badge - hidden on hover, replaced by actions */}
            <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-md px-1.5 py-0.5 group-hover:opacity-0 transition-smooth z-10">
              <Star className="h-3 w-3 text-accent fill-accent" />
              <span className="text-xs font-bold text-white">{movie.vote_average.toFixed(1)}</span>
            </div>

            {/* Bottom info on hover - cinejoy style just relies on the title below usually, but let's keep a subtle gradient */}
          </div>

          {/* Clean label below card */}
          <div className="px-1">
            <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-smooth">{title}</h3>
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-muted-foreground">{year}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground border border-border px-1.5 rounded-sm">
                {mediaType === 'tv' ? 'TV' : 'MOVIE'}
              </span>
            </div>
            { (movie as Movie & { lastSeason?: number; lastEpisode?: number }).lastSeason && (movie as Movie & { lastSeason?: number; lastEpisode?: number }).lastEpisode && (
              <p className="text-xs font-medium text-accent mt-1">
                S{(movie as Movie & { lastSeason?: number; lastEpisode?: number }).lastSeason} E{(movie as Movie & { lastSeason?: number; lastEpisode?: number }).lastEpisode}
              </p>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};
