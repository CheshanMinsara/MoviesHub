const fs = require('fs');
['src/components/LatestTrailers.tsx', 'src/components/MediaSection.tsx'].forEach(file => {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(
    'src={`https://www.youtube.com/embed/${activeTrailer}?autoplay=1`}',
    'src={`https://www.youtube-nocookie.com/embed/${activeTrailer}?autoplay=1&origin=${window.location.origin}`}'
  );
  // Also try replacing www.youtube.com with www.youtube-nocookie.com, sometimes that avoids tracker blocking causing 153.
  fs.writeFileSync(file, code);
});
console.log("Done");
