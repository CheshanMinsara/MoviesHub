import { db, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { MyListItem } from '@/hooks/use-my-list';
import { WatchHistoryItem } from '@/hooks/use-watch-history';

export const migrateLocalDataToFirebase = async (user: User) => {
  if (typeof window === 'undefined') return;

  const uid = user.uid;
  const migratedKey = `migrated_${uid}`;
  
  if (localStorage.getItem(migratedKey)) {
    return; // Already migrated for this user on this browser
  }

  try {
    const promises: Promise<void>[] = [];
    
    // 1. Migrate My List
    const myListRaw = localStorage.getItem('movieshub_my_list_v1');
    if (myListRaw) {
      const myList: MyListItem[] = JSON.parse(myListRaw);
      for (const item of myList) {
        const docId = `${item.media_type}_${item.id}`;
        const docRef = doc(db, `users/${uid}/myList`, docId);
        promises.push(
          getDoc(docRef).then((snap) => {
            if (!snap.exists()) {
              return setDoc(docRef, {
                tmdbId: item.id,
                title: item.title,
                name: item.title,
                poster_path: item.poster_path || '',
                backdrop_path: item.backdrop_path || '',
                vote_average: item.vote_average || 0,
                media_type: item.media_type,
                addedAt: serverTimestamp(),
                userId: uid
              });
            }
          })
        );
      }
    }

    // 2. Migrate Watch History
    const historyRaw = localStorage.getItem('watchHistory');
    if (historyRaw) {
      const history: WatchHistoryItem[] = JSON.parse(historyRaw);
      for (const item of history) {
        const docId = `${item.media_type}_${item.id}`;
        const docRef = doc(db, `users/${uid}/watchHistory`, docId);
        promises.push(
          getDoc(docRef).then((snap) => {
            if (!snap.exists()) {
              return setDoc(docRef, {
                tmdbId: item.id,
                title: item.title || '',
                name: item.name || '',
                poster_path: item.poster_path || '',
                backdrop_path: item.backdrop_path || '',
                vote_average: item.vote_average || 0,
                media_type: item.media_type,
                lastWatched: item.lastWatched ? new Date(item.lastWatched) : serverTimestamp(),
                lastSeason: item.lastSeason || 0,
                lastEpisode: item.lastEpisode || 0,
                runtime: item.runtime || 0,
                genres: item.genres || [],
                userId: uid
              });
            }
          })
        );
      }
    }

    // 3. Migrate Watched Episodes
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('watched_episodes_')) {
        const tvShowId = key.split('_')[2];
        if (tvShowId) {
          const episodesRaw = localStorage.getItem(key);
          if (episodesRaw) {
            const episodes: string[] = JSON.parse(episodesRaw);
            for (const ep of episodes) {
              const [seasonNumber, episodeNumber] = ep.split('-').map(Number);
              if (!isNaN(seasonNumber) && !isNaN(episodeNumber)) {
                const docId = `${tvShowId}_${seasonNumber}_${episodeNumber}`;
                const docRef = doc(db, `users/${uid}/watchedEpisodes`, docId);
                promises.push(
                  getDoc(docRef).then((snap) => {
                    if (!snap.exists()) {
                      return setDoc(docRef, {
                        showId: Number(tvShowId),
                        seasonNumber,
                        episodeNumber,
                        watchedAt: serverTimestamp(),
                        userId: uid
                      });
                    }
                  })
                );
              }
            }
          }
        }
      }
    }

    // Await all migrations
    await Promise.all(promises);

    // Clear local data after successful migration (optional, but good for avoiding duplicate state issues when logging out)
    localStorage.removeItem('movieshub_my_list_v1');
    localStorage.removeItem('watchHistory');
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('watched_episodes_')) {
        localStorage.removeItem(key);
      }
    }
    
    // Mark as migrated
    localStorage.setItem(migratedKey, 'true');
    
    // Dispatch events to update local hooks that might be relying on storage
    window.dispatchEvent(new Event('mylist:change'));
    window.dispatchEvent(new Event('history:change'));
    
  } catch (error) {
    console.error('Failed to migrate local data to Firebase:', error);
  }
};
