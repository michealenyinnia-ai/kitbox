import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Upload, Download, ArrowRight, Archive, Trash2, CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import { SAMPLE_ASSETS } from '../../data/tools';
import { formatBytes } from '../../utils/calculations';
import { useToolHandoff } from '../../context/ToolHandoffContext';
import { useToast } from '../../context/ToastContext';

type OutputMime = 'image/webp' | 'image/png' | 'image/jpeg';

interface BatchItem {
  id: string;
  baseName: string;
  sourceFormat: string;
  origBytes: number | null;
  sourceUrl: string;
  isSample?: boolean;
  width: number;
  height: number;
  outUrl: string;
  outBlob: Blob | null;
  outBytes: number;
  status: 'decoding' | 'converting' | 'ready' | 'error';
  errorMsg?: string;
}

function getExtension(mime: OutputMime): 'webp' | 'png' | 'jpg' {
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/png') return 'png';
  return 'jpg';
}

function isHeicFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    lower.endsWith('.heic') ||
    lower.endsWith('.heif')
  );
}

function sanitizeBaseName(name: string): string {
  const stripped = name.replace(/\.[^/.]+$/, '').trim();
  return stripped || 'converted-image';
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image format'));
    img.src = src;
  });
}

function convertSourceUrl(
  src: string,
  mime: OutputMime,
  qual: number,
  fill: string
): Promise<{ blob: Blob; width: number; height: number }> {
  return loadImageElement(src).then(
    (img) =>
      new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 1;
        canvas.height = img.naturalHeight || 1;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        if (mime === 'image/jpeg') {
          ctx.fillStyle = fill;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Conversion failed'));
              return;
            }
            resolve({ blob, width: img.naturalWidth, height: img.naturalHeight });
          },
          mime,
          mime === 'image/png' ? undefined : qual / 100
        );
      })
  );
}

let idCounter = 1;
function nextItemId(): string {
  idCounter += 1;
  return `img-${Date.now()}-${idCounter}`;
}

