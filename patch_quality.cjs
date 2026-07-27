const fs = require('fs');

// 1. MovieCard.tsx
let cardCode = fs.readFileSync('src/components/MovieCard.tsx', 'utf8');
cardCode = cardCode.replace(
  /{[\s\S]*?\/\* Quality Badge \*\/[\s\S]*?<div className="absolute top-2 left-2 z-10">[\s\S]*?<span className={`px-2 py-1 text-\[10px\] font-bold rounded shadow-sm \$\{quality === 'HD' \? 'bg-primary\/90 text-primary-foreground' : 'bg-destructive\/90 text-destructive-foreground'\}`}>[\s\S]*?\{quality\}[\s\S]*?<\/span>[\s\S]*?<\/div>/m,
  `{/* Quality Badge */}
            {quality === 'CAM' && (
              <div className="absolute top-2 left-2 z-10">
                <span className="px-2 py-1 text-[10px] font-bold rounded shadow-sm bg-destructive/90 text-destructive-foreground">
                  CAM
                </span>
              </div>
            )}`
);
fs.writeFileSync('src/components/MovieCard.tsx', cardCode);

// 2. Details.tsx
let detailsCode = fs.readFileSync('src/pages/Details.tsx', 'utf8');
detailsCode = detailsCode.replace(
  /<div className={`px-2 py-0\.5 text-xs font-bold rounded \$\{quality === 'HD' \? 'bg-primary\/90 text-primary-foreground' : 'bg-destructive\/90 text-destructive-foreground'\}`}>[\s\S]*?\{quality\}[\s\S]*?<\/div>/m,
  `{quality === 'CAM' && (
                  <div className="px-2 py-0.5 text-xs font-bold rounded bg-destructive/90 text-destructive-foreground">
                    CAM
                  </div>
                )}`
);
fs.writeFileSync('src/pages/Details.tsx', detailsCode);

console.log("Done");
