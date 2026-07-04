import { useEffect, useState } from 'react';
import { tmdb, Movie } from '@/lib/tmdb';
import { MovieRow } from '@/components/MovieRow';

interface RecommendationsProps {
  mediaType: 'movie' | 'tv';
  mediaId: number;
}

export const Recommendations: React.FC<RecommendationsProps> = ({ mediaType, mediaId }) => {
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
    <div className="py-12">
      <MovieRow
        title="You Might Also Like"
        icon="✨"
        movies={recommendations}
        isLoading={isLoading}
        mediaType={mediaType}
      />
    </div>
  );
};
