import { useState, useCallback } from 'react';
import { RefreshCw, Shuffle } from 'lucide-react';
import { CopyButton } from '../CopyButton';

type RandomTab = 'uuid' | 'number' | 'picker';

function createUuid(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function secureRandomRange(min: number, max: number): number {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const range = high - low + 1;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return low + (buf[0] % range);
}

export function RandomTools() {
  const [tab, setTab] = useState<RandomTab>('uuid');

  // UUID
  const [uuidCount, setUuidCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, createUuid));

  // Number & Coin
  const [minNum, setMinNum] = useState(1);
  const [maxNum, setMaxNum] = useState(100);
  const [rolled, setRolled] = useState<number>(() => secureRandomRange(1, 100));
  const [coin, setCoin] = useState<'Heads' | 'Tails'>('Heads');

  // Picker
  const [listText, setListText] = useState('Tacos\nRamen\nPizza\nBurgers\nSushi');
  const [picked, setPicked] = useState<string>('');

  const regenerateUuids = useCallback(
    (count = uuidCount) => {
      setUuids(Array.from({ length: count }, createUuid));
    },
    [uuidCount]
  );

  const displayUuids = uuids.map((u) => (uppercase ? u.toUpperCase() : u));

  const handlePick = () => {
    const items = listText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      setPicked('');
      return;
    }
    setPicked(items[secureRandomRange(0, items.length - 1)]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          UUID & Random Picker
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Generate UUID v4 identifiers, random numbers, flip a coin, or pick a random option from any list.
        </p>
      </div>

      <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg gap-1">
        {[
          { id: 'uuid' as const, label: 'UUID Generator' },
          { id: 'number' as const, label: 'Number & Coin' },
          { id: 'picker' as const, label: 'List Picker' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'uuid' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span>Count</span>
                <select
                  value={uuidCount}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setUuidCount(next);
                    regenerateUuids(next);
                  }}
                  className="px-2.5 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {[1, 5, 10, 20].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
                Uppercase
              </label>
            </div>

            <div className="flex items-center gap-2">
              <CopyButton value={displayUuids.join('\n')} label="Copy All" />
              <button
                type="button"
                onClick={() => regenerateUuids()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Generate
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {displayUuids.map((id) => (
              <div
                key={id}
                className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <span className="font-mono text-sm text-slate-900 dark:text-slate-100 truncate">{id}</span>
                <CopyButton value={id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'number' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Random Number</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="rand-min" className="text-xs text-slate-500">Minimum</label>
                <input
                  id="rand-min"
                  type="number"
                  value={minNum}
                  onChange={(e) => setMinNum(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="rand-max" className="text-xs text-slate-500">Maximum</label>
                <input
                  id="rand-max"
                  type="number"
                  value={maxNum}
                  onChange={(e) => setMaxNum(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>
            <div className="text-center py-4 text-5xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {rolled}
            </div>
            <button
              type="button"
              onClick={() => setRolled(secureRandomRange(Math.trunc(minNum), Math.trunc(maxNum)))}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Roll Number
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Coin Flip</h2>
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-28 h-28 rounded-full border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-xl font-bold text-slate-900 dark:text-slate-100">
                {coin}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCoin(secureRandomRange(0, 1) === 0 ? 'Heads' : 'Tails')}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Flip Coin
            </button>
          </div>
        </div>
      )}

      {tab === 'picker' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <label htmlFor="picker-list" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Enter one option per line
          </label>
          <textarea
            id="picker-list"
            rows={6}
            value={listText}
            onChange={(e) => setListText(e.target.value)}
            className="w-full p-3.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePick}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Pick One Randomly
            </button>
            {picked && (
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Selected: <span className="text-blue-600 dark:text-blue-400">{picked}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
