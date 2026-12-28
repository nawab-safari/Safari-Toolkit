import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ToolRegistryEntry } from '../data/tools';
import type { CategoryDefinition } from '../data/categories';
import { searchTools } from '../lib/search';
import ToolIcon from './ToolIcon';

interface SearchIslandProps {
  tools: ToolRegistryEntry[];
  categories: CategoryDefinition[];
  variant?: 'header' | 'hero';
}

export default function SearchIsland({
  tools,
  categories,
  variant = 'header',
}: SearchIslandProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) map.set(cat.id, cat.name);
    return map;
  }, [categories]);

  const results = useMemo(
    () => searchTools(tools, query, categoryNameMap),
    [query, tools, categoryNameMap]
  );

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (variant === 'header') {
          event.preventDefault();
          inputRef.current?.focus();
          setOpen(true);
        }
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [variant]);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (event.key === 'ArrowDown' && results.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp' && results.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault();
      window.location.href = `/tools/${results[activeIndex].slug}`;
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className={`relative w-full ${isHero ? 'max-w-2xl mx-auto' : 'max-w-xs'}`}>
      <label htmlFor={`${listboxId}-input`} className="sr-only">
        Search tools
      </label>
      <div className="relative flex items-center">
        <Search
          className={`absolute left-4 text-slate-500 dark:text-slate-400 pointer-events-none ${
            isHero ? 'w-5 h-5' : 'w-4 h-4'
          }`}
          aria-hidden="true"
        />
        <input
          id={`${listboxId}-input`}
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleInputKeyDown}
          placeholder={isHero ? 'Search for a tool (typos are OK)...' : 'Search tools...'}
          className={`w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 transition ${
            isHero
              ? 'min-h-[56px] pl-12 pr-12 py-3.5 text-base sm:text-lg shadow-sm'
              : 'min-h-[44px] pl-10 pr-12 py-2 text-sm'
          }`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2 inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          !isHero && (
            <kbd className="hidden lg:inline-flex absolute right-3 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
              ⌘K
            </kbd>
          )
        )}
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search results"
          className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden z-50 text-left"
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {results.map((tool, index) => (
                <li key={tool.slug} role="option" aria-selected={index === activeIndex}>
                  <a
                    href={`/tools/${tool.slug}`}
                    className={`flex items-start gap-3 px-4 py-3.5 min-h-[56px] transition ${
                      index === activeIndex
                        ? 'bg-emerald-50 dark:bg-emerald-950/70'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 shrink-0">
                      <ToolIcon name={tool.icon} className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {tool.name}
                      </span>
                      <span className="block text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                        {categoryNameMap.get(tool.category) ?? tool.category} · {tool.description}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-slate-600 dark:text-slate-400">
              No tools matched <span className="font-semibold text-slate-900 dark:text-slate-100">&ldquo;{query}&rdquo;</span>.
              Try a shorter word.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
