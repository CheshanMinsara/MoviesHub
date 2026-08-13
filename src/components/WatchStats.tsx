import { useMemo, useEffect, useState } from 'react';
import { Clock, Trophy, Film, Clapperboard, Award, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface WatchHistoryItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  vote_average: number;
  media_type: 'movie' | 'tv';
  lastWatched: string;
  runtime?: number;
  genres?: { id: number; name: string }[];
}

interface WatchStatsProps {
  history: WatchHistoryItem[];
}

const LEVELS = [
  { name: 'Popcorn Rookie', minHours: 0, color: 'text-zinc-400', icon: Film },
  { name: 'Casual Watcher', minHours: 10, color: 'text-green-400', icon: Clapperboard },
  { name: 'Binge Enthusiast', minHours: 50, color: 'text-blue-400', icon: Trophy },
  { name: 'Cinephile', minHours: 150, color: 'text-purple-400', icon: Star },
  { name: 'Movie Buff', minHours: 500, color: 'text-yellow-400', icon: Award },
];

export const WatchStats = ({ history }: WatchStatsProps) => {
  const [totalTvEpisodes, setTotalTvEpisodes] = useState(0);

  useEffect(() => {
    let episodeCount = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('watched_episodes_')) {
        try {
          const stored = localStorage.getItem(key);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              episodeCount += parsed.length;
            }
          }
        } catch (e) {
          // ignore parsing errors
        }
      }
    }
    setTotalTvEpisodes(episodeCount);
  }, [history]);

  const stats = useMemo(() => {
    let movieMinutes = 0;
    const genreCounts: Record<string, number> = {};

    history.forEach(item => {
      if (item.media_type === 'movie') {
        movieMinutes += item.runtime || 120; // fallback to 2 hours
      }
      
      if (item.genres && Array.isArray(item.genres)) {
        item.genres.forEach(g => {
          genreCounts[g.name] = (genreCounts[g.name] || 0) + 1;
        });
      }
    });

    const tvMinutes = totalTvEpisodes * 45; // average 45 mins per episode
    const totalMinutes = movieMinutes + tvMinutes;
    const totalHours = Math.floor(totalMinutes / 60);

    const sortedGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(g => g[0]);

    // Find current level
    let currentLevel = LEVELS[0];
    let nextLevel = LEVELS[1];
    
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (totalHours >= LEVELS[i].minHours) {
        currentLevel = LEVELS[i];
        nextLevel = LEVELS[i + 1] || null;
        break;
      }
    }

    const progressToNext = nextLevel 
      ? Math.min(100, Math.max(0, ((totalHours - currentLevel.minHours) / (nextLevel.minHours - currentLevel.minHours)) * 100))
      : 100;

    return {
      totalHours,
      movieMinutes,
      tvMinutes,
      topGenres: sortedGenres.length > 0 ? sortedGenres : ['Not enough data'],
      currentLevel,
      nextLevel,
      progressToNext
    };
  }, [history, totalTvEpisodes]);

  const LevelIcon = stats.currentLevel.icon;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {/* Level Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-primary/20 shadow-glow flex flex-col justify-between">
        <div>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Your Buff Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <div className={`p-3 rounded-full bg-primary/10 ${stats.currentLevel.color}`}>
                <LevelIcon className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">{stats.currentLevel.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {stats.totalHours} / {stats.nextLevel?.minHours || '∞'} hours watched
                </p>
              </div>
            </div>
          </CardContent>
        </div>
        {stats.nextLevel && (
          <div className="px-6 pb-6 pt-0 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress to {stats.nextLevel.name}</span>
              <span>{Math.round(stats.progressToNext)}%</span>
            </div>
            <Progress value={stats.progressToNext} className="h-2 bg-secondary" />
          </div>
        )}
      </Card>

      {/* Watch Time Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-primary/20 shadow-glow flex flex-col justify-between">
        <div>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Total Watch Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-3">
              {stats.totalHours} <span className="text-lg text-muted-foreground font-normal">hours</span>
            </div>
            <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Movies:</span>
                <span className="font-medium text-foreground">{Math.floor(stats.movieMinutes / 60)}h</span>
              </div>
              <div className="flex justify-between">
                <span>TV Shows:</span>
                <span className="font-medium text-foreground">{Math.floor(stats.tvMinutes / 60)}h</span>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* Top Genres Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-primary/20 shadow-glow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Film className="h-4 w-4 text-primary" />
            Top Genres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 pt-1">
            {stats.topGenres[0] === 'Not enough data' ? (
              <p className="text-muted-foreground text-sm italic py-4">Watch more to unlock top genres!</p>
            ) : (
              stats.topGenres.map((genre, idx) => (
                <div key={genre} className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-muted-foreground w-4 text-center">{idx + 1}.</span>
                  <div className="flex-1 bg-secondary/50 rounded-lg h-7 flex items-center px-3 relative overflow-hidden">
                    <div 
                      className="absolute left-0 top-0 bottom-0 bg-primary/25 rounded-l-lg" 
                      style={{ width: `${100 - (idx * 20)}%` }}
                    />
                    <span className="relative z-10 text-xs font-medium truncate">{genre}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
