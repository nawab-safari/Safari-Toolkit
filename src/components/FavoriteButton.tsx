import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { isFavorite, STORAGE_EVENT, toggleFavorite } from '../lib/storage';

interface FavoriteButtonProps {
  slug: string;
  name: string;
  showLabel?: boolean;
}

export default function FavoriteButton({ slug, name, showLabel = false }: FavoriteButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isFavorite(slug));
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [slug]);

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setSaved(toggleFavorite(slug));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border font-medium text-sm transition shrink-0 ${
        showLabel ? 'px-4' : 'min-w-[44px]'
      } ${
        saved
          ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
      }`}
    >
      <Star
        className={`w-5 h-5 ${saved ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : ''}`}
        aria-hidden="true"
      />
      {showLabel && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
