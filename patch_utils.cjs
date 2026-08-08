const fs = require('fs');

let code = fs.readFileSync('src/lib/utils.ts', 'utf8');

// Change 45 days to 21 days (or 30)
code = code.replace(/diffDays <= 45/g, 'diffDays <= 21');

fs.writeFileSync('src/lib/utils.ts', code);
console.log("Done");
