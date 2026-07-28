const fs = require('fs');

let code = fs.readFileSync('src/components/MovieCard.tsx', 'utf8');

code = code.replace(
  /<p className="text-xs text-muted-foreground">\{year\}<\/p>/,
  `{ (movie as any).lastSeason && (movie as any).lastEpisode ? (
              <p className="text-xs font-medium text-primary mt-1">
                S{(movie as any).lastSeason} E{(movie as any).lastEpisode}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">{year}</p>
            )}`
);

fs.writeFileSync('src/components/MovieCard.tsx', code);
console.log("Done");
