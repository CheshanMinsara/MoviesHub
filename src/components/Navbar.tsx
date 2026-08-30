import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Loader2, User, Bookmark, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { tmdb } from '@/lib/tmdb';
import { slugify } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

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

export const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const { user, isSigningIn, signIn, logOut } = useAuth();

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

  // Scroll-aware opacity
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  // Click outside + Esc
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
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setShowDropdown(false);
    setSearchQuery('');
    setIsSearchOpen(false);
    const type = result.media_type === 'tv' ? 'tv' : 'movie';
    const slug = slugify(result.title || result.name || '');
    navigate(`/${type}/${result.id}/${slug}`);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/movies', label: 'Movies' },
    { to: '/series', label: 'TV Shows' },
    { to: '/anime', label: 'Anime' },
    { to: '/my-list', label: 'My List' },
    { to: '/history', label: 'History' },
  ];

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const SearchDropdown = () => (
    <div
      className={`absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-2xl overflow-y-auto overflow-x-hidden max-h-[60vh] z-50 transition-all duration-200 ${
        showDropdown && (searchResults.length > 0 || isSearching)
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
    >
      {searchResults.length === 0 && !isSearching ? (
        <div className="p-4 text-sm text-muted-foreground">No movies found</div>
      ) : (
        <>
          {searchResults.map((r) => (
            <button
              key={`${r.media_type}-${r.id}`}
              onClick={() => handleResultClick(r)}
              className="w-full flex items-center gap-3 p-3 hover:bg-secondary/60 transition-colors text-left"
            >
              <img
                src={r.poster_path ? `https://image.tmdb.org/t/p/w92${r.poster_path}` : '/placeholder.svg'}
                alt=""
                referrerPolicy="no-referrer"
                className="w-10 h-14 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate text-white">{r.title || r.name}</p>
                <p className="text-xs text-muted-foreground">
                  {r.media_type === 'tv' ? 'TV' : 'Movie'} •{' '}
                  {(r.release_date || r.first_air_date)?.slice(0, 4) || 'N/A'}
                  {r.vote_average ? ` • ★ ${r.vote_average.toFixed(1)}` : ''}
                </p>
              </div>
            </button>
          ))}
          <button
            onClick={handleSearch}
            className="w-full p-3 text-sm font-semibold text-primary hover:bg-secondary/60 transition-colors border-t border-border"
          >
            View all results for "{searchQuery}"
          </button>
        </>
      )}
    </div>
  );

  return (
    <>
      <nav
        style={{ top: bannerHeight }}
        className={`fixed left-0 right-0 z-50 transition-all duration-300 border-b ${
          isScrolled
            ? 'backdrop-glass-strong border-border shadow-card'
            : 'backdrop-glass border-transparent'
        }`}
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl font-black tracking-tight">
              <span className="text-gradient">MoviesHub</span>
              <span className="text-white">SL</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-3 py-2 text-sm font-medium transition-colors duration-300 ${
                  isActive(link.to) ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {link.label}
                {isActive(link.to) && (
                  <span className="absolute left-3 right-3 -bottom-0.5 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Desktop expandable search */}
            <div ref={searchRef} className="relative hidden md:flex items-center">
              <form
                onSubmit={handleSearch}
                className={`relative flex items-center transition-all duration-300 ${
                  isSearchOpen ? 'w-72' : 'w-10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchOpen((v) => !v);
                    if (!isSearchOpen) {
                      setTimeout(() => {
                        (document.getElementById('navbar-search') as HTMLInputElement | null)?.focus();
                      }, 200);
                    }
                  }}
                  aria-label="Toggle search"
                  className="absolute left-0 top-0 h-10 w-10 flex items-center justify-center text-gray-300 hover:text-white z-10"
                >
                  <Search className="h-5 w-5" />
                </button>
                <Input
                  id="navbar-search"
                  type="text"
                  placeholder="Search movies, shows..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                  className={`pl-10 pr-10 h-10 rounded-full bg-secondary/80 border-border text-sm transition-all duration-300 ${
                    isSearchOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                />
                {isSearching ? (
                  <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                        setShowDropdown(false);
                        document.getElementById('navbar-search')?.focus();
                      }}
                      className="absolute right-3 h-5 w-5 flex items-center justify-center text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )
                )}
              </form>
              {isSearchOpen && <SearchDropdown />}
            </div>

            {/* Mobile search toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchOpen((v) => !v)}
              className="md:hidden text-gray-300 hover:text-white hover:bg-white/10"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* My list shortcut (desktop) */}
            <Link
              to="/my-list"
              className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="My List"
            >
              <Bookmark className="h-5 w-5" />
            </Link>

            {/* Avatar / Auth */}
            {user ? (
              <button onClick={logOut} title="Sign Out" className="hidden md:flex h-9 w-9 rounded-full overflow-hidden items-center justify-center bg-secondary hover:ring-2 hover:ring-primary/50 transition-all">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || "User"} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-4 w-4 text-white" />
                )}
              </button>
            ) : (
              <Button onClick={signIn} disabled={isSigningIn} variant="ghost" size="sm" className="hidden md:flex gap-2">
                {isSigningIn ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{isSigningIn ? 'Signing In...' : 'Sign In'}</span>
              </Button>
            )}

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden text-gray-300 hover:text-white hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Mobile inline search */}
        <div
          ref={mobileSearchRef}
          className={`md:hidden transition-all duration-300 ${
            isSearchOpen ? 'max-h-[80vh] opacity-100 overflow-visible' : 'max-h-0 opacity-0 overflow-hidden'
          }`}
        >
          <div className="container mx-auto px-4 pb-4 relative">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="navbar-search-mobile"
                type="text"
                placeholder="Search movies, shows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                className="pl-10 pr-10 h-11 rounded-full bg-secondary border-border"
                autoFocus={isSearchOpen}
              />
              {isSearching ? (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </form>
            <div className="relative">
              <SearchDropdown />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile slide-in drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside
          className={`absolute top-0 right-0 h-full w-80 max-w-[85vw] bg-card border-l border-border shadow-2xl transition-transform duration-300 ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between p-5 border-b border-border">
            <span className="text-xl font-black">
              <span className="text-gradient">MoviesHub</span>
              <span className="text-white">SL</span>
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="p-3 flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-lg text-base font-semibold transition-colors ${
                  isActive(link.to)
                    ? 'bg-primary/15 text-primary border-l-2 border-primary'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-4 py-3 rounded-lg text-base font-semibold text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              Contact
            </Link>
            
            <div className="mt-4 pt-4 border-t border-border px-2">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || "User"} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
                        <User className="h-5 w-5 text-white" />
                      </div>
                    )}
                    <span className="font-medium text-sm truncate max-w-[120px]">{user.displayName}</span>
                  </div>
                  <Button onClick={logOut} variant="ghost" size="icon">
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <Button onClick={signIn} disabled={isSigningIn} className="w-full gap-2">
                  {isSigningIn ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                  <span>{isSigningIn ? 'Signing In...' : 'Sign In'}</span>
                </Button>
              )}
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
};
