const fs = require('fs');
let code = fs.readFileSync('src/hooks/use-continue-watching.ts', 'utf8');

code = code.replace(/catch \(e\) \{\}/g, 'catch (e) { /* ignore */ }');

fs.writeFileSync('src/hooks/use-continue-watching.ts', code);
console.log("Patched cw lint");
