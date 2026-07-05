import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieGrid } from '@/components/MovieGrid';
import { Movie, tmdb } from '@/lib/tmdb';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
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
          tmdb.search(query.trim(), tmdbPage2).catch(() => ({ results: [], totalPages: 1 }))
        ]);

        const combinedResults = [...res1.results, ...res2.results];
        const uniqueResults = combinedResults.filter(
          (movie, index, self) => self.findIndex((m) => m.id === movie.id) === index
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
      { rootMargin: '1000px' }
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 container mx-auto px-4 pb-12">
        <div className="mb-10 opacity-0 animate-fade-in-up">
          <p className="text-sm uppercase tracking-[0.2em] text-primary mb-2">Search results</p>
          <h1 className="text-4xl md:text-6xl font-bold mb-3 leading-tight">
            Results for{' '}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              "{query}"
            </span>
          </h1>
          {!isLoading && (
            <p className="text-muted-foreground">
              {results.length > 0
                ? `Found ${results.length}${hasMore ? '+' : ''} matching title${results.length === 1 ? '' : 's'}`
                : 'No matches yet — try a different keyword.'}
            </p>
          )}
        </div>

        <MovieGrid movies={results} isLoading={isLoading} />

        <div ref={loadMoreRef} className="h-10 mt-8 flex justify-center items-center">
          {isLoadingMore && (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;
