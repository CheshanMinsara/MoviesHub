const fs = require('fs');
let code = fs.readFileSync('src/components/MovieCard.tsx', 'utf8');

code = code.replace(/\(movie as any\)/g, '(movie as Movie & { lastSeason?: number; lastEpisode?: number })');

fs.writeFileSync('src/components/MovieCard.tsx', code);
console.log("Patched moviecard lint");
