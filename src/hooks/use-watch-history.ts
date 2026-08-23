import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDocs, setDoc, deleteDoc, collection, query, serverTimestamp } from 'firebase/firestore';
import { Movie } from '@/lib/tmdb';

export interface WatchHistoryItem extends Movie {
  media_type: 'movie' | 'tv';
  lastWatched: string;
  lastSeason?: number;
  lastEpisode?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
}

export function useWatchHistory() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const fetchHistory = async () => {
        try {
          const q = query(collection(db, `users/${user.uid}/watchHistory`));
          const snapshot = await getDocs(q);
          const fbItems: WatchHistoryItem[] = [];
          snapshot.forEach(doc => {
            const data = doc.data();
            fbItems.push({
              id: data.tmdbId,
              title: data.title,
              name: data.name,
              poster_path: data.poster_path,
              backdrop_path: data.backdrop_path,
              vote_average: data.vote_average,
              media_type: data.media_type,
              lastWatched: data.lastWatched?.toDate ? data.lastWatched.toDate().toISOString() : new Date().toISOString(),
              lastSeason: data.lastSeason,
              lastEpisode: data.lastEpisode,
              runtime: data.runtime,
              genres: data.genres,
            } as WatchHistoryItem);
          });
          fbItems.sort((a, b) => new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime());
          setHistory(fbItems);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}/watchHistory`);
        } finally {
          setLoading(false);
        }
      };
      fetchHistory();
    } else {
      const stored = localStorage.getItem('watchHistory');
      if (stored) {
        try {
          setHistory(JSON.parse(stored));
        } catch {
          setHistory([]);
        }
      }
      setLoading(false);
    }
  }, [user]);

  const addToHistory = useCallback(async (
    movie: Movie, 
    mediaType: 'movie' | 'tv', 
    details?: { runtime?: number; genres?: { id: number; name: string }[] },
    season?: number, 
    episode?: number
  ) => {
    const newItem: WatchHistoryItem = {
      ...movie,
      media_type: mediaType,
      lastWatched: new Date().toISOString(),
      runtime: details?.runtime,
      genres: details?.genres,
      ...(mediaType === 'tv' && { lastSeason: season, lastEpisode: episode })
    };

    setHistory(prev => {
      const filtered = prev.filter(m => !(m.id === movie.id && m.media_type === mediaType));
      return [newItem, ...filtered].slice(0, 1000);
    });

    if (user) {
      const docId = `${mediaType}_${movie.id}`;
      const docRef = doc(db, `users/${user.uid}/watchHistory`, docId);
      try {
        await setDoc(docRef, {
          tmdbId: movie.id,
          title: movie.title || '',
          name: movie.name || '',
          poster_path: movie.poster_path || '',
          backdrop_path: movie.backdrop_path || '',
          vote_average: movie.vote_average || 0,
          media_type: mediaType,
          lastWatched: serverTimestamp(),
          lastSeason: season || 0,
          lastEpisode: episode || 0,
          runtime: details?.runtime || 0,
          genres: details?.genres || [],
          userId: user.uid
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docRef.path);
      }
    } else {
      const stored = localStorage.getItem('watchHistory');
      let current: WatchHistoryItem[] = stored ? JSON.parse(stored) : [];
      current = current.filter(m => !(m.id === movie.id && m.media_type === mediaType));
      current.unshift(newItem);
      current = current.slice(0, 1000);
      localStorage.setItem('watchHistory', JSON.stringify(current));
    }
  }, [user]);

  const removeItem = useCallback(async (id: number, mediaType: 'movie' | 'tv') => {
    setHistory(prev => prev.filter(m => !(m.id === id && m.media_type === mediaType)));

    if (user) {
      const docId = `${mediaType}_${id}`;
      const docRef = doc(db, `users/${user.uid}/watchHistory`, docId);
      try {
        await deleteDoc(docRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docRef.path);
      }
    } else {
      const stored = localStorage.getItem('watchHistory');
      if (stored) {
        const current: WatchHistoryItem[] = JSON.parse(stored);
        const updated = current.filter(m => !(m.id === id && m.media_type === mediaType));
        localStorage.setItem('watchHistory', JSON.stringify(updated));
      }
    }
  }, [user]);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    if (user) {
      // Deleting all docs in a collection should ideally be done in a batch or cloud function.
      // Doing a simple loop here.
      try {
        const q = query(collection(db, `users/${user.uid}/watchHistory`));
        const snapshot = await getDocs(q);
        snapshot.forEach(d => deleteDoc(d.ref));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/watchHistory`);
      }
    } else {
      localStorage.removeItem('watchHistory');
    }
  }, [user]);

  return { history, loading, addToHistory, removeItem, clearHistory };
}
