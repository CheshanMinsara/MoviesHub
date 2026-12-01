import { useState, useEffect } from 'react';
import { Hero } from '@/components/Hero';
import { LatestTrailers } from '@/components/LatestTrailers';
import { MovieRow } from '@/components/MovieRow';
import { Navbar } from '@/components/Navbar';
import { Movie, tmdb } from '@/lib/tmdb';
import { DisplayAd, AutorelaxedAd } from '@/components/AdSense';

const Index = () => {
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const [movies, series, popularMovies, np, up] = await Promise.all([
          tmdb.getTrending('movie', 'week'),
          tmdb.getTrending('tv', 'week'),
          tmdb.getPopular('movie', 1),
          tmdb.getNowPlaying(),
          tmdb.getUpcoming(),
        ]);
        setTrendingMovies(movies);
        setTrendingSeries(series);
        setTopRated(
          [...popularMovies.results].sort((a, b) => b.vote_average - a.vote_average).slice(0, 18),
        );
        setNowPlaying(np);
        setUpcoming(up);
      } catch (error) {
        console.error('Error fetching content:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContent();
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <Hero />

      <main className="bg-black">
        <div className="shell gutter py-10 md:py-14 space-y-11 md:space-y-14">
          <MovieRow
            title="Trending This Week"
            movies={trendingMovies}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Top Rated"
            movies={topRated}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <LatestTrailers />

          <DisplayAd className="my-4" />

          <MovieRow
            title="Now Playing"
            movies={nowPlaying}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Upcoming"
            movies={upcoming}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Popular TV Shows"
            movies={trendingSeries}
            isLoading={isLoading}
            mediaType="tv"
            seeAllHref="/series"
          />

          <AutorelaxedAd className="mt-10" />
        </div>
      </main>
    </div>
  );
};

export default Index;
