import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { useMyList } from '@/hooks/use-my-list';
import { Bookmark, Play } from 'lucide-react';
import { Movie } from '@/lib/tmdb';
import { Link } from 'react-router-dom';

const MyList = () => {
  const { items } = useMyList();

  const movies: Movie[] = items
    .filter((i) => i.media_type === 'movie')
    .map((i) => ({
      id: i.id,
      title: i.title,
      overview: '',
      poster_path: i.poster_path,
      backdrop_path: i.backdrop_path || '',
      vote_average: i.vote_average,
      release_date: i.release_date,
      media_type: 'movie',
    }));

  const tv: Movie[] = items
    .filter((i) => i.media_type === 'tv')
    .map((i) => ({
      id: i.id,
      title: i.title,
      name: i.title,
      overview: '',
      poster_path: i.poster_path,
      backdrop_path: i.backdrop_path || '',
      vote_average: i.vote_average,
      first_air_date: i.first_air_date,
      media_type: 'tv',
    }));

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="shell gutter pt-28 pb-16">
        <div className="flex items-center gap-4 mb-10 opacity-0 animate-fade-in-up">
          <div className="h-12 w-12 rounded-2xl glass flex items-center justify-center text-amber-400">
            <Bookmark className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
              My List
            </h1>
            <p className="text-sm text-white/55 mt-0.5">
              {items.length} saved {items.length === 1 ? 'title' : 'titles'}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="glass rounded-3xl text-center py-20 px-6 max-w-2xl mx-auto">
            <div className="h-14 w-14 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center mx-auto mb-5 text-white/55">
              <Bookmark className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Your list is empty</h2>
            <p className="text-sm sm:text-base text-white/55 mb-7 max-w-md mx-auto">
              Tap the <span className="text-amber-400 font-semibold">+</span> button on any movie or
              series poster to save it here for quick access.
            </p>
            <Link to="/" className="capsule-btn capsule-btn-lit px-6">
              <Play className="h-4 w-4 fill-current" />
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {movies.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Movies</h2>
                  <span className="text-xs text-white/45 font-medium tabular-nums">
                    {movies.length} {movies.length === 1 ? 'title' : 'titles'}
                  </span>
                </div>
                <MovieGrid movies={movies} mediaType="movie" />
              </section>
            )}
            {tv.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">TV Shows</h2>
                  <span className="text-xs text-white/45 font-medium tabular-nums">
                    {tv.length} {tv.length === 1 ? 'title' : 'titles'}
                  </span>
                </div>
                <MovieGrid movies={tv} mediaType="tv" />
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyList;
