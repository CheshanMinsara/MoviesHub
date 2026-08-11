const fs = require('fs');
let code = fs.readFileSync('src/pages/Details.tsx', 'utf8');

code = code.replace(/<div className="min-h-screen bg-background pb-20">\s*<Helmet>[\s\S]*?<\/Helmet> className="min-h-screen bg-background">/g, 
  `<div className="min-h-screen bg-background pb-20">
      <Helmet>
        <title>{title} - MoviesHub</title>
      </Helmet>`
);

// and also check if there are other bad replacements
code = code.replace(/<Helmet>\s*<title>\{title\} - MoviesHub<\/title>\s*<\/Helmet> className="min-h-screen([^>]*)>/g, '<Helmet><title>{title} - MoviesHub</title></Helmet>');

fs.writeFileSync('src/pages/Details.tsx', code);
