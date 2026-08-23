import { useState, useEffect, useMemo } from 'react';
import { Hero } from '@/components/Hero';
import { LatestTrailers } from '@/components/LatestTrailers';
import { MovieRow } from '@/components/MovieRow';
import { Navbar } from '@/components/Navbar';
import { Movie, tmdb } from '@/lib/tmdb';
import { DisplayAd, AutorelaxedAd } from '@/components/AdSense';
import { useWatchHistory } from '@/hooks/use-watch-history';

const Index = () => {
  const { history: watchHistory } = useWatchHistory();
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const continueWatching = useMemo(() => {
    if (watchHistory.length > 0) {
      return watchHistory.slice(0, 15).map(item => ({
        id: item.id,
        title: item.title || item.name || '',
        name: item.name || item.title || '',
        poster_path: item.poster_path || '',
        backdrop_path: item.backdrop_path || '',
        overview: '',
        vote_average: item.vote_average || 0,
        media_type: item.media_type,
        lastSeason: item.lastSeason,
        lastEpisode: item.lastEpisode,
      } as Movie));
    }
    return [];
  }, [watchHistory]);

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
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />

      <div className="bg-gradient-to-b from-background via-background to-black">
        <div className="container mx-auto px-4 py-12 md:py-16 space-y-12 md:space-y-16">
          {continueWatching.length > 0 && (
            <MovieRow
              title="Continue Watching"
              icon="▶️"
              movies={continueWatching}
              isLoading={false}
              autoScroll={false}
            />
          )}
          <MovieRow
            title="Trending This Week"
            icon="🔥"
            movies={trendingMovies}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Top Rated"
            icon="⭐"
            movies={topRated}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <LatestTrailers />

          <DisplayAd className="my-4" />

          <MovieRow
            title="Now Playing"
            icon="🎬"
            movies={nowPlaying}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Upcoming"
            icon="📅"
            movies={upcoming}
            isLoading={isLoading}
            mediaType="movie"
            seeAllHref="/movies"
          />

          <MovieRow
            title="Popular TV Shows"
            icon="🎭"
            movies={trendingSeries}
            isLoading={isLoading}
            mediaType="tv"
            seeAllHref="/series"
          />

          <AutorelaxedAd className="mt-12" />
        </div>
      </div>
    </div>
  );
};

export default Index;
