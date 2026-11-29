import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Home } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center shell gutter py-24">
        <div className="glass-strong rounded-3xl p-8 sm:p-12 text-center max-w-md w-full">
          <p className="text-xs uppercase tracking-[0.22em] text-amber-400 font-semibold mb-3">
            Error 404
          </p>
          <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight mb-3">
            404
          </h1>
          <p className="text-base text-white/60 mb-7">
            The page you’re looking for doesn’t exist or has moved.
          </p>
          <Link to="/" className="capsule-btn capsule-btn-lit px-6 inline-flex">
            <Home className="h-4 w-4" />
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
