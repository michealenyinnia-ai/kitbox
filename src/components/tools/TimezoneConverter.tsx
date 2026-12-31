import { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, Clock } from 'lucide-react';
import {
  COMMON_TIMEZONES,
  convertZonedDateTimeToInstant,
  formatInZone,
  getLocalTimeZone,
} from '../../utils/timezone';
import { useLocalStorage } from '../../hooks/useLocalStorage';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function TimezoneConverter() {
  const localZone = useMemo(() => getLocalTimeZone(), []);
  const [sourceZone, setSourceZone] = useState<string>(localZone);
  const [dateStr, setDateStr] = useState<string>(getTodayDateString);
  const [timeStr, setTimeStr] = useState<string>(getCurrentTimeString);
  const [clockNow, setClockNow] = useState<Date>(() => new Date());
  const [savedZones, setSavedZones] = useLocalStorage<string[]>('kitbox-world-zones', [
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo',
  ]);
  const [addZone, setAddZone] = useState<string>('America/Los_Angeles');

  useEffect(() => {
    const id = window.setInterval(() => setClockNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const zoneChoices = useMemo(() => {
    const exists = COMMON_TIMEZONES.some((z) => z.id === localZone);
    return exists
      ? COMMON_TIMEZONES
      : [{ id: localZone, label: `${localZone} (Local)`, region: 'Local' }, ...COMMON_TIMEZONES];
  }, [localZone]);

  const instant = useMemo(
    () => convertZonedDateTimeToInstant(dateStr, timeStr, sourceZone),
    [dateStr, timeStr, sourceZone]
  );

  const sourceFormatted = useMemo(() => formatInZone(instant, sourceZone), [instant, sourceZone]);

  const handleSetNow = () => {
    const now = new Date();
    setClockNow(now);
    const iso = formatInZone(now, sourceZone).isoDate;
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: sourceZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
    const hh = parts.find((p) => p.type === 'hour')?.value ?? '12';
    const mm = parts.find((p) => p.type === 'minute')?.value ?? '00';
    setDateStr(iso);
    setTimeStr(`${hh}:${mm}`);
  };

  const handleAddZone = () => {
    if (!savedZones.includes(addZone)) {
      setSavedZones((prev) => [...prev, addZone]);
    }
  };

  const getLabel = (id: string) => zoneChoices.find((z) => z.id === id)?.label ?? id;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Time Zone Converter & World Clock
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Convert meeting times across DST-aware IANA time zones and keep a personal world clock board.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSetNow}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer self-start sm:self-auto"
        >
          <Clock className="w-4 h-4" />
          Set to Current Time
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="tz-source" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Source Time Zone
          </label>
          <select
            id="tz-source"
            value={sourceZone}
            onChange={(e) => setSourceZone(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            {zoneChoices.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tz-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Date
          </label>
          <input
            id="tz-date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tz-time" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Time
          </label>
          <input
            id="tz-time"
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Converted Times & Live Clock
          </h2>
          <div className="flex items-center gap-2">
            <select
              aria-label="Add time zone"
              value={addZone}
              onChange={(e) => setAddZone(e.target.value)}
              className="px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {zoneChoices.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddZone}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add City
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedZones.map((zoneId) => {
            const converted = formatInZone(instant, zoneId, sourceFormatted.isoDate);
            const live = formatInZone(clockNow, zoneId);
            return (
              <div
                key={zoneId}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {getLabel(zoneId)}
                  </div>
                  <div className="text-3xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    {converted.time}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {converted.weekday}, {converted.date} · {converted.offset} · {converted.dayDiffLabel}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Live now: {live.time}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSavedZones((prev) => prev.filter((id) => id !== zoneId))}
                  aria-label={`Remove ${getLabel(zoneId)}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
