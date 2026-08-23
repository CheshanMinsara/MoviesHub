import { useCallback, useEffect, useState } from 'react';
import { Movie } from '@/lib/tmdb';
import { useAuth } from '@/lib/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDocs, setDoc, deleteDoc, collection, query, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';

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
  const { user, signIn } = useAuth();

  useEffect(() => {
    if (user) {
      const fetchList = async () => {
        try {
          const q = query(collection(db, `users/${user.uid}/myList`));
          const snapshot = await getDocs(q);
          const fbItems: MyListItem[] = [];
          snapshot.forEach(doc => {
            const data = doc.data();
            fbItems.push({
              id: data.tmdbId,
              media_type: data.media_type,
              title: data.title || data.name,
              poster_path: data.poster_path,
              backdrop_path: data.backdrop_path,
              vote_average: data.vote_average,
              added_at: data.addedAt?.toMillis ? data.addedAt.toMillis() : Date.now()
            });
          });
          fbItems.sort((a, b) => b.added_at - a.added_at);
          setItems(fbItems);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}/myList`);
        }
      };
      fetchList();
    } else {
      const sync = () => setItems(read());
      sync();
      window.addEventListener('mylist:change', sync);
      window.addEventListener('storage', sync);
      return () => {
        window.removeEventListener('mylist:change', sync);
        window.removeEventListener('storage', sync);
      };
    }
  }, [user]);

  const isInList = useCallback(
    (id: number, mediaType: 'movie' | 'tv') =>
      items.some((i) => i.id === id && i.media_type === mediaType),
    [items],
  );

  const add = useCallback(async (movie: Movie, mediaType: 'movie' | 'tv') => {
    if (!user) {
      toast.info('Please sign in to save movies to your list.');
      signIn();
      return;
    }
    
    const title = movie.title || movie.name || 'Untitled';
    
    const docId = `${mediaType}_${movie.id}`;
    const docRef = doc(db, `users/${user.uid}/myList`, docId);
    
    const newItem: MyListItem = {
      id: movie.id,
      media_type: mediaType,
      title,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      vote_average: movie.vote_average,
      release_date: movie.release_date,
      first_air_date: movie.first_air_date,
      added_at: Date.now(),
    };
    
    setItems(prev => [newItem, ...prev.filter(i => !(i.id === movie.id && i.media_type === mediaType))]);
    
    try {
      await setDoc(docRef, {
        tmdbId: movie.id,
        title,
        name: title,
        poster_path: movie.poster_path || '',
        backdrop_path: movie.backdrop_path || '',
        vote_average: movie.vote_average || 0,
        media_type: mediaType,
        addedAt: serverTimestamp(),
        userId: user.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docRef.path);
    }
  }, [user]);

  const remove = useCallback(async (id: number, mediaType: 'movie' | 'tv') => {
    if (!user) {
      toast.info('Please sign in to manage your list.');
      signIn();
      return;
    }
    
    const docId = `${mediaType}_${id}`;
    const docRef = doc(db, `users/${user.uid}/myList`, docId);
    
    setItems(prev => prev.filter(i => !(i.id === id && i.media_type === mediaType)));
    
    try {
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docRef.path);
    }
  }, [user]);

  const toggle = useCallback(
    (movie: Movie, mediaType: 'movie' | 'tv') => {
      if (!user) {
        toast.info('Please sign in to save movies to your list.');
        signIn();
        return false;
      }
      const exists = items.some((i) => i.id === movie.id && i.media_type === mediaType);
      if (exists) {
        remove(movie.id, mediaType);
        return false;
      }
      add(movie, mediaType);
      return true;
    },
    [add, remove, items, user],
  );

  return { items, isInList, add, remove, toggle };
};
