fetch("https://corsproxy.io/?" + encodeURIComponent("https://player.videasy.to/movie/999999999"))
  .then(res => res.text())
  .then(text => {
    console.log(text.substring(0, 200));
  })
  .catch(err => console.error("fetch err:", err));
