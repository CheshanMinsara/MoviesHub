import { Helmet } from "react-helmet-async";
import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Movie, MovieDetails, Episode, tmdb } from '@/lib/tmdb';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Calendar, Clock, ArrowLeft, Play, Info, Plus, Check, CheckCircle2, Circle } from 'lucide-react';
import { useMyList } from '@/hooks/use-my-list';
import { useWatchedEpisodes } from '@/hooks/use-watched-episodes';
import { Recommendations } from '@/components/Recommendations';
import { InArticleAd } from '@/components/AdSense';
import { MediaSection } from '@/components/MediaSection';
import { toast } from 'sonner';
import { slugify} from '@/lib/utils';
import { getAverageColor } from '@/lib/colors';

const getVideoUrl = (type: string, id: string, tmdbId: string, server: number, s?: number, e?: number) => {
  if (server === 2) {
    return type === 'movie' 
      ? `https://autoembed.co/movie/tmdb/${tmdbId}` 
      : `https://autoembed.co/tv/tmdb/${tmdbId}-${s}-${e}`;
  }
  return type === 'movie' 
    ? `https://vidsrc.in/embed/movie/${tmdbId}` 
    : `https://vidsrc.in/embed/tv/${tmdbId}/${s}/${e}`;
};

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface WatchHistoryItem extends Movie {
  media_type: 'movie' | 'tv';
  lastWatched: string;
  lastSeason?: number;
  lastEpisode?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
}

const addToWatchHistory = (movie: Movie, mediaType: 'movie' | 'tv', details?: MovieDetails, season?: number, episode?: number) => {
  const history = localStorage.getItem('watchHistory');
  let watchHistory: WatchHistoryItem[] = history ? JSON.parse(history) : [];
  
  // Remove existing entry for this item
  watchHistory = watchHistory.filter((m) => !(m.id === movie.id && m.media_type === mediaType));
  
  // Add new entry at the beginning
  const historyItem: WatchHistoryItem = {
    ...movie,
    media_type: mediaType,
    lastWatched: new Date().toISOString(),
    runtime: details?.runtime,
    genres: details?.genres,
    ...(mediaType === 'tv' && { lastSeason: season, lastEpisode: episode })
  };
  
  watchHistory.unshift(historyItem);
  watchHistory = watchHistory.slice(0, 1000);
  localStorage.setItem('watchHistory', JSON.stringify(watchHistory));
};

