fetch("https://vidsrcme.ru/embed/movie?tmdb=999999999")
  .then(res => res.text())
  .then(text => console.log(text.match(/postMessage/gi)))
  .catch(err => console.error(err));
