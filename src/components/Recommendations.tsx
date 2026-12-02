import { useEffect, useState } from 'react';
import { tmdb, Movie } from '@/lib/tmdb';
import { MovieRow } from '@/components/MovieRow';

interface RecommendationsProps {
  mediaType: 'movie' | 'tv';
  mediaId: number;
  autoScroll?: boolean;
}

export const Recommendations: React.FC<RecommendationsProps> = ({
  mediaType,
  mediaId,
  autoScroll = true,
}) => {
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setIsLoading(true);
      try {
        const results = await tmdb.getRecommendations(mediaType, mediaId);
        setRecommendations(results.slice(0, 20));
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [mediaType, mediaId]);

  if (!isLoading && recommendations.length === 0) {
    return null;
  }

  return (
    <div className="pt-4 pb-10">
      <MovieRow
        title="More like this"
        movies={recommendations}
        isLoading={isLoading}
        mediaType={mediaType}
        autoScroll={autoScroll}
      />
    </div>
  );
};
