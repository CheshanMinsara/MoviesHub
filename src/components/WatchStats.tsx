import { useMemo, useEffect, useState } from 'react';
import { Clock, Trophy, Film, Clapperboard, Award, Star } from 'lucide-react';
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
  { name: 'Popcorn Rookie', minHours: 0, color: 'text-zinc-300', icon: Film },
  { name: 'Casual Watcher', minHours: 10, color: 'text-emerald-400', icon: Clapperboard },
  { name: 'Binge Enthusiast', minHours: 50, color: 'text-sky-400', icon: Trophy },
  { name: 'Cinephile', minHours: 150, color: 'text-violet-400', icon: Star },
  { name: 'Movie Buff', minHours: 500, color: 'text-amber-400', icon: Award },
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
        } catch {
          // ignore parsing errors
        }
      }
    }
    setTotalTvEpisodes(episodeCount);
  }, [history]);

  const stats = useMemo(() => {
    let movieMinutes = 0;
    const genreCounts: Record<string, number> = {};

    history.forEach((item) => {
      if (item.media_type === 'movie') {
        movieMinutes += item.runtime || 120;
      }

      if (item.genres && Array.isArray(item.genres)) {
        item.genres.forEach((g) => {
          genreCounts[g.name] = (genreCounts[g.name] || 0) + 1;
        });
      }
    });

    const tvMinutes = totalTvEpisodes * 45;
    const totalMinutes = movieMinutes + tvMinutes;
    const totalHours = Math.floor(totalMinutes / 60);

    const sortedGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((g) => g[0]);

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
      progressToNext,
    };
  }, [history, totalTvEpisodes]);

  const LevelIcon = stats.currentLevel.icon;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
      {/* Level Card */}
      <div className="glass rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/55 flex items-center gap-2 mb-4">
            <Trophy className="h-3.5 w-3.5 text-primary" />
            Your Buff Level
          </p>
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-2xl bg-white/[0.06] border border-white/10 ${stats.currentLevel.color}`}>
              <LevelIcon className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{stats.currentLevel.name}</h3>
              <p className="text-xs text-white/55 tabular-nums mt-0.5">
                {stats.totalHours} / {stats.nextLevel?.minHours || '∞'} hours watched
              </p>
            </div>
          </div>
        </div>
        {stats.nextLevel && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-white/55 tabular-nums">
              <span>Progress to {stats.nextLevel.name}</span>
              <span>{Math.round(stats.progressToNext)}%</span>
            </div>
            <Progress value={stats.progressToNext} className="h-1.5 bg-white/10" />
          </div>
        )}
      </div>

      {/* Watch Time Card */}
      <div className="glass rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/55 flex items-center gap-2 mb-4">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Total Watch Time
          </p>
          <div className="text-3xl font-extrabold text-white tabular-nums mb-4">
            {stats.totalHours} <span className="text-base text-white/55 font-medium">hours</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 text-sm text-white/60 tabular-nums">
          <div className="flex justify-between">
            <span>Movies</span>
            <span className="font-semibold text-white">{Math.floor(stats.movieMinutes / 60)}h</span>
          </div>
          <div className="flex justify-between">
            <span>TV Shows</span>
            <span className="font-semibold text-white">{Math.floor(stats.tvMinutes / 60)}h</span>
          </div>
        </div>
      </div>

      {/* Top Genres Card */}
      <div className="glass rounded-2xl p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/55 flex items-center gap-2 mb-4">
          <Film className="h-3.5 w-3.5 text-primary" />
          Top Genres
        </p>
        <div className="flex flex-col gap-2.5">
          {stats.topGenres[0] === 'Not enough data' ? (
            <p className="text-white/50 text-sm py-3">Watch more titles to unlock your top genres.</p>
          ) : (
            stats.topGenres.map((genre, idx) => (
              <div key={genre} className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-white/45 w-4 text-center tabular-nums">{idx + 1}.</span>
                <div className="flex-1 bg-white/[0.06] border border-white/[0.08] rounded-full h-8 flex items-center px-3.5 relative overflow-hidden">
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-primary/20 rounded-l-full"
                    style={{ width: `${100 - idx * 20}%` }}
                  />
                  <span className="relative z-10 text-xs font-semibold text-white truncate">{genre}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
