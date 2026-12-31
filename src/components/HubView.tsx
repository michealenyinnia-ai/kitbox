import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Search, Star, ArrowRight, X, ChevronDown, Clock, BookOpen } from 'lucide-react';
import {
  CATEGORIES,
  SAMPLE_ASSETS,
  TOOLS,
  getCategoryLabel,
  getToolById,
  type ToolCategory,
  type ToolDefinition,
  type ToolId,
} from '../data/tools';
import { CATEGORY_SEO_BY_ID, HOME_SEO } from '../data/seoContent';
import type { LegalPageId } from '../data/legalContent';
import { GUIDES_LIST, type GuideId } from '../data/guidesContent';
import { HOME_PATH, getCategoryPath, getGuidePath, getToolPath } from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import { prefetchTool } from '../utils/toolPrefetch';
import { SiteFooter } from './SiteFooter';
import type { InfoModalType } from './InfoModal';

interface HubViewProps {
  mode: 'hub' | 'favorites' | 'recent';
  selectedCategory: ToolCategory | 'all';
  favorites: ToolId[];
  recentTools: ToolId[];
  initialSearchQuery?: string;
  onSelectCategory: (category: ToolCategory | 'all') => void;
  onOpenTool: (id: ToolId) => void;
  onToggleFavorite: (id: ToolId) => void;
  onOpenGuide: (id: GuideId) => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenInfo: (type: InfoModalType) => void;
}

