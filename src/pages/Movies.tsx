import { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { Movie, tmdb } from '@/lib/tmdb';
import { InFeedAd } from '@/components/AdSense';
import { Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SortSelect } from '@/components/SortSelect';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'kn', name: 'Kannada' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese (Mandarin)' },
  { code: 'th', name: 'Thai' },
  { code: 'id', name: 'Indonesian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'ar', name: 'Arabic' },
  { code: 'pl', name: 'Polish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'ru', name: 'Russian' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'ms', name: 'Malay' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'ur', name: 'Urdu' },
];

const countries = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'IN', name: 'India' },
  { code: 'SG', name: 'Singapore' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'PH', name: 'Philippines' },
  { code: 'TH', name: 'Thailand' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'CN', name: 'China' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'TW', name: 'Taiwan' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'PT', name: 'Portugal' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'BE', name: 'Belgium' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AT', name: 'Austria' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'PL', name: 'Poland' },
  { code: 'TR', name: 'Turkey' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'AR', name: 'Argentina' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'EG', name: 'Egypt' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'BD', name: 'Bangladesh' },
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'NP', name: 'Nepal' },
];

const Movies = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<{ id: number; name: string }[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popularity.desc');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      const genreList = await tmdb.getGenres('movie');
      setGenres(genreList);
    };
    fetchGenres();
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const filters = {
          genre: selectedGenre,
          year: selectedYear,
          language: selectedLanguage,
          country: selectedCountry,
          sort: sortBy,
        };
        const tmdbPage1 = (page - 1) * 2 + 1;
        const tmdbPage2 = (page - 1) * 2 + 2;

        const [res1, res2] = await Promise.all([
          tmdb.getFiltered('movie', filters, tmdbPage1),
          tmdb.getFiltered('movie', filters, tmdbPage2).catch(() => ({ results: [], totalPages: 1 })),
        ]);

        const combinedResults = [...res1.results, ...res2.results];
        const uniqueResults = combinedResults.filter(
          (movie, index, self) => self.findIndex((m) => m.id === movie.id) === index,
        );

        const totalPages = Math.ceil(Math.max(res1.totalPages, res2.totalPages) / 2);

        setMovies((prev) => (page === 1 ? uniqueResults : [...prev, ...uniqueResults]));
        setHasMore(page < totalPages);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    };

    fetchMovies();
  }, [page, selectedGenre, selectedYear, selectedLanguage, selectedCountry, sortBy]);

  const handleFilterChange = () => {
    setPage(1);
    setMovies([]);
    setIsLoading(true);
  };

  const handleGenreChange = (genreId: number | null) => {
    setSelectedGenre(genreId);
    handleFilterChange();
  };

  const loadMoreRef = useRef<HTMLDivElement>(null);
  const isLoadingMoreRef = useRef(isLoadingMore);
  const hasMoreRef = useRef(hasMore);

  useEffect(() => {
    isLoadingMoreRef.current = isLoadingMore;
    hasMoreRef.current = hasMore;
  }, [isLoadingMore, hasMore]);

  const loadMore = useCallback(() => {
    if (isLoadingMoreRef.current || !hasMoreRef.current) return;
    setIsLoadingMore(true);
    setPage((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '1000px' },
    );

    const current = loadMoreRef.current;
    if (current) observer.observe(current);

    return () => {
      if (current) observer.unobserve(current);
    };
  }, [loadMore]);

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-28 shell gutter pb-14">
        <div className="mb-8 opacity-0 animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2">
            Movies
          </h1>
          <p className="text-sm sm:text-base text-white/55">
            Discover popular, trending, and top-rated films
          </p>
        </div>

        {/* Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-wrap gap-2.5">
            <Select
              value={selectedYear}
              onValueChange={(value) => {
                setSelectedYear(value === 'all' ? '' : value);
                handleFilterChange();
              }}
            >
              <SelectTrigger className="w-[140px] rounded-full glass border-white/12 text-white/90 h-10 px-4">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-white/15 rounded-2xl">
                <SelectItem value="all">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedLanguage}
              onValueChange={(value) => {
                setSelectedLanguage(value === 'all' ? '' : value);
                handleFilterChange();
              }}
            >
              <SelectTrigger className="w-[148px] rounded-full glass border-white/12 text-white/90 h-10 px-4">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-white/15 rounded-2xl">
                <SelectItem value="all">All Languages</SelectItem>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedCountry}
              onValueChange={(value) => {
                setSelectedCountry(value === 'all' ? '' : value);
                handleFilterChange();
              }}
            >
              <SelectTrigger className="w-[148px] rounded-full glass border-white/12 text-white/90 h-10 px-4">
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-white/15 rounded-2xl">
                <SelectItem value="all">All Countries</SelectItem>
                {countries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <SortSelect
              value={sortBy}
              mediaType="movie"
              onChange={(v) => {
                setSortBy(v);
                handleFilterChange();
              }}
            />
          </div>

          {/* Genre Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleGenreChange(null)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all ${
                selectedGenre === null
                  ? 'capsule-btn-lit'
                  : 'glass text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              All
            </button>
            {genres.map((genre) => (
              <button
                key={genre.id}
                type="button"
                onClick={() => handleGenreChange(genre.id)}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all ${
                  selectedGenre === genre.id
                    ? 'capsule-btn-lit'
                    : 'glass text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>

        <MovieGrid movies={movies} isLoading={isLoading} mediaType="movie" />

        <InFeedAd className="my-8" />

        <div ref={loadMoreRef} className="h-10 mt-8 flex justify-center items-center">
          {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-white/55" />}
        </div>
      </div>
    </div>
  );
};

export default Movies;
