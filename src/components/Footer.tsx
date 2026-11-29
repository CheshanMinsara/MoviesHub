import { Link } from 'react-router-dom';
import { Mail, Heart } from 'lucide-react';

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-20 border-t border-white/[0.08] bg-black">
      <div className="shell gutter py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center mb-3">
              <span className="text-xl font-black tracking-tight">
                <span className="text-gradient">MoviesHub</span>
                <span className="text-white">SL</span>
              </span>
            </Link>
            <p className="text-sm text-white/55 max-w-md leading-relaxed">
              Stream the latest movies, TV series, and anime in HD quality.
              Fast, clean, and built for cinema lovers.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-semibold mb-4 text-white/80 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/movies" className="text-white/55 hover:text-white transition-colors">Movies</Link></li>
              <li><Link to="/series" className="text-white/55 hover:text-white transition-colors">TV Shows</Link></li>
              <li><Link to="/anime" className="text-white/55 hover:text-white transition-colors">Anime</Link></li>
              <li><Link to="/my-list" className="text-white/55 hover:text-white transition-colors">My List</Link></li>
              <li><Link to="/history" className="text-white/55 hover:text-white transition-colors">History</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold mb-4 text-white/80 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/terms" className="text-white/55 hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="text-white/55 hover:text-white transition-colors">Disclaimer</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-xs font-semibold mb-4 text-white/80 uppercase tracking-wider">Connect</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/contact" className="text-white/55 hover:text-white transition-colors">Contact</Link></li>
            </ul>
            <div className="flex gap-3 mt-4">
              <Link
                to="/contact"
                aria-label="Email"
                className="glass w-9 h-9 rounded-full text-white/75 hover:text-white hover:bg-white/15 flex items-center justify-center transition-all"
              >
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p>© {year} MoviesHubSL. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <Heart className="h-3 w-3 fill-primary text-primary" /> for movie lovers worldwide.
          </p>
          <p className="text-[11px]">Powered by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
