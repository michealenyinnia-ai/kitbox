import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X, ArrowRight, Clock } from 'lucide-react';
import { TOOLS, getCategoryLabel, getToolById, type ToolId } from '../data/tools';
import { getToolPath } from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import { prefetchTool } from '../utils/toolPrefetch';

interface CommandSearchProps {
  open: boolean;
  recentTools?: ToolId[];
  onClose: () => void;
  onSelectTool: (id: ToolId) => void;
}

export function CommandSearch({ open, recentTools = [], onClose, onSelectTool }: CommandSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 25);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const recentSet = new Set(recentTools);
      const recentItems = recentTools.map((id) => getToolById(id));
      const rest = TOOLS.filter((tool) => !recentSet.has(tool.id));
      return [...recentItems, ...rest];
    }
    return TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q)) ||
        getCategoryLabel(tool.category).toLowerCase().includes(q)
    );
  }, [query, recentTools]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const recentSet = new Set(query.trim() ? [] : recentTools);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === 'Enter' && filtered[activeIndex]) {
      event.preventDefault();
      onSelectTool(filtered[activeIndex].id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search tools"
    >
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="kb-backdrop-enter fixed inset-0 bg-slate-950/35 backdrop-blur-sm"
      />
      <div className="kb-modal-enter glass-panel relative w-full max-w-xl rounded-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/70 dark:border-slate-700/65">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a scanner, calculator, PDF, or utility..."
            aria-label="Search tools"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer transition-colors"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div ref={listRef} className="max-h-80 overflow-y-auto overscroll-contain p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No tools match “{query}”. Try searching for PDF, HEIC, QR, loan, or JSON.
            </div>
          ) : (
            filtered.map((tool, index) => {
              const Icon = tool.icon;
              const isSelected = index === activeIndex;
              const isRecent = recentSet.has(tool.id);
              return (
                <a
                  key={tool.id}
                  data-idx={index}
                  href={getToolPath(tool.id)}
                  onMouseEnter={() => {
                    setActiveIndex(index);
                    prefetchTool(tool.id);
                  }}
                  onFocus={() => {
                    setActiveIndex(index);
                    prefetchTool(tool.id);
                  }}
                  onClick={(e) =>
                    handleSpaLinkClick(e, () => {
                      onSelectTool(tool.id);
                      onClose();
                    })
                  }
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left rounded-xl transition-all duration-150 ${
                    isSelected
                      ? 'bg-blue-500/12 dark:bg-blue-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                      : 'hover:bg-slate-500/6 dark:hover:bg-slate-400/8'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="glass-icon-well w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {tool.name}
                        </span>
                        {isRecent && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                            <Clock className="w-3 h-3" />
                            Recent
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {getCategoryLabel(tool.category)}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                      isSelected
                        ? 'text-blue-600 dark:text-blue-400 translate-x-0.5'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </a>
              );
            })
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-slate-200/70 dark:border-slate-700/65 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
