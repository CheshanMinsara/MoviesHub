import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const slugify = (text: string): string => {
  if (!text) return '';
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
};
export const getQualityTag = (releaseDate?: string, mediaType?: 'movie' | 'tv'): 'HD' | 'CAM' => {
  if (mediaType === 'tv') return 'HD';
  if (!releaseDate) return 'HD';

  const release = new Date(releaseDate);
  const today = new Date();
  
  if (release > today) return 'CAM';

  const diffTime = today.getTime() - release.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Typical theatrical window is around 45-60 days before digital release
  if (diffDays <= 45) {
    return 'CAM';
  }
  
  return 'HD';
};
