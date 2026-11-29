import { useState, useEffect } from 'react';
import { Hero } from '@/components/Hero';
import { LatestTrailers } from '@/components/LatestTrailers';
import { MovieRow } from '@/components/MovieRow';
import { Navbar } from '@/components/Navbar';
import { Movie, tmdb } from '@/lib/tmdb';
import { DisplayAd, AutorelaxedAd } from '@/components/AdSense';

const getWatchHistory = () => {
  const history = localStorage.getItem('watchHistory');
  if (!history) return [];
  try {
    const items = JSON.parse(history);
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return items.filter((item: { lastWatched?: string }) => {
      if (!item.lastWatched) return true;
      return new Date(item.lastWatched).getTime() > thirtyDaysAgo;
    });
  } catch {
    return [];
  }
};

const Index = () => {
  const [continueWatching, setContinueWatching] = useState<Movie[]>([]);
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

        const history = getWatchHistory();
        if (history.length > 0) {
          const cwMovies = history.slice(0, 15).map((item: {
            id: number;
            title?: string;
            name?: string;
            poster_path?: string;
            vote_average?: number;
            media_type?: 'movie' | 'tv';
            lastSeason?: number;
            lastEpisode?: number;
          }) => ({
            id: item.id,
            title: item.title || item.name || '',
            name: item.name || item.title || '',
            poster_path: item.poster_path || '',
            backdrop_path: '',
            overview: '',
            vote_average: item.vote_average || 0,
            media_type: item.media_type,
            lastSeason: item.lastSeason,
            lastEpisode: item.lastEpisode,
          } as Movie));
          setContinueWatching(cwMovies);
        }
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
          {continueWatching.length > 0 && (
            <MovieRow
              title="Continue Watching"
              movies={continueWatching}
              isLoading={false}
              autoScroll={false}
            />
          )}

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
