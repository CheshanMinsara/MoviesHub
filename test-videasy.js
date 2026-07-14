fetch("https://player.videasy.net/movie/27205")
  .then(res => res.text())
  .then(text => {
     let lines = text.split('\n');
     for(let i=0; i<lines.length; i++) {
        if(lines[i].includes("message")) console.log("Line " + i + ": " + lines[i].substring(0, 100));
     }
  })
  .catch(err => console.error(err));
