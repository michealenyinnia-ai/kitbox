import { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar, type ActiveView } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { CommandSearch } from './components/CommandSearch';
import { HubView } from './components/HubView';
import { ToolSeoSection } from './components/ToolSeoSection';
import { LegalPageView } from './components/LegalPageView';
import { GuidePageView } from './components/GuidePageView';
import { GlobalFileDropOverlay } from './components/GlobalFileDropOverlay';
import { ToolErrorBoundary } from './components/ToolErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';
import { InfoModal, type InfoModalType } from './components/InfoModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { type ToolCategory, type ToolId } from './data/tools';
import type { LegalPageId } from './data/legalContent';
import type { GuideId } from './data/guidesContent';
import { getRoutePath, isGuideView, isLegalView, parseLocation } from './seo/routes';
import { applyClientSeo } from './seo/applyClientSeo';
import { ToastProvider } from './context/ToastContext';
import { ToolHandoffProvider } from './context/ToolHandoffContext';

const BackgroundRemover = lazy(() =>
  import('./components/tools/BackgroundRemover').then((m) => ({ default: m.BackgroundRemover }))
);
const QrStudio = lazy(() => import('./components/tools/QrStudio').then((m) => ({ default: m.QrStudio })));
const DocumentScanner = lazy(() =>
  import('./components/tools/DocumentScanner').then((m) => ({ default: m.DocumentScanner }))
);
const OcrScanner = lazy(() => import('./components/tools/OcrScanner').then((m) => ({ default: m.OcrScanner })));
const ScientificCalculator = lazy(() =>
  import('./components/tools/ScientificCalculator').then((m) => ({ default: m.ScientificCalculator }))
);
const LoanCalculator = lazy(() =>
  import('./components/tools/LoanCalculator').then((m) => ({ default: m.LoanCalculator }))
);
const MoneyCalculators = lazy(() =>
  import('./components/tools/MoneyCalculators').then((m) => ({ default: m.MoneyCalculators }))
);
const BmiCalculator = lazy(() =>
  import('./components/tools/BmiCalculator').then((m) => ({ default: m.BmiCalculator }))
);
const UnitConverter = lazy(() =>
  import('./components/tools/UnitConverter').then((m) => ({ default: m.UnitConverter }))
);
const DateCalculator = lazy(() =>
  import('./components/tools/DateCalculator').then((m) => ({ default: m.DateCalculator }))
);
const PasswordGenerator = lazy(() =>
  import('./components/tools/PasswordGenerator').then((m) => ({ default: m.PasswordGenerator }))
);
const TextCounter = lazy(() => import('./components/tools/TextCounter').then((m) => ({ default: m.TextCounter })));
const ImageResizer = lazy(() =>
  import('./components/tools/ImageResizer').then((m) => ({ default: m.ImageResizer }))
);
const ColorStudio = lazy(() => import('./components/tools/ColorStudio').then((m) => ({ default: m.ColorStudio })));
const JsonFormatter = lazy(() =>
  import('./components/tools/JsonFormatter').then((m) => ({ default: m.JsonFormatter }))
);
const EncodeStudio = lazy(() =>
  import('./components/tools/EncodeStudio').then((m) => ({ default: m.EncodeStudio }))
);
const RandomTools = lazy(() => import('./components/tools/RandomTools').then((m) => ({ default: m.RandomTools })));
const PdfTools = lazy(() => import('./components/tools/PdfTools').then((m) => ({ default: m.PdfTools })));
const ImageConverter = lazy(() =>
  import('./components/tools/ImageConverter').then((m) => ({ default: m.ImageConverter }))
);
const TimezoneConverter = lazy(() =>
  import('./components/tools/TimezoneConverter').then((m) => ({ default: m.TimezoneConverter }))
);
const MarkdownEditor = lazy(() =>
  import('./components/tools/MarkdownEditor').then((m) => ({ default: m.MarkdownEditor }))
);
const DiffChecker = lazy(() => import('./components/tools/DiffChecker').then((m) => ({ default: m.DiffChecker })));
const InvoiceMaker = lazy(() => import('./components/tools/InvoiceMaker').then((m) => ({ default: m.InvoiceMaker })));
const SignaturePad = lazy(() => import('./components/tools/SignaturePad').then((m) => ({ default: m.SignaturePad })));