function updateCardSheen(event: PointerEvent<HTMLDivElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

export function HubView({
  mode,
  selectedCategory,
  favorites,
  recentTools,
  initialSearchQuery = '',
  onSelectCategory,
  onOpenTool,
  onToggleFavorite,
  onOpenGuide,
  onOpenLegal,
  onOpenInfo,
}: HubViewProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [openFaq, setOpenFaq] = useState<string | null>(HOME_SEO.faqs[0]?.question ?? null);
  const [pinBurstId, setPinBurstId] = useState<ToolId | null>(null);

  const tabsNavRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [thumbStyle, setThumbStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  // Smooth sliding glass thumb for category filter tabs
  useLayoutEffect(() => {
    if (mode !== 'hub') return;
    const measure = () => {
      const nav = tabsNavRef.current;
      const activeEl = tabRefs.current[selectedCategory];
      if (!nav || !activeEl) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      setThumbStyle({
        left: elRect.left - navRect.left - nav.clientLeft,
        width: elRect.width,
        ready: true,
      });
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && tabsNavRef.current) ro.observe(tabsNavRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [mode, selectedCategory]);

  const baseTools = useMemo(() => {
    if (mode === 'favorites') {
      return favorites.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is ToolDefinition => Boolean(t));
    }
    if (mode === 'recent') {
      return recentTools.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is ToolDefinition => Boolean(t));
    }
    if (selectedCategory === 'all') return TOOLS;
    return TOOLS.filter((t) => t.category === selectedCategory);
  }, [mode, selectedCategory, favorites, recentTools]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseTools;
    return baseTools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [baseTools, searchQuery]);

  const quickRecent = useMemo(() => {
    if (mode !== 'hub' || selectedCategory !== 'all' || searchQuery.trim()) return [];
    return recentTools.slice(0, 3).map((id) => getToolById(id));
  }, [mode, selectedCategory, searchQuery, recentTools]);

  const pageTitle =
    mode === 'favorites'
      ? 'Pinned Tools'
      : mode === 'recent'
        ? 'Recently Used'
        : selectedCategory === 'all'
          ? 'Every scanner, calculator, and everyday tool in one place.'
          : getCategoryLabel(selectedCategory);

  const pageSubtitle =
    mode === 'favorites'
      ? 'Your saved shortcuts stay pinned right here across visits.'
      : mode === 'recent'
        ? 'Pick up right where you left off with your latest utilities.'
        : 'Fast, privacy-first browser tools with zero sign-ups. Files and photos stay on your device.';

  const showSpotlight = mode === 'hub' && selectedCategory === 'all' && !searchQuery.trim();

  const handlePin = (id: ToolId) => {
    setPinBurstId(id);
    onToggleFavorite(id);
    window.setTimeout(() => {
      setPinBurstId((prev) => (prev === id ? null : prev));
    }, 320);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {pageTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {pageSubtitle}
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tools..."
            aria-label="Filter tools"
            className="glass-control w-full pl-10 pr-9 py-2.5 text-sm rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showSpotlight && (
        <section className="glass-surface group/spot grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Featured Studio · Scanners & Media
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Image Background Remover
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                Cut out products, objects, and logos in seconds with automatic border detection, edge smoothing, erase and restore brushes, and custom backdrops.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getToolPath('background-remover')}
                onPointerEnter={() => prefetchTool('background-remover')}
                onFocus={() => prefetchTool('background-remover')}
                onClick={(e) => handleSpaLinkClick(e, () => onOpenTool('background-remover'))}
                className="glass-primary-btn group/cta inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-xl whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Open Background Remover
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
              </a>
              <a
                href={getToolPath('qr-studio')}
                onPointerEnter={() => prefetchTool('qr-studio')}
                onFocus={() => prefetchTool('qr-studio')}
                onClick={(e) => handleSpaLinkClick(e, () => onOpenTool('qr-studio'))}
                className="glass-control inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-xl whitespace-nowrap shrink-0"
              >
                Open QR Studio
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] bg-sky-100/80 dark:bg-slate-800/70 border-t lg:border-t-0 lg:border-l border-white/60 dark:border-slate-700/50 overflow-hidden">
            <img
              src={SAMPLE_ASSETS.headphones}
              alt="Matte charcoal wireless headphones on clean sky blue backdrop ready for background removal"
              width={640}
              height={420}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/spot:scale-[1.03]"
            />
          </div>
        </section>
      )}

      {mode === 'hub' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <nav
            ref={tabsNavRef}
            aria-label="Tool categories"
            className="glass-segment-track relative inline-flex items-center gap-1 p-1 rounded-xl"
          >
            {thumbStyle.ready && (
              <span
                aria-hidden="true"
                className="glass-segment-thumb pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg"
                style={{
                  transform: `translate3d(${thumbStyle.left}px, 0, 0)`,
                  width: `${thumbStyle.width}px`,
                }}
              />
            )}
            <a
              ref={(el) => {
                tabRefs.current.all = el;
              }}
              href={HOME_PATH}
              onClick={(e) => handleSpaLinkClick(e, () => onSelectCategory('all'))}
              aria-current={selectedCategory === 'all' ? 'page' : undefined}
              className={`relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? `text-slate-900 dark:text-slate-100 ${!thumbStyle.ready ? 'bg-white/90 dark:bg-slate-700/80 shadow-xs' : ''}`
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              All ({TOOLS.length})
            </a>
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((t) => t.category === category.id).length;
              const isSelected = selectedCategory === category.id;
              return (
                <a
                  key={category.id}
                  ref={(el) => {
                    tabRefs.current[category.id] = el;
                  }}
                  href={getCategoryPath(category.id)}
                  onClick={(e) => handleSpaLinkClick(e, () => onSelectCategory(category.id))}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? `text-slate-900 dark:text-slate-100 ${!thumbStyle.ready ? 'bg-white/90 dark:bg-slate-700/80 shadow-xs' : ''}`
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {category.shortLabel} ({count})
                </a>
              );
            })}
          </nav>
        </div>
      )}

      {quickRecent.length > 0 && (
        <section aria-label="Continue where you left off" className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Jump back in</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickRecent.map((tool) => {
              const Icon = tool.icon;
              return (
                <a
                  key={tool.id}
                  href={getToolPath(tool.id)}
                  onPointerEnter={() => prefetchTool(tool.id)}
                  onFocus={() => prefetchTool(tool.id)}
                  onClick={(e) => handleSpaLinkClick(e, () => onOpenTool(tool.id))}
                  className="glass-card group flex items-center justify-between gap-3 rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="glass-icon-well w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {tool.shortName}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {filteredTools.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {mode === 'favorites' && !searchQuery
              ? 'No pinned tools yet'
              : mode === 'recent' && !searchQuery
                ? 'No recent tools yet'
                : 'No matching tools found'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {mode === 'favorites' && !searchQuery
              ? 'Click the star on any tool card to keep your favorites one click away.'
              : mode === 'recent' && !searchQuery
                ? 'Open any scanner, calculator, or utility and it will appear here automatically.'
                : `No tools matched “${searchQuery}”. Clear the filter to browse all tools.`}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('all');
              if (mode !== 'hub') onOpenTool('background-remover');
            }}
            className="glass-primary-btn inline-flex items-center px-4 py-2 text-sm font-medium text-white rounded-xl cursor-pointer"
          >
            {mode === 'hub' ? 'Reset filter' : 'Try Background Remover'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTools.map((tool, index) => {
            const Icon = tool.icon;
            const pinned = favorites.includes(tool.id);
            const delayMs = Math.min(index, 8) * 26;
            return (
              <div
                key={tool.id}
                onPointerMove={updateCardSheen}
                onPointerEnter={() => prefetchTool(tool.id)}
                style={{ animationDelay: `${delayMs}ms` }}
                className="kb-card-enter glass-card group flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="relative z-10 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="glass-icon-well w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105">
                      <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePin(tool.id)}
                      aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                      className={`p-1.5 rounded-lg transition-all duration-150 active:scale-90 cursor-pointer ${
                        pinned
                          ? 'text-amber-500 hover:text-amber-600'
                          : 'text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${pinned ? 'fill-current' : ''} ${pinBurstId === tool.id ? 'kb-pop' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <a
                        href={getCategoryPath(tool.category)}
                        onClick={(e) => handleSpaLinkClick(e, () => onSelectCategory(tool.category))}
                        className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {getCategoryLabel(tool.category)}
                      </a>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      <a
                        href={getToolPath(tool.id)}
                        onFocus={() => prefetchTool(tool.id)}
                        onClick={(e) => handleSpaLinkClick(e, () => onOpenTool(tool.id))}
                        className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {tool.name}
                      </a>
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-800/70 flex items-center justify-between">
                  <a
                    href={getToolPath(tool.id)}
                    onFocus={() => prefetchTool(tool.id)}
                    onClick={(e) => handleSpaLinkClick(e, () => onOpenTool(tool.id))}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                  >
                    Open tool
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mode === 'hub' && !searchQuery.trim() && (
        <section className="pt-6 space-y-6 border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="space-y-2 max-w-3xl">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {selectedCategory === 'all'
                ? 'Private, zero-signup browser utilities'
                : `About ${CATEGORY_SEO_BY_ID[selectedCategory].label}`}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {selectedCategory === 'all'
                ? HOME_SEO.overview
                : CATEGORY_SEO_BY_ID[selectedCategory].overview}
            </p>
          </div>

          {selectedCategory === 'all' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Frequently asked questions
              </h2>
              <div className="glass-surface divide-y divide-slate-200/70 dark:divide-slate-800/70 rounded-2xl overflow-hidden">
                {HOME_SEO.faqs.map((faq) => {
                  const isOpen = openFaq === faq.question;
                  return (
                    <div key={faq.question} className="px-5 py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq((prev) => (prev === faq.question ? null : faq.question))}
                        className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                          }`}
                        />
                      </button>
                      <div className="kb-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
                        <div className="kb-accordion-inner">
                          <p className="pt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {selectedCategory === 'all' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Helpful guides
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {GUIDES_LIST.map((guide) => (
                  <a
                    key={guide.id}
                    href={getGuidePath(guide.id)}
                    onClick={(e) => handleSpaLinkClick(e, () => onOpenGuide(guide.id))}
                    className="glass-card group rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                        {guide.eyebrow} · {guide.readingTime}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {guide.shortTitle}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {guide.metaDescription}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                      Read guide
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <SiteFooter onOpenLegal={onOpenLegal} onOpenInfo={onOpenInfo} className="mt-8" />
    </div>
  );
}
