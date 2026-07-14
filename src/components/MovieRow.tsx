import { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { Movie } from '@/lib/tmdb';

interface MovieRowProps {
  title: string;
  icon?: string;
  movies: Movie[];
  isLoading?: boolean;
  mediaType?: 'movie' | 'tv';
  seeAllHref?: string;
  autoScroll?: boolean;
}

export const MovieRow = ({
  title,
  icon,
  movies,
  isLoading,
  mediaType,
  seeAllHref,
  autoScroll = true,
}: MovieRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const updateButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateButtons();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    return () => {
      el.removeEventListener('scroll', updateButtons);
      window.removeEventListener('resize', updateButtons);
    };
  }, [movies.length, updateButtons]);

  const scrollByAmount = useCallback((dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!autoScroll || isHovered || movies.length === 0) return;

    // Add slight random offset to prevent all rows scrolling at exactly the same time
    const randomOffset = Math.random() * 2000;
    
    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      
      // If we can't scroll next, reset to beginning
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollByAmount(1);
      }
    }, 5000 + randomOffset);

    return () => clearInterval(interval);
  }, [autoScroll, isHovered, movies.length, scrollByAmount]);

  return (
    <section 
      className="group/row relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-end justify-between mb-4 px-1">
        <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          {icon && <span aria-hidden>{icon}</span>}
          {title}
        </h2>
        {seeAllHref && (
          <Link
            to={seeAllHref}
            className="text-sm font-medium text-primary hover:text-accent transition-colors hover:underline"
          >
            See All ›
          </Link>
        )}
      </div>

      <div className="relative">
        {/* Prev */}
        <button
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll left"
          className={`hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full bg-black/70 backdrop-blur border border-white/10 text-white transition-all duration-300 hover:bg-primary hover:scale-110 ${canPrev ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Next */}
        <button
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll right"
          className={`hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full bg-black/70 backdrop-blur border border-white/10 text-white transition-all duration-300 hover:bg-primary hover:scale-110 ${canNext ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto hide-scrollbar snap-x-mandatory scroll-pl-1 pb-4 pt-2 -mt-2"
        >
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-none w-[44%] sm:w-[30%] md:w-[22%] lg:w-[16.5%] xl:w-[14%] snap-start"
                >
                  <div className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
                  <div className="mt-2 h-4 w-3/4 bg-muted rounded animate-pulse" />
                </div>
              ))
            : movies.map((movie, idx) => (
                <div
                  key={`${movie.id}-${idx}`}
                  className="flex-none w-[44%] sm:w-[30%] md:w-[22%] lg:w-[16.5%] xl:w-[14%] snap-start"
                >
                  <MovieCard movie={movie} index={idx} mediaType={mediaType} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};
