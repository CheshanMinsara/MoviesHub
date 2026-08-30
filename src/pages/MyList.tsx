import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { useMyList } from '@/hooks/use-my-list';
import { Bookmark, Loader2 } from 'lucide-react';
import { Movie } from '@/lib/tmdb';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

const MyList = () => {
  const { items } = useMyList();
  const { user, signIn, isSigningIn } = useAuth();


  // Group by media type so MovieCard renders the right route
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
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-16">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 rounded-xl gradient-brand flex items-center justify-center shadow-glow">
            <Bookmark className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-white">My List</h1>
            <p className="text-sm text-muted-foreground">
              {items.length} saved {items.length === 1 ? 'title' : 'titles'}
            </p>
          </div>
        </div>

        {!user ? (
          <div className="text-center py-20 border border-dashed border-border rounded-2xl">
            <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Sign in to sync your list</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              You need to be signed in to save and access your list across devices.
            </p>
            <Button onClick={signIn} disabled={isSigningIn} className="gradient-brand text-white border-0 gap-2">
              {isSigningIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSigningIn ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded-2xl">
            <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Your list is empty</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Tap the <span className="text-primary font-semibold">+</span> button on any movie or
              show to save it here for later.
            </p>
            <Link to="/">
              <Button className="gradient-brand text-white border-0">Browse Now</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {movies.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-4 text-white">Movies</h2>
                <MovieGrid movies={movies} mediaType="movie" />
              </section>
            )}
            {tv.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-4 text-white">TV Shows</h2>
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
