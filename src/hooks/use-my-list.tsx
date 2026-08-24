import { useCallback, useEffect, useState } from 'react';
import { Movie } from '@/lib/tmdb';

const KEY = 'movieshub_my_list_v1';

export interface MyListItem {
  id: number;
  media_type: 'movie' | 'tv';
  title: string;
  poster_path: string;
  backdrop_path?: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  added_at: number;
}

const read = (): MyListItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MyListItem[]) : [];
  } catch {
    return [];
  }
};

const write = (items: MyListItem[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('mylist:change'));
  } catch {
    /* ignore */
  }
};

export const useMyList = () => {
  const [items, setItems] = useState<MyListItem[]>(() => read());

  useEffect(() => {
    const sync = () => setItems(read());
    window.addEventListener('mylist:change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('mylist:change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isInList = useCallback(
    (id: number, mediaType: 'movie' | 'tv') =>
      items.some((i) => i.id === id && i.media_type === mediaType),
    [items],
  );

  const add = useCallback((movie: Movie, mediaType: 'movie' | 'tv') => {
    const current = read();
    if (current.some((i) => i.id === movie.id && i.media_type === mediaType)) return;
    const item: MyListItem = {
      id: movie.id,
      media_type: mediaType,
      title: movie.title || movie.name || 'Untitled',
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      vote_average: movie.vote_average,
      release_date: movie.release_date,
      first_air_date: movie.first_air_date,
      added_at: Date.now(),
    };
    write([item, ...current]);
  }, []);

  const remove = useCallback((id: number, mediaType: 'movie' | 'tv') => {
    write(read().filter((i) => !(i.id === id && i.media_type === mediaType)));
  }, []);

  const toggle = useCallback(
    (movie: Movie, mediaType: 'movie' | 'tv') => {
      if (read().some((i) => i.id === movie.id && i.media_type === mediaType)) {
        remove(movie.id, mediaType);
        return false;
      }
      add(movie, mediaType);
      return true;
    },
    [add, remove],
  );

  return { items, isInList, add, remove, toggle };
};
