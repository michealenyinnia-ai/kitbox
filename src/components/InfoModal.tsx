import { X } from 'lucide-react';

export type InfoModalType = 'privacy' | 'terms' | 'shortcuts' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export function InfoModal({ type, onClose }: InfoModalProps) {
  if (!type) return null;

  const title =
    type === 'privacy'
      ? 'Privacy Policy'
      : type === 'terms'
        ? 'Terms of Use'
        : 'Keyboard Shortcuts';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Dismiss dialog"
        onClick={onClose}
        className="kb-backdrop-enter fixed inset-0 bg-slate-950/35 backdrop-blur-sm"
      />
      <div className="kb-modal-enter glass-panel relative w-full max-w-lg rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/65">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
          {type === 'privacy' && (
            <>
              <p>
                Kitbox is built to keep your work private. Photos, receipts, QR codes, passwords, JSON payloads, and calculations are processed directly inside your browser.
              </p>
              <p>
                We do not require accounts, do not upload your images to any server, and do not track personal activity. Pinned shortcuts, theme preference, saved color swatches, and calculator history are stored only in your device&apos;s local browser storage.
              </p>
              <p>
                Note: The optional Text Scanner (OCR) downloads the English language recognition model the first time you run it, after which recognition happens locally in your browser.
              </p>
            </>
          )}

          {type === 'terms' && (
            <>
              <p>
                Kitbox utilities are provided free of charge as everyday productivity and reference aids.
              </p>
              <p>
                Financial calculations (loans, mortgages, taxes, compound growth) and health metrics (BMI) are estimates for informational purposes only and do not constitute licensed financial, legal, or medical advice. Please verify critical figures with a qualified professional.
              </p>
            </>
          )}

          {type === 'shortcuts' && (
            <div className="space-y-2.5">
              {[
                { keys: '⌘K / Ctrl+K', action: 'Open quick tool search' },
                { keys: 'Ctrl+V / ⌘V', action: 'Paste clipboard image into Background Remover' },
                { keys: 'Enter', action: 'Evaluate expression in Scientific Calculator' },
                { keys: 'Esc', action: 'Close search/dialog or clear Calculator' },
              ].map((row) => (
                <div
                  key={row.keys}
                  className="flex items-center justify-between gap-4 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                >
                  <span>{row.action}</span>
                  <kbd className="px-2 py-0.5 text-xs font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                    {row.keys}
                  </kbd>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-sm font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
