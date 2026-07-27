const fs = require('fs');

let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

if (!code.includes('getQualityTag')) {
  code = code.replace(
    "import { slugify } from '@/lib/utils';",
    "import { slugify, getQualityTag } from '@/lib/utils';"
  );
  
  code = code.replace(
    "const title = details.title || details.name;",
    "const title = details.title || details.name;\n  const quality = getQualityTag(releaseDate, type as 'movie' | 'tv');"
  );
  
  code = code.replace(
    "{releaseDate && (\n                  <div className=\"flex items-center gap-1\">\n                    <Calendar className=\"h-4 w-4 text-muted-foreground\" />\n                    <span>{new Date(releaseDate).getFullYear()}</span>\n                  </div>\n                )}",
    "{releaseDate && (\n                  <div className=\"flex items-center gap-1\">\n                    <Calendar className=\"h-4 w-4 text-muted-foreground\" />\n                    <span>{new Date(releaseDate).getFullYear()}</span>\n                  </div>\n                )}\n                <div className={`px-2 py-0.5 text-xs font-bold rounded ${quality === 'HD' ? 'bg-primary/90 text-primary-foreground' : 'bg-destructive/90 text-destructive-foreground'}`}>\n                  {quality}\n                </div>"
  );
  
  fs.writeFileSync('src/pages/Details.tsx', code);
}
console.log("Done");
