import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ToolRegistryEntry } from '../data/tools';
import type { CategoryDefinition } from '../data/categories';
import { searchTools } from '../lib/search';
import ToolIcon from './ToolIcon';
import FavoriteButton from './FavoriteButton';

interface ToolsHubProps {
  tools: ToolRegistryEntry[];
  categories: CategoryDefinition[];
}

export default function ToolsHub({ tools, categories }: ToolsHubProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const byCat =
      activeCategory === 'all' ? tools : tools.filter((t) => t.category === activeCategory);
    if (!query.trim()) return byCat;
    return searchTools(byCat, query, categoryNameMap);
  }, [tools, activeCategory, query, categoryNameMap]);

  return (
    <div className="space-y-8">
      <div className="relative max-w-2xl">
        <Search className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all tools..."
          aria-label="Search all tools"
          className="w-full min-h-[52px] pl-12 pr-12 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          className={`min-h-[42px] px-4 rounded-xl text-sm font-bold border-2 transition ${
            activeCategory === 'all'
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
          }`}
        >
          All ({tools.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-bold border-2 transition ${
              activeCategory === cat.id
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => (
            <div
              key={tool.slug}
              className="flex items-start justify-between gap-3 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600 transition"
            >
              <a href={`/tools/${tool.slug}`} className="flex items-start gap-4 min-w-0 flex-1">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 shrink-0">
                  <ToolIcon name={tool.icon} className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-slate-900 dark:text-slate-100">{tool.name}</span>
                  <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {categoryNameMap.get(tool.category) ?? tool.category}
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {tool.description}
                  </span>
                </span>
              </a>
              <FavoriteButton slug={tool.slug} name={tool.name} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-600 dark:text-slate-400">
          No tools found matching &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}
