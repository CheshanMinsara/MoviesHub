import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDocs, setDoc, deleteDoc, collection, query, where, serverTimestamp } from 'firebase/firestore';

export function useWatchedEpisodes(tvShowId: number | undefined) {
  const [watched, setWatched] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  useEffect(() => {
    if (!tvShowId) return;

    if (user) {
      const fetchWatched = async () => {
        try {
          const q = query(collection(db, `users/${user.uid}/watchedEpisodes`), where('showId', '==', tvShowId));
          const snapshot = await getDocs(q);
          const episodes = new Set<string>();
          snapshot.forEach(doc => {
            const data = doc.data();
            episodes.add(`${data.seasonNumber}-${data.episodeNumber}`);
          });
          setWatched(episodes);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}/watchedEpisodes`);
        }
      };
      fetchWatched();
    } else {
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
    }
  }, [tvShowId, user]);

  const toggleWatched = async (seasonNumber: number, episodeNumber: number) => {
    if (!tvShowId) return;
    const episodeKey = `${seasonNumber}-${episodeNumber}`;
    
    if (user) {
      const docId = `${tvShowId}_${seasonNumber}_${episodeNumber}`;
      const docRef = doc(db, `users/${user.uid}/watchedEpisodes`, docId);
      
      const newWatched = new Set(watched);
      if (newWatched.has(episodeKey)) {
        newWatched.delete(episodeKey);
        setWatched(newWatched);
        try {
          await deleteDoc(docRef);
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, docRef.path);
        }
      } else {
        newWatched.add(episodeKey);
        setWatched(newWatched);
        try {
          await setDoc(docRef, {
            showId: tvShowId,
            seasonNumber,
            episodeNumber,
            watchedAt: serverTimestamp(),
            userId: user.uid
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, docRef.path);
        }
      }
    } else {
      const key = `watched_episodes_${tvShowId}`;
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
    }
  };

  const markWatched = async (seasonNumber: number, episodeNumber: number) => {
    if (!tvShowId) return;
    const episodeKey = `${seasonNumber}-${episodeNumber}`;
    
    if (user) {
      const docId = `${tvShowId}_${seasonNumber}_${episodeNumber}`;
      const docRef = doc(db, `users/${user.uid}/watchedEpisodes`, docId);
      
      if (!watched.has(episodeKey)) {
        const newWatched = new Set(watched);
        newWatched.add(episodeKey);
        setWatched(newWatched);
        try {
          await setDoc(docRef, {
            showId: tvShowId,
            seasonNumber,
            episodeNumber,
            watchedAt: serverTimestamp(),
            userId: user.uid
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, docRef.path);
        }
      }
    } else {
      const key = `watched_episodes_${tvShowId}`;
      setWatched((prev) => {
        const newSet = new Set(prev);
        if (!newSet.has(episodeKey)) {
          newSet.add(episodeKey);
          localStorage.setItem(key, JSON.stringify(Array.from(newSet)));
        }
        return newSet;
      });
    }
  };

  const isWatched = (seasonNumber: number, episodeNumber: number) => {
    return watched.has(`${seasonNumber}-${episodeNumber}`);
  };

  return { isWatched, toggleWatched, markWatched };
}
