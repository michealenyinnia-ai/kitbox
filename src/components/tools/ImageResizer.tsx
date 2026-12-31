import { useState, useRef, useEffect } from 'react';
import { Upload, Download, Lock, Unlock, ArrowRight } from 'lucide-react';
import { SAMPLE_ASSETS } from '../../data/tools';
import { formatBytes } from '../../utils/calculations';
import { useToolHandoff } from '../../context/ToolHandoffContext';

type ExportFormat = 'image/webp' | 'image/jpeg' | 'image/png';

export function ImageResizer() {
  const { consumeHandoff, sendToTool } = useToolHandoff();
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_ASSETS.sneaker);
  const [fileName, setFileName] = useState<string>('sneaker');
  const [origW, setOrigW] = useState<number>(0);
  const [origH, setOrigH] = useState<number>(0);
  const [origBytes, setOrigBytes] = useState<number | null>(null);
  const [targetW, setTargetW] = useState<number>(800);
  const [targetH, setTargetH] = useState<number>(600);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [quality, setQuality] = useState<number>(82);
  const [format, setFormat] = useState<ExportFormat>('image/webp');
  const [outBytes, setOutBytes] = useState<number>(0);
  const [outUrl, setOutUrl] = useState<string>('');
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const incoming = consumeHandoff('image-resizer', 'image');
    if (incoming) {
      setImageSrc(incoming.data);
      setFileName(incoming.name || 'image');
      setOrigBytes(null);
    }
  }, [consumeHandoff]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setTargetW(Math.min(800, img.naturalWidth));
      setTargetH(Math.round((Math.min(800, img.naturalWidth) / img.naturalWidth) * img.naturalHeight));
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || targetW <= 0 || targetH <= 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, targetW, targetH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setOutBytes(blob.size);
        const url = URL.createObjectURL(blob);
        setOutUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      },
      format,
      format === 'image/png' ? undefined : quality / 100
    );
  }, [targetW, targetH, quality, format, origW]);

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    setOrigBytes(file.size);
    setFileName(file.name.replace(/\.[^/.]+$/, '') || 'image');
    const url = URL.createObjectURL(file);
    setImageSrc((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleWidthChange = (val: number) => {
    const w = Math.max(16, Math.min(4096, Math.round(val) || 16));
    setTargetW(w);
    if (lockAspect && origW > 0) {
      setTargetH(Math.max(16, Math.round((w / origW) * origH)));
    }
  };

  const handleHeightChange = (val: number) => {
    const h = Math.max(16, Math.min(4096, Math.round(val) || 16));
    setTargetH(h);
    if (lockAspect && origH > 0) {
      setTargetW(Math.max(16, Math.round((h / origH) * origW)));
    }
  };

  const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Image Resizer & Compressor
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Resize dimensions with aspect lock and optimize photos to WebP, JPEG, or PNG locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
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
          <a
            href={outUrl || '#'}
            download={`${fileName}-${targetW}x${targetH}.${ext}`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download {ext.toUpperCase()}
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="rounded-lg bg-slate-100 dark:bg-slate-950 flex items-center justify-center min-h-[340px] p-4">
            {outUrl ? (
              <img
                src={outUrl}
                alt="Resized and compressed preview"
                className="max-w-full max-h-[420px] object-contain rounded"
              />
            ) : (
              <span className="text-sm text-slate-500">Generating preview...</span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
            <span>Original: {origW} × {origH} px {origBytes ? `· ${formatBytes(origBytes)}` : ''}</span>
            <span>Output: {targetW} × {targetH} px · {formatBytes(outBytes)}</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Dimensions</span>
              <button
                type="button"
                onClick={() => setLockAspect((l) => !l)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 cursor-pointer"
              >
                {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {lockAspect ? 'Aspect locked' : 'Freeform'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="res-w" className="text-xs text-slate-500 dark:text-slate-400">Width (px)</label>
                <input
                  id="res-w"
                  type="number"
                  min={16}
                  max={4096}
                  value={targetW}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="res-h" className="text-xs text-slate-500 dark:text-slate-400">Height (px)</label>
                <input
                  id="res-h"
                  type="number"
                  min={16}
                  max={4096}
                  value={targetH}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Format</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'image/webp' as const, label: 'WebP' },
                { id: 'image/jpeg' as const, label: 'JPEG' },
                { id: 'image/png' as const, label: 'PNG' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormat(opt.id)}
                  className={`py-2 text-sm font-medium rounded-lg border cursor-pointer ${
                    format === opt.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {format !== 'image/png' && (
            <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between text-sm">
                <label htmlFor="res-quality" className="font-medium text-slate-700 dark:text-slate-300">
                  Quality
                </label>
                <span className="font-mono tabular-nums text-slate-500">{quality}%</span>
              </div>
              <input
                id="res-quality"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const img = imgRef.current;
              if (!img) return;
              const canvas = document.createElement('canvas');
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d');
              if (!ctx) return;
              ctx.drawImage(img, 0, 0, targetW, targetH);
              sendToTool({
                target: 'image-converter',
                type: 'image',
                data: canvas.toDataURL('image/png'),
                name: `${fileName}-${targetW}x${targetH}`,
              });
            }}
            className="w-full inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <span>Send to Format Converter</span>
            <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
