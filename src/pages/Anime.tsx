import { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { Movie, tmdb } from '@/lib/tmdb';
import { InFeedAd } from '@/components/AdSense';
import { Button } from '@/components/ui/button';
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

// Common anime sub-genres (TMDB TV genre IDs, excluding 16 Animation which is always applied)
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
            tmdbPage1
          ),
          tmdb.getAnime(
            { genre: selectedGenre, year: selectedYear, language: selectedLanguage, sort: sortBy },
            tmdbPage2
          ).catch(() => ({ results: [], totalPages: 1 }))
        ]);

        const combinedResults = [...res1.results, ...res2.results];
        const uniqueResults = combinedResults.filter(
          (movie, index, self) => self.findIndex((m) => m.id === movie.id) === index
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
      { rootMargin: '1000px' }
    );
    const current = loadMoreRef.current;
    if (current) observer.observe(current);
    return () => {
      if (current) observer.unobserve(current);
    };
  }, [loadMore]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 container mx-auto px-4 pb-12">
        <div className="mb-8 opacity-0 animate-fade-in-up">
          <h1 className="text-4xl md:text-5xl font-bold mb-2 text-gradient">Popular Anime</h1>
          <p className="text-muted-foreground">Discover the best Japanese anime series</p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex flex-wrap gap-3">
            <Select
              value={selectedYear}
              onValueChange={(value) => {
                setSelectedYear(value === 'all' ? '' : value);
                handleFilterChange();
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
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
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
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
              onChange={(v) => { setSortBy(v); handleFilterChange(); }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedGenre === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleGenreChange(null)}
              className="rounded-full"
            >
              All
            </Button>
            {animeSubGenres.map((genre) => (
              <Button
                key={genre.id}
                variant={selectedGenre === genre.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleGenreChange(genre.id)}
                className="rounded-full"
              >
                {genre.name}
              </Button>
            ))}
          </div>
        </div>

        <MovieGrid movies={items} isLoading={isLoading} mediaType="tv" />

        <InFeedAd className="my-8" />

        <div ref={loadMoreRef} className="h-10 mt-8 flex justify-center items-center">
          {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
        </div>
      </div>
    </div>
  );
};

export default Anime;
