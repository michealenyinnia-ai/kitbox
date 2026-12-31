import { useState, useMemo, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { analyzeText } from '../../utils/calculations';
import { CopyButton } from '../CopyButton';
import { useToolHandoff } from '../../context/ToolHandoffContext';

export function TextCounter() {
  const { consumeHandoff } = useToolHandoff();
  const [text, setText] = useState(
    'Kitbox puts every scanner, calculator, and utility you reach for in one clean workspace. Paste or type anything here to see live word counts, reading time, and quick formatting tools.'
  );

  useEffect(() => {
    const incoming = consumeHandoff('text-counter', 'text');
    if (incoming) {
      setText(incoming.data);
    }
  }, [consumeHandoff]);

  const stats = useMemo(() => analyzeText(text), [text]);

  const toTitleCase = (input: string) =>
    input.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

  const toSlug = (input: string) =>
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Word & Character Counter
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Analyze length, sentences, paragraphs, and reading time while cleaning or converting case.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.characters },
          { label: 'No Spaces', value: stats.charactersNoSpaces },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
          { label: 'Read Time', value: stats.readingMinutes === 0 ? '0 min' : `~${stats.readingMinutes} min` },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setText((t) => t.toUpperCase())}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              UPPERCASE
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.toLowerCase())}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              lowercase
            </button>
            <button
              type="button"
              onClick={() => setText((t) => toTitleCase(t))}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Title Case
            </button>
            <button
              type="button"
              onClick={() => setText((t) => toSlug(t))}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              url-slug
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.replace(/[ \t]+/g, ' ').trim())}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Trim Spaces
            </button>
          </div>

          <div className="flex items-center gap-2">
            <CopyButton value={text} />
            <button
              type="button"
              onClick={() => setText('')}
              aria-label="Clear text"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          aria-label="Text input"
          className="w-full p-4 text-sm leading-relaxed bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />
      </div>
    </div>
  );
}
