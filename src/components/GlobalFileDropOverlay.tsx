import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Maximize2,
  ScanLine,
  Scissors,
  Type,
  Upload,
  X,
} from 'lucide-react';
import type { ToolId } from '../data/tools';
import { useToolHandoff } from '../context/ToolHandoffContext';
import type { ActiveView } from './Sidebar';

const SELF_DROPZONE_TOOLS = new Set<string>([
  'pdf-tools',
  'image-converter',
  'background-remover',
  'image-resizer',
  'document-scanner',
  'ocr-scanner',
]);

function isHeic(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    lower.endsWith('.heic') ||
    lower.endsWith('.heif')
  );
}

function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function isStandardImage(file: File): boolean {
  return file.type.startsWith('image/') && !isHeic(file);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function hasFileTransfer(event: DragEvent): boolean {
  const types = event.dataTransfer?.types;
  if (!types) return false;
  return Array.from(types).includes('Files');
}

interface GlobalFileDropOverlayProps {
  activeView: ActiveView;
}

export function GlobalFileDropOverlay({ activeView }: GlobalFileDropOverlayProps) {
  const { sendToTool } = useToolHandoff();
  const [dragging, setDragging] = useState(false);
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [routing, setRouting] = useState(false);
  const dragDepthRef = useRef(0);

  const disabledForView = SELF_DROPZONE_TOOLS.has(activeView);

  const closePicker = useCallback(() => {
    setPendingImage(null);
    setRouting(false);
  }, []);

  useEffect(() => {
    if (disabledForView) {
      dragDepthRef.current = 0;
      setDragging(false);
      return;
    }

    const onDragEnter = (event: DragEvent) => {
      if (!hasFileTransfer(event)) return;
      event.preventDefault();
      dragDepthRef.current += 1;
      setDragging(true);
    };

    const onDragOver = (event: DragEvent) => {
      if (!hasFileTransfer(event)) return;
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy';
      }
    };

    const onDragLeave = (event: DragEvent) => {
      if (!hasFileTransfer(event)) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setDragging(false);
      }
    };

    const onDrop = (event: DragEvent) => {
      if (!hasFileTransfer(event)) return;
      event.preventDefault();
      dragDepthRef.current = 0;
      setDragging(false);

      const files = Array.from(event.dataTransfer?.files || []);
      if (files.length === 0) return;

      const pdfs = files.filter(isPdf);
      if (pdfs.length > 0 && pdfs.length === files.length) {
        sendToTool({
          target: 'pdf-tools',
          type: 'files',
          data: '',
          files: pdfs,
          name: pdfs[0].name,
        });
        return;
      }

      const heics = files.filter(isHeic);
      const images = files.filter((f) => isHeic(f) || f.type.startsWith('image/'));

      if (images.length > 1 || heics.length > 0) {
        sendToTool({
          target: 'image-converter',
          type: 'files',
          data: '',
          files: images,
          name: images[0].name,
        });
        return;
      }

      if (images.length === 1 && isStandardImage(images[0])) {
        setPendingImage(images[0]);
        return;
      }

      // Mixed drop containing PDFs
      if (pdfs.length > 0) {
        sendToTool({
          target: 'pdf-tools',
          type: 'files',
          data: '',
          files: pdfs,
          name: pdfs[0].name,
        });
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dragDepthRef.current = 0;
        setDragging(false);
        setPendingImage(null);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [disabledForView, sendToTool]);

  const handleRouteSingleImage = async (target: ToolId) => {
    if (!pendingImage || routing) return;
    setRouting(true);
    try {
      if (target === 'image-converter') {
        sendToTool({
          target,
          type: 'files',
          data: '',
          files: [pendingImage],
          name: pendingImage.name,
        });
      } else {
        const dataUrl = await fileToDataUrl(pendingImage);
        sendToTool({
          target,
          type: 'image',
          data: dataUrl,
          name: pendingImage.name.replace(/\.[^/.]+$/, '') || 'dropped-image',
        });
      }
      closePicker();
    } catch {
      setRouting(false);
    }
  };

  if (dragging) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/35 backdrop-blur-md pointer-events-none kb-backdrop-enter"
        aria-live="polite"
      >
        <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center space-y-4 border-2 border-dashed border-blue-500/80 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Upload className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Drop files to launch a tool
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              PDFs open in Merge &amp; Split. HEIC or multiple photos open in Batch Converter. Single images let you pick a studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/60 dark:bg-slate-800/70">
              <FileText className="w-3.5 h-3.5" />
              .pdf
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/60 dark:bg-slate-800/70">
              <ImageIcon className="w-3.5 h-3.5" />
              .heic · .png · .jpg · .webp
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (pendingImage) {
    const destinations: Array<{
      id: ToolId;
      label: string;
      hint: string;
      icon: typeof Scissors;
    }> = [
      { id: 'background-remover', label: 'Background Remover', hint: 'Erase backdrop cleanly', icon: Scissors },
      { id: 'image-resizer', label: 'Image Resizer', hint: 'Resize, crop & compress', icon: Maximize2 },
      { id: 'image-converter', label: 'Image Converter', hint: 'Convert to WebP, PNG, or JPG', icon: ImageIcon },
      { id: 'document-scanner', label: 'Document Scanner', hint: 'Flatten & enhance pages', icon: ScanLine },
      { id: 'ocr-scanner', label: 'Text Scanner (OCR)', hint: 'Extract text from image', icon: Type },
    ];

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md kb-backdrop-enter"
        role="dialog"
        aria-modal="true"
        aria-label="Choose a tool for your dropped image"
      >
        <div className="glass-panel max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl kb-modal-enter">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Open image with...
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {pendingImage.name}
              </p>
            </div>
            <button
              type="button"
              onClick={closePicker}
              aria-label="Close launcher"
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {destinations.map((dest) => {
              const Icon = dest.icon;
              return (
                <button
                  key={dest.id}
                  type="button"
                  disabled={routing}
                  onClick={() => void handleRouteSingleImage(dest.id)}
                  className="glass-control w-full flex items-center gap-3 p-3 rounded-2xl text-left hover:border-blue-400/60 dark:hover:border-blue-500/50 transition-all cursor-pointer disabled:opacity-60"
                >
                  <div className="glass-icon-well w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {dest.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {dest.hint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            Processed locally in your browser. Press Esc to cancel.
          </p>
        </div>
      </div>
    );
  }

  return null;
}
