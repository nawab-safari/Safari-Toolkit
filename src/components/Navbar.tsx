import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { ToolRegistryEntry } from '../data/tools';
import type { CategoryDefinition, CategoryId } from '../data/categories';
import ToolIcon from './ToolIcon';
import SearchIsland from './SearchIsland';
import ThemeToggle from './ThemeToggle';

interface NavbarProps {
  siteName: string;
  tools: ToolRegistryEntry[];
  categories: CategoryDefinition[];
}

interface NavGroup {
  id: string;
  label: string;
  categoryIds: CategoryId[];
}

const NAV_GROUPS: NavGroup[] = [
  { id: 'files-media', label: 'Files & Media', categoryIds: ['images', 'pdf', 'media'] },
  { id: 'text-qr', label: 'Text & QR', categoryIds: ['text', 'qr'] },
  { id: 'calc-net', label: 'Calculators & Net', categoryIds: ['calculators', 'network'] },
  { id: 'dev-sec', label: 'Dev & Security', categoryIds: ['developer', 'security'] },
];

export default function Navbar({ siteName, tools, categories }: NavbarProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(NAV_GROUPS[0].id);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const getCategoryById = (id: CategoryId) => categories.find((c) => c.id === id);
  const getToolsByCat = (id: CategoryId) => tools.filter((t) => t.category === id);

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-950/60 shadow-[0_4px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_4px_24px_-12px_rgba(0,0,0,0.6)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <a
          href="/"
          className="flex items-center gap-2.5 font-extrabold text-slate-900 dark:text-white text-lg shrink-0 min-h-[44px]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-sm font-black shadow-sm">
            ST
          </span>
          <span className="tracking-tight truncate">{siteName}</span>
        </a>

        {/* Desktop Grouped Navigation */}
        <nav aria-label="Tool categories" className="hidden lg:flex items-center gap-1">
          {NAV_GROUPS.map((group) => {
            const isOpen = openGroup === group.id;
            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup(isOpen ? null : group.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition min-h-[40px] ${
                    isOpen
                      ? 'bg-emerald-50/90 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 mt-2.5 w-[560px] max-w-[90vw] rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl shadow-2xl p-5 grid grid-cols-2 gap-5 z-50">
                    {group.categoryIds.map((catId) => {
                      const cat = getCategoryById(catId);
                      const catTools = getToolsByCat(catId);
                      if (!cat || catTools.length === 0) return null;
                      return (
                        <div key={cat.id} className="space-y-2">
                          <a
                            href={`/category/${cat.slug}`}
                            onClick={() => setOpenGroup(null)}
                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 hover:underline"
                          >
                            <ToolIcon name={cat.icon} className="w-3.5 h-3.5" />
                            <span>{cat.name}</span>
                            <span className="text-slate-400 font-normal">({catTools.length})</span>
                          </a>
                          <ul className="space-y-0.5">
                            {catTools.map((tool) => (
                              <li key={tool.slug}>
                                <a
                                  href={`/tools/${tool.slug}`}
                                  onClick={() => setOpenGroup(null)}
                                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50/80 dark:hover:bg-slate-800/80 hover:text-emerald-700 dark:hover:text-emerald-300 transition"
                                >
                                  <ToolIcon name={tool.icon} className="w-4 h-4 text-slate-400 shrink-0" />
                                  <span className="truncate">{tool.name}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <a
            href="/tools"
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition min-h-[40px] inline-flex items-center"
          >
            All Tools
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block w-48 xl:w-60">
            <SearchIsland tools={tools} categories={categories} variant="header" />
          </div>
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Grouped Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200/70 dark:border-slate-800/70 bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl max-h-[80vh] overflow-y-auto px-4 py-4 space-y-3">
          <div className="sm:hidden pb-2">
            <SearchIsland tools={tools} categories={categories} variant="header" />
          </div>

          {NAV_GROUPS.map((group) => {
            const expanded = mobileExpanded === group.id;
            return (
              <div
                key={group.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setMobileExpanded(expanded ? null : group.id)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-slate-900 dark:text-white"
                >
                  <span>{group.label}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <div className="px-4 pb-4 space-y-4">
                    {group.categoryIds.map((catId) => {
                      const cat = getCategoryById(catId);
                      const catTools = getToolsByCat(catId);
                      if (!cat || catTools.length === 0) return null;
                      return (
                        <div key={cat.id} className="space-y-1.5">
                          <a
                            href={`/category/${cat.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="block text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400"
                          >
                            {cat.name}
                          </a>
                          <div className="grid grid-cols-1 gap-1">
                            {catTools.map((tool) => (
                              <a
                                key={tool.slug}
                                href={`/tools/${tool.slug}`}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                              >
                                <ToolIcon name={tool.icon} className="w-4 h-4 text-slate-400 shrink-0" />
                                <span>{tool.name}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex items-center gap-2 pt-2">
            <a
              href="/tools"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center min-h-[44px] inline-flex items-center justify-center rounded-xl bg-emerald-600 text-white font-semibold text-sm"
            >
              Browse All Tools
            </a>
            <a
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm"
            >
              About
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
