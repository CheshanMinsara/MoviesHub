const fs = require('fs');
let code = fs.readFileSync('src/lib/tmdb.ts', 'utf8');

if (!code.includes('const cache = new Map();')) {
  // Add simple in-memory cache to fetchFromTMDB
  code = code.replace(
    /const fetchFromTMDB = async \(endpoint: string, params: Record<string, string> = \{\}\) => \{/,
    `const cache = new Map();
const fetchFromTMDB = async (endpoint: string, params: Record<string, string> = {}) => {
  const queryParams = new URLSearchParams(params);
  const cacheKey = endpoint + '?' + queryParams.toString();
  if (cache.has(cacheKey)) {
    const cachedData = cache.get(cacheKey);
    // Cache for 5 minutes
    if (Date.now() - cachedData.timestamp < 5 * 60 * 1000) {
      return cachedData.data;
    }
  }
`
  );
  
  code = code.replace(
    /return json;/,
    `cache.set(cacheKey, { data: json, timestamp: Date.now() });
    return json;`
  );
  
  fs.writeFileSync('src/lib/tmdb.ts', code);
  console.log("Patched tmdb.ts with in-memory caching");
}
