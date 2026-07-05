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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 pt-2">
        {Array.from({ length: 10 }).map((_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-muted-foreground">No results found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 pt-2">
      {movies.map((movie, index) => (
        <MovieCard key={`${movie.id}-${index}`} movie={movie} index={index} mediaType={mediaType} />
      ))}
    </div>
  );
};
