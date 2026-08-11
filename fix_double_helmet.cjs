const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(/<Helmet>\s*<title>\{title\} - MoviesHub<\/title>\s*<\/Helmet>\s*<Helmet><title>\{title\} - MoviesHub<\/title><\/Helmet>/g, 
  '<Helmet><title>{title} - MoviesHub</title></Helmet>'
);

// If they are formatted differently:
code = code.replace(/<Helmet>\s*<title>\{title\} - MoviesHub<\/title>\s*<\/Helmet>/g, '');
code = code.replace(/className="min-h-screen bg-background pb-20">/g, 'className="min-h-screen bg-background pb-20">\n      <Helmet><title>{title} - MoviesHub</title></Helmet>');

fs.writeFileSync('src/pages/Details.tsx', code);
