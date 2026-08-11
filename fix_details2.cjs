const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(/<Helmet>\s*<title>\{title\} - MoviesHub<\/title>\s*<\/Helmet> className="min-h-screen[^>]*>/g, '<Helmet><title>{title} - MoviesHub</title></Helmet>');

fs.writeFileSync('src/pages/Details.tsx', code);
