import { MovieDetails, Season, Episode } from './tmdb';

export const FALLBACK_GENRES_MOVIE = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" }
];

export const FALLBACK_GENRES_TV = [
  { id: 10759, name: "Action & Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 10762, name: "Kids" },
  { id: 9648, name: "Mystery" },
  { id: 10763, name: "News" },
  { id: 10764, name: "Reality" },
  { id: 10765, name: "Sci-Fi & Fantasy" },
  { id: 10766, name: "Soap" },
  { id: 10767, name: "Talk" },
  { id: 10768, name: "War & Politics" },
  { id: 37, name: "Western" }
];

export const FALLBACK_MOVIES: MovieDetails[] = [
  {
    id: 512200,
    title: "The Package",
    name: "The Package",
    overview: "When a group of teenagers goes on a spring break camping trip, an unfortunate accident sets off a race to save their friend's most prized possession.",
    poster_path: "/70mP0nwUmtaL44Y8aoUn6uBjJON.jpg",
    backdrop_path: "/7W7777777777777777777777777.jpg",
    vote_average: 5.7,
    release_date: "2018-08-10",
    genres: [{ id: 35, name: "Comedy" }]
  },
  {
    id: 693134,
    title: "Dune: Part Two",
    overview: "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.",
    poster_path: "/czembg72g30yy97g96mClG7g8N4.jpg",
    backdrop_path: "/xOMo8BRK7P7m2pZTy0g6176Jm6Y.jpg",
    vote_average: 8.3,
    release_date: "2024-02-27",
    media_type: "movie",
    runtime: 166,
    genres: [{ id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }]
  },
  {
    id: 157336,
    title: "Interstellar",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "/gEU2m6GAnv2vgh6AsbYpI6JlrOA.jpg",
    backdrop_path: "/xJHb8v7v7S7099N9UET3cl76OQA.jpg",
    vote_average: 8.4,
    release_date: "2014-11-05",
    media_type: "movie",
    runtime: 169,
    genres: [{ id: 878, name: "Science Fiction" }, { id: 18, name: "Drama" }, { id: 12, name: "Adventure" }]
  },
  {
    id: 27205,
    title: "Inception",
    overview: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: \"inception\", the implantation of another person's idea into a target's subconscious.",
    poster_path: "/9gk7adHYvHCwb0m788Hr65Yih5Y.jpg",
    backdrop_path: "/8Zg099N9UET3cl76OQA.jpg",
    vote_average: 8.3,
    release_date: "2010-07-15",
    media_type: "movie",
    runtime: 148,
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }]
  },
  {
    id: 872585,
    title: "Oppenheimer",
    overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II, examining his brilliance, hubris, and his ultimate reckoning with the destructive power he helped unleash.",
    poster_path: "/8G9gLa0Y6w0799f0RdrZ.jpg",
    backdrop_path: "/fm6Z7FiS7GE09gU6f6v6Sg6v6Sg.jpg",
    vote_average: 8.1,
    release_date: "2023-07-19",
    media_type: "movie",
    runtime: 180,
    genres: [{ id: 18, name: "Drama" }, { id: 36, name: "History" }]
  },
  {
    id: 155,
    title: "The Dark Knight",
    overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.",
    poster_path: "/qJ2tWvXgIM6uI68g96mClG7g8N4.jpg",
    backdrop_path: "/dqK7YhTB03gLa0Y6w0799f0RdrZ.jpg",
    vote_average: 8.5,
    release_date: "2008-07-16",
    media_type: "movie",
    runtime: 152,
    genres: [{ id: 28, name: "Action" }, { id: 80, name: "Crime" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }]
  },
  {
    id: 550,
    title: "Fight Club",
    overview: "A ticking-time-bomb insomniac and a slippery soap salesman channel male aggression into a shocking new form of therapy. Their concept catches on, with underground \"fight clubs\" forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.",
    poster_path: "/pB8BM76v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    backdrop_path: "/xgvAofct69ofz77V7Yg5asCO9gC.jpg",
    vote_average: 8.4,
    release_date: "1999-10-15",
    media_type: "movie",
    runtime: 139,
    genres: [{ id: 18, name: "Drama" }]
  },
  {
    id: 680,
    title: "Pulp Fiction",
    overview: "A burger-loving hitman, his philosophical partner, a drug-addled gangster's moll and a washed-up boxer converge in this sprawling, comedic crime caper. Their adventures unfurl in three stories that ingeniously trip back and forth through time.",
    poster_path: "/pl9QZg8Ymwm9W96X97S8Cg9U7v2.jpg",
    backdrop_path: "/suA7f7B88v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.5,
    release_date: "1994-09-10",
    media_type: "movie",
    runtime: 154,
    genres: [{ id: 53, name: "Thriller" }, { id: 80, name: "Crime" }]
  },
  {
    id: 129,
    title: "Spirited Away",
    overview: "A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must summon the courage to live and work amongst the spirits, under the demanding eye of the sorceress Yubaba, in order to free herself and her family.",
    poster_path: "/39q7bS6UiEBg72Y2SllgH1vH5IF.jpg",
    backdrop_path: "/Ab8g6wUET3cl76OQA.jpg",
    vote_average: 8.5,
    release_date: "2001-07-20",
    media_type: "movie",
    runtime: 125,
    genres: [{ id: 16, name: "Animation" }, { id: 10751, name: "Family" }, { id: 14, name: "Fantasy" }]
  },
  {
    id: 603,
    title: "The Matrix",
    overview: "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents who are fighting the vast and powerful computers who now rule the earth.",
    poster_path: "/f89gLa0Y6w0799f0RdrZ.jpg",
    backdrop_path: "/76v6Sg6v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.2,
    release_date: "1999-03-30",
    media_type: "movie",
    runtime: 136,
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }]
  },
  {
    id: 569094,
    title: "Spider-Man: Across the Spider-Verse",
    overview: "After reuniting with Gwen Stacy, Brooklyn’s full-time, friendly neighborhood Spider-Man is catapulted across the Multiverse, where he encounters the Spider-Society, a team of Spider-People charged with protecting the Multiverse’s very existence. But when the heroes clash on how to handle a new threat, Miles finds himself pitted against the other Spiders and must redefine what it means to be a hero so he can save the people he loves most.",
    poster_path: "/8G099N9UET3cl76OQA.jpg",
    backdrop_path: "/43v8v7v7S7099N9UET3cl76OQA.jpg",
    vote_average: 8.4,
    release_date: "2023-05-31",
    media_type: "movie",
    runtime: 140,
    genres: [{ id: 16, name: "Animation" }, { id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }]
  }
];

