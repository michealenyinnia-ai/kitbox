import { useState, useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { encodeBase64Utf8, decodeBase64Utf8 } from '../../utils/calculations';
import { CopyButton } from '../CopyButton';

type FormatMode = 'base64' | 'url';
type Direction = 'encode' | 'decode';

export function EncodeStudio() {
  const [mode, setMode] = useState<FormatMode>('base64');
  const [direction, setDirection] = useState<Direction>('encode');
  const [input, setInput] = useState('Hello from Kitbox! Everything stays local.');

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null };
    try {
      if (mode === 'base64') {
        return {
          output: direction === 'encode' ? encodeBase64Utf8(input) : decodeBase64Utf8(input),
          error: null,
        };
      }
      return {
        output: direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input),
        error: null,
      };
    } catch {
      return {
        output: '',
        error:
          mode === 'base64'
            ? 'Invalid Base64 string. Check for missing padding or unsupported characters.'
            : 'Invalid URL-encoded string. Check percent-escape sequences.',
      };
    }
  }, [input, mode, direction]);

  const handleSwap = () => {
    if (error || !output) {
      setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
      return;
    }
    setInput(output);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Base64 & URL Encoder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Encode and decode UTF-8 text as Base64 or URL-safe strings right in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(['base64', 'url'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === m
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m === 'base64' ? 'Base64' : 'URL'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Swap
          </button>
        </div>
      </div>

      <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
        {(['encode', 'decode'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDirection(d)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize cursor-pointer ${
              direction === d
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="enc-input" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Input
            </label>
            <button
              type="button"
              onClick={() => setInput('')}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
            >
              Clear
            </button>
          </div>
          <textarea
            id="enc-input"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={direction === 'encode' ? 'Enter plain text...' : 'Paste encoded string...'}
            className="w-full p-3.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Output</span>
            <CopyButton value={output} disabled={!output} />
          </div>
          {error ? (
            <div className="p-4 text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg">
              {error}
            </div>
          ) : (
            <textarea
              readOnly
              rows={10}
              value={output}
              aria-label="Encoded or decoded output"
              className="w-full p-3.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none resize-y"
            />
          )}
        </div>
      </div>
    </div>
  );
}
