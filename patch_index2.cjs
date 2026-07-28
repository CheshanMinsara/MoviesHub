const fs = require('fs');

let code = fs.readFileSync('src/pages/Index.tsx', 'utf8');

code = code.replace(
  /media_type: item.media_type,/,
  `media_type: item.media_type,
            lastSeason: item.lastSeason,
            lastEpisode: item.lastEpisode,`
);

fs.writeFileSync('src/pages/Index.tsx', code);
console.log("Done");
