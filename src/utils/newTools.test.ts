import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLineDiff, summarizeDiff, formatUnifiedDiff } from './diff';
import { parseMarkdownBlocks, markdownToSafeHtml, sanitizeHref } from './markdown';
import { convertZonedDateTimeToInstant, formatInZone } from './timezone';
import { calculateInvoiceTotals } from './invoice';
import { parsePageRanges } from './pdfRanges';
import { buildCsvContent, csvEscape } from './toolWorkflows';

test('computeLineDiff tracks added, removed, and unchanged lines accurately', () => {
  const diff = computeLineDiff('alpha\nbeta\ngamma', 'alpha\nbeta updated\ngamma\ndelta');
  const summary = summarizeDiff(diff);
  assert.equal(summary.unchanged, 2);
  assert.equal(summary.removed, 1);
  assert.equal(summary.added, 2);
  const patch = formatUnifiedDiff(diff);
  assert.ok(patch.includes('- beta'));
  assert.ok(patch.includes('+ beta updated'));
  assert.ok(patch.includes('+ delta'));
});

test('markdown parser and HTML exporter escape HTML and block javascript URLs', () => {
  const md = '# Title\n\nHello **world** [bad](javascript:alert(1)) <script>evil()</script>\n\n- [x] Done';
  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'ul');
  const html = markdownToSafeHtml(md);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('javascript:alert'));
  assert.equal(sanitizeHref('javascript:alert(1)'), '#');
  assert.equal(sanitizeHref('https://kitbox-1.ai.studio/'), 'https://kitbox-1.ai.studio/');
});

test('timezone converter handles UTC to Tokyo day rollover and London DST', () => {
  const utcEvening = convertZonedDateTimeToInstant('2026-07-15', '20:00', 'UTC');
  const tokyo = formatInZone(utcEvening, 'Asia/Tokyo', '2026-07-15');
  assert.equal(tokyo.isoDate, '2026-07-16');
  assert.equal(tokyo.dayDiffLabel, '+1 day');
  assert.equal(tokyo.offset, 'UTC+9');

  const londonSummer = formatInZone(utcEvening, 'Europe/London', '2026-07-15');
  assert.equal(londonSummer.offset, 'UTC+1');
});

test('calculateInvoiceTotals applies discount before tax accurately', () => {
  const totals = calculateInvoiceTotals(
    [
      { id: '1', description: 'Design', quantity: 2, unitPrice: 100 },
      { id: '2', description: 'Hosting', quantity: 1, unitPrice: 50 },
    ],
    10,
    20
  );
  assert.equal(totals.subtotal, 250);
  assert.equal(totals.discountAmount, 50);
  assert.equal(totals.taxableAmount, 200);
  assert.equal(totals.taxAmount, 20);
  assert.equal(totals.total, 220);
});

test('parsePageRanges parses valid ranges and rejects out-of-bounds inputs', () => {
  assert.deepEqual(parsePageRanges('3, 1-2, 2, 5', 5), { indices: [0, 1, 2, 4], error: null });
  const bad = parsePageRanges('1-9', 5);
  assert.ok(bad.error);
  assert.deepEqual(bad.indices, []);
  const reversed = parsePageRanges('4-2', 5);
  assert.ok(reversed.error);
});

test('CSV helper escapes commas, quotes, and newlines properly', () => {
  assert.equal(csvEscape('Hello, "Kitbox"'), '"Hello, ""Kitbox"""');
  const csv = buildCsvContent(['Year', 'Note'], [[1, 'Base, OK']]);
  assert.equal(csv, 'Year,Note\n1,"Base, OK"');
});