export const FALLBACK_TV: MovieDetails[] = [
  {
    id: 11846,
    name: "Legend of the Seeker",
    title: "Legend of the Seeker",
    overview: "After the mysterious murder of his father, a son's search for answers begins a momentous fight against tyranny.",
    poster_path: "/ibclBUwEjsvfi8hpdO2i9jdOMUI.jpg",
    backdrop_path: "/76v6Sg6v6Sg6v6Sg6v6Sg6v6Sg.jpg", 
    vote_average: 7.4,
    first_air_date: "2008-11-01",
    genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }, { id: 18, name: "Drama" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 22 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 22 }
    ]
  },
  {
    id: 78191,
    name: "You",
    title: "You",
    overview: "A dangerously charming, intensely obsessive young man goes to extreme measures to insert himself into the lives of those he is transfixed by.",
    poster_path: "/oANi0vEE92nuijiZQgPZ88FSxqQ.jpg",
    backdrop_path: "/76v6Sg6v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.1,
    first_air_date: "2018-09-09",
    genres: [{ id: 9648, name: "Mystery" }, { id: 18, name: "Drama" }, { id: 80, name: "Crime" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 10 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 10 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 10 },
      { id: 4, name: "Season 4", season_number: 4, episode_count: 10 }
    ]
  },
  {
    id: 1402,
    name: "The Walking Dead",
    title: "The Walking Dead",
    overview: "Sheriff's deputy Rick Grimes awakens from a coma to find a post-apocalyptic world dominated by flesh-eating zombies. He sets out to find his family and encounters many other survivors along the way.",
    poster_path: "/aN29llVoCFtBTwDZFtqdD9d8dHb.jpg",
    backdrop_path: "/76v6Sg6v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.1,
    first_air_date: "2010-10-31",
    genres: [{ id: 10759, name: "Action & Adventure" }, { id: 18, name: "Drama" }, { id: 10765, name: "Sci-Fi & Fantasy" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 6 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 13 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 16 }
    ]
  },
  {
    id: 1396,
    name: "Breaking Bad",
    title: "Breaking Bad",
    overview: "Walter White, a chemistry teacher, discovers he has cancer and decides to get into the meth-making business to repay his medical debts. His priorities begin to change when he partners with Jesse Pinkman.",
    poster_path: "/ztkUQ6560jY6v6Sg6v6Sg6v6Sg.jpg",
    backdrop_path: "/tsRy66v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.9,
    first_air_date: "2008-01-20",
    media_type: "tv",
    number_of_seasons: 5,
    number_of_episodes: 62,
    genres: [{ id: 18, name: "Drama" }, { id: 80, name: "Crime" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 7 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 13 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 13 },
      { id: 4, name: "Season 4", season_number: 4, episode_count: 13 },
      { id: 5, name: "Season 5", season_number: 5, episode_count: 16 }
    ]
  },
  {
    id: 66732,
    name: "Stranger Things",
    title: "Stranger Things",
    overview: "When a young boy vanishes, a town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
    poster_path: "/x2LSRm27A77b87g96mClG7g8N4.jpg",
    backdrop_path: "/56v2g96mClG7g8N4.jpg",
    vote_average: 8.6,
    first_air_date: "2016-07-15",
    media_type: "tv",
    number_of_seasons: 4,
    number_of_episodes: 34,
    genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }, { id: 18, name: "Drama" }, { id: 9648, name: "Mystery" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 8 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 9 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 8 },
      { id: 4, name: "Season 4", season_number: 4, episode_count: 9 }
    ]
  },
  {
    id: 100088,
    name: "The Last of Us",
    title: "The Last of Us",
    overview: "Twenty years after modern civilization has been destroyed, Joel, a hardened survivor, is hired to smuggle Ellie, a 14-year-old girl, out of an oppressive quarantine zone. What starts as a small job soon becomes a brutal, heartbreaking journey, as they both must traverse the U.S. and depend on each other for survival.",
    poster_path: "/uKv7vSg6v6Sg6v6Sg6v6Sg.jpg",
    backdrop_path: "/tsRy66v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.7,
    first_air_date: "2023-01-15",
    media_type: "tv",
    number_of_seasons: 1,
    number_of_episodes: 9,
    genres: [{ id: 18, name: "Drama" }, { id: 10759, name: "Action & Adventure" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 9 }
    ]
  },
  {
    id: 1399,
    name: "Game of Thrones",
    title: "Game of Thrones",
    overview: "Seven noble families fight for control of the mythical land of Westeros. Friction between the houses leads to full-scale war. All while a very ancient evil awakens in the farthest north.",
    poster_path: "/7W7777777777777777777777777.jpg",
    backdrop_path: "/76v6Sg6v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.4,
    first_air_date: "2011-04-17",
    media_type: "tv",
    number_of_seasons: 8,
    number_of_episodes: 73,
    genres: [{ id: 18, name: "Drama" }, { id: 10765, name: "Sci-Fi & Fantasy" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 10 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 10 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 10 },
      { id: 4, name: "Season 4", season_number: 4, episode_count: 10 },
      { id: 5, name: "Season 5", season_number: 5, episode_count: 10 },
      { id: 6, name: "Season 6", season_number: 6, episode_count: 10 },
      { id: 7, name: "Season 7", season_number: 7, episode_count: 7 },
      { id: 8, name: "Season 8", season_number: 8, episode_count: 6 }
    ]
  },
  {
    id: 85937,
    name: "Demon Slayer: Kimetsu no Yaiba",
    title: "Demon Slayer: Kimetsu no Yaiba",
    overview: "It is the Taisho Period in Japan. Tanjiro, a kindhearted boy who sells charcoal for a living, finds his family slaughtered by a demon. To make matters worse, his younger sister Nezuko, the sole survivor, has been transformed into a demon herself. Though devastated by this grim reality, Tanjiro resolves to become a \"demon slayer\" so that he can turn his sister back into a human, and kill the demon that massacred his family.",
    poster_path: "/x8hG099N9UET3cl76OQA.jpg",
    backdrop_path: "/43v8v7v7S7099N9UET3cl76OQA.jpg",
    vote_average: 8.7,
    first_air_date: "2019-04-06",
    media_type: "tv",
    number_of_seasons: 4,
    number_of_episodes: 55,
    genres: [{ id: 16, name: "Animation" }, { id: 10765, name: "Sci-Fi & Fantasy" }, { id: 10759, name: "Action & Adventure" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 26 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 18 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 11 }
    ]
  },
  {
    id: 1429,
    name: "Attack on Titan",
    title: "Attack on Titan",
    overview: "Several hundred years ago, humans were nearly exterminated by Titans. Titans are typically several stories tall, seem to have no intelligence, devour human beings and, worst of all, seem to do it for the pleasure rather than as a food source. A small percentage of humanity survived by walling themselves in a city protected by extremely high walls, even taller than the biggest Titans. Flash forward to the present and the city has not seen a Titan in over 100 years.",
    poster_path: "/hby66v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    backdrop_path: "/y0v76v6Sg6v6Sg6v6Sg6v6Sg.jpg",
    vote_average: 8.7,
    first_air_date: "2013-04-07",
    media_type: "tv",
    number_of_seasons: 4,
    number_of_episodes: 87,
    genres: [{ id: 16, name: "Animation" }, { id: 10765, name: "Sci-Fi & Fantasy" }, { id: 10759, name: "Action & Adventure" }],
    seasons: [
      { id: 1, name: "Season 1", season_number: 1, episode_count: 25 },
      { id: 2, name: "Season 2", season_number: 2, episode_count: 12 },
      { id: 3, name: "Season 3", season_number: 3, episode_count: 22 },
      { id: 4, name: "Season 4", season_number: 4, episode_count: 28 }
    ]
  }
];

