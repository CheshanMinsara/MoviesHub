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
    setCanPrev(el.scrollLeft > 6);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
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

    const randomOffset = Math.random() * 2000;
    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 6) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollByAmount(1);
      }
    }, 5500 + randomOffset);

    return () => clearInterval(interval);
  }, [autoScroll, isHovered, movies.length, scrollByAmount]);

  return (
    <section
      className="group/row relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <header className="relative z-[1] mb-4 md:mb-5 flex items-baseline justify-between gap-6">
        <h2 className="text-section font-semibold text-white/95 tracking-tight">
          {title}
        </h2>
        {seeAllHref && (
          <Link
            to={seeAllHref}
            className="flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[0.85rem] font-medium text-white/55 transition-colors duration-200 hover:text-white whitespace-nowrap"
          >
            <span>See all</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </header>

      <div className="rail">
        <button
          type="button"
          data-dir="prev"
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll left"
          className={`rail-arrow hidden md:flex ${
            canPrev ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          data-dir="next"
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll right"
          className={`rail-arrow hidden md:flex ${
            canNext ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div
          ref={scrollRef}
          className="rail-track hide-scrollbar [--cols:2.35] sm:[--cols:3.4] md:[--cols:4.3] lg:[--cols:5] xl:[--cols:6] min-[1400px]:[--cols:7]"
        >
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <div className="aspect-[2/3] rounded-[var(--radius-card)] bg-white/[0.06] animate-pulse" />
                </div>
              ))
            : movies.map((movie, idx) => (
                <div key={`${movie.id}-${idx}`}>
                  <MovieCard movie={movie} index={idx} mediaType={mediaType} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};
