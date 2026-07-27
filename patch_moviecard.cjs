const fs = require('fs');

let code = fs.readFileSync('src/components/MovieCard.tsx', 'utf8');

if (!code.includes('getQualityTag')) {
  code = code.replace(
    "import { slugify } from '@/lib/utils';",
    "import { slugify, getQualityTag } from '@/lib/utils';"
  );
  
  code = code.replace(
    "const slug = slugify(title);",
    "const slug = slugify(title);\n  const quality = getQualityTag(releaseDate, mediaType);"
  );
  
  // Add badge inside the top left of the poster container
  code = code.replace(
    "{/* Hover overlay */}",
    "{/* Quality Badge */}\n            <div className=\"absolute top-2 left-2 z-10\">\n              <span className={`px-2 py-1 text-[10px] font-bold rounded shadow-sm ${quality === 'HD' ? 'bg-primary/90 text-primary-foreground' : 'bg-destructive/90 text-destructive-foreground'}`}>\n                {quality}\n              </span>\n            </div>\n            {/* Hover overlay */}"
  );
  
  // Also fix the Add to list button position since we put the badge at top-2 left-2
  code = code.replace(
    "className=\"absolute top-2 left-2 h-9 w-9",
    "className=\"absolute top-10 left-2 h-9 w-9"
  );
  
  fs.writeFileSync('src/components/MovieCard.tsx', code);
}
console.log("Done");