export function getFallbackEpisodeList(tvId: number, seasonNumber: number): Episode[] {
  const show = FALLBACK_TV.find(t => t.id === tvId);
  const season = show?.seasons?.find(s => s.season_number === seasonNumber);
  const count = season?.episode_count || 10;
  
  const episodes: Episode[] = [];
  for (let i = 1; i <= count; i++) {
    episodes.push({
      id: tvId * 1000 + seasonNumber * 100 + i,
      name: `Episode ${i}: The Journey Continues`,
      episode_number: i,
      season_number: seasonNumber,
      overview: `In this exciting episode ${i} of season ${seasonNumber}, the characters face critical decisions and unexpected challenges that push their alliances and survival skills to the absolute limit.`,
      air_date: `2023-02-${10 + i}`,
      still_path: show?.backdrop_path,
      runtime: 44 + (i % 9),
      vote_average: Number((7.5 + (i % 5) * 0.3).toFixed(1)),
    });
  }
  return episodes;
}

export function getFallbackCast(mediaType: 'movie' | 'tv', id: number) {
  const castTemplates = [
    { name: "Matthew McConaughey", character: "Cooper", profile_path: null },
    { name: "Anne Hathaway", character: "Brand", profile_path: null },
    { name: "Jessica Chastain", character: "Murph", profile_path: null },
    { name: "Cillian Murphy", character: "Robert Oppenheimer", profile_path: null },
    { name: "Robert Downey Jr.", character: "Lewis Strauss", profile_path: null },
    { name: "Christian Bale", character: "Bruce Wayne / Batman", profile_path: null },
    { name: "Heath Ledger", character: "Joker", profile_path: null },
    { name: "Bryan Cranston", character: "Walter White", profile_path: null },
    { name: "Aaron Paul", character: "Jesse Pinkman", profile_path: null },
    { name: "Millie Bobby Brown", character: "Eleven", profile_path: null },
    { name: "Pedro Pascal", character: "Joel Miller", profile_path: null },
    { name: "Bella Ramsey", character: "Ellie", profile_path: null }
  ];
  
  return castTemplates.map((c, index) => ({
    id: id + index + 500,
    name: c.name,
    character: c.character,
    profile_path: c.profile_path
  }));
}

