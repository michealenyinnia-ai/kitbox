import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Download,
  RotateCcw,
  Eraser,
  Brush,
  Pipette,
  SplitSquareHorizontal,
  MousePointerClick,
  Undo2,
  ArrowRight,
} from 'lucide-react';
import { SAMPLE_ASSETS } from '../../data/tools';
import { useToolHandoff } from '../../context/ToolHandoffContext';
import {
  computeRemovedAlphaMask,
  applyAlphaMaskToImageData,
  type RemovalMode,
  type RgbColor,
  type SeedPoint,
} from '../../utils/backgroundRemoval';
import { formatBytes } from '../../utils/calculations';

type InteractionTool = 'compare' | 'pick-hole' | 'eyedropper' | 'erase' | 'restore';
type BackdropPreset =
  | 'transparent'
  | 'white'
  | 'slate'
  | 'sky'
  | 'studio-gray'
  | 'gradient-ocean'
  | 'gradient-warm'
  | 'custom';

interface SampleItem {
  id: string;
  label: string;
  src: string;
  defaultTolerance: number;
  defaultFeather: number;
  defaultMode: RemovalMode;
}

const SAMPLES: SampleItem[] = [
  {
    id: 'headphones',
    label: 'Headphones',
    src: SAMPLE_ASSETS.headphones,
    defaultTolerance: 22,
    defaultFeather: 8,
    defaultMode: 'edge',
  },
  {
    id: 'sneaker',
    label: 'Sneaker',
    src: SAMPLE_ASSETS.sneaker,
    defaultTolerance: 6,
    defaultFeather: 2,
    defaultMode: 'edge',
  },
  {
    id: 'mug',
    label: 'Ceramic Mug',
    src: SAMPLE_ASSETS.mug,
    defaultTolerance: 10,
    defaultFeather: 4,
    defaultMode: 'global',
  },
];

const BACKDROPS: { id: BackdropPreset; label: string; style: string; exportFill?: string | [string, string] }[] = [
  { id: 'transparent', label: 'Transparent', style: 'checkerboard' },
  { id: 'white', label: 'White', style: 'bg-white', exportFill: '#FFFFFF' },
  { id: 'slate', label: 'Slate', style: 'bg-slate-900', exportFill: '#0F172A' },
  { id: 'sky', label: 'Soft Sky', style: 'bg-sky-200', exportFill: '#BAE6FD' },
  { id: 'studio-gray', label: 'Studio Gray', style: 'bg-stone-200', exportFill: '#E7E5E4' },
  {
    id: 'gradient-ocean',
    label: 'Ocean',
    style: 'bg-gradient-to-br from-blue-600 to-cyan-400',
    exportFill: ['#2563EB', '#22D3EE'],
  },
  {
    id: 'gradient-warm',
    label: 'Warm',
    style: 'bg-gradient-to-br from-amber-200 to-rose-300',
    exportFill: ['#FDE68A', '#FDA4AF'],
  },
];

const MAX_DIMENSION = 960;

