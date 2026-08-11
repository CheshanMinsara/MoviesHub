const fs = require('fs');
let code = fs.readFileSync('src/lib/tmdb.ts', 'utf8');

code = code.replace(/const queryParams = new URLSearchParams\(params\);\n\s*const cacheKey = endpoint \+ '\?' \+ queryParams\.toString\(\);/,
`const cacheKey = endpoint + '?' + new URLSearchParams(params).toString();`);

fs.writeFileSync('src/lib/tmdb.ts', code);
