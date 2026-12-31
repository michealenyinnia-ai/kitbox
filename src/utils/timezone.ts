export interface TimeZoneOption {
  id: string;
  label: string;
  region: string;
}

export const COMMON_TIMEZONES: TimeZoneOption[] = [
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)', region: 'Global' },
  { id: 'America/New_York', label: 'New York (ET)', region: 'Americas' },
  { id: 'America/Chicago', label: 'Chicago (CT)', region: 'Americas' },
  { id: 'America/Denver', label: 'Denver (MT)', region: 'Americas' },
  { id: 'America/Los_Angeles', label: 'Los Angeles (PT)', region: 'Americas' },
  { id: 'America/Toronto', label: 'Toronto', region: 'Americas' },
  { id: 'America/Sao_Paulo', label: 'São Paulo', region: 'Americas' },
  { id: 'Europe/London', label: 'London (GMT/BST)', region: 'Europe' },
  { id: 'Europe/Paris', label: 'Paris (CET/CEST)', region: 'Europe' },
  { id: 'Europe/Berlin', label: 'Berlin (CET/CEST)', region: 'Europe' },
  { id: 'Europe/Amsterdam', label: 'Amsterdam', region: 'Europe' },
  { id: 'Africa/Lagos', label: 'Lagos (WAT)', region: 'Africa' },
  { id: 'Africa/Cairo', label: 'Cairo', region: 'Africa' },
  { id: 'Africa/Johannesburg', label: 'Johannesburg', region: 'Africa' },
  { id: 'Asia/Dubai', label: 'Dubai (GST)', region: 'Asia' },
  { id: 'Asia/Kolkata', label: 'India (IST)', region: 'Asia' },
  { id: 'Asia/Singapore', label: 'Singapore (SGT)', region: 'Asia' },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST)', region: 'Asia' },
  { id: 'Asia/Seoul', label: 'Seoul (KST)', region: 'Asia' },
  { id: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)', region: 'Oceania' },
];

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function getZoneOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === '24' ? '00' : map.hour),
    Number(map.minute),
    Number(map.second)
  );
  return asUtc - date.getTime();
}

/**
 * Converts a wall-clock YYYY-MM-DD + HH:mm in `sourceZone` to the matching UTC Date instant.
 * Performs two passes to remain accurate across DST transitions.
 */
export function convertZonedDateTimeToInstant(
  dateStr: string,
  timeStr: string,
  sourceZone: string
): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const guessUtc = Date.UTC(y || 2026, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
  const offset1 = getZoneOffsetMs(new Date(guessUtc), sourceZone);
  const candidate = guessUtc - offset1;
  const offset2 = getZoneOffsetMs(new Date(candidate), sourceZone);
  return new Date(guessUtc - offset2);
}

export interface FormattedZoneTime {
  date: string;
  time: string;
  weekday: string;
  offset: string;
  isoDate: string;
  dayDiffLabel: string;
}

export function formatInZone(date: Date, timeZone: string, referenceIsoDate?: string): FormattedZoneTime {
  const dateFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const weekdayFmt = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' });
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const isoParts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const isoMap: Record<string, string> = {};
  for (const part of isoParts) {
    if (part.type !== 'literal') isoMap[part.type] = part.value;
  }
  const isoDate = `${isoMap.year}-${isoMap.month}-${isoMap.day}`;

  const offsetMinutes = Math.round(getZoneOffsetMs(date, timeZone) / 60000);
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMinutes);
  const offH = String(Math.floor(absMin / 60));
  const offM = String(absMin % 60).padStart(2, '0');
  const offset = offsetMinutes === 0 ? 'UTC' : `UTC${sign}${offH}${offM !== '00' ? `:${offM}` : ''}`;

  let dayDiffLabel = 'Same day';
  if (referenceIsoDate) {
    const diffMs = Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${referenceIsoDate}T00:00:00Z`);
    const diffDays = Math.round(diffMs / 86400000);
    if (diffDays === 1) dayDiffLabel = '+1 day';
    else if (diffDays === -1) dayDiffLabel = '-1 day';
    else if (diffDays > 1) dayDiffLabel = `+${diffDays} days`;
    else if (diffDays < -1) dayDiffLabel = `${diffDays} days`;
  }

  return {
    date: dateFmt.format(date),
    time: timeFmt.format(date),
    weekday: weekdayFmt.format(date),
    offset,
    isoDate,
    dayDiffLabel,
  };
}
