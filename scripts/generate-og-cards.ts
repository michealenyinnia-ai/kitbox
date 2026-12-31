/**
 * Generates crisp branded 1200x630 PNG Open Graph share cards for every Kitbox tool
 * into public/og/{toolId}.png using ImageMagick `convert`.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORY_SEO_BY_ID, TOOL_SEO_LIST } from '../src/data/seoContent';

const OUT_DIR = path.join(process.cwd(), 'public', 'og');
const CATEGORY_ACCENT: Record<string, string> = {
  scanners: '#2563EB',
  calculators: '#0EA5E9',
  converters: '#10B981',
  utilities: '#6366F1',
};

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let truncated = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        truncated = true;
        break;
      }
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) {
    if (truncated) {
      let clipped = current.replace(/[,.;:]+$/, '');
      if (clipped.length + 1 > maxChars) {
        clipped = clipped.slice(0, Math.max(0, maxChars - 1)).trimEnd();
      }
      lines.push(`${clipped}…`);
    } else {
      lines.push(current);
    }
  }
  return lines;
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const tool of TOOL_SEO_LIST) {
    const cat = CATEGORY_SEO_BY_ID[tool.category];
    const accent = CATEGORY_ACCENT[tool.category] || '#2563EB';
    const outFile = path.join(OUT_DIR, `${tool.id}.png`);
    const titleLines = wrapLines(tool.name, 29, 2);
    const descLines = wrapLines(tool.intro, 62, titleLines.length > 1 ? 2 : 3);

    const drawArgs: string[] = [
      '-size', '1200x630',
      'xc:#0B1120',
      // Subtle top accent bar
      '-fill', accent, '-draw', 'rectangle 0,0 1200,12',
      // Card container
      '-fill', '#111827', '-stroke', '#1E293B', '-strokewidth', '2',
      '-draw', 'roundrectangle 56,56 1144,574 28,28',
      // Brand badge & Kitbox label
      '-stroke', 'none',
      '-fill', accent, '-draw', 'roundrectangle 104,104 148,148 12,12',
      '-font', 'DejaVu-Sans-Bold', '-pointsize', '26', '-fill', '#FFFFFF',
      '-annotate', '+116+136', 'K',
      '-font', 'DejaVu-Sans-Bold', '-pointsize', '30', '-fill', '#F8FAFC',
      '-annotate', '+168+137', 'Kitbox',
      // Category label
      '-font', 'DejaVu-Sans-Bold', '-pointsize', '20', '-fill', '#93C5FD',
      '-annotate', '+104+205', cat.label.toUpperCase(),
    ];

    // Title lines
    titleLines.forEach((line, idx) => {
      drawArgs.push(
        '-font', 'DejaVu-Sans-Bold',
        '-pointsize', '52',
        '-fill', '#FFFFFF',
        '-annotate', `+104+${272 + idx * 62}`, line
      );
    });

    // Intro description lines
    const descStartY = titleLines.length > 1 ? 394 : 346;
    descLines.forEach((line, idx) => {
      drawArgs.push(
        '-font', 'DejaVu-Sans',
        '-pointsize', '25',
        '-fill', '#CBD5E1',
        '-annotate', `+104+${descStartY + idx * 38}`, line
      );
    });

    // Footer bar inside card
    drawArgs.push(
      '-fill', '#1E293B', '-draw', 'rectangle 104,500 1096,502',
      '-font', 'DejaVu-Sans', '-pointsize', '21', '-fill', '#94A3B8',
      '-gravity', 'SouthWest', '-annotate', '+104+78', 'Free  ·  Private in your browser  ·  Auris Technologies',
      '-font', 'JetBrains-Mono-Medium', '-pointsize', '19', '-fill', '#60A5FA',
      '-gravity', 'SouthEast', '-annotate', '+104+78', `/tools/${tool.id}/`,
      '-colorspace', 'sRGB',
      '-strip',
      '-quality', '90',
      outFile
    );

    execFileSync('convert', drawArgs);
  }

  console.log(`[generate-og-cards] Generated ${TOOL_SEO_LIST.length} branded 1200x630 PNG cards in public/og/.`);
}

main();
