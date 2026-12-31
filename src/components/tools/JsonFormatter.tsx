import { useState } from 'react';
import { CopyButton } from '../CopyButton';

const SAMPLE_JSON = JSON.stringify(
  {
    app: 'Kitbox',
    categories: ['scanners', 'calculators', 'converters', 'utilities'],
    privacy: { uploadsRequired: false, storage: 'localStorage' },
    toolsCount: 14,
  },
  null,
  2
);

export function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('Valid JSON');

  const formatJson = (indent: number | undefined) => {
    try {
      const parsed = JSON.parse(input);
      setInput(JSON.stringify(parsed, null, indent));
      setError(null);
      setStatus(indent ? `Formatted (${indent} spaces)` : 'Minified');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      setStatus('Invalid JSON');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          JSON Formatter & Validator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Beautify, minify, and validate JSON data instantly in your browser.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => formatJson(2)}
              className="px-3.5 py-1.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Format (2 spaces)
            </button>
            <button
              type="button"
              onClick={() => formatJson(4)}
              className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              4 spaces
            </button>
            <button
              type="button"
              onClick={() => formatJson(undefined)}
              className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Minify
            </button>
            <button
              type="button"
              onClick={() => {
                setInput(SAMPLE_JSON);
                setError(null);
                setStatus('Sample loaded');
              }}
              className="px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Sample
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium ${
                error ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {status}
            </span>
            <CopyButton value={input} />
          </div>
        </div>

        {error && (
          <div className="text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg px-4 py-2.5 font-mono">
            {error}
          </div>
        )}

        <textarea
          rows={15}
          value={input}
          onChange={(e) => {
            const next = e.target.value;
            setInput(next);
            try {
              JSON.parse(next);
              setError(null);
              setStatus('Valid JSON');
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Invalid JSON');
              setStatus('Invalid JSON');
            }
          }}
          spellCheck={false}
          aria-label="JSON editor"
          className="w-full p-4 text-sm font-mono leading-relaxed bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />
      </div>
    </div>
  );
}