export function ImageConverter() {
  const { consumeHandoff, sendToTool } = useToolHandoff();
  const { showToast } = useToast();

  const [items, setItems] = useState<BatchItem[]>(() => [
    {
      id: 'sample-mug',
      baseName: 'ceramic-mug',
      sourceFormat: 'JPG',
      origBytes: null,
      sourceUrl: SAMPLE_ASSETS.mug,
      isSample: true,
      width: 0,
      height: 0,
      outUrl: '',
      outBlob: null,
      outBytes: 0,
      status: 'converting',
    },
  ]);
  const [activeId, setActiveId] = useState<string>('sample-mug');
  const [outputMime, setOutputMime] = useState<OutputMime>('image/webp');
  const [quality, setQuality] = useState<number>(88);
  const [jpgFill, setJpgFill] = useState<string>('#FFFFFF');
  const [isDragging, setIsDragging] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const settingsRef = useRef({ outputMime, quality, jpgFill });
  settingsRef.current = { outputMime, quality, jpgFill };

  const registerUrl = (url: string) => {
    if (url.startsWith('blob:')) objectUrlsRef.current.add(url);
    return url;
  };

  const revokeUrl = (url: string) => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const convertItem = useCallback(
    async (itemId: string, sourceUrl: string, mime: OutputMime, qual: number, fill: string) => {
      try {
        const { blob, width, height } = await convertSourceUrl(sourceUrl, mime, qual, fill);
        const outUrl = registerUrl(URL.createObjectURL(blob));
        setItems((prev) =>
          prev.map((it) => {
            if (it.id !== itemId) return it;
            if (it.outUrl) revokeUrl(it.outUrl);
            return {
              ...it,
              width,
              height,
              outUrl,
              outBlob: blob,
              outBytes: blob.size,
              status: 'ready',
              errorMsg: undefined,
            };
          })
        );
      } catch {
        setItems((prev) =>
          prev.map((it) =>
            it.id === itemId
              ? {
                  ...it,
                  status: 'error',
                  errorMsg: 'Could not decode this file in your browser.',
                }
              : it
          )
        );
      }
    },
    []
  );

  // Convert sample on initial mount & whenever format/quality/fill changes
  const conversionRunRef = useRef(0);
  useEffect(() => {
    const runId = ++conversionRunRef.current;
    const runnable = items.filter((it) => it.status !== 'decoding' && it.sourceUrl);
    if (runnable.length === 0) return;

    const timer = window.setTimeout(() => {
      if (runId !== conversionRunRef.current) return;
      runnable.forEach((it) => {
        void convertItem(it.id, it.sourceUrl, outputMime, quality, jpgFill);
      });
    }, 60);

    return () => window.clearTimeout(timer);
    // Intentionally trigger on output settings changes only; new items convert immediately on enqueue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outputMime, quality, jpgFill]);

  // Initial sample conversion once on mount
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void convertItem('sample-mug', SAMPLE_ASSETS.mug, outputMime, quality, jpgFill);
  }, [convertItem, outputMime, quality, jpgFill]);

  const enqueueFiles = useCallback(
    async (fileList: File[] | FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setNotice(null);
      const rawFiles = Array.from(fileList);
      const validFiles = rawFiles.filter(
        (file) => isHeicFile(file) || file.type.startsWith('image/')
      );
      const skipped = rawFiles.length - validFiles.length;

      if (validFiles.length === 0) {
        setNotice('Please select valid image files (HEIC, HEIF, PNG, JPG, WebP, GIF, BMP, or AVIF).');
        return;
      }
      if (skipped > 0) {
        setNotice(`Skipped ${skipped} unsupported file${skipped === 1 ? '' : 's'}.`);
      }

      const newItems: BatchItem[] = validFiles.map((file) => {
        const lower = file.name.toLowerCase();
        const extLabel = lower.split('.').pop()?.toUpperCase() || 'IMG';
        return {
          id: nextItemId(),
          baseName: sanitizeBaseName(file.name),
          sourceFormat: extLabel,
          origBytes: file.size,
          sourceUrl: '',
          width: 0,
          height: 0,
          outUrl: '',
          outBlob: null,
          outBytes: 0,
          status: isHeicFile(file) ? 'decoding' : 'converting',
        };
      });

      // Replace the starter sample when user drops real files
      setItems((prev) => {
        const realExisting = prev.filter((it) => !it.isSample);
        prev.filter((it) => it.isSample).forEach((it) => revokeUrl(it.outUrl));
        return [...realExisting, ...newItems];
      });
      setActiveId(newItems[0].id);

      const { outputMime: curMime, quality: curQual, jpgFill: curFill } = settingsRef.current;

      await Promise.all(
        validFiles.map(async (file, idx) => {
          const itemId = newItems[idx].id;
          let resolvedUrl = '';
          if (isHeicFile(file)) {
            try {
              const mod = await import('heic2any');
              const heic2any = mod.default;
              const converted = await heic2any({
                blob: file,
                toType: 'image/png',
              });
              const pngBlob = Array.isArray(converted) ? converted[0] : converted;
              resolvedUrl = registerUrl(URL.createObjectURL(pngBlob));
            } catch {
              // Safari often decodes HEIC natively; fall back to direct object URL
              resolvedUrl = registerUrl(URL.createObjectURL(file));
            }
          } else {
            resolvedUrl = registerUrl(URL.createObjectURL(file));
          }

          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId ? { ...it, sourceUrl: resolvedUrl, status: 'converting' } : it
            )
          );
          await convertItem(itemId, resolvedUrl, curMime, curQual, curFill);
        })
      );
    },
    [convertItem]
  );

  // Consume incoming handoff (either batch files or single image Data URL)
  useEffect(() => {
    const incomingFiles = consumeHandoff('image-converter', 'files');
    if (incomingFiles?.files && incomingFiles.files.length > 0) {
      void enqueueFiles(incomingFiles.files);
      return;
    }
    const incomingImage = consumeHandoff('image-converter', 'image');
    if (incomingImage) {
      const id = nextItemId();
      const { outputMime: curMime, quality: curQual, jpgFill: curFill } = settingsRef.current;
      const newItem: BatchItem = {
        id,
        baseName: sanitizeBaseName(incomingImage.name || 'kitbox-image'),
        sourceFormat: 'HANDOFF',
        origBytes: null,
        sourceUrl: incomingImage.data,
        width: 0,
        height: 0,
        outUrl: '',
        outBlob: null,
        outBytes: 0,
        status: 'converting',
      };
      setItems((prev) => {
        prev.filter((it) => it.isSample).forEach((it) => revokeUrl(it.outUrl));
        return [...prev.filter((it) => !it.isSample), newItem];
      });
      setActiveId(id);
      void convertItem(id, incomingImage.data, curMime, curQual, curFill);
    }
  }, [consumeHandoff, enqueueFiles, convertItem]);

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target) {
        if (!target.isSample && target.sourceUrl.startsWith('blob:')) revokeUrl(target.sourceUrl);
        revokeUrl(target.outUrl);
      }
      const next = prev.filter((it) => it.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id || '');
      }
      return next;
    });
  };

  const clearAll = () => {
    items.forEach((it) => {
      if (!it.isSample && it.sourceUrl.startsWith('blob:')) revokeUrl(it.sourceUrl);
      revokeUrl(it.outUrl);
    });
    const sample: BatchItem = {
      id: 'sample-mug',
      baseName: 'ceramic-mug',
      sourceFormat: 'JPG',
      origBytes: null,
      sourceUrl: SAMPLE_ASSETS.mug,
      isSample: true,
      width: 0,
      height: 0,
      outUrl: '',
      outBlob: null,
      outBytes: 0,
      status: 'converting',
    };
    setItems([sample]);
    setActiveId('sample-mug');
    setNotice(null);
    void convertItem('sample-mug', SAMPLE_ASSETS.mug, outputMime, quality, jpgFill);
  };

  const activeItem = items.find((it) => it.id === activeId) || items[0] || null;
  const readyItems = useMemo(() => items.filter((it) => it.status === 'ready' && it.outBlob), [items]);
  const convertingCount = useMemo(
    () => items.filter((it) => it.status === 'decoding' || it.status === 'converting').length,
    [items]
  );

  const totalStats = useMemo(() => {
    let orig = 0;
    let out = 0;
    let hasOrig = false;
    readyItems.forEach((it) => {
      out += it.outBytes;
      if (it.origBytes !== null) {
        orig += it.origBytes;
        hasOrig = true;
      }
    });
    const savedPct = hasOrig && orig > 0 ? Math.round(((orig - out) / orig) * 100) : null;
    return { orig, out, hasOrig, savedPct };
  }, [readyItems]);

  const ext = getExtension(outputMime);

  const handleDownloadZip = async () => {
    if (readyItems.length === 0 || zipping) return;
    setZipping(true);
    try {
      const JSZipModule = await import('jszip');
      const JSZip = JSZipModule.default;
      const zip = new JSZip();
      const usedNames = new Map<string, number>();

      readyItems.forEach((it) => {
        if (!it.outBlob) return;
        const rawKey = it.baseName.toLowerCase();
        const count = (usedNames.get(rawKey) || 0) + 1;
        usedNames.set(rawKey, count);
        const finalName = count === 1 ? `${it.baseName}.${ext}` : `${it.baseName}-${count}.${ext}`;
        zip.file(finalName, it.outBlob);
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kitbox-converted-${readyItems.length}-images.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Downloaded ${readyItems.length} images as ZIP`);
    } catch {
      setNotice('Could not create ZIP archive. You can still download each image individually.');
    } finally {
      setZipping(false);
    }
  };

  const handleSendTo = async (target: 'image-resizer' | 'background-remover') => {
    if (!activeItem || !activeItem.sourceUrl) return;
    try {
      const img = await loadImageElement(activeItem.sourceUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = jpgFill;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      sendToTool({
        target,
        type: 'image',
        data: canvas.toDataURL(outputMime, outputMime === 'image/png' ? undefined : quality / 100),
        name: activeItem.baseName,
      });
    } catch {
      setNotice('Could not send this image yet. Wait until conversion finishes.');
    }
  };

  const hasRealBatch = items.some((it) => !it.isSample);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Batch Image &amp; HEIC Converter
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Drop one or many HEIC, PNG, JPG, WebP, GIF, or BMP files to convert locally and download individually or as a ZIP.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            className="hidden"
            onChange={(e) => {
              void enqueueFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="glass-control inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Add Images / HEIC
          </button>

          {readyItems.length > 1 ? (
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={zipping}
              className="glass-primary-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl text-white cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {zipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
              Download All as ZIP ({readyItems.length})
            </button>
          ) : (
            <a
              href={activeItem?.outUrl || '#'}
              download={`${activeItem?.baseName || 'image'}.${ext}`}
              aria-disabled={!activeItem?.outUrl}
              className={`glass-primary-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl text-white whitespace-nowrap ${
                !activeItem?.outUrl ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <Download className="w-4 h-4" />
              Download {ext.toUpperCase()}
            </a>
          )}
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 text-sm text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl px-4 py-3">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notice"
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="glass-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <div
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void enqueueFiles(e.dataTransfer.files);
              }}
              onClick={() => {
                if (!activeItem) fileInputRef.current?.click();
              }}
              className={`rounded-xl bg-slate-100/80 dark:bg-slate-950/60 border-2 border-dashed transition-colors flex items-center justify-center min-h-[300px] sm:min-h-[340px] p-4 ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {activeItem?.status === 'decoding' ? (
                <div className="flex flex-col items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>Decoding HEIC image locally...</span>
                </div>
              ) : activeItem?.status === 'error' ? (
                <div className="flex flex-col items-center gap-2 text-sm text-rose-600 dark:text-rose-400 text-center max-w-sm">
                  <AlertCircle className="w-5 h-5" />
                  <span>{activeItem.errorMsg || 'Could not convert this image.'}</span>
                </div>
              ) : activeItem?.outUrl ? (
                <img
                  src={activeItem.outUrl}
                  alt={`Preview of ${activeItem.baseName}`}
                  className="max-w-full max-h-[400px] object-contain rounded-lg"
                />
              ) : (
                <span className="text-sm text-slate-500">Preparing preview...</span>
              )}
            </div>

            {activeItem && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                <span>
                  {activeItem.baseName} · {activeItem.sourceFormat}
                  {activeItem.width > 0 ? ` · ${activeItem.width} × ${activeItem.height} px` : ''}
                  {activeItem.origBytes !== null ? ` · ${formatBytes(activeItem.origBytes)}` : ''}
                </span>
                <span>
                  Output: {ext.toUpperCase()}
                  {activeItem.outBytes > 0 ? ` · ${formatBytes(activeItem.outBytes)}` : ''}
                </span>
              </div>
            )}
          </div>

          <div className="glass-surface rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Conversion Queue ({items.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {convertingCount > 0
                    ? `Converting ${convertingCount} file${convertingCount === 1 ? '' : 's'} locally...`
                    : totalStats.hasOrig
                      ? `Total: ${formatBytes(totalStats.orig)} → ${formatBytes(totalStats.out)}${
                          totalStats.savedPct !== null
                            ? totalStats.savedPct >= 0
                              ? ` (${totalStats.savedPct}% smaller)`
                              : ` (+${Math.abs(totalStats.savedPct)}%)`
                            : ''
                        }`
                      : 'Add multiple photos or HEIC files to batch convert them together.'}
                </p>
              </div>
              {hasRealBatch && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                >
                  Clear queue
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 max-h-[300px] overflow-y-auto pr-1">
              {items.map((item) => {
                const isSelected = activeItem?.id === item.id;
                const pct =
                  item.origBytes && item.origBytes > 0 && item.outBytes > 0
                    ? Math.round(((item.origBytes - item.outBytes) / item.origBytes) * 100)
                    : null;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveId(item.id)}
                    className={`flex items-center justify-between gap-3 py-2.5 px-2 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-50/75 dark:bg-blue-950/35'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.outUrl ? (
                          <img
                            src={item.outUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : item.status === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                        ) : (
                          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.baseName}
                          {item.isSample && (
                            <span className="ml-2 text-xs font-normal text-slate-400">Sample</span>
                          )}
                        </div>
                        <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                          {item.status === 'decoding' && 'Decoding HEIC...'}
                          {item.status === 'converting' && 'Converting...'}
                          {item.status === 'error' && (item.errorMsg || 'Failed')}
                          {item.status === 'ready' && (
                            <>
                              {item.sourceFormat} → {ext.toUpperCase()} ·{' '}
                              {item.origBytes !== null ? `${formatBytes(item.origBytes)} → ` : ''}
                              {formatBytes(item.outBytes)}
                              {pct !== null && (
                                <span
                                  className={
                                    pct >= 0
                                      ? ' text-emerald-600 dark:text-emerald-400'
                                      : ' text-amber-600 dark:text-amber-400'
                                  }
                                >
                                  {' '}
                                  ({pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.status === 'ready' && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 hidden sm:block mr-1" />
                      )}
                      {item.outUrl && (
                        <a
                          href={item.outUrl}
                          download={`${item.baseName}.${ext}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Download ${item.baseName}.${ext}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white/70 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-blue-400"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      )}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(item.id);
                          }}
                          aria-label={`Remove ${item.baseName}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 glass-surface rounded-2xl p-5 space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Convert all to</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'image/webp' as const, label: 'WebP' },
                { id: 'image/png' as const, label: 'PNG' },
                { id: 'image/jpeg' as const, label: 'JPG' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOutputMime(opt.id)}
                  className={`py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
                    outputMime === opt.id
                      ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {outputMime !== 'image/png' && (
            <div className="space-y-1.5 border-t border-slate-200/70 dark:border-slate-800 pt-4">
              <div className="flex justify-between text-sm">
                <label htmlFor="conv-quality" className="font-medium text-slate-700 dark:text-slate-300">
                  Quality
                </label>
                <span className="font-mono tabular-nums text-slate-500">{quality}%</span>
              </div>
              <input
                id="conv-quality"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          )}

          {outputMime === 'image/jpeg' && (
            <div className="space-y-2 border-t border-slate-200/70 dark:border-slate-800 pt-4">
              <label htmlFor="conv-fill" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Transparency Backdrop
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="conv-fill"
                  type="color"
                  value={jpgFill}
                  onChange={(e) => setJpgFill(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{jpgFill.toUpperCase()}</span>
              </div>
            </div>
          )}

          <div className="space-y-2 border-t border-slate-200/70 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              disabled={readyItems.length === 0 || zipping}
              className="w-full glass-control inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-slate-100 cursor-pointer disabled:opacity-50"
            >
              {zipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
              Download All as ZIP ({readyItems.length})
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All conversions and ZIP packaging run locally in your browser—nothing is uploaded.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-200/70 dark:border-slate-800 pt-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Continue editing active image
            </div>
            <button
              type="button"
              onClick={() => void handleSendTo('image-resizer')}
              disabled={!activeItem?.sourceUrl}
              className="w-full glass-control inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              <span>Send to Image Resizer</span>
              <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
            <button
              type="button"
              onClick={() => void handleSendTo('background-remover')}
              disabled={!activeItem?.sourceUrl}
              className="w-full glass-control inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              <span>Send to Background Remover</span>
              <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
