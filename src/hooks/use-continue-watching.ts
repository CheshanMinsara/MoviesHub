import { useState, useEffect } from 'react';
import { Movie } from '@/lib/tmdb';

export interface ContinueWatchingItem {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  poster_path: string;
  backdrop_path: string;
  timestamp: number;
  season?: number;
  episode?: number;
  movieData?: Movie; // Storing minimal movie info helps rendering
}

export function useContinueWatching() {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);

  useEffect(() => {
    const loadItems = () => {
      const stored = localStorage.getItem('continue_watching');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setItems(parsed);
        } catch (e) {
          console.error('Failed to parse continue watching list', e);
        }
      }
    };
    
    loadItems();
    
    // Listen for custom event in case it gets updated in another component
    window.addEventListener('continue_watching_updated', loadItems);
    return () => window.removeEventListener('continue_watching_updated', loadItems);
  }, []);

  const addToContinueWatching = (
    movieData: Movie,
    mediaType: 'movie' | 'tv',
    season?: number,
    episode?: number
  ) => {
    const stored = localStorage.getItem('continue_watching');
    let currentItems: ContinueWatchingItem[] = [];
    if (stored) {
      try {
        currentItems = JSON.parse(stored);
      } catch (e) { /* ignore */ }
    }

    const title = movieData.title || movieData.name || '';
    
    const newItem: ContinueWatchingItem = {
      id: movieData.id,
      mediaType,
      title,
      poster_path: movieData.poster_path,
      backdrop_path: movieData.backdrop_path,
      timestamp: Date.now(),
      season,
      episode,
      movieData,
    };

    // Remove if already exists (we'll add it to the front)
    currentItems = currentItems.filter((item) => item.id !== newItem.id);
    
    // Keep max 20 items
    currentItems = [newItem, ...currentItems].slice(0, 20);

    localStorage.setItem('continue_watching', JSON.stringify(currentItems));
    setItems(currentItems);
    
    // Dispatch event to update other components
    window.dispatchEvent(new Event('continue_watching_updated'));
  };

  const removeFromContinueWatching = (id: number) => {
    const stored = localStorage.getItem('continue_watching');
    let currentItems: ContinueWatchingItem[] = [];
    if (stored) {
      try {
        currentItems = JSON.parse(stored);
      } catch (e) { /* ignore */ }
    }

    currentItems = currentItems.filter((item) => item.id !== id);
    localStorage.setItem('continue_watching', JSON.stringify(currentItems));
    setItems(currentItems);
    window.dispatchEvent(new Event('continue_watching_updated'));
  };

  return { items, addToContinueWatching, removeFromContinueWatching };
}
