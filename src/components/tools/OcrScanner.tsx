import { useState, useRef, useEffect } from 'react';
import { createWorker } from 'tesseract.js';
import { Upload, ScanText, Download, ArrowRight } from 'lucide-react';
import { SAMPLE_ASSETS } from '../../data/tools';
import { CopyButton } from '../CopyButton';
import { useToolHandoff } from '../../context/ToolHandoffContext';

export function OcrScanner() {
  const { consumeHandoff, sendToTool } = useToolHandoff();
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_ASSETS.receipt);
  const [extractedText, setExtractedText] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const incoming = consumeHandoff('ocr-scanner', 'image');
    if (incoming) {
      setImageSrc(incoming.data);
      setExtractedText('');
      setError(null);
    }
  }, [consumeHandoff]);

  const handleUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setImageSrc((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
    setExtractedText('');
    setError(null);
  };

  const handleRunOcr = async () => {
    setProcessing(true);
    setProgress(0);
    setStatusText('Loading OCR engine...');
    setError(null);

    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
    try {
      worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
          if (m.status) {
            setStatusText(m.status);
          }
        },
      });
      const result = await worker.recognize(imageSrc);
      setExtractedText(result.data.text.trim());
      if (!result.data.text.trim()) {
        setError('No readable text was detected in this image.');
      }
    } catch {
      setError(
        'Could not run OCR right now. The text recognition model requires an internet connection the first time it loads.'
      );
    } finally {
      if (worker) {
        await worker.terminate();
      }
      setProcessing(false);
      setStatusText('');
    }
  };

  const handleDownloadTxt = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'extracted-text.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Text Scanner (OCR)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Extract editable text straight from receipts, screenshots, and photographed notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Upload Image
          </button>
          <button
            type="button"
            onClick={handleRunOcr}
            disabled={processing}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <ScanText className="w-4 h-4" />
            {processing ? `Scanning (${progress}%)` : 'Extract Text'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-center min-h-[380px]">
          <img
            src={imageSrc}
            alt="Image queued for text extraction"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[460px] object-contain rounded-lg"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4 min-h-[380px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Extracted Text</h2>
            <div className="flex items-center gap-2">
              <CopyButton value={extractedText} />
              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={!extractedText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Save .txt
              </button>
            </div>
          </div>

          {processing && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{statusText || 'Recognizing text...'}</span>
                <span className="tabular-nums font-mono">{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <textarea
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            placeholder="Click Extract Text to read the text from the image on the left."
            aria-label="Extracted text"
            className="flex-1 min-h-[260px] w-full p-3.5 text-sm font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { target: 'text-counter' as const, label: 'Word Counter' },
              { target: 'markdown-editor' as const, label: 'Markdown Editor' },
              { target: 'diff-checker' as const, label: 'Diff Checker' },
            ].map((dest) => (
              <button
                key={dest.target}
                type="button"
                disabled={!extractedText}
                onClick={() =>
                  sendToTool({ target: dest.target, type: 'text', data: extractedText })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                Send to {dest.label}
                <ArrowRight className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
