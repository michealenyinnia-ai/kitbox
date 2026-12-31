import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, RotateCw, FileDown, Download, Trash2, ArrowRight } from 'lucide-react';
import { SAMPLE_ASSETS } from '../../data/tools';
import { useToolHandoff } from '../../context/ToolHandoffContext';

type ScanFilter = 'bw' | 'grayscale' | 'enhanced' | 'original';

export function DocumentScanner() {
  const { sendToTool } = useToolHandoff();
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_ASSETS.receipt);
  const [filter, setFilter] = useState<ScanFilter>('bw');
  const [rotation, setRotation] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(135);
  const [brightness, setBrightness] = useState<number>(108);
  const [pages, setPages] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 1000;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const rotated = rotation % 180 !== 0;

      canvas.width = rotated ? h : w;
      canvas.height = rotated ? w : h;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.filter =
        filter === 'original'
          ? 'none'
          : `brightness(${brightness}%) contrast(${contrast}%) ${
              filter === 'grayscale' || filter === 'bw' ? 'grayscale(100%)' : 'saturate(115%)'
            }`;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();

      if (filter === 'bw') {
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = frame.data;
        for (let i = 0; i < data.length; i += 4) {
          const lum = data[i];
          const val = lum > 152 ? 255 : lum < 92 ? 15 : lum;
          data[i] = val;
          data[i + 1] = val;
          data[i + 2] = val;
        }
        ctx.putImageData(frame, 0, 0);
      }
    };
    img.src = imageSrc;
  }, [imageSrc, filter, rotation, contrast, brightness]);

  const handleUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setImageSrc((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
    setRotation(0);
  };

  const handleAddPage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setPages((prev) => [...prev, canvas.toDataURL('image/jpeg', 0.88)]);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'scanned-document.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleExportPdf = () => {
    const exportList = pages.length > 0 ? pages : canvasRef.current ? [canvasRef.current.toDataURL('image/jpeg', 0.9)] : [];
    if (exportList.length === 0) return;

    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 28;

    exportList.forEach((dataUrl, idx) => {
      if (idx > 0) pdf.addPage();
      const props = pdf.getImageProperties(dataUrl);
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const ratio = Math.min(maxW / props.width, maxH / props.height);
      const w = props.width * ratio;
      const h = props.height * ratio;
      pdf.addImage(dataUrl, 'JPEG', (pageW - w) / 2, (pageH - h) / 2, w, h);
    });

    pdf.save('kitbox-scan.pdf');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Document Scanner
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Clean up receipts and paper pages with scan filters, rotate, and export single or multi-page PDFs.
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
            Upload / Capture
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            Export PDF {pages.length > 0 ? `(${pages.length})` : ''}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 flex items-center justify-center min-h-[420px]">
          <canvas
            ref={canvasRef}
            aria-label="Scanned document preview"
            className="max-w-full max-h-[540px] w-auto h-auto rounded-lg shadow-md bg-white"
          />
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Scan Filter</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'bw' as const, label: 'Crisp B&W' },
                { id: 'grayscale' as const, label: 'Grayscale' },
                { id: 'enhanced' as const, label: 'Color Enhance' },
                { id: 'original' as const, label: 'Original' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`py-2 px-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    filter === opt.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="doc-contrast" className="font-medium text-slate-700 dark:text-slate-300">
                  Contrast
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-500">{contrast}%</span>
              </div>
              <input
                id="doc-contrast"
                type="range"
                min={70}
                max={200}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="doc-brightness" className="font-medium text-slate-700 dark:text-slate-300">
                  Brightness
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-500">{brightness}%</span>
              </div>
              <input
                id="doc-brightness"
                type="range"
                min={70}
                max={150}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              Rotate 90°
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save PNG
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              sendToTool({
                target: 'ocr-scanner',
                type: 'image',
                data: canvas.toDataURL('image/png'),
                name: 'scanned-document',
              });
            }}
            className="w-full inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-950/70 cursor-pointer"
          >
            <span>Extract Text in OCR Scanner</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                PDF Pages ({pages.length})
              </span>
              <button
                type="button"
                onClick={handleAddPage}
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                + Add current
              </button>
            </div>
            {pages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {pages.map((src, i) => (
                  <div key={i} className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                    <img src={src} alt={`Scanned page ${i + 1}`} className="w-full h-20 object-cover" />
                    <button
                      type="button"
                      onClick={() => setPages((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label={`Remove page ${i + 1}`}
                      className="absolute top-1 right-1 p-1 rounded bg-slate-900/75 text-white opacity-90 hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
