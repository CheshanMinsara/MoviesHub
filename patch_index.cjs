const fs = require('fs');
let code = fs.readFileSync('src/pages/Index.tsx', 'utf8');

// Add getWatchHistory logic
code = code.replace(
  "const Index = () => {",
  `const getWatchHistory = () => {
  const history = localStorage.getItem('watchHistory');
  if (!history) return [];
  try {
    const items = JSON.parse(history);
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return items.filter(item => {
      if (!item.lastWatched) return true;
      return new Date(item.lastWatched).getTime() > thirtyDaysAgo;
    });
  } catch (e) {
    return [];
  }
};

const Index = () => {
  const [continueWatching, setContinueWatching] = useState<Movie[]>([]);`
);

// Populate it in useEffect
code = code.replace(
  "setTrendingSeries(series);",
  `setTrendingSeries(series);
        
        // Load Continue Watching
        const history = getWatchHistory();
        if (history.length > 0) {
          const cwMovies = history.slice(0, 15).map(item => ({
            id: item.id,
            title: item.title || item.name || '',
            name: item.name || item.title || '',
            poster_path: item.poster_path || '',
            backdrop_path: '', // Might not be saved in history
            overview: '',
            vote_average: item.vote_average || 0,
            media_type: item.media_type,
            // For routing back to exact episode, we might need a custom approach, 
            // but for now the generic Link will go to Details which we can modify to pick up last episode
          } as Movie));
          setContinueWatching(cwMovies);
        }`
);

// Add to JSX
code = code.replace(
  /<MovieRow\s*title="Trending This Week"/,
  `{continueWatching.length > 0 && (
            <MovieRow
              title="Continue Watching"
              icon="▶️"
              movies={continueWatching}
              isLoading={false}
              autoScroll={false}
            />
          )}
          <MovieRow
            title="Trending This Week"`
);

fs.writeFileSync('src/pages/Index.tsx', code);
console.log('patched');
