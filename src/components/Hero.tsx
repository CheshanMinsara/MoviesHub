import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Info,
  Plus,
  Check,
  Star,
  Calendar,
  TrendingUp,
  Clapperboard,
  Tag,
  Film,
  Tv,
} from 'lucide-react';
import { toast } from 'sonner';
import { Movie, tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { useMyList } from '@/hooks/use-my-list';
import { getAverageColor } from '@/lib/colors';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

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
  const [isPaused, setIsPaused] = useState(false);
  const [ambientRgb, setAmbientRgb] = useState<[number, number, number] | null>(null);
  const [logosById, setLogosById] = useState<Record<number, string | null>>({});
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loadingTrailer, setLoadingTrailer] = useState(false);
  const { isInList, toggle } = useMyList();

  useEffect(() => {
    let cancelled = false;
    const fetchHeroContent = async () => {
      try {
        const trendingToday = await tmdb.getTrending('all', 'day');
        const heroSlides = trendingToday.slice(0, 6) as HeroMovie[];
        if (cancelled) return;
        setMovies(heroSlides);

        const logoResults = await Promise.allSettled(
          heroSlides.map(async (item) => {
            const mediaType = (item.media_type === 'tv' ? 'tv' : 'movie') as 'movie' | 'tv';
            const images = await tmdb.getImages(mediaType, item.id);
            const logos = images.logos || [];
            const preferredLogo =
              logos.find((l) => l.iso_639_1 === 'en') ||
              logos.find((l) => !l.iso_639_1) ||
              logos[0];
            return { id: item.id, path: preferredLogo ? preferredLogo.file_path : null };
          }),
        );

        if (cancelled) return;
        const logoMap: Record<number, string | null> = {};
        logoResults.forEach((res) => {
          if (res.status === 'fulfilled') {
            logoMap[res.value.id] = res.value.path;
          }
        });
        setLogosById(logoMap);
      } catch (error) {
        console.error('Error fetching hero content:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchHeroContent();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentMovie = movies[currentIndex];

  // Extract ambient glow color for active hero backdrop
  useEffect(() => {
    if (!currentMovie?.backdrop_path) {
      setAmbientRgb(null);
      return;
    }
    let cancelled = false;
    getAverageColor(tmdb.getBackdropUrl(currentMovie.backdrop_path)).then((rgb) => {
      if (!cancelled) setAmbientRgb(rgb);
    });
    return () => {
      cancelled = true;
    };
  }, [currentMovie?.backdrop_path]);

  // Auto-advance timer (pauses cleanly when paused or trailer dialog is open)
  useEffect(() => {
    if (movies.length === 0 || isPaused || trailerKey) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [movies.length, isPaused, trailerKey, currentIndex]);

  const handleOpenTrailer = useCallback(async () => {
    if (!currentMovie) return;
    const mediaType = (currentMovie.media_type === 'tv' ? 'tv' : 'movie') as 'movie' | 'tv';
    setLoadingTrailer(true);
    try {
      const videos = await tmdb.getVideos(mediaType, currentMovie.id);
      const trailer =
        videos
          .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
          .sort((a, b) => Number(b.official) - Number(a.official))[0] ||
        videos.find((v) => v.site === 'YouTube');

      if (trailer?.key) {
        setTrailerKey(trailer.key);
      } else {
        toast('Trailer unavailable', {
          description: 'No official YouTube trailer found for this title.',
        });
      }
    } catch {
      toast('Could not load trailer', {
        description: 'Please try again in a moment.',
      });
    } finally {
      setLoadingTrailer(false);
    }
  }, [currentMovie]);

  if (isLoading || movies.length === 0 || !currentMovie) {
    return (
      <section className="hero-stage h-[86vh] min-h-[580px] md:h-[90vh] max-h-[900px] bg-black">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-950/60 to-black animate-pulse" />
      </section>
    );
  }

  const title = currentMovie.title || currentMovie.name || '';
  const slug = slugify(title);
  const mediaType = (currentMovie.media_type === 'tv' ? 'tv' : 'movie') as 'movie' | 'tv';
  const genres = (currentMovie.genre_ids || [])
    .slice(0, 3)
    .map((id) => GENRE_MAP[id])
    .filter(Boolean);
  const year = (currentMovie.release_date || currentMovie.first_air_date || '').slice(0, 4);
  const detailHref = `/${mediaType}/${currentMovie.id}/${slug}`;
  const playHref = `${detailHref}?play=1`;
  const inList = isInList(currentMovie.id, mediaType);

  const handleListToggle = () => {
    const added = toggle(currentMovie, mediaType);
    toast(added ? 'Added to My List ✓' : 'Removed from My List', {
      description: title,
    });
  };

  const ambientStyle = ambientRgb
    ? {
        background: `radial-gradient(ellipse 85% 65% at 62% 22%, rgba(${ambientRgb[0]}, ${ambientRgb[1]}, ${ambientRgb[2]}, 0.34), transparent 72%)`,
      }
    : undefined;

  return (
    <section
      className="hero-stage grain relative h-[86vh] min-h-[600px] md:h-[92vh] max-h-[920px] bg-black"
      aria-roledescription="carousel"
      aria-label="Featured titles"
    >
      {/* Dynamic Ambient Backdrop Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-all duration-1000"
        style={ambientStyle}
      />

      {/* Full-bleed Backdrop Artwork */}
      <div key={currentMovie.id} className="absolute inset-0 animate-fade-in-up">
        <img
          src={tmdb.getBackdropUrl(currentMovie.backdrop_path)}
          alt={title}
          className="h-full w-full object-cover object-[center_20%] opacity-90"
          fetchpriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Flicx Scrim Layers */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* Foreground Copy & Capsules */}
      <div className="shell gutter relative z-[5] flex h-full items-end justify-between gap-10 pb-8 md:pb-[clamp(2.5rem,7vh,5rem)]">
        <div className="hero-copy w-full min-w-0 md:max-w-[min(42rem,60%)]">
          <div
            key={`copy-${currentMovie.id}`}
            className="flex flex-col items-center text-center md:items-start md:text-left animate-fade-in-up"
          >
            {logosById[currentMovie.id] ? (
              <div className="mb-1">
                <h1 className="sr-only">{title}</h1>
                <img
                  src={tmdb.getImageUrl(logosById[currentMovie.id] as string, 'w780')}
                  alt={title}
                  className="max-h-[76px] sm:max-h-[96px] md:max-h-[118px] max-w-[min(82vw,440px)] w-auto object-contain object-center md:object-left drop-shadow-[0_10px_28px_rgba(0,0,0,0.88)]"
                  fetchpriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-extrabold leading-[1.03] tracking-tight text-white text-shadow-hero text-balance">
                {title}
              </h1>
            )}

            {/* Flicx Fact Strip */}
            <ul className="facts mt-4 justify-center md:mt-5 md:justify-start">
              <li className="fact fact-lead">
                <TrendingUp className="fact-icon" aria-hidden="true" />
                <span>Trending today</span>
              </li>

              {currentMovie.vote_average > 0 && (
                <li className="fact text-white font-semibold">
                  <Star className="fact-icon text-amber-400 fill-amber-400" aria-hidden="true" />
                  <span>{currentMovie.vote_average.toFixed(1)}</span>
                </li>
              )}

              {year && (
                <li className="fact">
                  <Calendar className="fact-icon" aria-hidden="true" />
                  <span>{year}</span>
                </li>
              )}

              <li className="fact-badge">
                {mediaType === 'tv' ? (
                  <span className="inline-flex items-center gap-1">
                    <Tv className="h-3 w-3" aria-hidden="true" />
                    TV
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Film className="h-3 w-3" aria-hidden="true" />
                    HD
                  </span>
                )}
              </li>

              {genres.length > 0 && (
                <li className="fact">
                  <Tag className="fact-icon" aria-hidden="true" />
                  <span className="flex items-center gap-2">
                    {genres.map((genre, idx) => (
                      <span key={genre} className="flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="size-[3px] rounded-full bg-white/35" />
                        )}
                        <span className="fact-link">{genre}</span>
                      </span>
                    ))}
                  </span>
                </li>
              )}
            </ul>

            <p className="hero-overview line-clamp-3">{currentMovie.overview}</p>

            {/* Twin Glass Capsules */}
            <div className="hero-actions justify-center md:justify-start">
              <div role="group" aria-label="Watch and trailer" className="capsule">
                <Link to={playHref} className="capsule-btn capsule-btn-text capsule-btn-lit">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </Link>
                <button
                  type="button"
                  onClick={handleOpenTrailer}
                  disabled={loadingTrailer}
                  className="capsule-btn capsule-btn-text"
                >
                  <Clapperboard className="h-4 w-4" aria-hidden="true" />
                  <span className="max-[340px]:sr-only">
                    {loadingTrailer ? 'Loading...' : 'Trailer'}
                  </span>
                </button>
              </div>

              <div role="group" aria-label="Details and watchlist" className="capsule">
                <Link
                  to={detailHref}
                  aria-label={`Details: ${title}`}
                  title="Details"
                  className="capsule-btn"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleListToggle}
                  aria-pressed={inList}
                  aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
                  title={inList ? 'In My List' : 'Add to My List'}
                  className="capsule-btn"
                >
                  {inList ? (
                    <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile/Tablet Slideshow Switch Capsule */}
            <div className="mt-4 flex justify-center md:justify-start lg:hidden">
              <div role="group" aria-label="Featured slideshow controls" className="capsule capsule-sm hero-switch">
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  aria-pressed={isPaused}
                  className="capsule-btn"
                >
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  )}
                </button>
                <div className="hero-switch-bars">
                  {movies.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-current={idx === currentIndex ? 'true' : undefined}
                      aria-label={`Slide ${idx + 1}: ${m.title || m.name}`}
                      className="hero-switch-bar"
                    >
                      <span>
                        {idx === currentIndex && (
                          <span
                            key={`m-bar-${currentIndex}-${m.id}`}
                            className={`hero-switch-fill hero-clock ${isPaused || trailerKey ? 'is-paused' : ''}`}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Slideshow Switch Capsule */}
        <div className="hidden shrink-0 lg:flex">
          <div role="group" aria-label="Featured slideshow controls" className="capsule capsule-sm hero-switch">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              aria-pressed={isPaused}
              className="capsule-btn"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Pause className="h-3.5 w-3.5 fill-current" />
              )}
            </button>
            <div className="hero-switch-bars">
              {movies.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-current={idx === currentIndex ? 'true' : undefined}
                  aria-label={`Slide ${idx + 1}: ${m.title || m.name}`}
                  className="hero-switch-bar"
                >
                  <span>
                    {idx === currentIndex && (
                      <span
                        key={`d-bar-${currentIndex}-${m.id}`}
                        className={`hero-switch-fill hero-clock ${isPaused || trailerKey ? 'is-paused' : ''}`}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inline Trailer Modal */}
      <Dialog open={!!trailerKey} onOpenChange={(open) => !open && setTrailerKey(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black border border-white/15 overflow-hidden rounded-2xl">
          <DialogTitle className="sr-only">{title} Trailer</DialogTitle>
          {trailerKey && (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                title={`${title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
