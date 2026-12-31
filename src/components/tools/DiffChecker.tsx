import { useState, useMemo, useEffect } from 'react';
import { ArrowLeftRight, Trash2 } from 'lucide-react';
import { computeLineDiff, formatUnifiedDiff, summarizeDiff } from '../../utils/diff';
import { CopyButton } from '../CopyButton';
import { useToolHandoff } from '../../context/ToolHandoffContext';

const DEFAULT_LEFT = `name: Kitbox
version: 1.0
tools: 17
offline: true
analytics: none`;

const DEFAULT_RIGHT = `name: Kitbox
version: 2.0
tools: 24
offline: true
pdf_tools: true
analytics: optional`;

export function DiffChecker() {
  const { consumeHandoff } = useToolHandoff();
  const [original, setOriginal] = useState<string>(DEFAULT_LEFT);
  const [modified, setModified] = useState<string>(DEFAULT_RIGHT);
  const [ignoreCase, setIgnoreCase] = useState(false);

  useEffect(() => {
    const incoming = consumeHandoff('diff-checker', 'text');
    if (incoming) {
      setOriginal(incoming.data);
      setModified('');
    }
  }, [consumeHandoff]);

  const diffLines = useMemo(
    () =>
      computeLineDiff(
        ignoreCase ? original.toLowerCase() : original,
        ignoreCase ? modified.toLowerCase() : modified
      ),
    [original, modified, ignoreCase]
  );

  const summary = useMemo(() => summarizeDiff(diffLines), [diffLines]);
  const patchText = useMemo(() => formatUnifiedDiff(diffLines), [diffLines]);

  const handleSwap = () => {
    setOriginal(modified);
    setModified(original);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Text Diff Checker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Compare two versions of text, code, or config side by side to spot every added or removed line.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="accent-blue-600"
            />
            Ignore case
          </label>
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Swap
          </button>
          <CopyButton value={patchText} label="Copy Diff" />
          <button
            type="button"
            onClick={() => {
              setOriginal('');
              setModified('');
            }}
            aria-label="Clear both texts"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="diff-left" className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
            Original Text
          </label>
          <textarea
            id="diff-left"
            rows={9}
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            placeholder="Paste original version..."
            className="w-full p-3.5 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="diff-right" className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
            Modified Text
          </label>
          <textarea
            id="diff-right"
            rows={9}
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            placeholder="Paste modified version..."
            className="w-full p-3.5 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums">
          <span className="font-sans font-semibold text-sm text-slate-900 dark:text-slate-100">
            Unified Comparison
          </span>
          <div className="flex items-center gap-3">
            <span className="text-emerald-600 dark:text-emerald-400">+{summary.added} added</span>
            <span className="text-rose-600 dark:text-rose-400">-{summary.removed} removed</span>
            <span className="text-slate-500 dark:text-slate-400">{summary.unchanged} unchanged</span>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto font-mono text-xs sm:text-sm divide-y divide-slate-100 dark:divide-slate-800/60">
          {diffLines.length === 0 ? (
            <div className="p-8 text-center font-sans text-sm text-slate-500 dark:text-slate-400">
              Paste text into both boxes above to compare differences.
            </div>
          ) : (
            diffLines.map((line, idx) => (
              <div
                key={idx}
                className={`flex items-start px-3 py-1 whitespace-pre ${
                  line.type === 'add'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : line.type === 'remove'
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                      : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="w-8 shrink-0 text-right pr-2 select-none opacity-50 tabular-nums">
                  {line.oldLineNo ?? ''}
                </span>
                <span className="w-8 shrink-0 text-right pr-2 select-none opacity-50 tabular-nums">
                  {line.newLineNo ?? ''}
                </span>
                <span className="w-5 shrink-0 select-none font-bold">
                  {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                </span>
                <span className="flex-1 min-w-0 break-all whitespace-pre-wrap">{line.text || ' '}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
