export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; children: InlineToken[] }
  | { type: 'italic'; children: InlineToken[] }
  | { type: 'strike'; children: InlineToken[] }
  | { type: 'code'; value: string }
  | { type: 'link'; label: string; href: string };

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; tokens: InlineToken[] }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'blockquote'; blocks: MarkdownBlock[] }
  | { type: 'ul'; items: { tokens: InlineToken[]; checked?: boolean }[] }
  | { type: 'ol'; items: InlineToken[][] }
  | { type: 'hr' }
  | { type: 'table'; headers: InlineToken[][]; rows: InlineToken[][][] };

export function sanitizeHref(raw: string): string {
  const trimmed = raw.trim();
  if (/^(https?:|mailto:|#)/i.test(trimmed)) return trimmed;
  return '#';
}

export function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;

  const pushText = (chunk: string) => {
    if (!chunk) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'text') {
      prev.value += chunk;
    } else {
      tokens.push({ type: 'text', value: chunk });
    }
  };

  while (i < text.length) {
    // Inline code
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        tokens.push({ type: 'code', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Link [label](url)
    if (text[i] === '[') {
      const closeBracket = text.indexOf(']', i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
        const closeParen = text.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          const label = text.slice(i + 1, closeBracket);
          const href = sanitizeHref(text.slice(closeBracket + 2, closeParen));
          tokens.push({ type: 'link', label, href });
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold **...** or __...__
    if ((text[i] === '*' && text[i + 1] === '*') || (text[i] === '_' && text[i + 1] === '_')) {
      const delim = text.slice(i, i + 2);
      const end = text.indexOf(delim, i + 2);
      if (end !== -1) {
        tokens.push({ type: 'bold', children: parseInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    // Strikethrough ~~...~~
    if (text[i] === '~' && text[i + 1] === '~') {
      const end = text.indexOf('~~', i + 2);
      if (end !== -1) {
        tokens.push({ type: 'strike', children: parseInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    // Italic *...* or _..._
    if (text[i] === '*' || text[i] === '_') {
      const delim = text[i];
      const end = text.indexOf(delim, i + 1);
      if (end > i + 1) {
        tokens.push({ type: 'italic', children: parseInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }

    pushText(text[i]);
    i++;
  }

  return tokens;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = line.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({ type: 'heading', level, tokens: parseInline(headingMatch[2].trim()) });
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', blocks: parseMarkdownBlocks(quoteLines.join('\n')) });
      continue;
    }

    // Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(line).map((cell) => parseInline(cell));
      i += 2;
      const rows: InlineToken[][][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]).map((cell) => parseInline(cell)));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered / Task list
    if (/^[-*+]\s+/.test(line)) {
      const items: { tokens: InlineToken[]; checked?: boolean }[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^[-*+]\s+/, '');
        const taskMatch = rawItem.match(/^\[( |x|X)\]\s+(.*)$/);
        if (taskMatch) {
          items.push({
            checked: taskMatch[1].toLowerCase() === 'x',
            tokens: parseInline(taskMatch[2]),
          });
        } else {
          items.push({ tokens: parseInline(rawItem) });
        }
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(parseInline(lines[i].replace(/^\d+\.\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s+|```|>\s?|[-*+]\s+|\d+\.\s+|(-{3,}|\*{3,}|_{3,})\s*$)/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: 'paragraph', tokens: parseInline(paraLines.join(' ')) });
  }

  return blocks;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineHtml(tokens: InlineToken[]): string {
  return tokens
    .map((tok) => {
      switch (tok.type) {
        case 'text':
          return escapeHtml(tok.value);
        case 'code':
          return `<code>${escapeHtml(tok.value)}</code>`;
        case 'bold':
          return `<strong>${renderInlineHtml(tok.children)}</strong>`;
        case 'italic':
          return `<em>${renderInlineHtml(tok.children)}</em>`;
        case 'strike':
          return `<del>${renderInlineHtml(tok.children)}</del>`;
        case 'link':
          return `<a href="${escapeHtml(sanitizeHref(tok.href))}" target="_blank" rel="noopener noreferrer">${escapeHtml(tok.label)}</a>`;
      }
    })
    .join('');
}

function renderBlockHtml(block: MarkdownBlock): string {
  switch (block.type) {
    case 'heading':
      return `<h${block.level}>${renderInlineHtml(block.tokens)}</h${block.level}>`;
    case 'paragraph':
      return `<p>${renderInlineHtml(block.tokens)}</p>`;
    case 'code':
      return `<pre><code>${escapeHtml(block.code)}</code></pre>`;
    case 'hr':
      return '<hr />';
    case 'blockquote':
      return `<blockquote>${block.blocks.map(renderBlockHtml).join('\n')}</blockquote>`;
    case 'ul':
      return `<ul>${block.items
        .map((item) => {
          const check =
            typeof item.checked === 'boolean' ? (item.checked ? '&#9745; ' : '&#9744; ') : '';
          return `<li>${check}${renderInlineHtml(item.tokens)}</li>`;
        })
        .join('')}</ul>`;
    case 'ol':
      return `<ol>${block.items.map((item) => `<li>${renderInlineHtml(item)}</li>`).join('')}</ol>`;
    case 'table': {
      const thead = `<thead><tr>${block.headers.map((h) => `<th>${renderInlineHtml(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${block.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${renderInlineHtml(cell)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      return `<table>${thead}${tbody}</table>`;
    }
  }
}

export function markdownToSafeHtml(markdown: string): string {
  return parseMarkdownBlocks(markdown).map(renderBlockHtml).join('\n');
}