const Details = () => {
  const { type, id, slug } = useParams<{ type: 'movie' | 'tv'; id: string; slug: string }>();
  const navigate = useNavigate();
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPlayer, setShowPlayer] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [playerLoading, setPlayerLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState(1);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(false);
  const trailerIframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const { isInList, toggle } = useMyList();
  const isMovieInList = details ? isInList(details.id, type as 'movie' | 'tv') : false;
  const { isWatched, toggleWatched, markWatched } = useWatchedEpisodes(type === 'tv' && id ? parseInt(id) : undefined);

  const [dominantColor, setDominantColor] = useState<string>('transparent');

  // Listen to YouTube embed messages with enablejsapi=1 to know when playback actually starts & loop seamlessly
  useEffect(() => {
    if (!trailerKey) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data) {
          let state = null;
          if (data.event === 'onStateChange') {
            state = data.info;
          } else if (data.info && data.info.playerState !== undefined) {
            state = data.info.playerState;
          }

          if (state === 1) {
            // PLAYING
            setIsTrailerPlaying(true);
          } else if (state === 0 || state === 2 || state === 3) {
            // ENDED, PAUSED, or BUFFERING -> Hide iframe to prevent YouTube UI artifacts (pause button, spinner)
            setIsTrailerPlaying(false);
          }

          // 0 = ENDED -> loop video without needing playlist parameter
          if (state === 0) {
            if (trailerIframeRef.current?.contentWindow) {
              trailerIframeRef.current.contentWindow.postMessage('{"event":"command","func":"seekTo","args":[0,true]}', '*');
              trailerIframeRef.current.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
            }
          }
        }
      } catch {
        // Safe to ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [trailerKey]);

  const handleTrailerLoad = () => {
    // Notify YouTube iframe to emit state change events
    if (trailerIframeRef.current?.contentWindow) {
      trailerIframeRef.current.contentWindow.postMessage('{"event":"listening","id":1}', '*');
    }
    // We intentionally removed the blind setTimeout fallback here.
    // If YouTube blocks the video (e.g., bot check), it won't emit a PLAYING event,
    // and the trailer will safely remain invisible at opacity-0.
  };

  useEffect(() => {
    if (details?.backdrop_path) {
      const bgUrl = tmdb.getBackdropUrl(details.backdrop_path);
      getAverageColor(bgUrl).then(color => {
        if (color) {
          setDominantColor(`rgb(${color[0]}, ${color[1]}, ${color[2]})`);
        } else {
          setDominantColor('transparent');
        }
      });
    }
  }, [details?.backdrop_path]);

  const handleListToggle = () => {
    if (!details || !type) return;
    const movie: Movie = {
      id: details.id,
      title: details.title || details.name,
      poster_path: details.poster_path,
      overview: details.overview,
      backdrop_path: details.backdrop_path,
      vote_average: details.vote_average,
      release_date: details.release_date,
      first_air_date: details.first_air_date,
    };
    const added = toggle(movie, type);
    toast(added ? 'Added to My List ✓' : 'Removed from My List', {
      description: details.title || details.name,
    });
  };

  useEffect(() => {
    const fetchDetails = async () => {
      if (!type || !id) return;
      
      try {
        setIsLoading(true);
        setShowPlayer(false);
        setIsTrailerPlaying(false);
        setTrailerKey(null);
        const [data, creditsData, videosData] = await Promise.all([
          tmdb.getDetails(type, parseInt(id)),
          tmdb.getCredits(type, parseInt(id)),
          tmdb.getVideos(type, parseInt(id)).catch(() => [])
        ]);
        setDetails(data);
        setCast(creditsData.cast);
        
        const trailer = videosData.find((v: { type: string; site: string; key: string }) => v.type === 'Trailer' && v.site === 'YouTube') || videosData.find((v: { site: string; key: string }) => v.site === 'YouTube');
        setTrailerKey(trailer ? trailer.key : null);

        const expectedSlug = slugify(data.title || data.name);
        if (slug !== expectedSlug) {
          navigate(`/${type}/${id}/${expectedSlug}`, { replace: true });
        }
        
        if (type === 'tv' && data.number_of_seasons) {
          setSelectedSeason(1);
          setSelectedEpisode(1);
          const seasonData = await tmdb.getSeasonDetails(parseInt(id), 1);
          setEpisodes(seasonData.episodes);
        }
      } catch (error) {
        console.error('Error fetching details:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [type, id, slug, navigate]);

  useEffect(() => {
    const fetchEpisodes = async () => {
      if (type !== 'tv' || !id) return;
      
      setLoadingEpisodes(true);
      try {
        const seasonData = await tmdb.getSeasonDetails(parseInt(id), selectedSeason);
        setEpisodes(seasonData.episodes);
      } catch (error) {
        console.error('Error fetching episodes:', error);
      } finally {
        setLoadingEpisodes(false);
      }
    };

    if (selectedSeason > 0) {
      fetchEpisodes();
    }
  }, [selectedSeason, type, id]);

  const handleWatchNow = () => {
    if (details) {
      const movie: Movie = {
        id: details.id,
        title: details.title || details.name,
        poster_path: details.poster_path,
        overview: details.overview,
        backdrop_path: details.backdrop_path,
        vote_average: details.vote_average,
      };
      addToWatchHistory(movie, type as 'movie' | 'tv', details, type === 'tv' ? selectedSeason : undefined, type === 'tv' ? selectedEpisode : undefined);
      if (type === 'tv') {
        markWatched(selectedSeason, selectedEpisode);
      }
    }
    setShowPlayer(true);
    // Smoothly scroll to the player so the user sees it start
    setTimeout(() => {
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Update history when episode changes for TV shows
  useEffect(() => {
    if (showPlayer && details && type === 'tv') {
      const movie: Movie = {
        id: details.id,
        title: details.title || details.name,
        poster_path: details.poster_path,
        overview: details.overview,
        backdrop_path: details.backdrop_path,
        vote_average: details.vote_average,
      };
      addToWatchHistory(movie, 'tv', details, selectedSeason, selectedEpisode);
      markWatched(selectedSeason, selectedEpisode);
    }
  }, [selectedSeason, selectedEpisode, showPlayer, details, type, markWatched]);

  useEffect(() => {
    if (showPlayer) setPlayerLoading(true);
  }, [selectedSeason, selectedEpisode, showPlayer]);


  if (isLoading) {
    return (
    <div className="min-h-screen bg-background pb-20">
      
      
        <Navbar />
        <div className="pt-16">
          {/* Skeleton Backdrop */}
          <div className="relative h-[70vh] overflow-hidden">
            <div className="w-full h-full bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-8">
              <div className="h-10 w-24 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded mb-4" />
              <div className="max-w-4xl space-y-4">
                <div className="h-16 w-3/4 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                <div className="flex gap-4">
                  <div className="h-6 w-16 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                  <div className="h-6 w-20 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                  <div className="h-6 w-24 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="h-8 w-20 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded-full" />
                  <div className="h-8 w-24 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded-full" />
                  <div className="h-8 w-16 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded-full" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-full bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                  <div className="h-5 w-5/6 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                  <div className="h-5 w-4/6 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <div className="h-11 w-36 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded-md" />
                  <div className="h-11 w-36 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded-md" />
                </div>
              </div>
            </div>
          </div>

          {/* Skeleton Cast */}
          <div className="container mx-auto px-4 py-8">
            <div className="h-8 w-32 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded mb-6" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer mb-2" />
                  <div className="h-4 w-20 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded mb-1" />
                  <div className="h-3 w-16 bg-gradient-to-r from-muted via-primary/5 to-muted bg-[length:200%_100%] animate-shimmer rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 container mx-auto px-4">
          <p className="text-center text-xl text-muted-foreground">Content not found</p>
        </div>
      </div>
    );
  }

  const title = details.title || details.name;
  const releaseDate = details.release_date || details.first_air_date;
    const runtime = details.runtime || (details.number_of_episodes ? details.number_of_episodes * 45 : 0);

  const videoUrl = getVideoUrl(type!, id!, id!, selectedServer, selectedSeason, selectedEpisode);

  const seasons = details.seasons?.filter(s => s.season_number > 0) || 
    Array.from({ length: details.number_of_seasons || 0 }, (_, i) => ({ 
      season_number: i + 1, 
      name: `Season ${i + 1}`,
      id: i + 1,
      episode_count: 0
    }));

  return (
    <div 
      className="min-h-screen bg-background animate-fade-in transition-colors duration-1000"
      style={{
        backgroundImage: dominantColor !== 'transparent' ? `radial-gradient(circle at 50% 0%, ${dominantColor.replace('rgb', 'rgba').replace(')', ', 0.15)')} 0%, transparent 60%)` : undefined
      }}
    >
      <Helmet><title>{title} - MoviesHub</title></Helmet>
      <Navbar />
      <div className="pt-16 relative z-0">
        {/* Backdrop */}
        <div className="relative h-[70vh] w-full overflow-hidden bg-black">
          {/* Always display high-res backdrop image as solid base so there is never a black screen */}
          <img
            src={tmdb.getBackdropUrl(details.backdrop_path)}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover object-top"
            loading="eager"
            fetchpriority="high"
            referrerPolicy="no-referrer"
          />

          {/* Background Trailer Video: hidden with opacity-0 while loading/buffering, crossfades in smoothly once actually playing */}
          {trailerKey && !showPlayer && (
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full min-w-[135vh] aspect-video pointer-events-none transition-opacity ${isTrailerPlaying ? 'opacity-100 duration-1000' : 'opacity-0 duration-0'}`}>
              <iframe
                ref={trailerIframeRef}
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&disablekb=1&iv_load_policy=3&playsinline=1&enablejsapi=1`}
                className="w-full h-full pointer-events-none scale-[1.35]"
                allow="autoplay; encrypted-media"
                title="Trailer"
                tabIndex={-1}
                onLoad={handleTrailerLoad}
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent w-full md:w-3/4" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-8">
            <Link to={type === 'movie' ? '/movies' : '/series'}>
              <Button variant="ghost" className="gap-2 mb-4">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>

            <div className="max-w-4xl">
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 leading-tight">{title}</h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-accent fill-accent" />
                  <span className="font-semibold">{details.vote_average.toFixed(1)}</span>
                </div>
                {releaseDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(releaseDate).getFullYear()}</span>
                  </div>
                )}
                
                {runtime > 0 && type === 'movie' && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{Math.floor(runtime / 60)}h {runtime % 60}m</span>
                  </div>
                )}
                {type === 'tv' && details.number_of_seasons && (
                  <span className="text-muted-foreground">{details.number_of_seasons} Season{details.number_of_seasons > 1 ? 's' : ''}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {details.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 bg-secondary rounded-full text-xs font-medium"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <p className="text-lg text-muted-foreground mb-6 max-w-3xl line-clamp-3">
                {details.overview}
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={handleWatchNow}
                  className="gap-2 gradient-brand text-white shadow-glow border-0 hover:scale-105 transition-transform duration-300"
                >
                  <Play className="h-5 w-5 fill-current" />
                  Watch Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleListToggle}
                  className="gap-2 border-primary/40 bg-background/40 backdrop-blur-sm hover:bg-primary/10 hover:border-primary hover:scale-105 transition-all duration-300"
                >
                  {isMovieInList ? (
                    <>
                      <Check className="h-5 w-5 text-primary" />
                      In List
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Add to List
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Cast Section */}
        {cast.length > 0 && (
          <div className="container mx-auto px-4 py-8">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span aria-hidden>🎭</span> Top Cast
            </h3>
            <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 snap-x-mandatory">
              {cast.slice(0, 20).map((member) => (
                <div
                  key={member.id}
                  className="flex-none flex items-center gap-3 bg-card border border-border rounded-full pl-1 pr-4 py-1 hover:border-primary/50 transition-colors snap-start"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-secondary shrink-0">
                    {member.profile_path ? (
                      <img
                        src={tmdb.getProfileUrl(member.profile_path)}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                        👤
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate max-w-[140px]">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[140px]">{member.character}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Video Player & Episode Picker */}
        {showPlayer && (
          <div ref={playerRef} className="container mx-auto px-4 py-12 scroll-mt-20">
            {/* Reminder: try another server if current one fails */}
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
              <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-foreground/90">
                Video not loading or playing? Try switching to <span className="font-semibold text-primary">Server 2</span> below.
              </p>
            </div>

            {/* Server Selector */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Server:</span>
                <div className="flex gap-2">
                  <Button
                    variant={selectedServer === 1 ? "default" : "outline"}
                    size="sm"
                    onClick={() => { setSelectedServer(1); setPlayerLoading(true); }}
                  >
                    Server 1
                  </Button>
                  <Button
                    variant={selectedServer === 2 ? "default" : "outline"}
                    size="sm"
                    onClick={() => { setSelectedServer(2); setPlayerLoading(true); }}
                  >
                    Server 2
                  </Button>
                </div>
              </div>

              {/* Episode Picker for TV Shows */}
              {type === 'tv' && seasons.length > 0 && (
                <>
                  <Select value={selectedSeason.toString()} onValueChange={(v) => { setSelectedSeason(parseInt(v)); setSelectedEpisode(1); }}>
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
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Episode" />
                    </SelectTrigger>
                    <SelectContent>
                      {episodes.map((ep) => (
                        <SelectItem key={ep.episode_number} value={ep.episode_number.toString()}>
                          Ep {ep.episode_number}: {ep.name?.slice(0, 20)}{ep.name?.length > 20 ? '...' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>


            <div className="max-w-5xl mx-auto">
              <div className="relative w-full aspect-video rounded-none md:rounded-lg overflow-hidden shadow-glow bg-black">
                {playerLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black z-10 pointer-events-none">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                  </div>
                )}
                <iframe
                  key={`${selectedServer}-${selectedSeason}-${selectedEpisode}`}
                  src={videoUrl}
                  className="absolute top-0 left-0 w-full h-full bg-black"
                  allowFullScreen
                  allow="autoplay; fullscreen *; encrypted-media; picture-in-picture; accelerometer; gyroscope"
                  style={{ border: 'none', width: '100%', height: '100%' }}
                  onLoad={() => setPlayerLoading(false)}
                />
              </div>
            </div>

            {type === 'tv' && episodes.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4">Episodes</h3>
                <div className="grid gap-3">
                  {episodes.map((ep) => {
                    const watched = isWatched(selectedSeason, ep.episode_number);
                    return (
                      <div
                        key={ep.episode_number}
                        className={`flex items-center gap-2 pr-2 rounded-lg transition-colors ${
                          selectedEpisode === ep.episode_number 
                            ? 'bg-primary/20 border border-primary' 
                            : 'bg-secondary/50 hover:bg-secondary'
                        }`}
                      >
                        <button
                          onClick={() => setSelectedEpisode(ep.episode_number)}
                          className="flex items-center gap-4 flex-1 p-3 text-left"
                        >
                          <span className="text-sm font-medium text-muted-foreground w-8 shrink-0">
                            {ep.episode_number}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium truncate ${watched ? 'text-muted-foreground line-through decoration-1' : ''}`}>{ep.name}</p>
                            {ep.overview && (
                              <p className="text-sm text-muted-foreground line-clamp-1">{ep.overview}</p>
                            )}
                          </div>
                          {selectedEpisode === ep.episode_number && (
                            <Play className="h-4 w-4 text-primary shrink-0" />
                          )}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatched(selectedSeason, ep.episode_number);
                          }}
                          className={`p-2 rounded-full hover:bg-black/20 dark:hover:bg-white/10 transition-colors shrink-0 ${watched ? 'text-primary' : 'text-muted-foreground'}`}
                          title={watched ? "Mark as unwatched" : "Mark as watched"}
                        >
                          {watched ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Media (Trailers & Posters) */}
        <div className="container mx-auto px-4">
          {type && id && <MediaSection mediaType={type} mediaId={parseInt(id)} />}
        </div>

        {/* In-Article Ad after media section */}
        <div className="container mx-auto px-4">
          <InArticleAd className="my-8" />
        </div>

        <div className="container mx-auto px-4 pb-28 md:pb-12">
          {type && id && <Recommendations mediaType={type} mediaId={parseInt(id)} />}
        </div>
      </div>

      {/* Mobile sticky action bar */}
      {!showPlayer && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border p-3 flex gap-2 safe-area-bottom">
          <Button
            onClick={handleWatchNow}
            className="flex-1 gap-2 gradient-brand text-white border-0 h-12"
          >
            <Play className="h-5 w-5 fill-current" />
            Watch Now
          </Button>
          <Button
            variant="outline"
            onClick={handleListToggle}
            className="flex-1 gap-2 border-primary/40 h-12"
          >
            {isMovieInList ? (
              <>
                <Check className="h-5 w-5 text-primary" />
                In List
              </>
            ) : (
              <>
                <Plus className="h-5 w-5" />
                Add to List
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Details;
