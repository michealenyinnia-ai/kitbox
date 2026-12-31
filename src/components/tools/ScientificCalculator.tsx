import { useState, useCallback, useEffect } from 'react';
import { Delete, Trash2 } from 'lucide-react';
import { evaluateExpression } from '../../utils/calculations';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { CopyButton } from '../CopyButton';

interface HistoryEntry {
  expr: string;
  result: string;
  id: number;
}

export function ScientificCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('kitbox-calc-history', []);

  const append = useCallback((token: string) => {
    setError(null);
    setExpression((prev) => prev + token);
  }, []);

  const clear = useCallback(() => {
    setExpression('');
    setResult('0');
    setError(null);
  }, []);

  const backspace = useCallback(() => {
    setError(null);
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const compute = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const value = evaluateExpression(expression, angleMode);
      const formatted = String(value);
      setResult(formatted);
      setError(null);
      setHistory((prev) => [{ expr: expression, result: formatted, id: Date.now() }, ...prev.slice(0, 29)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid expression');
    }
  }, [expression, angleMode, setHistory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9+\-*/().%^]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        compute();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Escape') {
        clear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [append, compute, backspace, clear]);

  const sciKeys = [
    { label: 'sin', insert: 'sin(' },
    { label: 'cos', insert: 'cos(' },
    { label: 'tan', insert: 'tan(' },
    { label: '√', insert: 'sqrt(' },
    { label: 'ln', insert: 'ln(' },
    { label: 'log', insert: 'log(' },
    { label: 'xʸ', insert: '^' },
    { label: 'π', insert: 'π' },
    { label: 'e', insert: 'e' },
    { label: '(', insert: '(' },
    { label: ')', insert: ')' },
    { label: '%', insert: '%' },
  ];

  const mainKeys = [
    { label: '7', type: 'num' },
    { label: '8', type: 'num' },
    { label: '9', type: 'num' },
    { label: '÷', insert: '÷', type: 'op' },
    { label: '4', type: 'num' },
    { label: '5', type: 'num' },
    { label: '6', type: 'num' },
    { label: '×', insert: '×', type: 'op' },
    { label: '1', type: 'num' },
    { label: '2', type: 'num' },
    { label: '3', type: 'num' },
    { label: '−', insert: '−', type: 'op' },
    { label: '0', type: 'num' },
    { label: '.', type: 'num' },
    { label: '=', type: 'eq' },
    { label: '+', insert: '+', type: 'op' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Scientific Calculator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Use the keypad or type directly on your keyboard. Press Enter to evaluate.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          {/* Display */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-md">
                {(['deg', 'rad'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setAngleMode(m)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                      angleMode === m
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {m.toUpperCase()}
                  </button>
                ))}
              </div>
              <CopyButton value={result} label="Copy" />
            </div>

            <input
              type="text"
              value={expression}
              onChange={(e) => {
                setError(null);
                setExpression(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') compute();
              }}
              placeholder="0"
              aria-label="Calculator expression"
              className="w-full text-right bg-transparent font-mono text-lg text-slate-600 dark:text-slate-400 focus:outline-none"
            />
            <div
              data-testid="calc-result"
              className="text-right font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {error ? <span className="text-base text-rose-600 dark:text-rose-400">{error}</span> : result}
            </div>
          </div>

          {/* Scientific Row */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {sciKeys.map((key) => (
              <button
                key={key.label}
                type="button"
                onClick={() => append(key.insert)}
                className="py-2 text-sm font-mono font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {key.label}
              </button>
            ))}
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={clear}
              className="py-2.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              Clear (Esc)
            </button>
            <button
              type="button"
              onClick={backspace}
              aria-label="Backspace"
              className="py-2.5 inline-flex items-center justify-center gap-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              Backspace
            </button>
          </div>

          {/* Primary Keypad */}
          <div className="grid grid-cols-4 gap-2">
            {mainKeys.map((key) => (
              <button
                key={key.label}
                type="button"
                onClick={() => (key.type === 'eq' ? compute() : append(key.insert ?? key.label))}
                className={`py-3.5 text-lg font-mono font-semibold rounded-lg transition-colors cursor-pointer ${
                  key.type === 'eq'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : key.type === 'op'
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/70 dark:border-blue-800/70'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {key.label}
              </button>
            ))}
          </div>
        </div>

        {/* History Tape */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">History</h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Completed calculations will appear here so you can reuse any result.
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {history.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setExpression(entry.result);
                    setResult(entry.result);
                  }}
                  className="w-full text-right p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    {entry.expr}
                  </div>
                  <div className="text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    = {entry.result}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
