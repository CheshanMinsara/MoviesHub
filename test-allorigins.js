fetch("https://api.allorigins.win/get?url=" + encodeURIComponent("https://player.videasy.to/movie/27205"))
  .then(res => res.json())
  .then(data => console.log("Status:", data.status.http_code, "Length:", data.contents.length))
  .catch(err => console.error(err));
