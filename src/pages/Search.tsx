import { useState, useEffect } from 'react';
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
        const { results: searchResults, totalPages } = await tmdb.search(query.trim(), page);
        setResults((prev) => (page === 1 ? searchResults : [...prev, ...searchResults]));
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

  const loadMore = () => {
    setIsLoadingMore(true);
    setPage((prev) => prev + 1);
  };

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

        {!isLoading && hasMore && results.length > 0 && (
          <div className="flex justify-center mt-12">
            <Button
              onClick={loadMore}
              disabled={isLoadingMore}
              size="lg"
              className="gap-2 gradient-brand text-white border-0 shadow-glow hover:scale-105 transition-transform"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading...
                </>
              ) : (
                'Load More'
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
