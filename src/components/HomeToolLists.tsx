import { useEffect, useMemo, useState } from 'react';
import { Clock, Star } from 'lucide-react';
import type { ToolRegistryEntry } from '../data/tools';
import { getFavorites, getRecentTools, STORAGE_EVENT } from '../lib/storage';
import ToolIcon from './ToolIcon';
import FavoriteButton from './FavoriteButton';

interface HomeToolListsProps {
  tools: ToolRegistryEntry[];
}

export default function HomeToolLists({ tools }: HomeToolListsProps) {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      setFavoriteSlugs(getFavorites());
      setRecentSlugs(getRecentTools());
    };
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toolMap = useMemo(() => {
    const map = new Map<string, ToolRegistryEntry>();
    for (const tool of tools) map.set(tool.slug, tool);
    return map;
  }, [tools]);

  const favorites = favoriteSlugs
    .map((slug) => toolMap.get(slug))
    .filter((tool): tool is ToolRegistryEntry => Boolean(tool));

  const recent = recentSlugs
    .map((slug) => toolMap.get(slug))
    .filter((tool): tool is ToolRegistryEntry => Boolean(tool));

  return (
    <div className="space-y-12">
      {/* Favourites */}
      <section aria-labelledby="favourites-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" aria-hidden="true" />
          <h2 id="favourites-heading" className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Your favourites
          </h2>
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-5 text-sm text-slate-600 dark:text-slate-400">
            Tap the star on any tool to save it here on this device.
          </p>
        )}
      </section>

      {/* Recently used */}
      {recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 id="recent-heading" className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Recently used
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolRegistryEntry }) {
  return (
    <div className="flex items-start justify-between gap-3 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600 transition">
      <a href={`/tools/${tool.slug}`} className="flex items-start gap-4 min-w-0 flex-1">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 shrink-0">
          <ToolIcon name={tool.icon} className="w-5 h-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-slate-900 dark:text-slate-100">{tool.name}</span>
          <span className="block text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
            {tool.description}
          </span>
        </span>
      </a>
      <FavoriteButton slug={tool.slug} name={tool.name} />
    </div>
  );
}
