import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { Movie, tmdb } from '@/lib/tmdb';
import { Loader2, Search as SearchIcon, X } from 'lucide-react';

const Search = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(query);
  const [results, setResults] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setInputValue(query);
    setPage(1);
    setResults([]);
    setIsLoading(true);
  }, [query]);

  useEffect(() => {
    const searchContent = async () => {
      if (!query) {
        setIsLoading(false);
        return;
      }

      try {
        const tmdbPage1 = (page - 1) * 2 + 1;
        const tmdbPage2 = (page - 1) * 2 + 2;

        const [res1, res2] = await Promise.all([
          tmdb.search(query.trim(), tmdbPage1),
          tmdb.search(query.trim(), tmdbPage2).catch(() => ({ results: [], totalPages: 1 })),
        ]);

        const combinedResults = [...res1.results, ...res2.results];
        const uniqueResults = combinedResults.filter(
          (movie, index, self) => self.findIndex((m) => m.id === movie.id) === index,
        );

        const totalPages = Math.ceil(Math.max(res1.totalPages, res2.totalPages) / 2);

        setResults((prev) => (page === 1 ? uniqueResults : [...prev, ...uniqueResults]));
        setHasMore(page < totalPages);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    };

    searchContent();
  }, [query, page]);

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
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '1000px' },
    );

    const current = loadMoreRef.current;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [loadMore]);

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed && trimmed !== query) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-28 shell gutter pb-16">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 opacity-0 animate-fade-in-up">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-amber-400 font-semibold mb-2">
              Search Results
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2 leading-tight">
              {query ? (
                <>
                  Results for <span className="text-amber-400">“{query}”</span>
                </>
              ) : (
                'Search Catalog'
              )}
            </h1>
            {!isLoading && query && (
              <p className="text-sm sm:text-base text-white/55">
                {results.length > 0
                  ? `Found ${results.length}${hasMore ? '+' : ''} matching title${results.length === 1 ? '' : 's'}`
                  : 'No matches found — try a different title or keyword.'}
              </p>
            )}
          </div>

          <form onSubmit={handleInlineSearch} className="w-full md:w-80">
            <div className="relative flex items-center glass rounded-full px-4 h-11">
              <SearchIcon className="h-4 w-4 text-white/50 shrink-0 mr-2.5" aria-hidden="true" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search movies, series, anime..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                aria-label="Search titles"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => setInputValue('')}
                  className="ml-1.5 text-white/45 hover:text-white transition-colors"
                  aria-label="Clear search input"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </form>
        </div>

        <MovieGrid movies={results} isLoading={isLoading} />

        <div ref={loadMoreRef} className="h-10 mt-8 flex justify-center items-center">
          {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-white/55" />}
        </div>
      </div>
    </div>
  );
};

export default Search;
