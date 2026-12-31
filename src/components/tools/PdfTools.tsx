import { useState, useRef, useEffect, useCallback } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import {
  Upload,
  FileDown,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Scissors,
  Layers,
} from 'lucide-react';
import { formatBytes } from '../../utils/calculations';
import { parsePageRanges } from '../../utils/pdfRanges';
import { useToolHandoff } from '../../context/ToolHandoffContext';

type PdfTab = 'merge' | 'split';

interface MergeItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: 'application/pdf',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PdfTools() {
  const { consumeHandoff } = useToolHandoff();
  const [tab, setTab] = useState<PdfTab>('merge');

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<MergeItem[]>([]);
  const [mergeBusy, setMergeBusy] = useState(false);
  const [mergeError, setMergeError] = useState<string | null>(null);
  const mergeInputRef = useRef<HTMLInputElement>(null);

  // Split / Rotate state
  const [splitFile, setSplitFile] = useState<MergeItem | null>(null);
  const [rangeInput, setRangeInput] = useState('1');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [splitBusy, setSplitBusy] = useState(false);
  const [splitError, setSplitError] = useState<string | null>(null);
  const splitInputRef = useRef<HTMLInputElement>(null);

  const handleAddMergeFiles = useCallback(async (fileList: FileList | File[] | null) => {
    if (!fileList || fileList.length === 0) return;
    setMergeError(null);
    const added: MergeItem[] = [];

    for (const file of Array.from(fileList)) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setMergeError(`Skipped "${file.name}" — only PDF files are supported.`);
        continue;
      }
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          size: file.size,
          pageCount: doc.getPageCount(),
          bytes,
        });
      } catch {
        setMergeError(`Could not read "${file.name}". Encrypted or corrupted PDFs cannot be merged.`);
      }
    }

    if (added.length > 0) {
      setMergeFiles((prev) => [...prev, ...added]);
    }
  }, []);

  useEffect(() => {
    const incoming = consumeHandoff('pdf-tools', 'files');
    if (incoming?.files && incoming.files.length > 0) {
      setTab('merge');
      void handleAddMergeFiles(incoming.files);
    }
  }, [consumeHandoff, handleAddMergeFiles]);

  const moveMergeItem = (index: number, delta: -1 | 1) => {
    setMergeFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleMergeExport = async () => {
    if (mergeFiles.length < 2) {
      setMergeError('Add at least 2 PDF files to merge.');
      return;
    }
    setMergeBusy(true);
    setMergeError(null);
    try {
      const merged = await PDFDocument.create();
      for (const item of mergeFiles) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        for (const page of copied) merged.addPage(page);
      }
      const outBytes = await merged.save();
      downloadPdfBytes(outBytes, 'kitbox-merged.pdf');
    } catch {
      setMergeError('Failed to merge the selected PDF files. Check that none are password-protected.');
    } finally {
      setMergeBusy(false);
    }
  };

  const handleLoadSplitFile = async (file: File | undefined) => {
    if (!file) return;
    setSplitError(null);
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      setSplitFile({
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        size: file.size,
        pageCount,
        bytes,
      });
      setRangeInput(pageCount > 1 ? `1-${pageCount}` : '1');
      setRotationDeg(0);
    } catch {
      setSplitError('Could not load this PDF. Password-protected or damaged files cannot be processed locally.');
      setSplitFile(null);
    }
  };

  const handleSplitExport = async () => {
    if (!splitFile) return;
    const { indices, error } = parsePageRanges(rangeInput, splitFile.pageCount);
    if (error || indices.length === 0) {
      setSplitError(error || 'Enter at least one valid page.');
      return;
    }
    setSplitBusy(true);
    setSplitError(null);
    try {
      const src = await PDFDocument.load(splitFile.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      for (const page of copied) {
        if (rotationDeg !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rotationDeg) % 360));
        }
        out.addPage(page);
      }
      const outBytes = await out.save();
      const base = splitFile.name.replace(/\.pdf$/i, '') || 'document';
      downloadPdfBytes(outBytes, `${base}-extracted.pdf`);
    } catch {
      setSplitError('Could not export the selected pages.');
    } finally {
      setSplitBusy(false);
    }
  };

  const totalMergePages = mergeFiles.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            PDF Merge & Split
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Combine multiple PDFs, reorder files, or extract and rotate specific pages privately in your browser.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('merge')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'merge'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            Merge PDFs
          </button>
          <button
            type="button"
            onClick={() => setTab('split')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'split'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Scissors className="w-4 h-4" />
            Split & Rotate
          </button>
        </div>
      </div>

      {tab === 'merge' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                void handleAddMergeFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => mergeInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Add PDF Files
            </button>

            <button
              type="button"
              onClick={handleMergeExport}
              disabled={mergeBusy || mergeFiles.length < 2}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              {mergeBusy ? 'Merging...' : `Merge & Download (${totalMergePages} pages)`}
            </button>
          </div>

          {mergeError && (
            <div className="text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg px-4 py-3">
              {mergeError}
            </div>
          )}

          {mergeFiles.length === 0 ? (
            <button
              type="button"
              onClick={() => mergeInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleAddMergeFiles(e.dataTransfer.files);
              }}
              className="w-full py-14 px-6 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 text-center space-y-2 transition-colors cursor-pointer"
            >
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Click to select or drag & drop 2 or more PDF files
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Files are combined right in browser memory and never uploaded anywhere.
              </div>
            </button>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {mergeFiles.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {idx + 1}. {item.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {item.pageCount} page{item.pageCount === 1 ? '' : 's'} · {formatBytes(item.size)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveMergeItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.name} up`}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMergeItem(idx, 1)}
                      disabled={idx === mergeFiles.length - 1}
                      aria-label={`Move ${item.name} down`}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => prev.filter((f) => f.id !== item.id))}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              ref={splitInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                void handleLoadSplitFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => splitInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {splitFile ? 'Choose Another PDF' : 'Load PDF File'}
            </button>

            <button
              type="button"
              onClick={handleSplitExport}
              disabled={splitBusy || !splitFile}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              {splitBusy ? 'Exporting...' : 'Extract & Download PDF'}
            </button>
          </div>

          {splitError && (
            <div className="text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg px-4 py-3">
              {splitError}
            </div>
          )}

          {!splitFile ? (
            <button
              type="button"
              onClick={() => splitInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleLoadSplitFile(e.dataTransfer.files?.[0]);
              }}
              className="w-full py-14 px-6 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 text-center space-y-2 transition-colors cursor-pointer"
            >
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Load a PDF to extract specific pages or rotate them
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Example page ranges: <span className="font-mono">1-3, 5, 8</span>
              </div>
            </button>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div className="space-y-2">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{splitFile.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {splitFile.pageCount} page{splitFile.pageCount === 1 ? '' : 's'} · {formatBytes(splitFile.size)}
                </div>
                <label htmlFor="pdf-ranges" className="block text-sm font-medium text-slate-700 dark:text-slate-300 pt-2">
                  Pages to extract
                </label>
                <input
                  id="pdf-ranges"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder={`e.g. 1-${Math.min(3, splitFile.pageCount)}`}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Separate individual pages or ranges with commas (1 to {splitFile.pageCount}).
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-slate-700 dark:text-slate-300">Rotate extracted pages</div>
                <div className="flex items-center gap-2">
                  {[0, 90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setRotationDeg(deg)}
                      className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg border cursor-pointer ${
                        rotationDeg === deg
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      {deg}°
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Applies rotation cleanly without re-rasterizing text or lowering print sharpness.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
