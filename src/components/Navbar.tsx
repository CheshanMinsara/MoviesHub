import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';

interface SearchResult {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  media_type?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
}

const HomeTabIcon = ({ className = 'top-tab-icon' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    style={{ translate: '0 calc(5% + var(--cap-drop, 0px))' }}
    aria-hidden="true"
  >
    <path d="M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z" />
  </svg>
);

const MoviesTabIcon = ({ className = 'top-tab-icon' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    style={{ translate: '0 calc(6.6% + var(--cap-drop, 0px))' }}
    aria-hidden="true"
  >
    <path d="M216,100H132.92l78.14-20.63a12,12,0,0,0,8.52-14.75l-8.16-30a19.94,19.94,0,0,0-24.3-13.95L34.79,60.87a19.74,19.74,0,0,0-12.14,9.27,19.48,19.48,0,0,0-1.95,15L28,112v88a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V112A12,12,0,0,0,216,100ZM124.89,61.91l18.29,10.56-25.95,6.85L98.94,68.76Zm64.45-17,3.91,14.35-17.13,4.52L157.83,53.21ZM66,77.46,84.29,88l-35.4,9.35L45,83ZM204,196H52V124H204Z" />
  </svg>
);

const TvTabIcon = ({ className = 'top-tab-icon' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    style={{ translate: '0 calc(8.6% + var(--cap-drop, 0px))' }}
    aria-hidden="true"
  >
    <path d="M216,60H157l27.52-27.52a12,12,0,0,0-17-17L128,55,88.49,15.51a12,12,0,0,0-17,17L99,60H40A20,20,0,0,0,20,80V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V80A20,20,0,0,0,216,60Zm-4,136H44V84H212Z" />
  </svg>
);

const AnimeTabIcon = ({ className = 'top-tab-icon' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    style={{ translate: '0 calc(2.9% + var(--cap-drop, 0px))' }}
    aria-hidden="true"
  >
    <path d="M243.16,68.85a17.4,17.4,0,0,0-15.26-12l-34.52-2.72L180.12,22.66a17.52,17.52,0,0,0-32.24,0L134.62,54.09l-34.51,2.72a17.39,17.39,0,0,0-9.93,30.62l26.17,22.1-8,33a17.46,17.46,0,0,0,26,19L164,143.66l29.59,17.81a17.46,17.46,0,0,0,26-19l-8-33,26.17-22.1A17.3,17.3,0,0,0,243.16,68.85ZM190.5,96a12,12,0,0,0-3.92,12l6,24.91-22.41-13.5a12.06,12.06,0,0,0-12.38,0l-22.41,13.5,6-24.91a12,12,0,0,0-3.93-12L118,79.48l25.83-2a12,12,0,0,0,10.11-7.3L164,46.2l10.11,23.94a12,12,0,0,0,10.11,7.3l25.82,2Zm-158,88.52a12,12,0,0,1-17-17l51.76-51.75a12,12,0,0,1,17,17Zm63.59-8.57a12,12,0,0,1,0,17l-47.59,47.6a12,12,0,0,1-17-17l47.6-47.59A12,12,0,0,1,96.08,175.92Zm62.44,9.56a12,12,0,0,1,0,17l-38,38a12,12,0,0,1-17-17l38-38A12,12,0,0,1,158.52,185.48Z" />
  </svg>
);

const MyListTabIcon = ({ className = 'top-tab-icon' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    style={{ translate: '0 calc(2.3% + var(--cap-drop, 0px))' }}
    aria-hidden="true"
  >
    <path d="M184,28H72A20,20,0,0,0,52,48V224a12,12,0,0,0,18.36,10.18l57.63-36,57.65,36A12,12,0,0,0,204,224V48A20,20,0,0,0,184,28Zm-4,174.35-45.65-28.53a12,12,0,0,0-12.72,0L76,202.35V52H180Z" />
  </svg>
);

const SearchToolIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    fill="currentColor"
    viewBox="0 0 256 256"
    className={className}
    aria-hidden="true"
  >
    <path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z" />
  </svg>
);

interface SearchDropdownMenuProps {
  showDropdown: boolean;
  searchResults: SearchResult[];
  isSearching: boolean;
  searchQuery: string;
  onSelectResult: () => void;
  onViewAll: (e: React.FormEvent) => void;
}

const SearchDropdownMenu = ({
  showDropdown,
  searchResults,
  isSearching,
  searchQuery,
  onSelectResult,
  onViewAll,
}: SearchDropdownMenuProps) => (
  <div
    style={{ transform: 'translateZ(0)' }}
    className={`absolute top-full right-0 left-0 md:left-auto md:w-[22rem] mt-2.5 glass-strong rounded-2xl overflow-y-auto overflow-x-hidden max-h-[60vh] z-[80] isolate transition-all duration-200 ${
      showDropdown && (searchResults.length > 0 || isSearching)
        ? 'opacity-100 translate-y-0 pointer-events-auto'
        : 'opacity-0 -translate-y-2 pointer-events-none'
    }`}
  >
    {searchResults.length === 0 && !isSearching ? (
      <div className="p-4 text-sm text-white/60">No titles found</div>
    ) : (
      <>
        {searchResults.map((r) => {
          const type = r.media_type === 'tv' ? 'tv' : 'movie';
          const slug = slugify(r.title || r.name || '');
          return (
            <Link
              key={`${r.media_type}-${r.id}`}
              to={`/${type}/${r.id}/${slug}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onSelectResult}
              className="w-full flex items-center gap-3 p-2.5 hover:bg-white/[0.08] transition-colors text-left cursor-pointer"
            >
              <img
                src={r.poster_path ? `https://image.tmdb.org/t/p/w92${r.poster_path}` : '/placeholder.svg'}
                alt=""
                referrerPolicy="no-referrer"
                className="w-10 h-14 object-cover rounded-lg bg-white/5 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate text-white">{r.title || r.name}</p>
                <p className="text-xs text-white/60 tabular-nums mt-0.5">
                  {r.media_type === 'tv' ? 'TV Series' : 'Movie'} ·{' '}
                  {(r.release_date || r.first_air_date)?.slice(0, 4) || 'N/A'}
                  {r.vote_average ? ` · ★ ${r.vote_average.toFixed(1)}` : ''}
                </p>
              </div>
            </Link>
          );
        })}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onViewAll}
          className="w-full p-3 text-xs font-semibold text-primary hover:bg-white/[0.08] transition-colors border-t border-white/10"
        >
          View all results for "{searchQuery}"
        </button>
      </>
    )}
  </div>
);

export const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  // Liquid Glass scroll effect on both center pill navbar and search pill
  useEffect(() => {
    let rafId = 0;

    const updateScrollChrome = () => {
      rafId = 0;
      const y = window.scrollY;
      setIsScrolled(y > 16);
      if (headerRef.current) {
        // Gentle oscillating horizontal liquid specular sheen tied to scroll position
        const sheen = 50 + Math.sin(y * 0.008) * 32;
        headerRef.current.style.setProperty('--liquid-sheen', `${sheen.toFixed(1)}%`);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollChrome);
      }
    };

    updateScrollChrome();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Banner offset
  useEffect(() => {
    const banner = document.getElementById('sale-banner');
    const spacer = document.getElementById('banner-spacer');
    const isHomepage = location.pathname === '/';
    if (banner && spacer) {
      if (isHomepage) {
        banner.style.display = 'block';
        spacer.style.display = 'block';
        setBannerHeight(banner.offsetHeight);
      } else {
        banner.style.display = 'none';
        spacer.style.display = 'none';
        setBannerHeight(0);
      }
    }
    const handleResize = () => {
      if (banner && isHomepage) setBannerHeight(banner.offsetHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [location.pathname]);

  // Close on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setShowDropdown(false);
  }, [location.pathname]);

  // Debounced search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await tmdb.search(searchQuery.trim(), 1);
        setSearchResults(data.results.slice(0, 8));
        setShowDropdown(true);
      } catch (e) {
        console.error('Search error:', e);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside + Esc + "/" & Cmd/Ctrl+K search shortcut
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const clickedEl = e.target as Node;
      const clickedInsideDesktop = searchRef.current?.contains(clickedEl);
      const clickedInsideMobile = mobileSearchRef.current?.contains(clickedEl);
      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setShowDropdown(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (!isTyping && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => {
          const desktopInput = document.getElementById('navbar-search') as HTMLInputElement | null;
          const mobileInput = document.getElementById('navbar-search-mobile') as HTMLInputElement | null;
          if (desktopInput && desktopInput.offsetParent !== null) {
            desktopInput.focus();
          } else {
            mobileInput?.focus();
          }
        }, 60);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowDropdown(false);
      setIsSearchOpen(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleResultSelect = () => {
    setShowDropdown(false);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home', Icon: HomeTabIcon },
    { to: '/movies', label: 'Movies', Icon: MoviesTabIcon },
    { to: '/series', label: 'TV shows', Icon: TvTabIcon },
    { to: '/anime', label: 'Anime', Icon: AnimeTabIcon },
    { to: '/my-list', label: 'My List', Icon: MyListTabIcon },
  ];

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <>
      <header
        ref={headerRef}
        data-scrolled={isScrolled ? 'true' : 'false'}
        style={{ top: bannerHeight }}
        className={`site-header ${isSearchOpen ? '!z-[70]' : ''}`}
      >
        <div className="shell gutter relative flex h-full items-center justify-between gap-4">
          {/* Left: Existing MoviesHubSL text logo with hover glitch */}
          <Link to="/" className="group/logo flex items-center shrink-0 rounded-xl py-1">
            <span
              className="fx-glitch text-xl sm:text-2xl font-black tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
              data-text="MoviesHubSL"
            >
              <span className="text-gradient">MoviesHub</span>
              <span className="text-white">SL</span>
            </span>
          </Link>

          {/* Center: Flicx Floating Liquid Glass Pill Navigation (Desktop) */}
          <nav aria-label="Primary" className="hidden lg:block absolute left-1/2 -translate-x-1/2">
            <div data-chrome="nav" data-liquid="" className="top-pill glass">
              <LiquidGlassSurface />
              <ul className="top-tabs">
                {navLinks.map(({ to, label, Icon }) => {
                  const active = isActive(to);
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        aria-current={active ? 'page' : undefined}
                        className="top-tab"
                      >
                        <Icon />
                        <span className="top-tab-label">{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          {/* Right: Flicx Floating Liquid Glass Search Tool Cluster (+ Mobile drawer trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <div ref={searchRef} className="relative hidden md:flex items-center">
              <div data-chrome="tools" data-liquid="" className="header-tools glass">
                <LiquidGlassSurface />
                <form
                  onSubmit={handleSearch}
                  className={`relative flex items-center transition-all duration-300 ease-out-expo ${
                    isSearchOpen ? 'w-60 lg:w-[17rem]' : 'w-[2.15rem]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchOpen((v) => !v);
                      if (!isSearchOpen) {
                        setTimeout(() => {
                          (document.getElementById('navbar-search') as HTMLInputElement | null)?.focus();
                        }, 120);
                      }
                    }}
                    aria-label="Search"
                    aria-keyshortcuts="Control+K Meta+K /"
                    title="Search (/)"
                    className="header-tool shrink-0 z-10"
                  >
                    <SearchToolIcon className="h-[0.98rem] w-[0.98rem]" />
                  </button>
                  <Input
                    id="navbar-search"
                    type="text"
                    placeholder="Search titles... (/)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                    className={`border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-[1.875rem] pl-1 pr-7 text-[13.5px] text-white placeholder:text-white/45 transition-all duration-200 ${
                      isSearchOpen ? 'opacity-100 w-full' : 'opacity-0 w-0 p-0 pointer-events-none'
                    }`}
                  />
                  {isSearchOpen && (
                    isSearching ? (
                      <Loader2 className="absolute right-2.5 h-3.5 w-3.5 animate-spin text-white/60" />
                    ) : searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                          setShowDropdown(false);
                          document.getElementById('navbar-search')?.focus();
                        }}
                        className="absolute right-2 h-5 w-5 flex items-center justify-center text-white/60 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                        aria-label="Clear search"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null
                  )}
                </form>
              </div>
              {isSearchOpen && (
                <SearchDropdownMenu
                  showDropdown={showDropdown}
                  searchResults={searchResults}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  onSelectResult={handleResultSelect}
                  onViewAll={handleSearch}
                />
              )}
            </div>

            {/* Mobile: Floating liquid glass search + menu capsule */}
            <div data-chrome="tools" data-liquid="" className="flex md:hidden items-center header-tools glass">
              <LiquidGlassSurface />
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen((v) => !v);
                  if (!isSearchOpen) {
                    setTimeout(() => {
                      (document.getElementById('navbar-search-mobile') as HTMLInputElement | null)?.focus();
                    }, 120);
                  }
                }}
                className="header-tool"
                aria-label="Search"
              >
                <SearchToolIcon className="h-[0.98rem] w-[0.98rem]" />
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="header-tool lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-[0.98rem] w-[0.98rem]" />
              </button>
            </div>

            {/* Tablet (md to lg) menu button */}
            <div data-chrome="tools" data-liquid="" className="hidden md:flex lg:hidden items-center header-tools glass">
              <LiquidGlassSurface />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="header-tool"
                aria-label="Open menu"
              >
                <Menu className="h-[0.98rem] w-[0.98rem]" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile inline glass search bar */}
        <div
          ref={mobileSearchRef}
          className={`md:hidden transition-all duration-300 ${
            isSearchOpen ? 'max-h-[80vh] opacity-100 overflow-visible' : 'max-h-0 opacity-0 overflow-hidden pointer-events-none'
          }`}
        >
          <div className="shell gutter pt-1 pb-3 relative">
            <form onSubmit={handleSearch} className="relative glass-strong rounded-full flex items-center px-3.5">
              <SearchToolIcon className="h-4 w-4 text-white/60 shrink-0" />
              <Input
                id="navbar-search-mobile"
                type="text"
                placeholder="Search movies, shows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-11 text-sm text-white placeholder:text-white/45"
              />
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin text-white/60 shrink-0" />
              ) : (
                searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setShowDropdown(false);
                      document.getElementById('navbar-search-mobile')?.focus();
                    }}
                    className="h-6 w-6 flex items-center justify-center text-white/60 hover:text-white rounded-full hover:bg-white/10 transition-colors shrink-0"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </form>
            {isSearchOpen && (
              <div className="relative">
                <SearchDropdownMenu
                  showDropdown={showDropdown}
                  searchResults={searchResults}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  onSelectResult={handleResultSelect}
                  onViewAll={handleSearch}
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Glass Slide-in Drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside
          className={`absolute top-0 right-0 h-full w-80 max-w-[85vw] glass-strong border-l border-white/15 transition-transform duration-300 ease-out-expo ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <span className="text-xl font-black tracking-tight">
              <span className="text-gradient">MoviesHub</span>
              <span className="text-white">SL</span>
            </span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close menu"
              className="h-9 w-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="p-3 flex flex-col gap-1">
            {navLinks.map(({ to, label, Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-white/12 text-white'
                      : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-primary' : ''}`} />
                  <span>{label}</span>
                </Link>
              );
            })}
            <div className="my-2 border-t border-white/10" />
            <Link
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold text-white/70 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              Contact
            </Link>
          </nav>
        </aside>
      </div>
    </>
  );
};
