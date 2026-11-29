import { useEffect, useState } from 'react';
import { tmdb } from '@/lib/tmdb';
import { Play } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface MediaSectionProps {
  mediaType: 'movie' | 'tv';
  mediaId: number;
}

interface Trailer {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export const MediaSection = ({ mediaType, mediaId }: MediaSectionProps) => {
  const [trailers, setTrailers] = useState<Trailer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTrailer, setActiveTrailer] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        const videos = await tmdb.getVideos(mediaType, mediaId);
        if (cancelled) return;
        const filtered = videos
          .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
          .sort((a, b) => Number(b.official) - Number(a.official))
          .slice(0, 6);
        setTrailers(filtered);
      } catch (err) {
        console.error('Error loading media:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [mediaType, mediaId]);

  if (!isLoading && trailers.length === 0) {
    return null;
  }

  return (
    <section className="py-8">
      <h2 className="text-section font-semibold mb-4 text-white/95">Trailers</h2>
      {isLoading ? (
        <div className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="aspect-video rounded-[var(--radius-card)] bg-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4]">
          {trailers.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTrailer(t.key)}
              className="group relative aspect-video rounded-[var(--radius-card)] overflow-hidden bg-zinc-950 border border-white/10 hover:border-white/25 text-left transition-smooth"
            >
              <img
                src={`https://img.youtube.com/vi/${t.key}/hqdefault.jpg`}
                alt={t.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                <div className="w-11 h-11 rounded-full bg-white/95 text-black shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
                <p className="text-xs sm:text-sm font-semibold text-white uppercase tracking-wide truncate">
                  {t.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Trailer Dialog */}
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
