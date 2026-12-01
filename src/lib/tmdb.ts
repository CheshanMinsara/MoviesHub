const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title: string;
  name?: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: 'movie' | 'tv';
  adult?: boolean;
}

export interface MovieDetails extends Movie {
  genres: { id: number; name: string }[];
  tagline?: string;
  status?: string;
  runtime?: number;
  episode_run_time?: number[];
  last_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: Season[];
  networks?: { id: number; name: string; logo_path?: string | null; origin_country?: string }[];
  original_language?: string;
  spoken_languages?: { english_name: string; iso_639_1: string; name: string }[];
  production_companies?: { id: number; name: string; logo_path?: string | null; origin_country?: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  budget?: number;
  revenue?: number;
  popularity?: number;
  vote_count?: number;
  created_by?: { id: number; name: string; profile_path?: string | null }[];
  release_dates?: {
    results: {
      iso_3166_1: string;
      release_dates: { certification: string; type: number }[];
    }[];
  };
  content_ratings?: {
    results: {
      iso_3166_1: string;
      rating: string;
    }[];
  };
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date?: string;
}

export interface Episode {
  id: number;
  name: string;
  episode_number: number;
  season_number: number;
  overview: string;
  still_path?: string;
  air_date?: string;
  runtime?: number;
  vote_average?: number;
}

import { getFallbackData } from './tmdbFallbackData';

const cache = new Map();
const fetchFromTMDB = async (endpoint: string, params: Record<string, string> = {}) => {
  const cacheKey = endpoint + '?' + new URLSearchParams(params).toString();
  if (cache.has(cacheKey)) {
    const cachedData = cache.get(cacheKey);
    // Cache for 5 minutes
    if (Date.now() - cachedData.timestamp < 5 * 60 * 1000) {
      return cachedData.data;
    }
  }

  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  
  // If API Key is empty or matches the known invalid key, avoid making the network call and use high-quality local data directly.
  if (!apiKey || apiKey === '844dba0e588b4a6fb7a7c2be63d41e24') {
    return getFallbackData(endpoint, params);
  }

  const isAdultCapableEndpoint =
    endpoint.startsWith('/search') || endpoint.startsWith('/discover');

  const queryParams = new URLSearchParams({
    api_key: apiKey,
    ...(isAdultCapableEndpoint ? { include_adult: 'true' } : {}),
    ...params,
  });

  try {
    const response = await fetch(`https://api.themoviedb.org/3${endpoint}?${queryParams.toString()}`);
    if (!response.ok) {
      console.warn(`TMDB API returned non-200 status (${response.status}). Falling back to local data.`);
      return getFallbackData(endpoint, params);
    }
    return await response.json();
  } catch (error) {
    console.warn('Failed to fetch from TMDB API, falling back to local data. Error:', error);
    return getFallbackData(endpoint, params);
  }
};

interface CleanedQueryParts {
  query: string;
  year?: string;
  season?: string;
  episode?: string;
  originalQuery: string;
}

function preprocessQuery(rawQuery: string): CleanedQueryParts {
  const originalQuery = rawQuery;
  let q = rawQuery.toLowerCase();
  
  // Extract season information (e.g., "season 1", "s1", "s01")
  let season: string | undefined;
  const seasonMatch = q.match(/\b(?:season|s)\s*(\d+)\b/);
  if (seasonMatch) {
    season = seasonMatch[1];
    q = q.replace(/\b(?:season|s)\s*\d+\b/g, '');
  }
  
  // Extract episode information (e.g., "episode 5", "ep 5", "e5", "e05")
  let episode: string | undefined;
  const epMatch = q.match(/\b(?:episode|ep|e)\s*(\d+)\b/);
  if (epMatch) {
    episode = epMatch[1];
    q = q.replace(/\b(?:episode|ep|e)\s*\d+\b/g, '');
  }

  // Extract s01e01 formats
  const seMatch = q.match(/\bs(\d+)\s*e(\d+)\b/);
  if (seMatch) {
    season = seMatch[1];
    episode = seMatch[2];
    q = q.replace(/\bs(\d+)\s*e(\d+)\b/g, '');
  }

  // Extract year (e.g., 2018)
  let year: string | undefined;
  const yearMatch = q.match(/\b(19\d\d|20\d\d)\b/);
  if (yearMatch) {
    year = yearMatch[1];
    q = q.replace(/\b(19\d\d|20\d\d)\b/g, '');
  }

  // Clean extra spaces and common non-title characters
  q = q.replace(/[()\-+.:,;&|/]/g, ' ').replace(/\s+/g, ' ').trim();

  return {
    query: q || rawQuery,
    year,
    season,
    episode,
    originalQuery
  };
}

function scoreResult(item: Movie, searchParts: CleanedQueryParts): number {
  let score = 0;
  const originalCleaned = searchParts.originalQuery.toLowerCase().trim();
  const cleanQ = searchParts.query.toLowerCase().trim();
  const title = (item.title || item.name || '').toLowerCase().trim();
  const overview = (item.overview || '').toLowerCase();
  const releaseDate = item.release_date || item.first_air_date || '';
  
  // 1. Exact or partial direct title match on full original search term
  if (title === originalCleaned) {
    score += 1000;
  } else if (title.startsWith(originalCleaned + ' ')) {
    score += 800;
  } else if (title.includes(originalCleaned)) {
    score += 600;
  }
  
  // 2. Exact or partial match on stripped cleaned title query
  if (title === cleanQ) {
    score += 500;
  } else if (title.startsWith(cleanQ + ' ')) {
    score += 400;
  } else if (title.includes(cleanQ)) {
    score += 300;
  }
  
  // 3. Keyword-level token matching (Google-like logic: matches even if in wrong order or with "middle names")
  const queryKeywords = cleanQ.split(/\s+/).filter(w => w.length > 1);
  let matchedKeywords = 0;
  queryKeywords.forEach(kw => {
    if (title.includes(kw)) {
      score += 100; // key match in title
      matchedKeywords++;
    } else if (overview.includes(kw)) {
      score += 20; // key match in overview
    }
  });

  // Mega bonus if ALL keywords match in title
  if (queryKeywords.length > 0 && matchedKeywords === queryKeywords.length) {
    score += 400;
  } else if (queryKeywords.length > 0) {
    // Add fractional score for high degree of keyword match
    score += (matchedKeywords / queryKeywords.length) * 200;
  }
  
  // 4. Year-specific matches
  if (searchParts.year) {
    if (releaseDate.includes(searchParts.year)) {
      score += 800; // match year exactly
    } else {
      // Small penalty if we are searching for a specific year but this is not it
      score -= 300;
    }
  }

  // 5. Popularity context / Quality boost (minor weight, to break ties with best match)
  score += (item.vote_average || 0) * 5;
  
  return score;
}

export const tmdb = {
  // Optimized image sizes for better performance
  // Posters: w342 (342px) - optimal for card grids
  // Backdrops: w1280 (1280px) - optimal for hero/backgrounds
  // Profile: w185 (185px) - optimal for cast photos
  getImageUrl: (path: string, size: 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w342') => {
    if (!path) return '/placeholder.svg';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
  },

  getPosterUrl: (path: string) => {
    if (!path) return '/placeholder.svg';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${TMDB_IMAGE_BASE_URL}/w342${path}`;
  },

  getBackdropUrl: (path: string) => {
    if (!path) return '/placeholder.svg';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${TMDB_IMAGE_BASE_URL}/w1280${path}`;
  },

  getProfileUrl: (path: string) => {
    if (!path) return '/placeholder.svg';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${TMDB_IMAGE_BASE_URL}/w185${path}`;
  },

  getTrending: async (mediaType: 'movie' | 'tv' | 'all' = 'movie', timeWindow: 'day' | 'week' = 'week') => {
    const data = await fetchFromTMDB(`/trending/${mediaType}/${timeWindow}`);
    return (data.results || []) as Movie[];
  },

  getNowPlaying: async () => {
    const data = await fetchFromTMDB('/movie/now_playing');
    return (data.results || []) as Movie[];
  },

  getUpcoming: async () => {
    const data = await fetchFromTMDB('/movie/upcoming');
    return (data.results || []) as Movie[];
  },

  getPopular: async (mediaType: 'movie' | 'tv' = 'movie', page: number = 1) => {
    const data = await fetchFromTMDB(`/${mediaType}/popular`, { page: page.toString() });
    return { results: (data.results || []) as Movie[], totalPages: data.total_pages || 1 };
  },

  getDetails: async (mediaType: 'movie' | 'tv', id: number) => {
    const data = await fetchFromTMDB(`/${mediaType}/${id}`, {
      append_to_response: 'release_dates,content_ratings',
    });
    return data as MovieDetails;
  },

  search: async (query: string, page: number = 1) => {
    const cleanInfo = preprocessQuery(query);
    
    // Perform TMDB query
    const promises = [
      fetchFromTMDB('/search/multi', {
        query: cleanInfo.query,
        page: page.toString(),
        include_adult: 'true',
      })
    ];
    
    // If the original query had extra words or numbers, also query TMDB with the raw query to be absolutely safe
    if (cleanInfo.query !== query && cleanInfo.query.length >= 2) {
      promises.push(
        fetchFromTMDB('/search/multi', {
          query: query,
          page: page.toString(),
          include_adult: 'true',
        }).catch(() => ({ results: [] }))
      );
    }
    
    const responses = await Promise.all(promises);
    
    // Combine and deduplicate
    const idMap = new Map<number, Movie>();
    responses.forEach(resp => {
      const results = resp.results || [];
      results.forEach((item: Movie) => {
        if (item.media_type === 'movie' || item.media_type === 'tv') {
          idMap.set(item.id, item);
        }
      });
    });
    
    const combinedResults = Array.from(idMap.values());
    
    // Rank results based on our scoring algorithm
    const scoredResults = combinedResults.map(item => ({
      item,
      score: scoreResult(item, cleanInfo)
    }));
    
    // Sort descending by score
    scoredResults.sort((a, b) => b.score - a.score);
    
    const primaryResp = responses[0];
    const totalPages = (primaryResp && primaryResp.total_pages) || 1;

    return {
      results: scoredResults.map(sr => sr.item),
      totalPages: totalPages
    };
  },

  getByGenre: async (
    mediaType: 'movie' | 'tv',
    genreId: number,
    page: number = 1
  ) => {
    const data = await fetchFromTMDB(`/discover/${mediaType}`, {
      with_genres: genreId.toString(),
      page: page.toString(),
      include_adult: 'true',
    });
    return { results: (data.results || []) as Movie[], totalPages: data.total_pages || 1 };
  },

  getFiltered: async (
    mediaType: 'movie' | 'tv',
    filters: {
      genre?: number | null;
      year?: string;
      language?: string;
      country?: string;
      sort?: string;
    },
    page: number = 1
  ) => {
    const params: Record<string, string> = {
      page: page.toString(),
      sort_by: filters.sort || 'popularity.desc',
      include_adult: 'true',
    };
    
    if (filters.genre) {
      params.with_genres = filters.genre.toString();
    }
    if (filters.year) {
      if (mediaType === 'movie') {
        params.primary_release_year = filters.year;
      } else {
        params.first_air_date_year = filters.year;
      }
    }
    if (filters.language) {
      params.with_original_language = filters.language;
    }
    if (filters.country) {
      params.with_origin_country = filters.country;
    }
    
    const data = await fetchFromTMDB(`/discover/${mediaType}`, params);
    return { results: (data.results || []) as Movie[], totalPages: data.total_pages || 1 };
  },

  getAnime: async (
    filters: { genre?: number | null; year?: string; language?: string; sort?: string } = {},
    page: number = 1
  ) => {
    const genres = filters.genre ? `16,${filters.genre}` : '16';
    const params: Record<string, string> = {
      page: page.toString(),
      with_genres: genres,
      with_origin_country: 'JP',
      sort_by: filters.sort || 'popularity.desc',
      include_adult: 'true',
    };
    if (filters.year) params.first_air_date_year = filters.year;
    if (filters.language) params.with_original_language = filters.language;
    else params.with_original_language = 'ja';
    const data = await fetchFromTMDB('/discover/tv', params);
    return { results: (data.results || []) as Movie[], totalPages: data.total_pages || 1 };
  },

  getGenres: async (mediaType: 'movie' | 'tv') => {
    const data = await fetchFromTMDB(`/genre/${mediaType}/list`);
    return (data.genres || []) as { id: number; name: string }[];
  },

  getSeasonDetails: async (tvId: number, seasonNumber: number) => {
    const data = await fetchFromTMDB(`/tv/${tvId}/season/${seasonNumber}`);
    return {
      episodes: (data.episodes || []) as Episode[],
    };
  },

  getCredits: async (mediaType: 'movie' | 'tv', id: number) => {
    const data = await fetchFromTMDB(`/${mediaType}/${id}/credits`);
    return {
      cast: (data.cast || []).slice(0, 18) as {
        id: number;
        name: string;
        character: string;
        profile_path: string | null;
      }[],
      crew: (data.crew || []) as {
        id: number;
        name: string;
        job: string;
        department: string;
        profile_path: string | null;
      }[],
    };
  },

  getRecommendations: async (mediaType: 'movie' | 'tv', id: number) => {
    const data = await fetchFromTMDB(`/${mediaType}/${id}/recommendations`);
    return (data.results || []) as Movie[];
  },

  getVideos: async (mediaType: 'movie' | 'tv', id: number) => {
    const data = await fetchFromTMDB(`/${mediaType}/${id}/videos`);
    return (data.results || []) as {
      id: string;
      key: string;
      name: string;
      site: string;
      type: string;
      official: boolean;
      published_at?: string;
    }[];
  },

  getImages: async (mediaType: 'movie' | 'tv', id: number) => {
    const data = await fetchFromTMDB(`/${mediaType}/${id}/images`);
    return {
      posters: (data.posters || []) as { file_path: string; width: number; height: number }[],
      backdrops: (data.backdrops || []) as { file_path: string; width: number; height: number }[],
      logos: (data.logos || []) as {
        file_path: string;
        iso_639_1: string | null;
        width: number;
        height: number;
      }[],
    };
  },
};