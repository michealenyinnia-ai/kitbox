import { useState, useCallback, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { estimatePasswordStrength } from '../../utils/calculations';
import { CopyButton } from '../CopyButton';

function secureRandomInt(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

export function PasswordGenerator() {
  const [length, setLength] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [password, setPassword] = useState('');
  const [batch, setBatch] = useState<string[]>([]);

  const generateOne = useCallback((): string => {
    let chars = '';
    if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useNumbers) chars += '0123456789';
    if (useSymbols) chars += '!@#$%^&*()-_=+[]{}';

    if (excludeAmbiguous) {
      chars = chars.replace(/[Il1O0]/g, '');
    }
    if (!chars) return '';
    let out = '';
    for (let i = 0; i < length; i++) {
      out += chars[secureRandomInt(chars.length)];
    }
    return out;
  }, [length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

  const regenerate = useCallback(() => {
    setPassword(generateOne());
    setBatch(Array.from({ length: 4 }, () => generateOne()));
  }, [generateOne]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const strength = estimatePasswordStrength(password);
  const barColor =
    strength.score <= 1
      ? 'bg-rose-500'
      : strength.score === 2
        ? 'bg-amber-500'
        : strength.score === 3
          ? 'bg-blue-500'
          : 'bg-emerald-500';

  const hasAnySet = useUpper || useLower || useNumbers || useSymbols;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Password & PIN Generator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Generated locally using your browser&apos;s cryptographic random generator.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={hasAnySet ? password : 'Select at least one character set'}
              aria-label="Generated password"
              className="flex-1 min-w-0 px-4 py-3 text-lg font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <div className="flex items-center gap-2 shrink-0">
              <CopyButton value={password} disabled={!hasAnySet} />
              <button
                type="button"
                onClick={regenerate}
                disabled={!hasAnySet}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Strength: <strong className="text-slate-900 dark:text-slate-100">{strength.label}</strong></span>
              <span className="font-mono tabular-nums">{strength.entropyBits} bits entropy</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${barColor}`}
                style={{ width: `${(strength.score / 4) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="pw-length" className="font-medium text-slate-700 dark:text-slate-300">
                Length
              </label>
              <span className="font-mono tabular-nums text-slate-500">{length} characters</span>
            </div>
            <input
              id="pw-length"
              type="range"
              min={4}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            {[
              { label: 'Uppercase (A-Z)', checked: useUpper, set: setUseUpper },
              { label: 'Lowercase (a-z)', checked: useLower, set: setUseLower },
              { label: 'Numbers (0-9)', checked: useNumbers, set: setUseNumbers },
              { label: 'Symbols (!@#$)', checked: useSymbols, set: setUseSymbols },
              { label: 'Exclude look-alikes', checked: excludeAmbiguous, set: setExcludeAmbiguous },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
                <span className="text-slate-700 dark:text-slate-200">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">More options</div>
          <div className="space-y-2">
            {batch.map((pw, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
              >
                <span className="font-mono text-sm text-slate-800 dark:text-slate-200 truncate">{pw}</span>
                <CopyButton value={pw} label="Copy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