export function getFallbackTrailers(mediaType: 'movie' | 'tv', id: number) {
  const keys: Record<number, string> = {
    693134: "Way9Dexny3w", // Dune Part Two
    157336: "zSWdZVtXT7E", // Interstellar
    27205: "YoHD9XEInc0",  // Inception
    872585: "uYPbbksJxIg", // Oppenheimer
    155: "EXeTwQWrcwY",    // The Dark Knight
    550: "zSWdZVtXT7E",    // Fight Club (fallback Interstellar style)
    680: "s7EdQ4FqbhY",    // Pulp Fiction
    129: "ByXuk9QqQkk",    // Spirited Away
    603: "vKQi3bBA1y8",    // The Matrix
    569094: "shW9i6k8Mc0", // Spider-Man
    1396: "HhesaQXLuRY",   // Breaking Bad
    66732: "b9EkMc79ZSU",  // Stranger Things
    100088: "uLtkt8BonwM", // The Last of Us
    1399: "bjqEWgDVy04",   // Game of Thrones
    85937: "VQGCKyVZIM4",  // Demon Slayer
    1429: "MGRm4IzK1SQ"    // Attack on Titan
  };

  const key = keys[id] || "zSWdZVtXT7E"; // default to Interstellar trailer

  return [
    {
      id: `trailer-${id}-1`,
      key: key,
      name: "Official Main Trailer",
      site: "YouTube",
      type: "Trailer",
      official: true,
      published_at: "2023-01-01T00:00:00.000Z"
    },
    {
      id: `trailer-${id}-2`,
      key: key,
      name: "Official Teaser Trailer",
      site: "YouTube",
      type: "Teaser",
      official: true,
      published_at: "2022-12-01T00:00:00.000Z"
    }
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getFallbackData(endpoint: string, params: Record<string, string> = {}): any {
  const cleanEndpoint = endpoint.replace(/^\//, '');
  
  // 1. Genres List
  if (cleanEndpoint === 'genre/movie/list') {
    return { genres: FALLBACK_GENRES_MOVIE };
  }
  if (cleanEndpoint === 'genre/tv/list') {
    return { genres: FALLBACK_GENRES_TV };
  }

  // 2. Credits (Cast)
  if (cleanEndpoint.endsWith('/credits')) {
    const parts = cleanEndpoint.split('/');
    const mediaType = parts[0] as 'movie' | 'tv';
    const id = parseInt(parts[1], 10) || 157336;
    return { cast: getFallbackCast(mediaType, id) };
  }

  // 3. Videos (Trailers)
  if (cleanEndpoint.endsWith('/videos')) {
    const parts = cleanEndpoint.split('/');
    const mediaType = parts[0] as 'movie' | 'tv';
    const id = parseInt(parts[1], 10) || 157336;
    return { results: getFallbackTrailers(mediaType, id) };
  }

  // 4. Season Details
  if (cleanEndpoint.includes('/season/')) {
    const parts = cleanEndpoint.split('/'); // e.g. tv/1396/season/1
    const tvId = parseInt(parts[1], 10) || 1396;
    const seasonNumber = parseInt(parts[3], 10) || 1;
    return { episodes: getFallbackEpisodeList(tvId, seasonNumber) };
  }

  // 5. Single details fetch
  if (/^(movie|tv)\/\d+$/.test(cleanEndpoint)) {
    const parts = cleanEndpoint.split('/');
    const mediaType = parts[0] as 'movie' | 'tv';
    const id = parseInt(parts[1], 10);
    const db = mediaType === 'movie' ? FALLBACK_MOVIES : FALLBACK_TV;
    const item = db.find(x => x.id === id);
    if (item) return item;
    
    // Return standard details as default if ID doesn't exist
    return {
      id: id,
      title: "Unknown Movie/Show",
      name: "Unknown Movie/Show",
      overview: "No summary available for this fallback movie ID. Please configure your VITE_TMDB_API_KEY in the environment settings to load live data directly from TMDB.",
      poster_path: "",
      backdrop_path: "",
      vote_average: 7.0,
      release_date: "2024-01-01",
      media_type: mediaType,
      genres: [{ id: 28, name: "Action" }]
    };
  }

  // 6. Search
  if (cleanEndpoint === 'search/multi') {
    const query = (params.query || '').toLowerCase().trim();
    if (!query) {
      return { results: [...FALLBACK_MOVIES, ...FALLBACK_TV], total_pages: 1 };
    }

    const results = [...FALLBACK_MOVIES, ...FALLBACK_TV].filter(item => {
      const title = (item.title || item.name || '').toLowerCase();
      const overview = (item.overview || '').toLowerCase();
      return title.includes(query) || overview.includes(query);
    });

    return { results, total_pages: 1 };
  }

  // 7. Recommendations
  if (cleanEndpoint.endsWith('/recommendations')) {
    const parts = cleanEndpoint.split('/');
    const mediaType = parts[0] as 'movie' | 'tv';
    const id = parseInt(parts[1], 10);
    const db = mediaType === 'movie' ? FALLBACK_MOVIES : FALLBACK_TV;
    // return other items excluding the current one
    return { results: db.filter(x => x.id !== id).slice(0, 6) };
  }

  // 8. Discover / Genre / Category Filtering
  if (cleanEndpoint.startsWith('discover/')) {
    const mediaType = cleanEndpoint.split('/')[1] === 'tv' ? 'tv' : 'movie';
    const db = mediaType === 'tv' ? FALLBACK_TV : FALLBACK_MOVIES;
    
    // Genre filter
    const withGenres = params.with_genres;
    if (withGenres) {
      const genreIds = withGenres.split(',').map(g => parseInt(g, 10));
      const filtered = db.filter(item => 
        item.genres.some(g => genreIds.includes(g.id))
      );
      return { results: filtered, total_pages: 1 };
    }
    
    return { results: db, total_pages: 1 };
  }

  // 9. Trending, Now Playing, Popular, Upcoming List
  if (cleanEndpoint.startsWith('trending/') || cleanEndpoint.endsWith('/popular') || cleanEndpoint.endsWith('/now_playing') || cleanEndpoint.endsWith('/upcoming')) {
    // Determine type
    const isTV = cleanEndpoint.includes('/tv/') || cleanEndpoint.endsWith('/tv/popular');
    if (isTV) {
      return { results: FALLBACK_TV, total_pages: 1 };
    }
    
    // Mix movies and TV for trending/all
    if (cleanEndpoint.includes('/all/')) {
      const mixed = [];
      const minLen = Math.min(FALLBACK_MOVIES.length, FALLBACK_TV.length);
      for (let i = 0; i < minLen; i++) {
        mixed.push(FALLBACK_MOVIES[i]);
        mixed.push(FALLBACK_TV[i]);
      }
      return { results: mixed, total_pages: 1 };
    }

    return { results: FALLBACK_MOVIES, total_pages: 1 };
  }

  // Default fallback
  return { results: [], total_pages: 1 };
}
