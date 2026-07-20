import { useState, useEffect } from 'react';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { tmdb } from '@/lib/tmdb';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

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
    <section className="py-8 opacity-0 animate-fade-in-up animation-delay-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gradient">Latest Trailers</h2>
        {!isLoading && trailers.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={() => scrollBy('left')}
              className="backdrop-glass hover:bg-primary/20 h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => scrollBy('right')}
              className="backdrop-glass hover:bg-primary/20 h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[300px] md:w-[360px] aspect-video rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div
          ref={setScrollContainer}
          className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {trailers.map((trailer) => (
            <button
              key={trailer.key}
              onClick={() => setActiveTrailer(trailer.key)}
              className="group relative flex-shrink-0 w-[300px] md:w-[360px] aspect-video rounded-lg overflow-hidden bg-secondary text-left snap-start"
            >
              <img
                src={`https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`}
                alt={trailer.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-glow">
                  <Play className="w-6 h-6 text-primary-foreground fill-current ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                <p className="text-sm font-medium truncate">{trailer.movieTitle}</p>
                <p className="text-xs text-muted-foreground truncate">{trailer.name}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!activeTrailer} onOpenChange={(open) => !open && setActiveTrailer(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black border-border">
          <DialogTitle className="sr-only">Trailer Video</DialogTitle>
          {activeTrailer && (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeTrailer}?autoplay=1&origin=${window.location.origin}`}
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
