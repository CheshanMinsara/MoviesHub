const fs = require('fs');
let code = fs.readFileSync('src/lib/utils.ts', 'utf8');
code = code.replace(/diffDays <= 21/g, 'diffDays <= 14');
fs.writeFileSync('src/lib/utils.ts', code);
console.log("Done");
