export type DiffLineType = 'equal' | 'add' | 'remove';

export interface DiffLine {
  type: DiffLineType;
  text: string;
  oldLineNo: number | null;
  newLineNo: number | null;
}

export interface DiffSummary {
  added: number;
  removed: number;
  unchanged: number;
}

/**
 * Computes a line-by-line diff using LCS dynamic programming with common
 * prefix/suffix trimming so large texts stay snappy.
 */
export function computeLineDiff(original: string, modified: string): DiffLine[] {
  const aLines = original.length === 0 ? [] : original.replace(/\r\n/g, '\n').split('\n');
  const bLines = modified.length === 0 ? [] : modified.replace(/\r\n/g, '\n').split('\n');

  let prefix = 0;
  while (prefix < aLines.length && prefix < bLines.length && aLines[prefix] === bLines[prefix]) {
    prefix++;
  }

  let aEnd = aLines.length;
  let bEnd = bLines.length;
  while (aEnd > prefix && bEnd > prefix && aLines[aEnd - 1] === bLines[bEnd - 1]) {
    aEnd--;
    bEnd--;
  }

  const result: DiffLine[] = [];

  for (let i = 0; i < prefix; i++) {
    result.push({ type: 'equal', text: aLines[i], oldLineNo: i + 1, newLineNo: i + 1 });
  }

  const aMid = aLines.slice(prefix, aEnd);
  const bMid = bLines.slice(prefix, bEnd);
  const m = aMid.length;
  const n = bMid.length;

  // Guard against huge quadratic allocations on massive pastes
  if (m * n > 250000) {
    aMid.forEach((line, idx) => {
      result.push({ type: 'remove', text: line, oldLineNo: prefix + idx + 1, newLineNo: null });
    });
    bMid.forEach((line, idx) => {
      result.push({ type: 'add', text: line, oldLineNo: null, newLineNo: prefix + idx + 1 });
    });
  } else {
    const dp: Int32Array[] = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (aMid[i] === bMid[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (aMid[i] === bMid[j]) {
        result.push({
          type: 'equal',
          text: aMid[i],
          oldLineNo: prefix + i + 1,
          newLineNo: prefix + j + 1,
        });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        result.push({
          type: 'remove',
          text: aMid[i],
          oldLineNo: prefix + i + 1,
          newLineNo: null,
        });
        i++;
      } else {
        result.push({
          type: 'add',
          text: bMid[j],
          oldLineNo: null,
          newLineNo: prefix + j + 1,
        });
        j++;
      }
    }
    while (i < m) {
      result.push({
        type: 'remove',
        text: aMid[i],
        oldLineNo: prefix + i + 1,
        newLineNo: null,
      });
      i++;
    }
    while (j < n) {
      result.push({
        type: 'add',
        text: bMid[j],
        oldLineNo: null,
        newLineNo: prefix + j + 1,
      });
      j++;
    }
  }

  for (let k = 0; k < aLines.length - aEnd; k++) {
    result.push({
      type: 'equal',
      text: aLines[aEnd + k],
      oldLineNo: aEnd + k + 1,
      newLineNo: bEnd + k + 1,
    });
  }

  return result;
}

export function summarizeDiff(lines: DiffLine[]): DiffSummary {
  let added = 0;
  let removed = 0;
  let unchanged = 0;
  for (const line of lines) {
    if (line.type === 'add') added++;
    else if (line.type === 'remove') removed++;
    else unchanged++;
  }
  return { added, removed, unchanged };
}

export function formatUnifiedDiff(lines: DiffLine[]): string {
  return lines
    .map((line) => {
      const prefix = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
      return `${prefix} ${line.text}`;
    })
    .join('\n');
}
