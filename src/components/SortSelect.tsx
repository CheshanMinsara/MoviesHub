import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export type SortKey =
  | 'popularity.desc'
  | 'vote_average.desc'
  | 'primary_release_date.desc'
  | 'first_air_date.desc'
  | 'revenue.desc'
  | 'title.asc';

interface Props {
  value: string;
  onChange: (v: string) => void;
  mediaType: 'movie' | 'tv';
}

export const SortSelect = ({ value, onChange, mediaType }: Props) => {
  const dateOption =
    mediaType === 'movie'
      ? { key: 'primary_release_date.desc', label: 'Newest First' }
      : { key: 'first_air_date.desc', label: 'Newest First' };

  const options = [
    { key: 'popularity.desc', label: 'Most Popular' },
    { key: 'vote_average.desc', label: 'Top Rated' },
    dateOption,
    ...(mediaType === 'movie' ? [{ key: 'revenue.desc', label: 'Highest Grossing' }] : []),
    { key: 'title.asc', label: 'A → Z' },
  ];

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[170px] rounded-full glass border-white/12 text-white/90 h-10 px-4">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent className="glass-strong border-white/15 rounded-2xl">
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
