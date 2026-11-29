import { useState, useEffect } from 'react';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { tmdb } from '@/lib/tmdb';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface TrailerItem {
  key: string;
  name: string;
  movieTitle: string;
  movieId: number;
  mediaType: 'movie';
}

export const LatestTrailers = () => {
  const [trailers, setTrailers] = useState<TrailerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTrailer, setActiveTrailer] = useState<string | null>(null);
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const upcoming = await tmdb.getUpcoming();
        const candidates = upcoming.slice(0, 8);

        const results = await Promise.allSettled(
          candidates.map(async (movie) => {
            const videos = await tmdb.getVideos('movie', movie.id);
            const trailer = videos
              .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
              .sort((a, b) => Number(b.official) - Number(a.official))[0];

            if (!trailer) return null;

            return {
              key: trailer.key,
              name: trailer.name,
              movieTitle: movie.title || 'Unknown',
              movieId: movie.id,
              mediaType: 'movie' as const,
            };
          })
        );

        if (cancelled) return;

        const loaded = results
          .filter((r): r is PromiseFulfilledResult<TrailerItem | null> => r.status === 'fulfilled')
          .map((r) => r.value)
          .filter((item): item is TrailerItem => item !== null)
          .slice(0, 6);

        setTrailers(loaded);
      } catch (err) {
        console.error('Error loading trailers:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollBy = (direction: 'left' | 'right') => {
    if (!scrollContainer) return;
    const scrollAmount = scrollContainer.clientWidth * 0.8;
    scrollContainer.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (!isLoading && trailers.length === 0) {
    return null;
  }

  return (
    <section className="group/row relative opacity-0 animate-fade-in-up animation-delay-200">
      <div className="flex items-baseline justify-between mb-4 md:mb-5">
        <h2 className="text-section font-semibold tracking-tight text-white/95">
          Latest Trailers
        </h2>
        {!isLoading && trailers.length > 0 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollBy('left')}
              aria-label="Scroll trailers left"
              className="glass h-8 w-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy('right')}
              aria-label="Scroll trailers right"
              className="glass h-8 w-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4]">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="aspect-video rounded-[var(--radius-card)] bg-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div
          ref={setScrollContainer}
          className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4] scroll-smooth"
        >
          {trailers.map((trailer) => (
            <button
              key={trailer.key}
              type="button"
              onClick={() => setActiveTrailer(trailer.key)}
              className="group relative aspect-video rounded-[var(--radius-card)] overflow-hidden bg-zinc-950 border border-white/10 hover:border-white/25 text-left transition-smooth shadow-card"
            >
              <img
                src={`https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`}
                alt={trailer.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                <div className="glass w-12 h-12 rounded-full text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3.5 bg-gradient-to-t from-black/95 via-black/65 to-transparent">
                <p className="text-sm font-semibold text-white truncate">{trailer.movieTitle}</p>
                <p className="text-xs text-white/60 truncate mt-0.5">{trailer.name}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!activeTrailer} onOpenChange={(open) => !open && setActiveTrailer(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black border border-white/15 overflow-hidden rounded-2xl">
          <DialogTitle className="sr-only">Trailer Video</DialogTitle>
          {activeTrailer && (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${activeTrailer}?autoplay=1`}
                title="Trailer"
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
