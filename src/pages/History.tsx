import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Trash2, Play, Star, Loader2, History } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { WatchStats } from '@/components/WatchStats';
import { useWatchHistory } from '@/hooks/use-watch-history';
import { useAuth } from '@/lib/auth-context';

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
  const { history: watchHistory, loading, removeItem, clearHistory: clearHistoryHook } = useWatchHistory();
  const { user, signIn, isSigningIn } = useAuth();

  const handleClearHistory = () => {
    clearHistoryHook();
    toast.success('Watch history cleared');
  };

  const handleRemoveItem = (id: number, mediaType: 'movie' | 'tv') => {
    removeItem(id, mediaType);
    toast.success('Removed from history');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12 mt-16">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gradient">Watch History</h1>
          {watchHistory.length > 0 && (
            <Button variant="destructive" size="sm" onClick={handleClearHistory} className="gap-2">
              <Trash2 className="h-4 w-4" />
              Clear History
            </Button>
          )}
        </div>
        
        {/* Watch Stats Dashboard */}
        {user && watchHistory.length > 0 && <WatchStats history={watchHistory} />}

        {!user ? (
          <div className="text-center py-20 border border-dashed border-border rounded-2xl">
            <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Sign in to save history</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              You need to be signed in to automatically track and sync your watch history across devices.
            </p>
            <Button onClick={signIn} disabled={isSigningIn} className="gradient-brand text-white border-0 gap-2">
              {isSigningIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSigningIn ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : watchHistory.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {watchHistory.slice(0, 50).map((item, index) => {
              const title = item.title || item.name || 'Unknown';
              const slug = slugify(title);
              const mediaType = item.media_type || 'movie';

              return (
                <div
                  key={`${mediaType}-${item.id}-${index}`}
                  className="opacity-0 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="group relative overflow-hidden rounded-lg shadow-card transition-smooth hover:shadow-glow">
                    <Link to={`/${mediaType}/${item.id}/${slug}`}>
                      <div className="aspect-[2/3] relative overflow-hidden">
                        <img
                          src={tmdb.getPosterUrl(item.poster_path)}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-smooth group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-smooth" />

                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth">
                          <div className="bg-primary/90 backdrop-blur-sm rounded-full p-4 shadow-glow transition-transform transform group-hover:scale-110 group-active:scale-95">
                            <Play className="h-8 w-8 text-white fill-white" />
                          </div>
                        </div>

                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/80 backdrop-blur-sm rounded-full px-2 py-1">
                          <Star className="h-3 w-3 text-accent fill-accent" />
                          <span className="text-xs font-semibold">{item.vote_average?.toFixed(1) || 'N/A'}</span>
                        </div>

                        {/* Resume badge for TV shows */}
                        {mediaType === 'tv' && item.lastSeason && item.lastEpisode && (
                          <div className="absolute bottom-2 left-2 bg-primary/90 backdrop-blur-sm rounded px-2 py-1">
                            <span className="text-xs font-medium text-white">
                              S{item.lastSeason} E{item.lastEpisode}
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="p-3 bg-card">
                      <h3 className="font-semibold text-sm line-clamp-1 mb-1">{title}</h3>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          {item.lastWatched ? formatTimeAgo(item.lastWatched) : 'Watched'}
                        </p>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleRemoveItem(item.id, mediaType);
                          }}
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                          title="Remove from history"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">Your watch history is empty.</p>
            <p className="text-sm text-muted-foreground mt-2">Start watching movies or shows to see them here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchHistory;