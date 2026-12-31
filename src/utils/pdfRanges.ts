/**
 * Parses a human-readable 1-based page range string (e.g. "1-3, 5, 8-10")
 * into sorted, unique 0-based page indices bounded by [0, maxPages - 1].
 */
export function parsePageRanges(input: string, maxPages: number): { indices: number[]; error: string | null } {
  const trimmed = input.trim();
  if (maxPages <= 0) {
    return { indices: [], error: 'Load a PDF file first.' };
  }
  if (!trimmed) {
    return { indices: [], error: `Enter page numbers or ranges between 1 and ${maxPages}.` };
  }

  const chosen = new Set<number>();
  const segments = trimmed.split(',').map((s) => s.trim()).filter(Boolean);

  for (const segment of segments) {
    const rangeMatch = segment.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages || start > end) {
        return {
          indices: [],
          error: `Range "${segment}" is out of bounds. Use values between 1 and ${maxPages}.`,
        };
      }
      for (let p = start; p <= end; p++) {
        chosen.add(p - 1);
      }
      continue;
    }

    const singleMatch = segment.match(/^(\d+)$/);
    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (page < 1 || page > maxPages) {
        return {
          indices: [],
          error: `Page "${page}" is out of bounds. Choose a page between 1 and ${maxPages}.`,
        };
      }
      chosen.add(page - 1);
      continue;
    }

    return {
      indices: [],
      error: `Could not parse "${segment}". Use formats like "1-3, 5".`,
    };
  }

  return { indices: [...chosen].sort((a, b) => a - b), error: null };
}
