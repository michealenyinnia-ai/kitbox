import { useEffect, useState } from 'react';
import { Menu, Search, Sun, Moon, Star, Link2, Share2, Check } from 'lucide-react';
import { getCategoryLabel, getToolById, type ToolCategory, type ToolId } from '../data/tools';
import { LEGAL_PAGE_BY_ID } from '../data/legalContent';
import { GUIDE_BY_ID } from '../data/guidesContent';
import { HOME_PATH, getCategoryPath, isGuideView, isLegalView } from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import { useToast } from '../context/ToastContext';
import type { ActiveView } from './Sidebar';

interface TopBarProps {
  activeView: ActiveView;
  selectedCategory: ToolCategory | 'all';
  darkMode: boolean;
  isFavorite: boolean;
  onToggleDark: () => void;
  onToggleFavorite: (id: ToolId) => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  onGoHome: () => void;
  onOpenCategory: (category: ToolCategory) => void;
}

export function TopBar({
  activeView,
  selectedCategory,
  darkMode,
  isFavorite,
  onToggleDark,
  onToggleFavorite,
  onOpenSearch,
  onOpenMobileMenu,
  onGoHome,
  onOpenCategory,
}: TopBarProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const [pinPopKey, setPinPopKey] = useState(0);
  const { showToast } = useToast();
  const isLegal = isLegalView(activeView);
  const isGuide = isGuideView(activeView);
  const isTool =
    activeView !== 'hub' &&
    activeView !== 'favorites' &&
    activeView !== 'recent' &&
    !isLegal &&
    !isGuide;
  const activeTool = isTool ? getToolById(activeView) : null;

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    setLinkCopied(false);
  }, [activeView]);

  const handleShareLink = async () => {
    const url = window.location.href;
    if (canNativeShare && activeTool) {
      try {
        await navigator.share({
          title: `${activeTool.name} — Kitbox`,
          text: activeTool.description,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fall through to clipboard copy if share fails or is disallowed
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setLinkCopied(true);
    showToast('Link copied to clipboard', 'success');
    window.setTimeout(() => setLinkCopied(false), 1800);
  };

  const handlePinClick = () => {
    if (!activeTool) return;
    setPinPopKey((k) => k + 1);
    onToggleFavorite(activeTool.id);
    showToast(isFavorite ? `Unpinned ${activeTool.shortName}` : `Pinned ${activeTool.shortName}`, 'info');
  };

  const sectionLabel = isLegal
    ? LEGAL_PAGE_BY_ID[activeView].navLabel
    : isGuide
      ? GUIDE_BY_ID[activeView].shortTitle
      : activeView === 'favorites'
        ? 'Pinned Tools'
        : activeView === 'recent'
          ? 'Recently Used'
          : activeTool
            ? getCategoryLabel(activeTool.category)
            : selectedCategory === 'all'
              ? 'All Tools'
              : getCategoryLabel(selectedCategory);

  return (
    <header className="glass-header sticky top-0 z-30 min-h-16 pt-[env(safe-area-inset-top)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden glass-control p-2 -ml-1 text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <a
            href={HOME_PATH}
            onClick={(e) => handleSpaLinkClick(e, onGoHome)}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Kitbox
          </a>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          {activeTool ? (
            <>
              <a
                href={getCategoryPath(activeTool.category)}
                onClick={(e) => handleSpaLinkClick(e, () => onOpenCategory(activeTool.category))}
                className="hidden sm:inline text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {sectionLabel}
              </a>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {activeTool.shortName}
              </span>
            </>
          ) : (
            <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
              {sectionLabel}
            </span>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="glass-control inline-flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-300 rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Search tools</span>
          <kbd className="hidden md:inline-block ml-2 px-1.5 py-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-white/75 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/80 rounded-md">
            ⌘K
          </kbd>
        </button>

        {activeTool && (
          <>
            <button
              type="button"
              onClick={handleShareLink}
              aria-label={
                linkCopied
                  ? 'Link copied'
                  : canNativeShare
                    ? `Share ${activeTool.name}`
                    : `Copy link to ${activeTool.name}`
              }
              title={linkCopied ? 'Link copied' : canNativeShare ? 'Share tool' : 'Copy shareable link'}
              className="glass-control inline-flex items-center justify-center p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {linkCopied ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 kb-pop" />
              ) : canNativeShare ? (
                <Share2 className="w-4 h-4" />
              ) : (
                <Link2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handlePinClick}
              aria-label={isFavorite ? `Unpin ${activeTool.name}` : `Pin ${activeTool.name}`}
              className={`p-2 rounded-xl border transition-all duration-150 active:scale-95 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isFavorite
                  ? 'border-amber-300/80 dark:border-amber-500/50 bg-amber-50/85 dark:bg-amber-950/50 backdrop-blur-md text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'glass-control text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Star
                key={pinPopKey}
                className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''} ${pinPopKey > 0 ? 'kb-pop' : ''}`}
              />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleDark}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="glass-control p-2 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {darkMode ? (
            <Sun key="sun" className="w-4 h-4 kb-pop" />
          ) : (
            <Moon key="moon" className="w-4 h-4 kb-pop" />
          )}
        </button>
      </div>
    </header>
  );
}
