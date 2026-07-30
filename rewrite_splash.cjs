const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Find all poster urls
const posterMatches = html.match(/https:\/\/image\.tmdb\.org\/t\/p\/w154\/[^"]*\.jpg/g);
// get unique ones
const uniquePosters = [...new Set(posterMatches)];

// Replace the contents of splash-bg
const newSplashBg = `<div class="splash-bg" id="splash-bg"></div>
    <script>
      (function() {
        var posters = ${JSON.stringify(uniquePosters)};
        // shuffle array
        for (let i = posters.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [posters[i], posters[j]] = [posters[j], posters[i]];
        }
        
        var bg = document.getElementById('splash-bg');
        if (bg) {
          // create 5 rows
          var html = '';
          var posterIdx = 0;
          var numPosters = posters.length;
          
          for (var r = 0; r < 5; r++) {
            var dir = (r % 2 === 0) ? 'left' : 'right';
            html += '<div class="splash-row ' + dir + '">';
            // Add 16 posters per row, duplicate them so it scrolls seamlessly
            var rowHtml = '';
            for (var p = 0; p < 16; p++) {
              rowHtml += '<img class="splash-poster" src="' + posters[posterIdx % numPosters] + '" alt="" loading="lazy" />';
              posterIdx++;
            }
            // duplicate
            html += rowHtml + rowHtml;
            html += '</div>';
          }
          bg.innerHTML = html;
        }
      })();
    </script>`;

html = html.replace(/<div class="splash-bg">[\s\S]*?<\/div>\s*<div class="splash-overlay">/, newSplashBg + '\\n    <div class="splash-overlay">');

fs.writeFileSync('index.html', html);
console.log("Rewrote index.html splash screen to be dynamic!");