export function BackgroundRemover() {
  const { consumeHandoff, sendToTool } = useToolHandoff();
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_ASSETS.headphones);
  const [imageName, setImageName] = useState<string>('headphones');
  const [originalSizeBytes, setOriginalSizeBytes] = useState<number | null>(null);
  const [dimensions, setDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [mode, setMode] = useState<RemovalMode>('edge');
  const [tolerance, setTolerance] = useState<number>(22);
  const [feather, setFeather] = useState<number>(8);
  const [smoothEdges, setSmoothEdges] = useState<boolean>(true);
  const [targetColor, setTargetColor] = useState<RgbColor | null>(null);
  const [detectedColor, setDetectedColor] = useState<RgbColor>({ r: 186, g: 230, b: 253 });
  const [extraSeeds, setExtraSeeds] = useState<SeedPoint[]>([]);
  const [removedPercent, setRemovedPercent] = useState<number>(0);

  const [activeTool, setActiveTool] = useState<InteractionTool>('compare');
  const [brushSize, setBrushSize] = useState<number>(26);
  const [comparePos, setComparePos] = useState<number>(55);
  const [backdrop, setBackdrop] = useState<BackdropPreset>('transparent');
  const [customColor, setCustomColor] = useState<string>('#E0E7FF');
  const [brushVersion, setBrushVersion] = useState<number>(0);
  const [hasUndo, setHasUndo] = useState<boolean>(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const origCanvasRef = useRef<HTMLCanvasElement>(null);
  const outCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImageDataRef = useRef<ImageData | null>(null);
  const alphaMaskRef = useRef<Uint8Array | null>(null);
  const brushOverrideRef = useRef<Float32Array | null>(null);
  const brushUndoRef = useRef<Float32Array | null>(null);
  const isPointerDownRef = useRef(false);
  const isComparingRef = useRef(false);

  useEffect(() => {
    const incoming = consumeHandoff('background-remover', 'image');
    if (incoming) {
      setImageSrc(incoming.data);
      setImageName(incoming.name || 'image');
      setOriginalSizeBytes(null);
      setTolerance(18);
      setFeather(6);
      setMode('edge');
    }
  }, [consumeHandoff]);

  // Load image into working offscreen buffers
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      const origCanvas = origCanvasRef.current;
      if (!origCanvas) return;
      origCanvas.width = w;
      origCanvas.height = h;
      const ctx = origCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      sourceImageDataRef.current = imageData;
      brushOverrideRef.current = new Float32Array(w * h).fill(-1);
      brushUndoRef.current = null;
      setHasUndo(false);
      setDimensions({ w, h });
      setExtraSeeds([]);
      setTargetColor(null);
      setBrushVersion((v) => v + 1);
      setLoading(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoading(false);
      setLoadError('Could not load this image. Please try another PNG, JPG, or WebP file.');
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  // Recompute alpha mask whenever removal settings change
  useEffect(() => {
    const src = sourceImageDataRef.current;
    const outCanvas = outCanvasRef.current;
    if (!src || !outCanvas || dimensions.w === 0) return;

    const { alphaMask, detectedColor: detected, removedPercent: pct } = computeRemovedAlphaMask(
      src.data,
      src.width,
      src.height,
      {
        mode,
        targetColor,
        tolerance,
        feather,
        smoothEdges,
        extraSeeds,
      }
    );

    alphaMaskRef.current = alphaMask;
    setDetectedColor(detected);
    setRemovedPercent(pct);

    outCanvas.width = src.width;
    outCanvas.height = src.height;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;
    const composited = applyAlphaMaskToImageData(src.data, alphaMask, brushOverrideRef.current);
    ctx.putImageData(new ImageData(composited, src.width, src.height), 0, 0);
  }, [dimensions, mode, tolerance, feather, smoothEdges, targetColor, extraSeeds]);

  // Repaint only brush edits without recomputing flood-fill
  useEffect(() => {
    if (brushVersion === 0) return;
    const src = sourceImageDataRef.current;
    const mask = alphaMaskRef.current;
    const outCanvas = outCanvasRef.current;
    if (!src || !mask || !outCanvas) return;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;
    const composited = applyAlphaMaskToImageData(src.data, mask, brushOverrideRef.current);
    ctx.putImageData(new ImageData(composited, src.width, src.height), 0, 0);
  }, [brushVersion]);

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLoadError('Please upload an image file (PNG, JPG, or WebP).');
      return;
    }
    setOriginalSizeBytes(file.size);
    setImageName(file.name.replace(/\.[^/.]+$/, '') || 'cutout');
    const url = URL.createObjectURL(file);
    setImageSrc((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
    setTolerance(18);
    setFeather(6);
    setMode('edge');
  }, []);

  // Allow pasting screenshots or copied images directly with Ctrl+V / Cmd+V
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            handleFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFile]);

  const handleSelectSample = (sample: SampleItem) => {
    setImageSrc((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return sample.src;
    });
    setImageName(sample.id);
    setOriginalSizeBytes(null);
    setTolerance(sample.defaultTolerance);
    setFeather(sample.defaultFeather);
    setMode(sample.defaultMode);
  };

  const getNormalizedCoords = (clientX: number, clientY: number): SeedPoint | null => {
    const outCanvas = outCanvasRef.current;
    if (!outCanvas) return null;
    const rect = outCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    return { x, y };
  };

  const paintBrushAt = (norm: SeedPoint, paintAlpha: number) => {
    const src = sourceImageDataRef.current;
    const override = brushOverrideRef.current;
    const outCanvas = outCanvasRef.current;
    if (!src || !override || !outCanvas) return;

    const cx = norm.x * src.width;
    const cy = norm.y * src.height;
    const radius = brushSize * (src.width / 520);
    const rSq = radius * radius;
    const minX = Math.max(0, Math.floor(cx - radius));
    const maxX = Math.min(src.width - 1, Math.ceil(cx + radius));
    const minY = Math.max(0, Math.floor(cy - radius));
    const maxY = Math.min(src.height - 1, Math.ceil(cy + radius));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= rSq) {
          override[y * src.width + x] = paintAlpha;
        }
      }
    }

    const mask = alphaMaskRef.current;
    if (!mask) return;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;
    const composited = applyAlphaMaskToImageData(src.data, mask, override);
    ctx.putImageData(new ImageData(composited, src.width, src.height), 0, 0);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (loading || loadError) return;
    const norm = getNormalizedCoords(e.clientX, e.clientY);
    if (!norm) return;

    if (activeTool === 'compare') {
      isComparingRef.current = true;
      setComparePos(Math.round(norm.x * 100));
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (activeTool === 'eyedropper') {
      const src = sourceImageDataRef.current;
      if (!src) return;
      const px = Math.min(src.width - 1, Math.round(norm.x * (src.width - 1)));
      const py = Math.min(src.height - 1, Math.round(norm.y * (src.height - 1)));
      const idx = (py * src.width + px) * 4;
      setTargetColor({ r: src.data[idx], g: src.data[idx + 1], b: src.data[idx + 2] });
      return;
    }

    if (activeTool === 'pick-hole') {
      setExtraSeeds((prev) => [...prev, norm]);
      return;
    }

    if (activeTool === 'erase' || activeTool === 'restore') {
      if (brushOverrideRef.current) {
        brushUndoRef.current = new Float32Array(brushOverrideRef.current);
        setHasUndo(true);
      }
      isPointerDownRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      paintBrushAt(norm, activeTool === 'erase' ? 0 : 255);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeTool === 'compare' && isComparingRef.current) {
      const norm = getNormalizedCoords(e.clientX, e.clientY);
      if (norm) setComparePos(Math.round(norm.x * 100));
      return;
    }
    if ((activeTool === 'erase' || activeTool === 'restore') && isPointerDownRef.current) {
      const norm = getNormalizedCoords(e.clientX, e.clientY);
      if (norm) paintBrushAt(norm, activeTool === 'erase' ? 0 : 255);
    }
  };

  const handleStagePointerUp = () => {
    isComparingRef.current = false;
    isPointerDownRef.current = false;
  };

  const handleUndoBrush = () => {
    if (!brushUndoRef.current) return;
    brushOverrideRef.current = brushUndoRef.current;
    brushUndoRef.current = null;
    setHasUndo(false);
    setBrushVersion((v) => v + 1);
  };

  const handleResetAll = () => {
    setTargetColor(null);
    setExtraSeeds([]);
    if (sourceImageDataRef.current) {
      brushOverrideRef.current = new Float32Array(sourceImageDataRef.current.width * sourceImageDataRef.current.height).fill(-1);
    }
    brushUndoRef.current = null;
    setHasUndo(false);
    const sample = SAMPLES.find((s) => s.id === imageName);
    setTolerance(sample?.defaultTolerance ?? 18);
    setFeather(sample?.defaultFeather ?? 6);
    setMode(sample?.defaultMode ?? 'edge');
    setSmoothEdges(true);
    setBackdrop('transparent');
    setBrushVersion((v) => v + 1);
  };

  const handleExport = (format: 'png' | 'webp') => {
    const outCanvas = outCanvasRef.current;
    if (!outCanvas || dimensions.w === 0) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = outCanvas.width;
    exportCanvas.height = outCanvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    if (backdrop === 'custom') {
      ctx.fillStyle = customColor;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    } else {
      const preset = BACKDROPS.find((b) => b.id === backdrop);
      if (preset?.exportFill) {
        if (Array.isArray(preset.exportFill)) {
          const grad = ctx.createLinearGradient(0, 0, exportCanvas.width, exportCanvas.height);
          grad.addColorStop(0, preset.exportFill[0]);
          grad.addColorStop(1, preset.exportFill[1]);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = preset.exportFill;
        }
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      }
    }

    ctx.drawImage(outCanvas, 0, 0);
    const mime = format === 'webp' ? 'image/webp' : 'image/png';
    const dataUrl = exportCanvas.toDataURL(mime, format === 'webp' ? 0.94 : undefined);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${imageName}-no-bg.${format}`;
    link.click();
  };

  const handleSendCutoutTo = (target: 'image-resizer' | 'image-converter') => {
    const outCanvas = outCanvasRef.current;
    if (!outCanvas || dimensions.w === 0) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = outCanvas.width;
    exportCanvas.height = outCanvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;
    if (backdrop === 'custom') {
      ctx.fillStyle = customColor;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    } else {
      const preset = BACKDROPS.find((b) => b.id === backdrop);
      if (preset?.exportFill) {
        if (Array.isArray(preset.exportFill)) {
          const grad = ctx.createLinearGradient(0, 0, exportCanvas.width, exportCanvas.height);
          grad.addColorStop(0, preset.exportFill[0]);
          grad.addColorStop(1, preset.exportFill[1]);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = preset.exportFill;
        }
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      }
    }
    ctx.drawImage(outCanvas, 0, 0);
    sendToTool({
      target,
      type: 'image',
      data: exportCanvas.toDataURL('image/png'),
      name: `${imageName}-no-bg`,
    });
  };

  const activeBackdropObj = BACKDROPS.find((b) => b.id === backdrop);
  const detectedHex = `#${[detectedColor.r, detectedColor.g, detectedColor.b]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Image Background Remover
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Processed privately in your browser. Nothing is uploaded to a server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Upload Photo
          </button>
          <button
            type="button"
            onClick={() => handleExport('png')}
            disabled={loading || Boolean(loadError)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>
        </div>
      </div>

      {/* Interactive Tool Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
        <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Editing tools">
          {[
            { id: 'compare' as const, label: 'Compare', icon: SplitSquareHorizontal },
            { id: 'pick-hole' as const, label: 'Remove Hole', icon: MousePointerClick },
            { id: 'eyedropper' as const, label: 'Pick Color', icon: Pipette },
            { id: 'erase' as const, label: 'Erase Brush', icon: Eraser },
            { id: 'restore' as const, label: 'Restore Brush', icon: Brush },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tool.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasUndo && (
            <button
              type="button"
              onClick={handleUndoBrush}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="w-4 h-4" />
              Undo Brush
            </button>
          )}
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Canvas Stage */}
        <div className="xl:col-span-8 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`relative rounded-xl border overflow-hidden transition-colors ${
              isDraggingFile
                ? 'border-blue-500 ring-2 ring-blue-500/30'
                : 'border-slate-200 dark:border-slate-800'
            } bg-white dark:bg-slate-900`}
          >
            {loadError ? (
              <div className="h-[420px] flex flex-col items-center justify-center p-8 text-center space-y-3">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{loadError}</p>
                <button
                  type="button"
                  onClick={() => handleSelectSample(SAMPLES[0])}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  Load sample photo
                </button>
              </div>
            ) : (
              <div
                ref={stageRef}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onPointerCancel={handleStagePointerUp}
                data-testid="bg-remover-stage"
                className={`relative select-none touch-none min-h-[340px] sm:min-h-[440px] flex items-center justify-center p-4 sm:p-6 bg-slate-100 dark:bg-slate-950 ${
                  activeTool === 'compare'
                    ? 'cursor-ew-resize'
                    : activeTool === 'eyedropper' || activeTool === 'pick-hole'
                      ? 'cursor-crosshair'
                      : 'cursor-cell'
                }`}
              >
                {loading && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 dark:bg-slate-900/75 text-sm font-medium text-slate-600 dark:text-slate-300">
                    Preparing image...
                  </div>
                )}

                <div
                  className={`relative max-w-full flex items-center justify-center rounded-lg overflow-hidden shadow-sm border border-slate-200/80 dark:border-slate-800 ${
                    backdrop === 'custom' ? '' : activeBackdropObj?.style ?? 'checkerboard'
                  }`}
                  style={backdrop === 'custom' ? { backgroundColor: customColor } : undefined}
                >
                  {/* Processed Cutout Layer */}
                  <canvas
                    ref={outCanvasRef}
                    aria-label="Image with background removed"
                    className="block max-w-full max-h-[480px] w-auto h-auto"
                  />

                  {/* Original Layer clipped for Before/After comparison */}
                  <canvas
                    ref={origCanvasRef}
                    aria-hidden="true"
                    className={`pointer-events-none max-w-full max-h-[480px] w-auto h-auto ${
                      activeTool === 'compare' ? 'absolute inset-0' : 'hidden'
                    }`}
                    style={
                      activeTool === 'compare'
                        ? { clipPath: `inset(0 ${100 - comparePos}% 0 0)` }
                        : undefined
                    }
                  />

                  {/* Split divider line */}
                  {activeTool === 'compare' && !loading && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.28)]"
                      style={{ left: `${comparePos}%` }}
                    >
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-slate-800 border border-slate-300 shadow-md flex items-center justify-center text-xs font-bold">
                        ↔
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Metadata strip below stage */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 tabular-nums">
                <span>{dimensions.w > 0 ? `${dimensions.w} × ${dimensions.h} px` : '—'}</span>
                <span aria-hidden="true">·</span>
                <span>{removedPercent}% background removed</span>
                {originalSizeBytes !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Original {formatBytes(originalSizeBytes)}</span>
                  </>
                )}
              </div>
              <span>
                {activeTool === 'compare' && 'Drag horizontally to compare original & cutout'}
                {activeTool === 'pick-hole' && 'Click inside enclosed gaps (like a mug handle) to remove them'}
                {activeTool === 'eyedropper' && 'Click the background color you want removed'}
                {activeTool === 'erase' && 'Drag over areas to erase them'}
                {activeTool === 'restore' && 'Drag over erased areas to restore them'}
              </span>
            </div>
          </div>

          {/* Sample Photo Picker */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Try a sample photo, drop an image above, or press Ctrl/Cmd+V to paste
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SAMPLES.map((sample) => {
                const isSelected = imageName === sample.id && !imageSrc.startsWith('blob:');
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`group flex items-center gap-3 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={sample.src}
                      alt={`${sample.label} sample photo`}
                      referrerPolicy="no-referrer"
                      className="w-12 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {sample.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6">
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Removal mode
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('edge')}
                className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'edge'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Smart Edges
              </button>
              <button
                type="button"
                onClick={() => setMode('global')}
                className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'global'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                All Matching
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'edge'
                ? 'Flood-fills from outer borders so matching colors inside your subject stay safe.'
                : 'Removes matching background color everywhere—ideal for enclosed gaps and logos.'}
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Target Color</span>
              <div className="flex items-center gap-2">
                <span
                  className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 inline-block"
                  style={{ backgroundColor: detectedHex }}
                />
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {targetColor ? detectedHex : `Auto · ${detectedHex}`}
                </span>
                {targetColor && (
                  <button
                    type="button"
                    onClick={() => setTargetColor(null)}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Auto
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="bg-tolerance" className="font-medium text-slate-700 dark:text-slate-300">
                  Color Tolerance
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  {tolerance}
                </span>
              </div>
              <input
                id="bg-tolerance"
                type="range"
                min={2}
                max={65}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="bg-feather" className="font-medium text-slate-700 dark:text-slate-300">
                  Edge Feathering
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  {feather}
                </span>
              </div>
              <input
                id="bg-feather"
                type="range"
                min={0}
                max={24}
                value={feather}
                onChange={(e) => setFeather(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {(activeTool === 'erase' || activeTool === 'restore') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="bg-brush-size" className="font-medium text-slate-700 dark:text-slate-300">
                    Brush Size
                  </label>
                  <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {brushSize} px
                  </span>
                </div>
                <input
                  id="bg-brush-size"
                  type="range"
                  min={6}
                  max={72}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            )}

            <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Smooth cutout edges
              </span>
              <input
                type="checkbox"
                checked={smoothEdges}
                onChange={(e) => setSmoothEdges(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            {extraSeeds.length > 0 && (
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
                <span>{extraSeeds.length} hole seed{extraSeeds.length === 1 ? '' : 's'} added</span>
                <button
                  type="button"
                  onClick={() => setExtraSeeds([])}
                  className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
                >
                  Clear seeds
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              New Background
            </div>
            <div className="grid grid-cols-4 gap-2">
              {BACKDROPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBackdrop(item.id)}
                  aria-label={`${item.label} background`}
                  title={item.label}
                  className={`h-10 rounded-lg border transition-all cursor-pointer ${item.style} ${
                    backdrop === item.id
                      ? 'border-blue-600 ring-2 ring-blue-500/40'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                />
              ))}
              <label
                title="Custom color"
                className={`h-10 rounded-lg border flex items-center justify-center cursor-pointer overflow-hidden ${
                  backdrop === 'custom'
                    ? 'border-blue-600 ring-2 ring-blue-500/40'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: customColor }}
              >
                <span className="sr-only">Custom background color</span>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setBackdrop('custom');
                  }}
                  className="opacity-0 w-full h-full cursor-pointer"
                />
              </label>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Selected: {backdrop === 'custom' ? customColor.toUpperCase() : activeBackdropObj?.label}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 dark:border-slate-800 pt-5">
            <button
              type="button"
              onClick={() => handleExport('png')}
              disabled={loading || Boolean(loadError)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport('webp')}
              disabled={loading || Boolean(loadError)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save WebP
            </button>
          </div>

          <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Continue editing
            </div>
            <button
              type="button"
              onClick={() => handleSendCutoutTo('image-resizer')}
              disabled={loading || Boolean(loadError)}
              className="w-full inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <span>Send to Image Resizer</span>
              <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
            <button
              type="button"
              onClick={() => handleSendCutoutTo('image-converter')}
              disabled={loading || Boolean(loadError)}
              className="w-full inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <span>Send to Format Converter</span>
              <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
