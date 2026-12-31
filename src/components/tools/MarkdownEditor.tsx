import { useState, useMemo, useEffect, type ReactNode } from 'react';
import { Download, Printer, Trash2 } from 'lucide-react';
import {
  parseMarkdownBlocks,
  markdownToSafeHtml,
  type InlineToken,
  type MarkdownBlock,
} from '../../utils/markdown';
import { analyzeText } from '../../utils/calculations';
import { downloadTextFile, printCurrentView } from '../../utils/toolWorkflows';
import { CopyButton } from '../CopyButton';
import { useToolHandoff } from '../../context/ToolHandoffContext';

const DEFAULT_MD = `# Kitbox Release Notes

Write clean **Markdown** with live preview, safe HTML export, and zero sign-ups.

## Highlights
- [x] Fast client-side preview
- [x] Tables, code blocks, and quotes
- [ ] Export to \`.md\` or \`.html\`

| Feature | Status |
| --- | --- |
| Live Preview | Ready |
| Offline Support | Ready |

> All text stays right in your browser.

\`\`\`ts
console.log("Hello from Kitbox!");
\`\`\`
`;

function renderInlineNodes(tokens: InlineToken[]): ReactNode {
  return tokens.map((tok, i) => {
    switch (tok.type) {
      case 'text':
        return <span key={i}>{tok.value}</span>;
      case 'code':
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-[0.9em]"
          >
            {tok.value}
          </code>
        );
      case 'bold':
        return <strong key={i} className="font-semibold">{renderInlineNodes(tok.children)}</strong>;
      case 'italic':
        return <em key={i} className="italic">{renderInlineNodes(tok.children)}</em>;
      case 'strike':
        return <del key={i} className="line-through opacity-80">{renderInlineNodes(tok.children)}</del>;
      case 'link':
        return (
          <a
            key={i}
            href={tok.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline hover:no-underline"
          >
            {tok.label}
          </a>
        );
    }
  });
}

function renderBlockNodes(blocks: MarkdownBlock[]): ReactNode {
  return blocks.map((block, idx) => {
    switch (block.type) {
      case 'heading': {
        const cls =
          block.level === 1
            ? 'text-2xl font-bold mt-4 mb-2 text-slate-900 dark:text-slate-100'
            : block.level === 2
              ? 'text-xl font-semibold mt-4 mb-2 text-slate-900 dark:text-slate-100'
              : 'text-base font-semibold mt-3 mb-1.5 text-slate-900 dark:text-slate-100';
        const Tag = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        return <Tag key={idx} className={cls}>{renderInlineNodes(block.tokens)}</Tag>;
      }
      case 'paragraph':
        return (
          <p key={idx} className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 my-2.5">
            {renderInlineNodes(block.tokens)}
          </p>
        );
      case 'hr':
        return <hr key={idx} className="my-4 border-slate-200 dark:border-slate-700" />;
      case 'code':
        return (
          <pre
            key={idx}
            className="my-3 p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto"
          >
            <code>{block.code}</code>
          </pre>
        );
      case 'blockquote':
        return (
          <blockquote
            key={idx}
            className="my-3 pl-4 border-l-4 border-blue-500 bg-slate-50 dark:bg-slate-800/40 py-1 rounded-r-md"
          >
            {renderBlockNodes(block.blocks)}
          </blockquote>
        );
      case 'ul':
        return (
          <ul key={idx} className="my-2.5 space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {block.items.map((item, i) => (
              <li key={i} className={typeof item.checked === 'boolean' ? 'list-none flex items-center gap-2' : ''}>
                {typeof item.checked === 'boolean' && (
                  <input type="checkbox" readOnly checked={item.checked} className="accent-blue-600" />
                )}
                <span>{renderInlineNodes(item.tokens)}</span>
              </li>
            ))}
          </ul>
        );
      case 'ol':
        return (
          <ol key={idx} className="my-2.5 space-y-1 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
            {block.items.map((item, i) => (
              <li key={i}>{renderInlineNodes(item)}</li>
            ))}
          </ol>
        );
      case 'table':
        return (
          <div key={idx} className="my-3 overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-semibold border-b border-slate-200 dark:border-slate-700">
                      {renderInlineNodes(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} className="px-3 py-2">
                        {renderInlineNodes(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}

export function MarkdownEditor() {
  const { consumeHandoff } = useToolHandoff();
  const [markdown, setMarkdown] = useState<string>(DEFAULT_MD);

  useEffect(() => {
    const incoming = consumeHandoff('markdown-editor', 'text');
    if (incoming) {
      setMarkdown(incoming.data);
    }
  }, [consumeHandoff]);

  const blocks = useMemo(() => parseMarkdownBlocks(markdown), [markdown]);
  const safeHtml = useMemo(() => markdownToSafeHtml(markdown), [markdown]);
  const stats = useMemo(() => analyzeText(markdown), [markdown]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Markdown Editor & Preview
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Write and preview Markdown safely in real time, then copy clean HTML or export as a file.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton value={safeHtml} label="Copy HTML" />
          <button
            type="button"
            onClick={() => downloadTextFile('document.md', markdown, 'text/markdown;charset=utf-8')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Save .md
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('document.html', safeHtml, 'text/html;charset=utf-8')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Save .html
          </button>
          <button
            type="button"
            onClick={printCurrentView}
            aria-label="Print preview"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Markdown Input</span>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums">{stats.words} words · ~{stats.readingMinutes} min read</span>
              <button
                type="button"
                onClick={() => setMarkdown('')}
                className="inline-flex items-center gap-1 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            aria-label="Markdown input"
            placeholder="Write Markdown here..."
            className="flex-1 min-h-[420px] w-full p-3.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 min-h-[480px] overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
            Live Preview
          </div>
          <div>{renderBlockNodes(blocks)}</div>
        </div>
      </div>
    </div>
  );
}
