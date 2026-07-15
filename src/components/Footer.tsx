import { Link } from 'react-router-dom';
import { Film, Mail, Heart } from 'lucide-react';

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 border-t border-border/50 bg-black/60 backdrop-blur-md">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-lg gradient-brand flex items-center justify-center shadow-glow">
                <Film className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                MoviesHubSL
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              Stream the latest movies, TV series, and anime in premium quality.
              Built for cinephiles — fast, free, and always fresh.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-foreground/90 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/movies" className="text-muted-foreground hover:text-primary transition-colors">Movies</Link></li>
              <li><Link to="/series" className="text-muted-foreground hover:text-primary transition-colors">TV Series</Link></li>
              <li><Link to="/anime" className="text-muted-foreground hover:text-primary transition-colors">Anime</Link></li>
              <li><Link to="/my-list" className="text-muted-foreground hover:text-primary transition-colors">My List</Link></li>
              <li><Link to="/history" className="text-muted-foreground hover:text-primary transition-colors">History</Link></li>
            </ul>
          </div>


          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-foreground/90 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="text-muted-foreground hover:text-primary transition-colors">Disclaimer</Link></li>
            </ul>
          </div>
          {/* Connect */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-foreground/90 uppercase tracking-wider">Connect</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
            </ul>
            <div className="flex gap-3 mt-4">
              <Link to="/contact" aria-label="Email" className="w-9 h-9 rounded-full bg-secondary/60 hover:bg-primary/20 hover:text-primary flex items-center justify-center transition-all hover:scale-110">
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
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
