const fs = require('fs');
let code = fs.readFileSync('src/components/ScrollToTop.tsx', 'utf8');

code = code.replace(/let timeoutId: any;/, 'let timeoutId: ReturnType<typeof setTimeout>;');

fs.writeFileSync('src/components/ScrollToTop.tsx', code);