function ToolLoadingFallback() {
  return (
    <div
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
      role="status"
      aria-label="Loading tool"
    >
      <div className="space-y-2.5">
        <div className="kb-skeleton h-8 w-64 rounded-xl" />
        <div className="kb-skeleton h-4 w-96 max-w-full rounded-lg" />
      </div>
      <div className="glass-surface rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="kb-skeleton h-10 w-full rounded-xl" />
          <div className="kb-skeleton h-10 w-full rounded-xl" />
          <div className="kb-skeleton h-24 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-7">
          <div className="kb-skeleton h-56 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function safeHistoryUpdate(mode: 'replace' | 'push', path: string): void {
  try {
    if (mode === 'replace') {
      window.history.replaceState(null, '', path);
    } else {
      window.history.pushState(null, '', path);
    }
  } catch {
    // Ignore SecurityError in restricted iOS WebViews / preview frames
  }
}

function getSearchQueryFromLocation(search: string): string {
  return (new URLSearchParams(search || '').get('q') || '').trim();
}

export default function App() {
  const initialRouteRef = useRef(parseLocation(window.location.pathname, window.location.search));
  const [activeView, setActiveView] = useState<ActiveView>(initialRouteRef.current.view);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>(initialRouteRef.current.category);
  const [hubSearchQuery, setHubSearchQuery] = useState<string>(() =>
    initialRouteRef.current.view === 'hub' && !initialRouteRef.current.redirectPath
      ? getSearchQueryFromLocation(window.location.search)
      : ''
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const hasMountedRef = useRef(false);

  const [darkMode, setDarkMode] = useLocalStorage<boolean>('kitbox-dark-mode', false);
  const [favorites, setFavorites] = useLocalStorage<ToolId[]>('kitbox-favorites', [
    'background-remover',
    'qr-studio',
    'scientific-calculator',
  ]);
  const [recentTools, setRecentTools] = useLocalStorage<ToolId[]>('kitbox-recent', []);

  // Sync dark mode class on documentElement
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Sync clean URL path and complete SEO metadata (title, description, canonical, OG, Twitter, JSON-LD)
  useEffect(() => {
    const nextPath = getRoutePath(activeView, selectedCategory);
    const currentPath = window.location.pathname;
    const hasSearch = Boolean(window.location.search);
    const hasHubQueryParam =
      activeView === 'hub' && Boolean(getSearchQueryFromLocation(window.location.search));

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      // Canonicalize legacy query-string URLs (e.g. /?tool=...) and missing trailing slashes without polluting history
      if (initialRouteRef.current.redirectPath || (currentPath !== nextPath && currentPath !== '/')) {
        safeHistoryUpdate('replace', nextPath);
      } else if (hasSearch && currentPath === nextPath && !hasHubQueryParam) {
        safeHistoryUpdate('replace', nextPath);
      }
    } else if (currentPath !== nextPath || (hasSearch && !hasHubQueryParam)) {
      safeHistoryUpdate('push', nextPath);
    }

    applyClientSeo(activeView, selectedCategory);
  }, [activeView, selectedCategory]);

  // Handle browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const route = parseLocation(window.location.pathname, window.location.search);
      setActiveView(route.view);
      setSelectedCategory(route.category);
      setHubSearchQuery(
        route.view === 'hub' && !route.redirectPath ? getSearchQueryFromLocation(window.location.search) : ''
      );
      if (route.redirectPath) {
        safeHistoryUpdate('replace', route.redirectPath);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global Cmd/Ctrl+K search shortcut
  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === 'Escape' && infoModal) {
        setInfoModal(null);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [infoModal]);

  const handleOpenTool = useCallback(
    (id: ToolId) => {
      setHubSearchQuery('');
      setActiveView(id);
      setRecentTools((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [setRecentTools]
  );

  const handleOpenLegal = useCallback((page: LegalPageId) => {
    setHubSearchQuery('');
    setActiveView(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenGuide = useCallback((guide: GuideId) => {
    setHubSearchQuery('');
    setActiveView(guide);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigate = useCallback(
    (view: ActiveView) => {
      if (
        view === 'hub' ||
        view === 'favorites' ||
        view === 'recent' ||
        isLegalView(view) ||
        isGuideView(view)
      ) {
        setHubSearchQuery('');
        setActiveView(view);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        handleOpenTool(view);
      }
    },
    [handleOpenTool]
  );

  const handleToggleFavorite = useCallback(
    (id: ToolId) => {
      setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    },
    [setFavorites]
  );

  const renderActiveTool = () => {
    switch (activeView) {
      case 'background-remover':
        return <BackgroundRemover />;
      case 'qr-studio':
        return <QrStudio />;
      case 'document-scanner':
        return <DocumentScanner />;
      case 'ocr-scanner':
        return <OcrScanner />;
      case 'scientific-calculator':
        return <ScientificCalculator />;
      case 'loan-calculator':
        return <LoanCalculator />;
      case 'money-calculators':
        return <MoneyCalculators />;
      case 'bmi-calculator':
        return <BmiCalculator />;
      case 'unit-converter':
        return <UnitConverter />;
      case 'date-calculator':
        return <DateCalculator />;
      case 'password-generator':
        return <PasswordGenerator />;
      case 'text-counter':
        return <TextCounter />;
      case 'image-resizer':
        return <ImageResizer />;
      case 'color-studio':
        return <ColorStudio />;
      case 'json-formatter':
        return <JsonFormatter />;
      case 'encode-studio':
        return <EncodeStudio />;
      case 'random-tools':
        return <RandomTools />;
      case 'pdf-tools':
        return <PdfTools />;
      case 'image-converter':
        return <ImageConverter />;
      case 'timezone-converter':
        return <TimezoneConverter />;
      case 'markdown-editor':
        return <MarkdownEditor />;
      case 'diff-checker':
        return <DiffChecker />;
      case 'invoice-maker':
        return <InvoiceMaker />;
      case 'signature-pad':
        return <SignaturePad />;
      default:
        return null;
    }
  };

  const isLegal = isLegalView(activeView);
  const isGuide = isGuideView(activeView);
  const isToolView =
    activeView !== 'hub' &&
    activeView !== 'favorites' &&
    activeView !== 'recent' &&
    !isLegal &&
    !isGuide;
  const viewTransitionKey = isLegal || isGuide || isToolView ? activeView : `${activeView}:${selectedCategory}`;

  return (
    <ToastProvider>
      <ToolHandoffProvider onNavigateTool={handleOpenTool}>
        <div className="kb-ambient-bg" aria-hidden="true">
          <div className="kb-ambient-orb kb-ambient-orb-1" />
          <div className="kb-ambient-orb kb-ambient-orb-2" />
          <div className="kb-ambient-orb kb-ambient-orb-3" />
        </div>

        <div className="relative z-10 min-h-screen supports-[height:100dvh]:min-h-[100dvh] flex text-slate-900 dark:text-slate-100">
          <Sidebar
            activeView={activeView}
            selectedCategory={selectedCategory}
            favorites={favorites}
            recentTools={recentTools}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onNavigate={handleNavigate}
            onSelectCategory={setSelectedCategory}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            <TopBar
              activeView={activeView}
              selectedCategory={selectedCategory}
              darkMode={darkMode}
              isFavorite={isToolView && favorites.includes(activeView)}
              onToggleDark={() => setDarkMode((d) => !d)}
              onToggleFavorite={handleToggleFavorite}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onGoHome={() => {
                setHubSearchQuery('');
                setSelectedCategory('all');
                setActiveView('hub');
                if (window.location.search) {
                  safeHistoryUpdate('push', '/');
                }
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onOpenCategory={(cat) => {
                setHubSearchQuery('');
                setSelectedCategory(cat);
                setActiveView('hub');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
            />

            <main className="flex-1">
              <div key={viewTransitionKey} className="kb-view-enter">
                {isLegal ? (
                  <LegalPageView
                    pageId={activeView}
                    onGoHome={() => {
                      setSelectedCategory('all');
                      setActiveView('hub');
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                    onOpenLegal={handleOpenLegal}
                    onOpenInfo={setInfoModal}
                  />
                ) : isGuide ? (
                  <GuidePageView
                    guideId={activeView}
                    onSelectTool={handleOpenTool}
                    onSelectGuide={handleOpenGuide}
                  />
                ) : isToolView ? (
                  <>
                    <div className="kb-tool-stage">
                      <ToolErrorBoundary
                        resetKey={activeView}
                        onGoHome={() => {
                          setSelectedCategory('all');
                          setActiveView('hub');
                        }}
                      >
                        <Suspense fallback={<ToolLoadingFallback />}>{renderActiveTool()}</Suspense>
                      </ToolErrorBoundary>
                    </div>
                    <ToolSeoSection
                      toolId={activeView}
                      onOpenTool={handleOpenTool}
                      onOpenCategory={(cat) => {
                        setSelectedCategory(cat);
                        setActiveView('hub');
                        window.scrollTo({ top: 0, behavior: 'auto' });
                      }}
                      onOpenLegal={handleOpenLegal}
                      onOpenInfo={setInfoModal}
                    />
                  </>
                ) : (
                  <HubView
                    mode={activeView}
                    selectedCategory={selectedCategory}
                    favorites={favorites}
                    recentTools={recentTools}
                    initialSearchQuery={hubSearchQuery}
                    onSelectCategory={(cat) => {
                      setHubSearchQuery('');
                      setSelectedCategory(cat);
                      if (cat === 'all' && window.location.search) {
                        safeHistoryUpdate('push', '/');
                      }
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                    onOpenTool={handleOpenTool}
                    onToggleFavorite={handleToggleFavorite}
                    onOpenGuide={handleOpenGuide}
                    onOpenLegal={handleOpenLegal}
                    onOpenInfo={setInfoModal}
                  />
                )}
              </div>
            </main>
          </div>

          <CommandSearch
            open={searchOpen}
            recentTools={recentTools}
            onClose={() => setSearchOpen(false)}
            onSelectTool={handleOpenTool}
          />
          <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
          <GlobalFileDropOverlay activeView={activeView} />
          <OfflineBanner />
        </div>
      </ToolHandoffProvider>
    </ToastProvider>
  );
}
