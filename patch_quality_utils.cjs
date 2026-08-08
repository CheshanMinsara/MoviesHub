const fs = require('fs');
let code = fs.readFileSync('src/lib/utils.ts', 'utf8');

code = code.replace(/export const getQualityTag = \([\s\S]*?\};\n?/, '');

fs.writeFileSync('src/lib/utils.ts', code);
console.log("Utils patched");
