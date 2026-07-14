fetch("https://player.videasy.to/movie/999999999", { mode: 'no-cors' })
  .then(() => console.log("Success (opaque)"))
  .catch(err => console.error("Error:", err));

fetch("https://this-domain-does-not-exist-12345.com", { mode: 'no-cors' })
  .then(() => console.log("Success (opaque)"))
  .catch(err => console.error("Error:", err.message));
