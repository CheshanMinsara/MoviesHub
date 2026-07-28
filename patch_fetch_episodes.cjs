const fs = require('fs');

let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(
  /setEpisodes\(seasonData\.episodes\);\s*setSelectedEpisode\(1\);/,
  "setEpisodes(seasonData.episodes);"
);

// We need to add setSelectedEpisode(1) to the Select onValueChange
code = code.replace(
  /<Select value=\{selectedSeason\.toString\(\)\} onValueChange=\{\(v\) => setSelectedSeason\(parseInt\(v\)\)\}>/,
  "<Select value={selectedSeason.toString()} onValueChange={(v) => { setSelectedSeason(parseInt(v)); setSelectedEpisode(1); }}>"
);

fs.writeFileSync('src/pages/Details.tsx', code);
console.log("Done patching fetchEpisodes");
