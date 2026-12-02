import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Movie, MovieDetails, Episode, tmdb } from '@/lib/tmdb';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  Star,
  Calendar,
  Clock,
  Play,
  Info,
  Plus,
  Check,
  Tag,
  Film,
  Share2,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from 'lucide-react';
import { useMyList } from '@/hooks/use-my-list';
import { useWatchedEpisodes } from '@/hooks/use-watched-episodes';
import { Recommendations } from '@/components/Recommendations';
import { InArticleAd } from '@/components/AdSense';
import { MediaSection } from '@/components/MediaSection';
import { toast } from 'sonner';
import { slugify } from '@/lib/utils';
import { getAverageColor, getReadableAccentColor, getReadableAccentHex } from '@/lib/colors';

const getVideoUrl = (
  type: string,
  tmdbId: string,
  server: 1 | 2,
  themeHex: string,
  s?: number,
  e?: number,
) => {
  const cleanHex = themeHex.replace(/^#/, '');

  if (server === 2) {
    const vidriftParams = new URLSearchParams({
      brandColor: cleanHex,
      brand: 'MoviesHubSL',
    });
    return type === 'movie'
      ? `https://embed.vidrift.net/embed/movie/${tmdbId}?${vidriftParams.toString()}`
      : `https://embed.vidrift.net/embed/tv/${tmdbId}/${s || 1}/${e || 1}?${vidriftParams.toString()}`;
  }

  const params = new URLSearchParams({
    autoPlay: 'true',
    theme: cleanHex,
    sub: 'en',
  });

  if (type === 'tv') {
    return `https://vidfast.vc/tv/${tmdbId}/${s || 1}/${e || 1}?${params.toString()}`;
  }

  return `https://vidfast.vc/movie/${tmdbId}?${params.toString()}`;
};

const PRE_RELEASE_STATUSES = new Set(['Planned', 'In Production', 'Post Production', 'Rumored']);

const getTodayLocalIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const isFutureIsoDate = (dateStr?: string | null) =>
  Boolean(dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && dateStr > getTodayLocalIso());

const formatShortReleaseDate = (dateStr?: string | null) => {
  if (!dateStr) return '';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? new Date(`${dateStr}T00:00:00`) : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatCompactAirDate = (dateStr?: string | null) => {
  if (!dateStr) return '';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? new Date(`${dateStr}T00:00:00`) : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

const formatCurrencyCompact = (amount: number) => {
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2).replace(/\.00$/, '')} billion`;
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')} million`;
  if (amount >= 1_000) return `$${Math.round(amount / 1_000)}K`;
  return `$${amount.toLocaleString()}`;
};

const formatFullDate = (dateStr: string) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getLanguageName = (details: MovieDetails) => {
  if (details.spoken_languages && details.spoken_languages.length > 0) {
    const primary =
      details.spoken_languages.find((l) => l.iso_639_1 === details.original_language) ||
      details.spoken_languages[0];
    if (primary.english_name || primary.name) {
      return primary.english_name || primary.name;
    }
  }
  if (details.original_language) {
    try {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'language' });
      return displayNames.of(details.original_language) || details.original_language.toUpperCase();
    } catch {
      return details.original_language.toUpperCase();
    }
  }
  return '';
};

const getCertification = (details: MovieDetails, type: 'movie' | 'tv') => {
  if (type === 'movie' && details.release_dates?.results) {
    const us = details.release_dates.results.find((r) => r.iso_3166_1 === 'US');
    const usCert = us?.release_dates.find((d) => d.certification?.trim())?.certification;
    if (usCert) return usCert;
    for (const country of details.release_dates.results) {
      const cert = country.release_dates.find((d) => d.certification?.trim())?.certification;
      if (cert) return cert;
    }
  }
  if (type === 'tv' && details.content_ratings?.results) {
    const us = details.content_ratings.results.find((r) => r.iso_3166_1 === 'US');
    if (us?.rating) return us.rating;
    const any = details.content_ratings.results.find((r) => r.rating?.trim());
    if (any?.rating) return any.rating;
  }
  return '';
};

const KEY_CREW_JOBS = [
  'Director',
  'Screenplay',
  'Writer',
  'Story',
  'Producer',
  'Executive Producer',
  'Original Music Composer',
  'Music',
  'Director of Photography',
  'Cinematography',
  'Editor',
  'Production Design',
  'Costume Design',
  'Casting',
];

