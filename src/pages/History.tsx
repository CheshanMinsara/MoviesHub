import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Trash2, History as HistoryIcon, Play } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { WatchStats } from '@/components/WatchStats';

export interface WatchHistoryItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  vote_average: number;
  media_type: 'movie' | 'tv';
  lastWatched: string;
  lastSeason?: number;
  lastEpisode?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
}

const getWatchHistory = (): WatchHistoryItem[] => {
  const history = localStorage.getItem('watchHistory');
  if (!history) return [];
  const items: WatchHistoryItem[] = JSON.parse(history);
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const filtered = items.filter((item) => {
    if (!item.lastWatched) return true;
    return new Date(item.lastWatched).getTime() > thirtyDaysAgo;
  });
  if (filtered.length !== items.length) {
    localStorage.setItem('watchHistory', JSON.stringify(filtered));
  }
  return filtered;
};

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

const WatchHistory = () => {
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);

  useEffect(() => {
    setWatchHistory(getWatchHistory());
  }, []);

  const clearHistory = () => {
    localStorage.removeItem('watchHistory');
    setWatchHistory([]);
    toast.success('Watch history cleared');
  };

  const removeItem = (id: number, mediaType: string) => {
    const updated = watchHistory.filter(
      (item) => !(item.id === id && item.media_type === mediaType),
    );
    localStorage.setItem('watchHistory', JSON.stringify(updated));
    setWatchHistory(updated);
    toast.success('Removed from history');
  };

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="shell gutter pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 opacity-0 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl glass flex items-center justify-center text-amber-400">
              <HistoryIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                Watch History
              </h1>
              <p className="text-sm text-white/55 mt-0.5">
                Recently played titles from the last 30 days
              </p>
            </div>
          </div>

          {watchHistory.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="capsule-btn glass border-white/12 text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
              Clear History
            </button>
          )}
        </div>

        {/* Watch Stats Dashboard */}
        <WatchStats history={watchHistory} />

        {watchHistory.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1400px]:grid-cols-7 gap-[clamp(0.75rem,1.25vw,1rem)]">
            {watchHistory.slice(0, 50).map((item, index) => {
              const title = item.title || item.name || 'Unknown';
              const slug = slugify(title);
              const mediaType = item.media_type || 'movie';
              const delay = Math.min(index, 8) * 0.035;

              return (
                <div
                  key={`${mediaType}-${item.id}-${index}`}
                  className="flicx-card group opacity-0 animate-fade-in-up"
                  style={{ animationDelay: `${delay}s` }}
                >
                  <Link to={`/${mediaType}/${item.id}/${slug}`} aria-label={title} className="block">
                    <div className="card-art card-poster">
                      <span className="card-pic">
                        <img
                          src={tmdb.getPosterUrl(item.poster_path)}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </span>

                      {/* Resume badge for TV shows */}
                      {mediaType === 'tv' && item.lastSeason && item.lastEpisode && (
                        <span className="absolute bottom-2.5 left-2.5 z-10 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums transition-opacity duration-200 group-hover:opacity-0">
                          S{item.lastSeason} · E{item.lastEpisode}
                        </span>
                      )}

                      <span className="card-over">
                        <span className="card-over-title">{title}</span>
                        <span className="card-over-meta">
                          <span>{item.lastWatched ? formatTimeAgo(item.lastWatched) : 'Watched'}</span>
                          {item.vote_average > 0 && (
                            <>
                              <span aria-hidden="true" className="opacity-45">·</span>
                              <span className="text-amber-400 font-semibold">
                                {item.vote_average.toFixed(1)} ★
                              </span>
                            </>
                          )}
                        </span>
                      </span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeItem(item.id, mediaType);
                    }}
                    aria-label={`Remove ${title} from history`}
                    title="Remove from history"
                    className="cover-add hover:!text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass rounded-3xl text-center py-20 px-6 max-w-2xl mx-auto">
            <div className="h-14 w-14 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center mx-auto mb-5 text-white/55">
              <HistoryIcon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Your watch history is empty</h2>
            <p className="text-sm sm:text-base text-white/55 mb-7 max-w-md mx-auto">
              Start watching movies or series and your recent progress will appear right here.
            </p>
            <Link to="/" className="capsule-btn capsule-btn-lit px-6">
              <Play className="h-4 w-4 fill-current" />
              Explore Titles
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchHistory;