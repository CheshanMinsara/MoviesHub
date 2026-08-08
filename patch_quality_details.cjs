const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(/,\s*getQualityTag\s*/, '');
code = code.replace(/const quality = getQualityTag[^;]+;\n/, '');
code = code.replace(/\{\s*quality === 'CAM' && \([\s\S]*?CAM\s*<\/div>\s*\)\}/, '');

fs.writeFileSync('src/pages/Details.tsx', code);
console.log("Details patched");