const Details = () => {
  const { type, id, slug } = useParams<{ type: 'movie' | 'tv'; id: string; slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [titleLogoPath, setTitleLogoPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPlayer, setShowPlayer] = useState(false);
  const [trailerDialogOpen, setTrailerDialogOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [playerLoading, setPlayerLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState<1 | 2>(1);
  const [playerReloadNonce, setPlayerReloadNonce] = useState(0);
  const [playerSlowHint, setPlayerSlowHint] = useState(false);
  const [playerThemeHex, setPlayerThemeHex] = useState('e0b386');
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(false);
  const trailerIframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const episodeRailRef = useRef<HTMLDivElement>(null);
  const hasReceivedPlayerEventRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);
  const [canEpPrev, setCanEpPrev] = useState(false);
  const [canEpNext, setCanEpNext] = useState(false);
  const { isInList, toggle } = useMyList();
  const isMovieInList = details ? isInList(details.id, type as 'movie' | 'tv') : false;
  const { isWatched, toggleWatched, markWatched } = useWatchedEpisodes(
    type === 'tv' && id ? parseInt(id) : undefined,
  );

  const [ambientRgb, setAmbientRgb] = useState<[number, number, number] | null>(null);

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
            setIsTrailerPlaying(true);
          } else if (state === 0 || state === 2 || state === 3) {
            setIsTrailerPlaying(false);
          }

          if (state === 0) {
            if (trailerIframeRef.current?.contentWindow) {
              trailerIframeRef.current.contentWindow.postMessage(
                '{"event":"command","func":"seekTo","args":[0,true]}',
                '*',
              );
              trailerIframeRef.current.contentWindow.postMessage(
                '{"event":"command","func":"playVideo","args":""}',
                '*',
              );
            }
          }
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [trailerKey]);

  const handleTrailerLoad = () => {
    if (trailerIframeRef.current?.contentWindow) {
      trailerIframeRef.current.contentWindow.postMessage('{"event":"listening","id":1}', '*');
    }
  };

  useEffect(() => {
    if (details?.backdrop_path) {
      const bgUrl = tmdb.getBackdropUrl(details.backdrop_path);
      getAverageColor(bgUrl).then((color) => {
        setAmbientRgb(color);
      });
    } else {
      setAmbientRgb(null);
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

  const handleShare = async () => {
    const shareTitle = details?.title || details?.name || 'MoviesHubSL';
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const slugRef = useRef(slug);
  slugRef.current = slug;

  useEffect(() => {
    let cancelled = false;

    const fetchDetails = async () => {
      if (!type || !id) return;

      try {
        setIsLoading(true);
        setShowPlayer(false);
        setSelectedSeason(1);
        setSelectedEpisode(1);
        setEpisodes([]);
        setPlayerReloadNonce(0);
        setPlayerSlowHint(false);
        setIsTrailerPlaying(false);
        setTrailerKey(null);
        setTitleLogoPath(null);
        const numId = parseInt(id);
        const [data, creditsData, videosData, imagesData] = await Promise.all([
          tmdb.getDetails(type, numId),
          tmdb.getCredits(type, numId),
          tmdb.getVideos(type, numId).catch(() => []),
          tmdb.getImages(type, numId).catch(() => ({ posters: [], backdrops: [], logos: [] })),
        ]);
        if (cancelled) return;

        setDetails(data);
        setCast(creditsData.cast);
        setCrew(creditsData.crew || []);

        const logos = imagesData.logos || [];
        const preferredLogo =
          logos.find((l) => l.iso_639_1 === 'en') ||
          logos.find((l) => !l.iso_639_1) ||
          logos[0];
        setTitleLogoPath(preferredLogo ? preferredLogo.file_path : null);

        const trailer =
          videosData.find(
            (v: { type: string; site: string; key: string }) =>
              v.type === 'Trailer' && v.site === 'YouTube',
          ) || videosData.find((v: { site: string; key: string }) => v.site === 'YouTube');
        setTrailerKey(trailer ? trailer.key : null);

        const expectedSlug = slugify(data.title || data.name);
        if (slugRef.current !== expectedSlug) {
          const currentPlayParam = new URLSearchParams(window.location.search).get('play');
          const query = currentPlayParam ? '?play=1' : '';
          navigate(`/${type}/${id}/${expectedSlug}${query}`, { replace: true });
        }
      } catch (error) {
        console.error('Error fetching details:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchDetails();
    return () => {
      cancelled = true;
    };
  }, [type, id, navigate]);

  useEffect(() => {
    let cancelled = false;

    const fetchEpisodes = async () => {
      if (type !== 'tv' || !id) return;

      setLoadingEpisodes(true);
      try {
        const seasonData = await tmdb.getSeasonDetails(parseInt(id), selectedSeason);
        if (!cancelled) {
          setEpisodes(seasonData.episodes);
        }
      } catch (error) {
        console.error('Error fetching episodes:', error);
      } finally {
        if (!cancelled) setLoadingEpisodes(false);
      }
    };

    if (selectedSeason > 0) {
      fetchEpisodes();
    }
    return () => {
      cancelled = true;
    };
  }, [selectedSeason, type, id]);

  const updateEpisodeArrows = useCallback(() => {
    const el = episodeRailRef.current;
    if (!el) return;
    setCanEpPrev(el.scrollLeft > 6);
    setCanEpNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  }, []);

  useEffect(() => {
    updateEpisodeArrows();
    const el = episodeRailRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateEpisodeArrows, { passive: true });
    window.addEventListener('resize', updateEpisodeArrows);
    return () => {
      el.removeEventListener('scroll', updateEpisodeArrows);
      window.removeEventListener('resize', updateEpisodeArrows);
    };
  }, [episodes.length, selectedSeason, loadingEpisodes, updateEpisodeArrows]);

  const scrollEpisodesBy = useCallback((dir: 1 | -1) => {
    const el = episodeRailRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  }, []);

  const latestThemeHex = getReadableAccentHex(ambientRgb);

  useEffect(() => {
    if (!showPlayer) {
      setPlayerThemeHex(latestThemeHex);
    }
  }, [latestThemeHex, showPlayer]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleReloadPlayer = useCallback(() => {
    hasReceivedPlayerEventRef.current = false;
    setPlayerSlowHint(false);
    setPlayerLoading(true);
    setPlayerReloadNonce((n) => n + 1);
  }, []);

  const handleWatchNow = useCallback(
    (serverOverride?: 1 | 2, episodeOverride?: number) => {
      const targetEpisode = episodeOverride ?? selectedEpisode;
      if (episodeOverride !== undefined) {
        setSelectedEpisode(episodeOverride);
      }
      if (serverOverride) {
        setSelectedServer(serverOverride);
        setPlayerLoading(true);
      }
      if (!showPlayer) {
        setPlayerThemeHex(latestThemeHex);
      }
      hasReceivedPlayerEventRef.current = false;
      setPlayerSlowHint(false);

      const episodeMatch = type === 'tv' ? episodes.find((ep) => ep.episode_number === targetEpisode) : undefined;
      const seasonMatch = type === 'tv' ? details?.seasons?.find((s) => s.season_number === selectedSeason) : undefined;
      const targetAirDate =
        type === 'tv'
          ? episodeMatch?.air_date || seasonMatch?.air_date || details?.first_air_date
          : details?.release_date;
      const isFutureTarget =
        isFutureIsoDate(targetAirDate) ||
        Boolean(details?.status && PRE_RELEASE_STATUSES.has(details.status) && !targetAirDate);

      if (details && !isFutureTarget && type === 'tv') {
        markWatched(selectedSeason, targetEpisode);
      }
      setShowPlayer(true);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    },
    [details, episodes, latestThemeHex, markWatched, selectedEpisode, selectedSeason, showPlayer, type],
  );

  const episodesRef = useRef(episodes);
  episodesRef.current = episodes;
  const detailsRef = useRef(details);
  detailsRef.current = details;
  const selectedSeasonRef = useRef(selectedSeason);
  selectedSeasonRef.current = selectedSeason;
  const selectedEpisodeRef = useRef(selectedEpisode);
  selectedEpisodeRef.current = selectedEpisode;
  const markWatchedRef = useRef(markWatched);
  markWatchedRef.current = markWatched;

  // Listen to VidFast PLAYER_EVENT to clear loading immediately and advance clean TV episode endings
  useEffect(() => {
    if (!showPlayer) return;

    const handlePlayerMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://vidfast.vc') return;
      const payload = event.data;
      if (!payload || typeof payload !== 'object' || payload.type !== 'PLAYER_EVENT') return;

      hasReceivedPlayerEventRef.current = true;
      setPlayerLoading(false);
      setPlayerSlowHint(false);

      if (type !== 'tv') return;
      const mediaData = payload.data;
      if (!mediaData || typeof mediaData !== 'object') return;
      if (Number(mediaData.tmdbId) !== Number(id)) return;

      const duration = Number(mediaData.duration);
      const currentTime = Number(mediaData.currentTime);
      const isRealEnd =
        mediaData.event === 'ended' &&
        Number.isFinite(duration) &&
        duration > 60 &&
        Number.isFinite(currentTime) &&
        currentTime >= duration - 30;

      if (!isRealEnd) return;

      const currentEpisodes = episodesRef.current;
      const currentSeason = selectedSeasonRef.current;
      const currentEpisode = selectedEpisodeRef.current;
      const currentIdx = currentEpisodes.findIndex((ep) => ep.episode_number === currentEpisode);
      if (currentIdx !== -1 && currentIdx + 1 < currentEpisodes.length) {
        const nextEp = currentEpisodes[currentIdx + 1].episode_number;
        setSelectedEpisode(nextEp);
        markWatchedRef.current(currentSeason, nextEp);
      } else if (detailsRef.current?.seasons) {
        const nextSeason = detailsRef.current.seasons.find((s) => s.season_number === currentSeason + 1);
        if (nextSeason) {
          setSelectedSeason(nextSeason.season_number);
          setSelectedEpisode(1);
          markWatchedRef.current(nextSeason.season_number, 1);
        }
      }
    };

    window.addEventListener('message', handlePlayerMessage);
    return () => window.removeEventListener('message', handlePlayerMessage);
  }, [showPlayer, type, id]);

  // Auto-open player if navigated with ?play=1 from Hero Play button
  useEffect(() => {
    if (!isLoading && details && searchParams.get('play') === '1' && !showPlayer) {
      handleWatchNow();
    }
  }, [isLoading, details, searchParams, showPlayer, handleWatchNow]);

  // Mark TV episode as watched when aired and active in player
  useEffect(() => {
    if (showPlayer && details && type === 'tv') {
      const activeEp = episodes.find((ep) => ep.episode_number === selectedEpisode);
      const seasonMatch = details.seasons?.find((s) => s.season_number === selectedSeason);
      const targetAirDate = activeEp?.air_date || seasonMatch?.air_date || details.first_air_date;
      const isFutureEp =
        isFutureIsoDate(targetAirDate) ||
        Boolean(details.status && PRE_RELEASE_STATUSES.has(details.status) && !targetAirDate);
      if (isFutureEp) return;

      markWatched(selectedSeason, selectedEpisode);
    }
  }, [selectedSeason, selectedEpisode, showPlayer, details, episodes, type, markWatched]);

  // Never allow the loading spinner to block the player if subresources delay iframe onLoad
  useEffect(() => {
    if (!showPlayer) return;
    hasReceivedPlayerEventRef.current = false;
    setPlayerSlowHint(false);
    setPlayerLoading(true);

    const spinnerFallbackTimer = window.setTimeout(() => {
      setPlayerLoading(false);
    }, 2500);

    const slowHintTimer =
      selectedServer === 1
        ? window.setTimeout(() => {
            if (!hasReceivedPlayerEventRef.current) {
              setPlayerSlowHint(true);
            }
          }, 9000)
        : undefined;

    return () => {
      window.clearTimeout(spinnerFallbackTimer);
      if (slowHintTimer !== undefined) {
        window.clearTimeout(slowHintTimer);
      }
    };
  }, [selectedServer, selectedSeason, selectedEpisode, playerReloadNonce, showPlayer]);

  // Build grouped crew list & role lookups for the Flicx cover credits grid + circular Crew row
  const { groupedCrew, crewByRole } = useMemo(() => {
    const namesForJobs = (jobs: string[]) => {
      const seen = new Set<string>();
      return crew
        .filter((c) => jobs.includes(c.job))
        .map((c) => c.name)
        .filter((name) => {
          if (seen.has(name)) return false;
          seen.add(name);
          return true;
        })
        .slice(0, 3);
    };

    const byId = new Map<number, { id: number; name: string; profile_path: string | null; jobs: string[] }>();
    const prioritized = [...crew].sort((a, b) => {
      const ia = KEY_CREW_JOBS.indexOf(a.job);
      const ib = KEY_CREW_JOBS.indexOf(b.job);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    for (const member of prioritized) {
      if (!KEY_CREW_JOBS.includes(member.job)) continue;
      const existing = byId.get(member.id);
      if (existing) {
        if (!existing.jobs.includes(member.job)) existing.jobs.push(member.job);
      } else {
        byId.set(member.id, {
          id: member.id,
          name: member.name,
          profile_path: member.profile_path,
          jobs: [member.job],
        });
      }
    }

    return {
      groupedCrew: Array.from(byId.values()).slice(0, 14),
      crewByRole: {
        directors: namesForJobs(['Director']),
        writers: namesForJobs(['Screenplay', 'Writer', 'Story']),
        producers: namesForJobs(['Producer']),
        music: namesForJobs(['Original Music Composer', 'Music']),
        cinematography: namesForJobs(['Director of Photography', 'Cinematography']),
        editors: namesForJobs(['Editor']),
        productionDesign: namesForJobs(['Production Design']),
        costumes: namesForJobs(['Costume Design']),
        casting: namesForJobs(['Casting']),
      },
    };
  }, [crew]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black pb-20">
        <Navbar />
        <div className="relative h-[78vh] min-h-[540px] overflow-hidden bg-black">
          <div className="w-full h-full bg-white/[0.04] animate-pulse" />
          <div className="hero-scrim" />
          <div className="absolute bottom-0 left-0 right-0 shell gutter pb-10 space-y-4">
            <div className="h-14 w-2/3 max-w-xl rounded-xl bg-white/10 animate-pulse" />
            <div className="h-5 w-80 rounded-full bg-white/10 animate-pulse" />
            <div className="h-12 w-72 rounded-full bg-white/10 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="pt-32 shell gutter text-center">
          <p className="text-xl text-white/70">Content not found</p>
        </div>
      </div>
    );
  }

  const title = details.title || details.name;
  const releaseDate = details.release_date || details.first_air_date;
  const runtime = details.runtime || 0;
  const certification = getCertification(details, type || 'movie');
  const languageName = getLanguageName(details);
  const countriesText = details.production_countries?.map((c) => c.name).slice(0, 3).join(', ');
  const studiosText = details.production_companies?.map((c) => c.name).slice(0, 3).join(', ');
  const genresText = details.genres.map((g) => g.name).join(', ');
  const creatorsList =
    type === 'tv' && details.created_by && details.created_by.length > 0
      ? details.created_by.map((c) => c.name)
      : crewByRole.directors;

  const networksText = details.networks?.map((n) => n.name).slice(0, 2).join(', ');
  const avgEpisodeRuntime = (() => {
    if (details.episode_run_time && details.episode_run_time.length > 0) {
      return details.episode_run_time[0];
    }
    if (details.runtime && details.runtime > 0) {
      return details.runtime;
    }
    const runtimes = episodes.map((e) => e.runtime).filter((r): r is number => typeof r === 'number' && r > 0);
    if (runtimes.length > 0) {
      return Math.round(runtimes.reduce((sum, n) => sum + n, 0) / runtimes.length);
    }
    return 0;
  })();

  const tvStatusText = (() => {
    if (!details.status) return '';
    if (details.status.toLowerCase() === 'ended' && details.last_air_date) {
      const year = new Date(details.last_air_date).getFullYear();
      if (!Number.isNaN(year)) return `Ended in ${year}`;
    }
    return details.status;
  })();

  const titleAccent = getReadableAccentColor(ambientRgb);
  const videoUrl = getVideoUrl(type!, id!, selectedServer, playerThemeHex, selectedSeason, selectedEpisode);

  const boxOfficeMultiple =
    details.budget && details.revenue && details.budget > 0 && details.revenue > details.budget
      ? (details.revenue / details.budget).toFixed(1)
      : null;

  const seasons =
    details.seasons?.filter((s) => s.season_number > 0) ||
    Array.from({ length: details.number_of_seasons || 0 }, (_, i) => ({
      season_number: i + 1,
      name: `Season ${i + 1}`,
      id: i + 1,
      episode_count: 0,
    }));

  const activeEpisodeData =
    type === 'tv' ? episodes.find((ep) => ep.episode_number === selectedEpisode) : undefined;
  const activeSeasonData =
    type === 'tv' ? seasons.find((s) => s.season_number === selectedSeason) : undefined;
  const activeReleaseDate =
    type === 'tv'
      ? activeEpisodeData?.air_date || activeSeasonData?.air_date || details.first_air_date
      : details.release_date;
  const isTargetUnreleased =
    isFutureIsoDate(activeReleaseDate) ||
    Boolean(details.status && PRE_RELEASE_STATUSES.has(details.status) && !activeReleaseDate);
  const unreleasedHeading =
    type === 'tv'
      ? `Season ${selectedSeason} · Episode ${selectedEpisode} Not Out Yet`
      : 'Not Out Yet';
  const unreleasedScheduleText = activeReleaseDate
    ? `Releases ${formatShortReleaseDate(activeReleaseDate)}`
    : 'Release date to be announced';

  const ambientStyle: React.CSSProperties = {
    ...(ambientRgb
      ? {
          backgroundImage: `radial-gradient(ellipse 90% 55% at 50% 0%, rgba(${ambientRgb[0]}, ${ambientRgb[1]}, ${ambientRgb[2]}, 0.26) 0%, transparent 65%)`,
        }
      : {}),
    ['--title-accent' as string]: titleAccent,
  };

  type MetadataGridItem = {
    label: string;
    value?: string;
    isHighlight?: boolean;
    isSerifItalic?: boolean;
    badge?: string;
    greenPill?: string;
    statusTone?: 'active' | 'ended';
  };

  const episodesCountText =
    details.number_of_episodes && details.number_of_seasons
      ? `${details.number_of_episodes} in ${details.number_of_seasons} season${details.number_of_seasons === 1 ? '' : 's'}`
      : details.number_of_episodes
        ? `${details.number_of_episodes} episodes`
        : details.number_of_seasons
          ? `${details.number_of_seasons} season${details.number_of_seasons === 1 ? '' : 's'}`
          : '';

  const metadataGridItems: MetadataGridItem[] = (
    type === 'tv'
      ? [
          {
            label: details.created_by?.length ? 'CREATED BY' : 'DIRECTED BY',
            value: creatorsList.join(', '),
            isHighlight: true,
            isSerifItalic: true,
          },
          { label: 'NETWORK', value: networksText, isHighlight: true },
          {
            label: 'STATUS',
            value: tvStatusText,
            statusTone: details.status?.toLowerCase().includes('returning') ? 'active' : 'ended',
          },
          { label: 'FIRST AIRED', value: details.first_air_date ? formatFullDate(details.first_air_date) : '' },
          { label: 'LAST AIRED', value: details.last_air_date ? formatFullDate(details.last_air_date) : '' },
          { label: 'EPISODES', value: episodesCountText },
          { label: 'EPISODE LENGTH', value: avgEpisodeRuntime > 0 ? `${avgEpisodeRuntime}m` : '' },
          { label: 'RATED', badge: certification },
          { label: 'GENRES', value: genresText },
          { label: 'COUNTRIES', value: countriesText },
          { label: 'LANGUAGE', value: languageName },
          { label: 'STUDIOS', value: studiosText, isHighlight: true },
        ]
      : [
          {
            label: 'DIRECTED BY',
            value: creatorsList.join(', '),
            isHighlight: true,
            isSerifItalic: true,
          },
          { label: 'WRITTEN BY', value: crewByRole.writers.join(', '), isHighlight: true },
          { label: 'PRODUCED BY', value: crewByRole.producers.join(', '), isHighlight: true },
          { label: 'MUSIC BY', value: crewByRole.music.join(', '), isHighlight: true },
          { label: 'CINEMATOGRAPHY', value: crewByRole.cinematography.join(', '), isHighlight: true },
          { label: 'EDITED BY', value: crewByRole.editors.join(', '), isHighlight: true },
          { label: 'PRODUCTION DESIGN', value: crewByRole.productionDesign.join(', '), isHighlight: true },
          { label: 'COSTUMES', value: crewByRole.costumes.join(', '), isHighlight: true },
          {
            label: crewByRole.casting.length > 0 ? 'CASTING' : 'STATUS',
            value: crewByRole.casting.length > 0 ? crewByRole.casting.join(', ') : details.status,
            isHighlight: crewByRole.casting.length > 0,
          },
          { label: 'RELEASED', value: releaseDate ? formatFullDate(releaseDate) : '' },
          {
            label: 'RUNNING TIME',
            value: runtime > 0 ? `${Math.floor(runtime / 60)}h ${runtime % 60}m` : '',
          },
          { label: 'RATED', badge: certification },
          { label: 'GENRES', value: genresText },
          { label: 'COUNTRIES', value: countriesText },
          { label: 'LANGUAGE', value: languageName },
          { label: 'STUDIOS', value: studiosText, isHighlight: true },
          ...(details.budget && details.budget > 0
            ? [{ label: 'BUDGET', value: formatCurrencyCompact(details.budget) }]
            : []),
          ...(details.revenue && details.revenue > 0
            ? [
                {
                  label: 'BOX OFFICE',
                  value: formatCurrencyCompact(details.revenue),
                  greenPill: boxOfficeMultiple ? `${boxOfficeMultiple}x its budget` : undefined,
                },
              ]
            : []),
        ]
  ).filter((item) => Boolean(item.value || item.badge));

  return (
    <div
      className={`min-h-screen bg-black ${showPlayer ? '' : 'transition-colors duration-1000'}`}
      style={ambientStyle}
    >
      <Helmet>
        <title>{title} - MoviesHubSL</title>
      </Helmet>
      <Navbar />

      <div className="relative z-0">
        {/* Hero Backdrop Stage (matching Flicx Cover View) */}
        <div className={`hero-stage ${showPlayer ? '' : 'grain'} relative h-[74vh] min-h-[520px] md:h-[78vh] max-h-[760px] w-full bg-black`}>
          <img
            src={tmdb.getBackdropUrl(details.backdrop_path)}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover object-top"
            loading="eager"
            fetchpriority="high"
            referrerPolicy="no-referrer"
          />

          {/* Background Trailer Video: opacity-0 while buffering/paused, fades in once PLAYING */}
          {trailerKey && !showPlayer && (
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full min-w-[135vh] aspect-video pointer-events-none transition-opacity ${
                isTrailerPlaying ? 'opacity-100 duration-1000' : 'opacity-0 duration-0'
              }`}
            >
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

          <div className="hero-scrim" aria-hidden="true" />

          {/* Lower-Left Title Logo / Heading, Facts Strip & Twin Capsules */}
          <div className="absolute inset-x-0 bottom-0 z-[5] shell gutter pb-8 md:pb-12">
            <div className="max-w-3xl">
              {titleLogoPath ? (
                <div className="mb-4">
                  <h1 className="sr-only">{title}</h1>
                  <img
                    src={tmdb.getImageUrl(titleLogoPath, 'w780')}
                    alt={title}
                    className="max-h-[72px] sm:max-h-[96px] md:max-h-[116px] max-w-[min(82vw,430px)] w-auto object-contain object-left drop-shadow-[0_10px_28px_rgba(0,0,0,0.88)]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 leading-[1.04] tracking-tight text-white text-shadow-hero text-balance">
                  {title}
                </h1>
              )}

              {/* Facts Metadata Strip */}
              <ul className="facts mb-5">
                {details.vote_average > 0 && (
                  <li className="fact text-white font-semibold">
                    <Star className="fact-icon text-amber-400 fill-amber-400" />
                    <span>{details.vote_average.toFixed(1)}</span>
                  </li>
                )}

                {releaseDate && (
                  <li className="fact">
                    <Calendar className="fact-icon" />
                    <span>{new Date(releaseDate).getFullYear()}</span>
                  </li>
                )}

                {runtime > 0 && type === 'movie' && (
                  <li className="fact">
                    <Clock className="fact-icon" />
                    <span>
                      {Math.floor(runtime / 60)}h {runtime % 60}m
                    </span>
                  </li>
                )}

                {type === 'tv' && details.number_of_seasons && (
                  <li className="fact">
                    <Layers className="fact-icon" />
                    <span>
                      {details.number_of_seasons} season{details.number_of_seasons > 1 ? 's' : ''}
                    </span>
                  </li>
                )}

                {certification && <li className="fact-badge">{certification}</li>}

                {details.genres.length > 0 && (
                  <li className="fact">
                    <Tag className="fact-icon" />
                    <span className="flex items-center flex-wrap gap-2">
                      {details.genres.map((g, idx) => (
                        <span key={g.id} className="flex items-center gap-2">
                          {idx > 0 && (
                            <span aria-hidden="true" className="size-[3px] rounded-full bg-white/40" />
                          )}
                          <span>{g.name}</span>
                        </span>
                      ))}
                    </span>
                  </li>
                )}
              </ul>

              {/* Twin Glass Capsules: [ Play | Trailer ] and [ + | Share ] */}
              <div className="hero-actions !mt-0">
                <div className="capsule">
                  <button
                    type="button"
                    onClick={() => handleWatchNow()}
                    className="capsule-btn capsule-btn-text !h-10 bg-white text-black hover:bg-white/90 hover:text-black shadow-[0_6px_20px_rgba(255,255,255,0.2)]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>{type === 'tv' ? `Play S${selectedSeason} E${selectedEpisode}` : 'Play'}</span>
                  </button>

                  {trailerKey && (
                    <button
                      type="button"
                      onClick={() => setTrailerDialogOpen(true)}
                      className="capsule-btn capsule-btn-text !h-10"
                    >
                      <Film className="h-4 w-4" />
                      <span>Trailer</span>
                    </button>
                  )}
                </div>

                <div className="capsule">
                  <button
                    type="button"
                    onClick={handleListToggle}
                    aria-pressed={isMovieInList}
                    aria-label={isMovieInList ? 'Remove from My List' : 'Add to My List'}
                    title={isMovieInList ? 'In My List' : 'Add to My List'}
                    className="capsule-btn !h-10 !min-w-[2.5rem] !px-2.5"
                  >
                    {isMovieInList ? (
                      <Check className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share"
                    title="Share"
                    className="capsule-btn !h-10 !min-w-[2.5rem] !px-2.5"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video Player & Episode Picker (Server 1 & Server 2) */}
        {showPlayer && (
          <div ref={playerRef} className="shell gutter pt-8 pb-6 scroll-mt-24">
            {!isTargetUnreleased && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <Info className="h-4 w-4 text-primary shrink-0" />
                  <p className="text-white/80">
                    {playerSlowHint && selectedServer === 1 ? (
                      <>
                        Server 1 taking a while? Click{' '}
                        <button
                          type="button"
                          onClick={handleReloadPlayer}
                          className="font-semibold text-primary underline underline-offset-2 hover:text-primary/90"
                        >
                          Reload
                        </button>{' '}
                        or switch to{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedServer(2);
                            setPlayerLoading(true);
                          }}
                          className="font-semibold text-primary underline underline-offset-2 hover:text-primary/90"
                        >
                          Server 2
                        </button>
                        .
                      </>
                    ) : (
                      <>
                        Stream buffering or not loading? Switch between{' '}
                        <span className="font-semibold text-primary">Server 1</span> and{' '}
                        <span className="font-semibold text-primary">Server 2</span> below.
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className={`flex flex-wrap items-center gap-4 mb-6 ${isTargetUnreleased ? 'justify-end' : 'justify-between'}`}>
              {!isTargetUnreleased && (
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/55">
                    Server
                  </span>
                  <div className="capsule capsule-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedServer(1);
                        setPlayerLoading(true);
                      }}
                      className={`capsule-btn capsule-btn-text !h-9 text-xs ${
                        selectedServer === 1 ? 'capsule-btn-lit' : ''
                      }`}
                    >
                      Server 1
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedServer(2);
                        setPlayerLoading(true);
                      }}
                      className={`capsule-btn capsule-btn-text !h-9 text-xs ${
                        selectedServer === 2 ? 'capsule-btn-lit' : ''
                      }`}
                    >
                      Server 2
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleReloadPlayer}
                    title="Reload current server"
                    aria-label="Reload current server"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-white/12 bg-white/[0.05] text-xs font-medium text-white/80 hover:bg-white/[0.12] hover:text-white transition-colors"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Reload</span>
                  </button>
                </div>
              )}

              {type === 'tv' && seasons.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <Select
                    value={selectedSeason.toString()}
                    onValueChange={(v) => {
                      setSelectedSeason(parseInt(v));
                      setSelectedEpisode(1);
                    }}
                  >
                    <SelectTrigger className="w-40 rounded-full glass border-white/12 text-white h-10 px-4">
                      <SelectValue placeholder="Season" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-white/15 rounded-2xl">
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
                    <SelectTrigger className="w-52 rounded-full glass border-white/12 text-white h-10 px-4">
                      <SelectValue placeholder="Episode" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-white/15 rounded-2xl">
                      {episodes.map((ep) => (
                        <SelectItem key={ep.episode_number} value={ep.episode_number.toString()}>
                          Ep {ep.episode_number}: {ep.name?.slice(0, 20)}
                          {ep.name?.length > 20 ? '...' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="max-w-5xl mx-auto relative z-0 isolate">
              <div
                className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.9)] bg-[#050505] transform-gpu"
                style={{ contain: 'layout paint' }}
              >
                {isTargetUnreleased ? (
                  <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-8 text-center">
                    {details.backdrop_path && (
                      <img
                        src={tmdb.getBackdropUrl(details.backdrop_path)}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover opacity-20 blur-sm scale-105 pointer-events-none"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/70 pointer-events-none"
                    />
                    <div className="relative z-10 max-w-md flex flex-col items-center">
                      <div
                        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border bg-black/50"
                        style={{
                          borderColor: 'color-mix(in srgb, var(--title-accent, #e0b386) 45%, transparent)',
                          color: 'var(--title-accent, #e0b386)',
                        }}
                      >
                        <Calendar className="h-5 w-5" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white text-balance">
                        {unreleasedHeading}
                      </h3>
                      <p className="mt-2 text-sm text-white/70 tabular-nums">
                        {unreleasedScheduleText}. Check back then.
                      </p>
                      {trailerKey && (
                        <button
                          type="button"
                          onClick={() => setTrailerDialogOpen(true)}
                          className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                        >
                          <Film className="h-4 w-4" style={{ color: 'var(--title-accent, #e0b386)' }} />
                          <span>Watch Trailer</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 flex items-center justify-center bg-black/85 z-10 pointer-events-none transition-opacity duration-300 ${
                        playerLoading ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <div className="w-11 h-11 border-4 border-primary/25 border-t-primary rounded-full animate-spin" />
                    </div>
                    <iframe
                      key={`${selectedServer}-${type}-${id}-${selectedSeason}-${selectedEpisode}-${playerReloadNonce}`}
                      src={videoUrl}
                      title={title}
                      loading="eager"
                      className="absolute top-0 left-0 w-full h-full bg-black"
                      allowFullScreen
                      allow="autoplay; fullscreen *; encrypted-media; picture-in-picture; accelerometer; gyroscope"
                      style={{ border: 'none', width: '100%', height: '100%' }}
                      onLoad={() => setPlayerLoading(false)}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Visual Episode Viewer Rail (TV Series) */}
        {type === 'tv' && seasons.length > 0 && (
          <section className="shell gutter pt-8 pb-2 group/eprail">
            <header className="mb-4 md:mb-5 flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h2 className="text-section font-semibold text-white/95 tracking-tight">
                  Episodes
                </h2>
                <Select
                  value={selectedSeason.toString()}
                  onValueChange={(v) => {
                    setSelectedSeason(parseInt(v));
                    setSelectedEpisode(1);
                  }}
                >
                  <SelectTrigger
                    aria-label="Select season"
                    className="h-auto w-auto gap-1.5 rounded-none border-0 border-b-2 bg-transparent px-0.5 pb-0.5 pt-0 text-section font-semibold text-white shadow-none ring-0 focus:ring-0 focus:ring-offset-0 transition-colors"
                    style={{ borderBottomColor: 'var(--title-accent, #e0b386)' }}
                  >
                    <SelectValue placeholder={`Season ${selectedSeason}`} />
                  </SelectTrigger>
                  <SelectContent className="glass-strong border-white/15 rounded-2xl">
                    {seasons.map((season) => (
                      <SelectItem key={season.season_number} value={season.season_number.toString()}>
                        {season.name || `Season ${season.season_number}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </header>

            {loadingEpisodes ? (
              <div className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4]">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2.5">
                    <div className="aspect-video rounded-[var(--radius-card)] bg-white/[0.06] animate-pulse" />
                    <div className="h-3 w-24 rounded bg-white/[0.06] animate-pulse" />
                    <div className="h-4 w-3/4 rounded bg-white/[0.06] animate-pulse" />
                    <div className="h-8 w-full rounded bg-white/[0.04] animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              episodes.length > 0 && (
                <div className="rail">
                  <button
                    type="button"
                    data-dir="prev"
                    onClick={() => scrollEpisodesBy(-1)}
                    aria-label="Scroll episodes left"
                    className={`rail-arrow hidden md:flex !top-[32%] ${
                      canEpPrev ? 'opacity-0 group-hover/eprail:opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    data-dir="next"
                    onClick={() => scrollEpisodesBy(1)}
                    aria-label="Scroll episodes right"
                    className={`rail-arrow hidden md:flex !top-[32%] ${
                      canEpNext ? 'opacity-0 group-hover/eprail:opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  <div
                    ref={episodeRailRef}
                    className="rail-track hide-scrollbar [--cols:1.25] sm:[--cols:2.2] md:[--cols:2.6] lg:[--cols:3] xl:[--cols:4] scroll-smooth"
                  >
                    {episodes.map((ep) => {
                      const watched = isWatched(selectedSeason, ep.episode_number);
                      const isActive = showPlayer && selectedEpisode === ep.episode_number;
                      const isUpcomingEp = isFutureIsoDate(ep.air_date || activeSeasonData?.air_date);
                      const epAirDate = ep.air_date || activeSeasonData?.air_date;
                      const stillSrc = ep.still_path
                        ? tmdb.getImageUrl(ep.still_path, 'w780')
                        : details.backdrop_path
                          ? tmdb.getBackdropUrl(details.backdrop_path)
                          : '';

                      return (
                        <div key={ep.episode_number} className="group/ep relative flex flex-col">
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => handleWatchNow(undefined, ep.episode_number)}
                              className="block w-full text-left"
                            >
                              <div
                                className={`relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] bg-zinc-900 border transition-all duration-300 ${
                                  isActive
                                    ? 'border-primary ring-2 ring-primary/50'
                                    : 'border-white/10 group-hover/ep:border-white/25'
                                }`}
                              >
                                {stillSrc ? (
                                  <img
                                    src={stillSrc}
                                    alt={ep.name}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out-expo group-hover/ep:scale-105"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-white/25">
                                    <Film className="h-8 w-8" />
                                  </div>
                                )}

                                <div
                                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
                                    isActive
                                      ? 'bg-black/30 opacity-100'
                                      : 'bg-black/35 opacity-0 group-hover/ep:opacity-100'
                                  }`}
                                >
                                  <span className="glass flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-200 group-hover/ep:scale-110">
                                    {isUpcomingEp ? (
                                      <Calendar className="h-4 w-4" />
                                    ) : (
                                      <Play className="h-4 w-4 fill-current ml-0.5" />
                                    )}
                                  </span>
                                </div>
                              </div>
                            </button>

                            {!isUpcomingEp && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWatched(selectedSeason, ep.episode_number);
                                }}
                                aria-label={watched ? 'Mark as unwatched' : 'Mark as watched'}
                                title={watched ? 'Watched (click to toggle)' : 'Mark as watched'}
                                className={`absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 ${
                                  watched
                                    ? 'bg-primary border-transparent text-[#140b02] opacity-100'
                                    : 'bg-black/65 border-white/20 text-white opacity-0 group-hover/ep:opacity-100 hover:bg-white/20'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleWatchNow(undefined, ep.episode_number)}
                            className="mt-2.5 text-left block w-full"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs text-white/55 tabular-nums">
                              <span>
                                Episode {ep.episode_number}
                                {isUpcomingEp && epAirDate
                                  ? ` · Releases ${formatCompactAirDate(epAirDate)}`
                                  : ep.runtime
                                    ? ` · ${ep.runtime}m`
                                    : ''}
                              </span>
                              {typeof ep.vote_average === 'number' && ep.vote_average > 0 && (
                                <span className="inline-flex items-center gap-1 font-semibold text-white/90">
                                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                                  {ep.vote_average.toFixed(1)}
                                </span>
                              )}
                            </div>

                            <h3
                              className={`mt-1 text-[15px] font-bold leading-snug line-clamp-1 transition-colors ${
                                isActive
                                  ? 'text-primary'
                                  : 'text-white group-hover/ep:text-white/90'
                              }`}
                            >
                              {ep.name}
                            </h3>

                            {ep.overview && (
                              <p className="mt-1 text-xs leading-relaxed text-white/55 line-clamp-3">
                                {ep.overview}
                              </p>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            )}
          </section>
        )}

        {/* Two-Column Flicx Editorial Details & Credits Grid */}
        <section className="shell gutter py-10 md:py-12">
          <div className="flex flex-col md:flex-row gap-10 lg:gap-14">
            {/* Left Rail: Circular TMDB Rating Gauge + Stream Quick Launch */}
            <aside className="w-full md:w-52 lg:w-56 shrink-0 space-y-8">
              <div>
                {(() => {
                  const score = details.vote_average > 0 ? details.vote_average : 0;
                  const radius = 50;
                  const circumference = 2 * Math.PI * radius;
                  const progress = Math.max(0, Math.min(1, score / 10));
                  const dashOffset = circumference * (1 - progress);

                  return (
                    <div className="inline-flex flex-col items-start">
                      <div className="relative h-28 w-28">
                        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90" aria-hidden="true">
                          <circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.12)"
                            strokeWidth="5.5"
                          />
                          {score > 0 && (
                            <circle
                              cx="56"
                              cy="56"
                              r={radius}
                              fill="none"
                              stroke="var(--title-accent, #e0b386)"
                              strokeWidth="5.5"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={dashOffset}
                              style={{ transition: 'stroke 0.6s ease, stroke-dashoffset 0.6s ease' }}
                            />
                          )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-[1.85rem] font-extrabold leading-none tracking-tight text-white tabular-nums">
                            {score > 0 ? score.toFixed(1) : '—'}
                          </span>
                          <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/55">
                            Out of 10
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 text-xs font-medium text-white/60">TMDB rating</p>
                      {details.vote_count && details.vote_count > 0 && (
                        <p className="mt-0.5 text-[11px] text-white/40 tabular-nums">
                          {details.vote_count.toLocaleString()} votes
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/45 font-semibold mb-2">
                  Watch Servers
                </p>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleWatchNow(1)}
                    className="w-full flex items-center justify-between text-left py-1.5 border-b border-white/10 text-xs font-medium text-white/80 hover:text-amber-400 transition-colors"
                  >
                    <span>Server 1</span>
                    <span className="text-[11px] text-white/45">HD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWatchNow(2)}
                    className="w-full flex items-center justify-between text-left py-1.5 border-b border-white/10 text-xs font-medium text-white/80 hover:text-amber-400 transition-colors"
                  >
                    <span>Server 2</span>
                    <span className="text-[11px] text-white/45">HD</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Main Column: Storyline + 4-Column Credits & Facts Grid */}
            <div className="flex-1 min-w-0">
              <div className="mb-9 max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/45 font-semibold mb-2">
                  Storyline
                </p>
                {details.tagline && (
                  <p className="text-base sm:text-lg font-bold text-white mb-2">
                    {details.tagline}
                  </p>
                )}
                <p className="text-sm sm:text-[15px] leading-relaxed text-white/75">
                  {details.overview}
                </p>
              </div>

              {metadataGridItems.length > 0 && (
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-6">
                  {metadataGridItems.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="text-[10.5px] uppercase tracking-[0.14em] text-white/45 font-semibold mb-1.5">
                        {item.label}
                      </dt>
                      <dd className="text-[13.5px] leading-snug font-medium">
                        {item.badge ? (
                          <span
                            className="fact-badge transition-colors duration-500"
                            style={{
                              borderColor: 'color-mix(in srgb, var(--title-accent, #e0b386) 55%, transparent)',
                              color: 'var(--title-accent, #e0b386)',
                              backgroundColor: 'color-mix(in srgb, var(--title-accent, #e0b386) 8%, transparent)',
                            }}
                          >
                            {item.badge}
                          </span>
                        ) : item.greenPill ? (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span className="text-emerald-400 font-semibold">{item.value}</span>
                            <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              {item.greenPill}
                            </span>
                          </span>
                        ) : item.statusTone ? (
                          <span className="inline-flex items-center gap-2 text-white/90">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full shrink-0 ${
                                item.statusTone === 'active'
                                  ? 'bg-emerald-400 ring-4 ring-emerald-400/20'
                                  : 'bg-white/45 ring-4 ring-white/10'
                              }`}
                            />
                            <span>{item.value}</span>
                          </span>
                        ) : (
                          <span
                            className={
                              item.isSerifItalic
                                ? 'font-editorial italic text-[17px] sm:text-[18px] leading-tight font-normal tracking-normal transition-colors duration-500'
                                : item.isHighlight
                                  ? 'transition-colors duration-500'
                                  : 'text-white/90'
                            }
                            style={
                              item.isHighlight
                                ? { color: 'var(--title-accent, #e0b386)' }
                                : undefined
                            }
                          >
                            {item.value}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>

        {/* Cast Circular Portrait Row (exact match to screenshot) */}
        {cast.length > 0 && (
          <section className="shell gutter py-6">
            <h2 className="text-section font-semibold text-white/95 mb-4">Cast</h2>
            <div className="flex gap-5 sm:gap-6 overflow-x-auto hide-scrollbar pb-2 snap-x-mandatory">
              {cast.map((member) => (
                <div
                  key={member.id}
                  className="w-20 sm:w-24 shrink-0 text-center snap-start"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white/[0.06] border border-white/10 mx-auto mb-2.5 flex items-center justify-center">
                    {member.profile_path ? (
                      <img
                        src={tmdb.getProfileUrl(member.profile_path)}
                        alt={member.name}
                        className="w-full h-full object-cover object-top"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-lg font-semibold text-white/35">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                  {member.character && (
                    <p className="text-[11px] text-white/50 truncate mt-0.5">{member.character}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Crew Circular Portrait Row (exact match to screenshot) */}
        {groupedCrew.length > 0 && (
          <section className="shell gutter py-6">
            <h2 className="text-section font-semibold text-white/95 mb-4">Crew</h2>
            <div className="flex gap-5 sm:gap-6 overflow-x-auto hide-scrollbar pb-2 snap-x-mandatory">
              {groupedCrew.map((member) => (
                <div
                  key={member.id}
                  className="w-20 sm:w-24 shrink-0 text-center snap-start"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white/[0.06] border border-white/10 mx-auto mb-2.5 flex items-center justify-center">
                    {member.profile_path ? (
                      <img
                        src={tmdb.getProfileUrl(member.profile_path)}
                        alt={member.name}
                        className="w-full h-full object-cover object-top"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-lg font-semibold text-white/35">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                  <p className="text-[11px] text-white/50 truncate mt-0.5">
                    {member.jobs.slice(0, 2).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trailers Rail */}
        <div className="shell gutter">
          {type && id && <MediaSection mediaType={type} mediaId={parseInt(id)} />}
        </div>

        {/* In-Article Ad after trailers */}
        <div className="shell gutter">
          <InArticleAd className="my-6" />
        </div>

        {/* More like this */}
        <div className="shell gutter pb-24 md:pb-12">
          {type && id && (
            <Recommendations
              mediaType={type}
              mediaId={parseInt(id)}
              autoScroll={!showPlayer}
            />
          )}
        </div>
      </div>

      {/* Hero Trailer Dialog */}
      <Dialog open={trailerDialogOpen} onOpenChange={setTrailerDialogOpen}>
        <DialogContent className="max-w-4xl p-0 bg-black border border-white/15 overflow-hidden rounded-2xl">
          <DialogTitle className="sr-only">{title} Trailer</DialogTitle>
          {trailerKey && (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                title={`${title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mobile sticky glass action bar */}
      {!showPlayer && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-strong border-t border-white/10 p-3 flex gap-2 safe-area-bottom">
          <Button
            onClick={() => handleWatchNow()}
            className="flex-1 gap-2 bg-white text-black hover:bg-white/90 border-0 h-12 rounded-full font-bold text-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            Play
          </Button>
          <Button
            variant="outline"
            onClick={handleListToggle}
            className="flex-1 gap-2 rounded-full border-white/15 bg-white/[0.06] text-white hover:bg-white/12 h-12"
          >
            {isMovieInList ? (
              <>
                <Check className="h-4 w-4 text-primary" />
                In List
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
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
