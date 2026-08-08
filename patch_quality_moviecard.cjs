const fs = require('fs');
let code = fs.readFileSync('src/components/MovieCard.tsx', 'utf8');

code = code.replace(/,\s*getQualityTag\s*/, '');
code = code.replace(/const quality = getQualityTag[^;]+;\n/, '');
code = code.replace(/\{\s*quality === 'CAM' && \([\s\S]*?CAM\s*<\/span>\s*<\/div>\s*\)\}/, '');

fs.writeFileSync('src/components/MovieCard.tsx', code);
console.log("MovieCard patched");
