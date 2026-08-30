import { useState, useEffect } from 'react';
import { Play, Info, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Movie, tmdb } from '@/lib/tmdb';
import { Link } from 'react-router-dom';
import { slugify } from '@/lib/utils';

// Static fallback genre map (TMDB ids → names) for hero badges without an extra request
const GENRE_MAP: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance',
  878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
  10759: 'Action & Adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality',
  10765: 'Sci-Fi & Fantasy', 10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics',
};

interface HeroMovie extends Movie {
  genre_ids?: number[];
}

export const Hero = () => {
  const [movies, setMovies] = useState<HeroMovie[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHeroContent = async () => {
      try {
        const trendingToday = await tmdb.getTrending('all', 'day');
        setMovies(trendingToday.slice(0, 5) as HeroMovie[]);
      } catch (error) {
        console.error('Error fetching hero content:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHeroContent();
  }, []);

  useEffect(() => {
    if (movies.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [movies.length]);

  if (isLoading || movies.length === 0) {
    return <div className="h-[85vh] min-h-[600px] md:h-screen gradient-hero animate-pulse" />;
  }

  const currentMovie = movies[currentIndex];
  const title = currentMovie.title || currentMovie.name || '';
  const slug = slugify(title);
  const mediaType = currentMovie.media_type || 'movie';
  const genres = (currentMovie.genre_ids || []).slice(0, 3).map((id) => GENRE_MAP[id]).filter(Boolean);
  const detailHref = `/${mediaType}/${currentMovie.id}/${slug}`;

  return (
    <div className="relative h-[85vh] min-h-[600px] md:h-screen max-h-[900px] overflow-hidden -mt-16">
      <div key={currentMovie.id} className="absolute inset-0 opacity-0 animate-fade-in-up">
        <div className="absolute inset-0">
          <img
            src={tmdb.getBackdropUrl(currentMovie.backdrop_path)}
            alt={title}
            className="w-full h-full object-cover object-[center_20%]"
            fetchpriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          {/* L→R darkening for readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent w-full md:w-3/4" />
          {/* Bottom fade into page */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        </div>

        <div className="relative container mx-auto px-4 md:px-6 h-full flex flex-col justify-end md:justify-center pb-24 md:pb-0 pt-32 min-h-[min-content]">
          <div className="max-w-2xl space-y-5 opacity-0 animate-fade-in-up animation-delay-200 mt-auto md:mt-0">
            {/* Rating row */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
                <Star className="h-4 w-4 text-accent fill-accent" />
                <span className="text-sm font-bold text-white">
                  {currentMovie.vote_average.toFixed(1)}/10
                </span>
              </div>
              {genres.map((g) => (
                <span
                  key={g}
                  className="text-xs font-semibold uppercase tracking-wider bg-white/10 backdrop-blur-sm border border-white/15 text-white rounded-full px-3 py-1"
                >
                  {g}
                </span>
              ))}
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-[1.05] text-white text-shadow-hero opacity-0 animate-fade-in-up animation-delay-400">
              {title}
            </h1>

            <p className="text-base md:text-lg text-gray-300 line-clamp-3 max-w-xl opacity-0 animate-fade-in-up animation-delay-400">
              {currentMovie.overview}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 opacity-0 animate-fade-in-up animation-delay-400">
              <Link to={detailHref}>
                <Button
                  size="lg"
                  className="w-full sm:w-auto gap-2 gradient-brand text-white border-0 shadow-glow hover:brightness-110 hover:scale-[1.03] transition-all rounded-lg px-8 h-12 text-base font-bold"
                >
                  <Play className="h-5 w-5 fill-current" />
                  Watch Now
                </Button>
              </Link>
              <Link to={detailHref}>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto gap-2 bg-white/5 backdrop-blur-sm border-white/30 text-white hover:bg-white/15 hover:border-white rounded-lg px-8 h-12 text-base font-semibold"
                >
                  <Info className="h-5 w-5" />
                  More Info
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <div className="hidden md:flex absolute bottom-10 right-8 gap-2 z-10">
        <button
          onClick={() => setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length)}
          aria-label="Previous"
          className="h-11 w-11 rounded-full backdrop-glass border border-white/15 text-white hover:bg-primary hover:border-primary transition-all flex items-center justify-center"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => setCurrentIndex((prev) => (prev + 1) % movies.length)}
          aria-label="Next"
          className="h-11 w-11 rounded-full backdrop-glass border border-white/15 text-white hover:bg-primary hover:border-primary transition-all flex items-center justify-center"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Slide ${index + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              index === currentIndex ? 'w-10 bg-primary' : 'w-4 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
