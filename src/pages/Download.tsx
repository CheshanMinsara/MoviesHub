import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { tmdb, MovieDetails, Episode } from '@/lib/tmdb';
import { Download as DownloadIcon, ArrowLeft, Film, Tv, CheckCircle } from 'lucide-react';
import { slugify } from '@/lib/utils';

const DownloadPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get('type') as 'movie' | 'tv';
  const id = searchParams.get('id');
  const initialSeason = searchParams.get('s') ? parseInt(searchParams.get('s')!) : 1;
  const initialEpisode = searchParams.get('e') ? parseInt(searchParams.get('e')!) : 1;
  
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeason, setSelectedSeason] = useState(initialSeason);
  const [selectedEpisode, setSelectedEpisode] = useState(initialEpisode);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!type || !id) return;
      try {
        const data = await tmdb.getDetails(type, parseInt(id));
        setDetails(data);
        
        // Fetch episodes for first season if TV show
        if (type === 'tv' && data.number_of_seasons) {
          const seasonData = await tmdb.getSeasonDetails(parseInt(id), selectedSeason);
          setEpisodes(seasonData.episodes);
        }
      } catch (error) {
        console.error('Error fetching details:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetails();
  }, [type, id]);

  // Fetch episodes when season changes
  useEffect(() => {
    const fetchEpisodes = async () => {
      if (type !== 'tv' || !id) return;
      
      setLoadingEpisodes(true);
      try {
        const seasonData = await tmdb.getSeasonDetails(parseInt(id), selectedSeason);
        setEpisodes(seasonData.episodes);
        setSelectedEpisode(1);
      } catch (error) {
        console.error('Error fetching episodes:', error);
      } finally {
        setLoadingEpisodes(false);
      }
    };

    if (selectedSeason > 0 && details) {
      fetchEpisodes();
    }
  }, [selectedSeason, type, id, details]);

  const handleDownload = () => {
    // Open Adsterra smartlink in new tab
    window.open('https://encyclopediaskilled.com/j6ugswuexe?key=5921441cb186477f50db9d7ea2878d8b', '_blank');
    
    // Navigate to actual download in same tab
    const downloadUrl = type === 'movie'
      ? `https://dl.vidsrc.vip/movie/${id}`
      : `https://dl.vidsrc.vip/tv/${id}/${selectedSeason}/${selectedEpisode}`;
    
    setTimeout(() => {
      window.location.href = downloadUrl;
    }, 500);
  };

  const title = details?.title || details?.name || 'Loading...';
  const posterUrl = details?.poster_path 
    ? `https://image.tmdb.org/t/p/w500${details.poster_path}` 
    : '/placeholder.svg';
  const backdropUrl = details?.backdrop_path 
    ? `https://image.tmdb.org/t/p/original${details.backdrop_path}` 
    : null;

  const downloadLabel = type === 'tv' 
    ? `S${selectedSeason} E${selectedEpisode}` 
    : 'Full Movie';

  const seasons = details?.seasons?.filter(s => s.season_number > 0) || 
    Array.from({ length: details?.number_of_seasons || 0 }, (_, i) => ({ 
      season_number: i + 1, 
      name: `Season ${i + 1}`,
      id: i + 1,
      episode_count: 0
    }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        {backdropUrl && (
          <img 
            src={backdropUrl} 
            alt="" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-20 blur-xl"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
      </div>

      <div className="pt-24 pb-12 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Back Button */}
          {details && (
            <Link 
              to={`/${type}/${id}/${slugify(title)}`}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {title}
            </Link>
          )}

          {/* Download Card */}
          <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 overflow-hidden shadow-2xl animate-fade-in">
            {/* Header */}
            <div className="p-6 border-b border-border/50 flex items-center gap-4">
              <div className="w-16 h-24 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
                <img 
                  src={posterUrl} 
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  {type === 'movie' ? (
                    <><Film className="h-3 w-3" /> Movie</>
                  ) : (
                    <><Tv className="h-3 w-3" /> TV Series</>
                  )}
                </div>
                <h1 className="text-xl font-bold truncate">{title}</h1>
                <p className="text-sm text-primary font-medium">{downloadLabel}</p>
              </div>
            </div>

            {/* Season/Episode Selector for TV Shows */}
            {type === 'tv' && seasons.length > 0 && (
              <div className="p-6 border-b border-border/50 space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">Select Episode to Download</h3>
                <div className="flex flex-wrap gap-4">
                  <Select 
                    value={selectedSeason.toString()} 
                    onValueChange={(v) => setSelectedSeason(parseInt(v))}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Season" />
                    </SelectTrigger>
                    <SelectContent>
                      {seasons.map((season) => (
                        <SelectItem key={season.season_number} value={season.season_number.toString()}>
                          {season.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select 
                    value={selectedEpisode.toString()} 
                    onValueChange={(v) => setSelectedEpisode(parseInt(v))}
                    disabled={loadingEpisodes}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue placeholder={loadingEpisodes ? "Loading..." : "Episode"} />
                    </SelectTrigger>
                    <SelectContent>
                      {episodes.map((ep) => (
                        <SelectItem key={ep.episode_number} value={ep.episode_number.toString()}>
                          Ep {ep.episode_number}: {ep.name?.slice(0, 20)}{ep.name?.length > 20 ? '...' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Download Section */}
            <div className="p-8 text-center">
              {/* Ready State */}
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center animate-scale-in">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Your download is ready!</h2>
              <p className="text-muted-foreground mb-8">
                {type === 'tv' 
                  ? `Season ${selectedSeason}, Episode ${selectedEpisode}` 
                  : 'Click the button below to start downloading'}
              </p>
              
              <Button 
                size="lg" 
                onClick={handleDownload}
                className="gap-2 px-8 py-6 text-lg shadow-glow hover:scale-105 transition-transform"
              >
                <DownloadIcon className="h-5 w-5" />
                Download Now
              </Button>
            </div>

            {/* Footer Info */}
            <div className="px-6 py-4 bg-muted/30 border-t border-border/50">
              <p className="text-xs text-center text-muted-foreground">
                Files are provided by third-party services. Download quality may vary.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DownloadPage;