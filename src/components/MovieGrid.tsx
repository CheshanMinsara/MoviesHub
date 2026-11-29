import { MovieCard } from './MovieCard';
import { Movie } from '@/lib/tmdb';
import { MovieCardSkeleton } from './MovieCardSkeleton';

interface MovieGridProps {
  movies: Movie[];
  isLoading?: boolean;
  mediaType?: 'movie' | 'tv';
}

export const MovieGrid = ({ movies, isLoading, mediaType }: MovieGridProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1400px]:grid-cols-7 gap-[clamp(0.75rem,1.25vw,1rem)] pt-2">
        {Array.from({ length: 14 }).map((_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="text-center py-20 glass rounded-2xl">
        <p className="text-lg font-medium text-white/75">No titles found</p>
        <p className="text-sm text-white/45 mt-1">Try adjusting your filters or search terms.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1400px]:grid-cols-7 gap-[clamp(0.75rem,1.25vw,1rem)] pt-2">
      {movies.map((movie, index) => (
        <MovieCard key={`${movie.id}-${index}`} movie={movie} index={index} mediaType={mediaType} />
      ))}
    </div>
  );
};
