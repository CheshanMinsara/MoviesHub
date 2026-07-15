const fs = require('fs');

const specificPosters = [
  "1XS1oqL89opfnbLl8WnZY1O1uJx.jpg", // Game of Thrones
  "ibclBUwEjsvfi8hpdO2i9jdOMUI.jpg", // Legend of the Seeker
  "ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg", // Breaking Bad
  "70mP0nwUmtaL44Y8aoUn6uBjJON.jpg", // The Package (2018)
  "oANi0vEE92nuijiZQgPZ88FSxqQ.jpg", // You
  "aN29llVoCFtBTwDZFtqdD9d8dHb.jpg"  // The Walking Dead
];

const randomPosters = [
  "9cqNxxWXNDNVYzi45cZ5ztVSARV.jpg",
  "8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
  "qhb1qOilapbapxWQn9jtRCMwXJF.jpg",
  "uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
  "r2J02Z2OpNTctfOSN1Ydgii51I3.jpg",
  "1pdfLvkbY9ohJlCjQH2JGjjcNsV.jpg",
  "7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
  "or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  "pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  "6oom5QYQ2yQTMJI3YGQTxAsSqUs.jpg",
  "7iiyP5pUh3mtc3O8tOAwS8c1052.jpg",
  "bOGkgRGdhrBYJSLpXaxhXVstddV.jpg",
  "RYMX2wcKCBAr24UyPD7xwmja8y.jpg",
  "3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
  "vB8o2p4ETnrfiWEgVxHmHWP9yRl.jpg",
  "AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg"
];

const allPosters = [...specificPosters, ...randomPosters];

function shuffle(array) {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex != 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

const generateRow = (dir, speed) => {
  const shuffled = shuffle([...allPosters]);
  const rowImages = [...shuffled, ...shuffled, ...shuffled].map(p => 
    `<img class="splash-poster" src="https://image.tmdb.org/t/p/w300/${p}" alt="" />`
  ).join('');
  return `<div class="splash-row ${dir}" style="animation-duration: ${speed}s">${rowImages}</div>`;
};

const bgHtml = `
    <div class="splash-bg">
      ${generateRow('left', 80)}
      ${generateRow('right', 90)}
      ${generateRow('left', 75)}
      ${generateRow('right', 100)}
      ${generateRow('left', 85)}
    </div>
`;

let html = fs.readFileSync('/app/applet/index.html', 'utf8');

const startIdx = html.indexOf('<div class="splash-bg">');
const endIdx = html.indexOf('<div class="splash-overlay">');

if (startIdx !== -1 && endIdx !== -1) {
  html = html.substring(0, startIdx) + bgHtml + html.substring(endIdx);
  fs.writeFileSync('/app/applet/index.html', html);
  console.log("Success");
} else {
  console.log("Failed to find indices");
}
