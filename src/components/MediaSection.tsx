import { useEffect, useState } from 'react';
import { tmdb } from '@/lib/tmdb';
import { Play, X } from 'lucide-react';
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
  const [posters, setPosters] = useState<{ file_path: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTrailer, setActiveTrailer] = useState<string | null>(null);
  const [activePoster, setActivePoster] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        const [videos, images] = await Promise.all([
          tmdb.getVideos(mediaType, mediaId),
          tmdb.getImages(mediaType, mediaId),
        ]);
        if (cancelled) return;
        const filtered = videos
          .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
          .sort((a, b) => Number(b.official) - Number(a.official))
          .slice(0, 8);
        setTrailers(filtered);
        setPosters(images.posters.slice(0, 12));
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

  if (!isLoading && trailers.length === 0 && posters.length === 0) {
    return null;
  }

  return (
    <section className="py-8">
      {/* Trailers */}
      <div className="mb-10">
        <h4 className="text-lg font-semibold mb-4 text-muted-foreground">Trailers</h4>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="aspect-video rounded-lg bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : trailers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trailers.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTrailer(t.key)}
                className="group relative aspect-video rounded-lg overflow-hidden bg-secondary text-left"
              >
                <img
                  src={`https://img.youtube.com/vi/${t.key}/hqdefault.jpg`}
                  alt={t.name}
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
                  <p className="text-sm font-medium truncate">{t.name}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No trailers available.</p>
        )}
      </div>

      {/* Posters */}
      <div>
        <h4 className="text-lg font-semibold mb-4 text-muted-foreground">Posters</h4>
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-lg bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : posters.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {posters.map((p) => (
              <button
                key={p.file_path}
                onClick={() => setActivePoster(tmdb.getImageUrl(p.file_path, 'original'))}
                className="aspect-[2/3] rounded-lg overflow-hidden bg-secondary group"
              >
                <img
                  src={tmdb.getPosterUrl(p.file_path)}
                  alt="Poster"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No posters available.</p>
        )}
      </div>

      {/* Trailer Dialog */}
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

      {/* Poster Dialog */}
      <Dialog open={!!activePoster} onOpenChange={(open) => !open && setActivePoster(null)}>
        <DialogContent className="max-w-2xl p-0 bg-transparent border-0 shadow-none">
          <DialogTitle className="sr-only">Poster Image</DialogTitle>
          {activePoster && (
            <img
              src={activePoster}
              alt="Poster"
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
