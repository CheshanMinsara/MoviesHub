fetch("https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent("https://vidfast.pro/movie/999999999"))
  .then(res => res.text())
  .then(data => {
    console.log(data.match(/<title>(.*?)<\/title>/));
    console.log(data.substring(0, 300));
  })
  .catch(err => console.error(err));
