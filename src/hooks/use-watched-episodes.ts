import { useState, useEffect } from 'react';

export function useWatchedEpisodes(tvShowId: number | undefined) {
  const [watched, setWatched] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!tvShowId) return;
    const key = `watched_episodes_${tvShowId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setWatched(new Set(parsed));
        }
      } catch (e) {
        console.error('Failed to parse watched episodes', e);
      }
    } else {
      setWatched(new Set());
    }
  }, [tvShowId]);

  const toggleWatched = (seasonNumber: number, episodeNumber: number) => {
    if (!tvShowId) return;
    const key = `watched_episodes_${tvShowId}`;
    const episodeKey = `${seasonNumber}-${episodeNumber}`;
    
    setWatched((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(episodeKey)) {
        newSet.delete(episodeKey);
      } else {
        newSet.add(episodeKey);
      }
      
      localStorage.setItem(key, JSON.stringify(Array.from(newSet)));
      return newSet;
    });
  };

  const markWatched = (seasonNumber: number, episodeNumber: number) => {
    if (!tvShowId) return;
    const key = `watched_episodes_${tvShowId}`;
    const episodeKey = `${seasonNumber}-${episodeNumber}`;
    
    setWatched((prev) => {
      const newSet = new Set(prev);
      if (!newSet.has(episodeKey)) {
        newSet.add(episodeKey);
        localStorage.setItem(key, JSON.stringify(Array.from(newSet)));
      }
      return newSet;
    });
  };

  const isWatched = (seasonNumber: number, episodeNumber: number) => {
    return watched.has(`${seasonNumber}-${episodeNumber}`);
  };

  return { isWatched, toggleWatched, markWatched };
}
