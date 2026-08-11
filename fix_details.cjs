const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(/<div className="min-h-screen([^>]*)>\n\s*<Helmet>\n\s*<title>\{title\} - MoviesHub<\/title>\n\s*<\/Helmet> className="min-h-screen([^>]*)>/g,
  '<div className="min-h-screen$1>\n      <Helmet>\n        <title>{title} - MoviesHub</title>\n      </Helmet>'
);

// If the above replace didn't work because of malformed state, let's just do a clean fix:
// We can find the exact text in Details.tsx
fs.writeFileSync('src/pages/Details.tsx', code);
