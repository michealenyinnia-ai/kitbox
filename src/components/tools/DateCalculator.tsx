import { useState, useMemo } from 'react';
import { calculateDateDifference, addDaysToDate } from '../../utils/calculations';

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function DateCalculator() {
  const today = todayIso();
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState(today);

  const [baseDate, setBaseDate] = useState(today);
  const [offsetDays, setOffsetDays] = useState(30);

  const diff = useMemo(() => calculateDateDifference(startDate, endDate), [startDate, endDate]);
  const shiftedDate = useMemo(() => addDaysToDate(baseDate, offsetDays), [baseDate, offsetDays]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Date & Age Calculator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Measure exact years, months, days, and business days between two dates or shift any date forward/backward.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Difference / Exact Age
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="date-start" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Start Date (or Birthdate)
              </label>
              <input
                id="date-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="date-end" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                End Date
              </label>
              <input
                id="date-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {diff ? (
            <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {diff.years}y {diff.months}m {diff.days}d
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total Days</div>
                  <div className="text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {diff.totalDays.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Business Days</div>
                  <div className="text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {diff.businessDays.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Weeks</div>
                  <div className="text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {diff.weeks}w {diff.remainingDays}d
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total Hours</div>
                  <div className="text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {diff.hours.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-rose-600">Select two valid dates.</p>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Add or Subtract Days
          </h2>
          <div className="space-y-1.5">
            <label htmlFor="shift-base" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Base Date
            </label>
            <input
              id="shift-base"
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="shift-days" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Days (use negative to subtract)
            </label>
            <input
              id="shift-days"
              type="number"
              value={offsetDays}
              onChange={(e) => setOffsetDays(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Resulting Date</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              {shiftedDate ?? 'Invalid date'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
