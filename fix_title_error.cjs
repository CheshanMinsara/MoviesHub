const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

// Remove all existing Helmets setting the title
code = code.replace(/<Helmet>\s*<title>\{title\} - MoviesHub<\/title>\s*<\/Helmet>/g, '');

// Insert it in the correct place
code = code.replace(
  /<div className="min-h-screen bg-background animate-fade-in">/,
  '<div className="min-h-screen bg-background animate-fade-in">\n      <Helmet><title>{title} - MoviesHub</title></Helmet>'
);

fs.writeFileSync('src/pages/Details.tsx', code);
console.log("Patched Details.tsx");
