const fs = require('fs');

let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

// Inside fetchDetails
code = code.replace(
  /if \(type === 'tv' && data\.number_of_seasons\) \{\s*setSelectedSeason\(1\);\s*setSelectedEpisode\(1\);\s*\}/,
  `if (type === 'tv' && data.number_of_seasons) {
          let initSeason = 1;
          let initEpisode = 1;
          const historyStr = localStorage.getItem('watchHistory');
          if (historyStr) {
            try {
              const history = JSON.parse(historyStr);
              const found = history.find((i: any) => i.id === data.id && i.media_type === 'tv');
              if (found && found.lastSeason && found.lastEpisode) {
                initSeason = found.lastSeason;
                initEpisode = found.lastEpisode;
              }
            } catch(e){}
          }
          setSelectedSeason(initSeason);
          setSelectedEpisode(initEpisode);
        }`
);

fs.writeFileSync('src/pages/Details.tsx', code);
console.log("Done Details.tsx patch");
