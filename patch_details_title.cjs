const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

if (!code.includes('Helmet')) {
  code = code.replace(/import React/, 'import { Helmet } from "react-helmet-async";\nimport React');
  // insert helmet right after return (
  code = code.replace(
    /return \(\s*<div/,
    `return (\n    <div className="min-h-screen bg-background pb-20">\n      <Helmet>\n        <title>{title} - MoviesHub</title>\n      </Helmet>`
  );
  // Actually, wait, it returns multiple divs maybe. Let's find exactly.
  // We can just find `<div className="min-h-screen` and put it before it in a fragment, or inside it.
  code = code.replace(
    /return \(\s*<div className="min-h-screen([^>]*)>/,
    `return (\n    <div className="min-h-screen$1>\n      <Helmet>\n        <title>{title} - MoviesHub</title>\n      </Helmet>`
  );
  
  fs.writeFileSync('src/pages/Details.tsx', code);
  console.log("Patched Details.tsx for dynamic titles");
}
