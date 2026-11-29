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
  { code: 'ja', name: 'Japanese' },
  { code: 'en', name: 'English' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese (Mandarin)' },
];

const animeSubGenres = [
  { id: 10759, name: 'Action & Adventure' },
  { id: 35, name: 'Comedy' },
  { id: 18, name: 'Drama' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
  { id: 9648, name: 'Mystery' },
  { id: 80, name: 'Crime' },
  { id: 10751, name: 'Family' },
  { id: 10762, name: 'Kids' },
];

const Anime = () => {
  const [items, setItems] = useState<Movie[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popularity.desc');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tmdbPage1 = (page - 1) * 2 + 1;
        const tmdbPage2 = (page - 1) * 2 + 2;

        const [res1, res2] = await Promise.all([
          tmdb.getAnime(
            { genre: selectedGenre, year: selectedYear, language: selectedLanguage, sort: sortBy },
            tmdbPage1,
          ),
          tmdb
            .getAnime(
              { genre: selectedGenre, year: selectedYear, language: selectedLanguage, sort: sortBy },
              tmdbPage2,
            )
            .catch(() => ({ results: [], totalPages: 1 })),
        ]);

        const combinedResults = [...res1.results, ...res2.results];
        const uniqueResults = combinedResults.filter(
          (movie, index, self) => self.findIndex((m) => m.id === movie.id) === index,
        );

        const totalPages = Math.ceil(Math.max(res1.totalPages, res2.totalPages) / 2);

        setItems((prev) => (page === 1 ? uniqueResults : [...prev, ...uniqueResults]));
        setHasMore(page < totalPages);
      } catch (error) {
        console.error('Error fetching anime:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    };
    fetchData();
  }, [page, selectedGenre, selectedYear, selectedLanguage, sortBy]);

  const handleFilterChange = () => {
    setPage(1);
    setItems([]);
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
            Anime
          </h1>
          <p className="text-sm sm:text-base text-white/55">
            Explore top-rated Japanese anime series and classics
          </p>
        </div>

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

            <SortSelect
              value={sortBy}
              mediaType="tv"
              onChange={(v) => {
                setSortBy(v);
                handleFilterChange();
              }}
            />
          </div>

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
            {animeSubGenres.map((genre) => (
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

        <MovieGrid movies={items} isLoading={isLoading} mediaType="tv" />

        <InFeedAd className="my-8" />

        <div ref={loadMoreRef} className="h-10 mt-8 flex justify-center items-center">
          {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-white/55" />}
        </div>
      </div>
    </div>
  );
};

export default Anime;
