import { useEffect } from 'react';
import { LayoutGrid, Star, Clock, X } from 'lucide-react';
import { CATEGORIES, TOOLS, type ToolCategory, type ToolId } from '../data/tools';
import type { LegalPageId } from '../data/legalContent';
import {
  FAVORITES_PATH,
  HOME_PATH,
  RECENT_PATH,
  getCategoryPath,
  getLegalPath,
  getToolPath,
  type AppView,
} from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import { prefetchTool } from '../utils/toolPrefetch';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveView = AppView;

interface SidebarProps {
  activeView: ActiveView;
  selectedCategory: ToolCategory | 'all';
  favorites: ToolId[];
  recentTools: ToolId[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: ActiveView) => void;
  onSelectCategory: (category: ToolCategory | 'all') => void;
}

export function Sidebar({
  activeView,
  selectedCategory,
  favorites,
  recentTools,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSelectCategory,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleSelectView = (view: ActiveView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const handleCategoryClick = (category: ToolCategory | 'all') => {
    onSelectCategory(category);
    onNavigate('hub');
    onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full glass-sidebar">
      <div className="flex items-center justify-between min-h-16 pt-[env(safe-area-inset-top)] px-5 border-b border-slate-200/65 dark:border-slate-800/75 shrink-0">
        <a
          href={HOME_PATH}
          onClick={(e) => handleSpaLinkClick(e, () => handleCategoryClick('all'))}
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
        >
          Kitbox
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden glass-control p-2 -mr-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-xl cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-6">
        <div className="space-y-1">
          <a
            href={HOME_PATH}
            onClick={(e) => handleSpaLinkClick(e, () => handleCategoryClick('all'))}
            aria-current={activeView === 'hub' && selectedCategory === 'all' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl transition-all duration-150 active:scale-[0.985] ${
              activeView === 'hub' && selectedCategory === 'all'
                ? 'bg-white/85 dark:bg-blue-950/55 text-blue-700 dark:text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(37,99,235,0.28)] border border-blue-200/60 dark:border-blue-500/25'
                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-white/55 dark:hover:bg-slate-800/55'
            }`}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              All Tools
            </span>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{TOOLS.length}</span>
          </a>

          <a
            href={FAVORITES_PATH}
            rel="nofollow"
            onClick={(e) => handleSpaLinkClick(e, () => handleSelectView('favorites'))}
            aria-current={activeView === 'favorites' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl transition-all duration-150 active:scale-[0.985] ${
              activeView === 'favorites'
                ? 'bg-white/85 dark:bg-blue-950/55 text-blue-700 dark:text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(37,99,235,0.28)] border border-blue-200/60 dark:border-blue-500/25'
                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-white/55 dark:hover:bg-slate-800/55'
            }`}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <Star className="w-4 h-4 shrink-0" />
              Pinned
            </span>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{favorites.length}</span>
          </a>

          <a
            href={RECENT_PATH}
            rel="nofollow"
            onClick={(e) => handleSpaLinkClick(e, () => handleSelectView('recent'))}
            aria-current={activeView === 'recent' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl transition-all duration-150 active:scale-[0.985] ${
              activeView === 'recent'
                ? 'bg-white/85 dark:bg-blue-950/55 text-blue-700 dark:text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(37,99,235,0.28)] border border-blue-200/60 dark:border-blue-500/25'
                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-white/55 dark:hover:bg-slate-800/55'
            }`}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <Clock className="w-4 h-4 shrink-0" />
              Recent
            </span>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{recentTools.length}</span>
          </a>
        </div>

        {CATEGORIES.map((category) => {
          const items = TOOLS.filter((tool) => tool.category === category.id);
          return (
            <div key={category.id} className="space-y-1">
              <a
                href={getCategoryPath(category.id)}
                onClick={(e) => handleSpaLinkClick(e, () => handleCategoryClick(category.id))}
                aria-current={activeView === 'hub' && selectedCategory === category.id ? 'page' : undefined}
                className={`block w-full text-left px-3 py-1 text-xs font-semibold transition-colors ${
                  activeView === 'hub' && selectedCategory === category.id
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {category.label}
              </a>
              <div className="space-y-0.5">
                {items.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = activeView === tool.id;
                  return (
                    <a
                      key={tool.id}
                      href={getToolPath(tool.id)}
                      onPointerEnter={() => prefetchTool(tool.id)}
                      onFocus={() => prefetchTool(tool.id)}
                      onClick={(e) => handleSpaLinkClick(e, () => handleSelectView(tool.id))}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group w-full flex items-center gap-2.5 px-3 py-1.5 text-sm rounded-xl transition-all duration-150 active:scale-[0.985] text-left ${
                        isActive
                          ? 'bg-white/85 dark:bg-slate-800/75 text-slate-900 dark:text-slate-100 font-medium border border-white/90 dark:border-slate-700/80 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.12)]'
                          : 'border border-transparent text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-800/45 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : ''
                        }`}
                      />
                      <span className="truncate">{tool.shortName}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="px-4 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-200/65 dark:border-slate-800/75 space-y-2.5 shrink-0">
        <PWAInstallButton />
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          {(['about', 'contact', 'privacy', 'terms'] as LegalPageId[]).map((pageId) => (
            <a
              key={pageId}
              href={getLegalPath(pageId)}
              onClick={(e) => handleSpaLinkClick(e, () => handleSelectView(pageId))}
              aria-current={activeView === pageId ? 'page' : undefined}
              className={`capitalize transition-colors ${
                activeView === pageId
                  ? 'text-blue-600 dark:text-blue-400 font-medium'
                  : 'hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {pageId}
            </a>
          ))}
        </div>
        <div className="space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          <div>Runs locally in your browser</div>
          <div className="font-medium text-slate-600 dark:text-slate-300">
            Created 2026 by Auris Technologies
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen supports-[height:100dvh]:h-[100dvh] sticky top-0 z-20">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Dismiss navigation drawer"
            onClick={onCloseMobile}
            className="kb-backdrop-enter fixed inset-0 bg-slate-950/35 backdrop-blur-sm"
          />
          <aside className="kb-drawer-enter relative w-72 max-w-[85vw] h-full shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
