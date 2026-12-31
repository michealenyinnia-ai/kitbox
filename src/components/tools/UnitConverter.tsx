import { useState, useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { UNIT_GROUPS, convertUnit, type UnitGroupId } from '../../utils/calculations';
import { CopyButton } from '../CopyButton';

const GROUP_IDS = Object.keys(UNIT_GROUPS) as UnitGroupId[];

export function UnitConverter() {
  const [group, setGroup] = useState<UnitGroupId>('length');
  const [amount, setAmount] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<string>('km');
  const [toUnit, setToUnit] = useState<string>('mi');

  const handleGroupChange = (nextGroup: UnitGroupId) => {
    setGroup(nextGroup);
    const units = UNIT_GROUPS[nextGroup].units;
    setFromUnit(units[0].id);
    setToUnit(units[Math.min(1, units.length - 1)].id);
  };

  const numericValue = Number(amount);
  const converted = useMemo(
    () => convertUnit(group, Number.isFinite(numericValue) ? numericValue : 0, fromUnit, toUnit),
    [group, numericValue, fromUnit, toUnit]
  );

  const formatted = Number.isFinite(converted)
    ? Math.abs(converted) >= 1e9 || (converted !== 0 && Math.abs(converted) < 1e-5)
      ? converted.toExponential(4)
      : String(Number(converted.toPrecision(8)))
    : '0';

  const units = UNIT_GROUPS[group].units;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Unit Converter
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Instant, accurate conversion across length, weight, temperature, area, volume, speed, data, and time.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {GROUP_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => handleGroupChange(id)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              group === id
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {UNIT_GROUPS[id].label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-2">
            <label htmlFor="unit-from-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              From
            </label>
            <input
              id="unit-from-val"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 text-lg font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              aria-label="From unit"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            aria-label="Swap units"
            className="mb-1 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer self-center md:self-end"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="space-y-2">
            <label htmlFor="unit-to-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              To
            </label>
            <div className="flex items-center gap-2">
              <input
                id="unit-to-val"
                type="text"
                readOnly
                value={formatted}
                className="flex-1 min-w-0 px-3.5 py-2.5 text-lg font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <CopyButton value={formatted} />
            </div>
            <select
              aria-label="To unit"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
            Quick comparison for {amount || '0'} {units.find((u) => u.id === fromUnit)?.symbol}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {units.map((u) => {
              const v = convertUnit(group, Number.isFinite(numericValue) ? numericValue : 0, fromUnit, u.id);
              const text = Math.abs(v) >= 1e7 || (v !== 0 && Math.abs(v) < 1e-4) ? v.toExponential(3) : String(Number(v.toPrecision(6)));
              return (
                <div
                  key={u.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{u.label}</div>
                  <div className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {text} {u.symbol}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
