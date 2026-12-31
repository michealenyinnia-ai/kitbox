import { useState, useRef, useEffect, useCallback } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { Camera, CameraOff, Upload, Download, ExternalLink } from 'lucide-react';
import { CopyButton } from '../CopyButton';
import { useToolHandoff } from '../../context/ToolHandoffContext';

type Tab = 'generate' | 'scan';

export function QrStudio() {
  const { consumeHandoff } = useToolHandoff();
  const [tab, setTab] = useState<Tab>('generate');
  const [qrInput, setQrInput] = useState('https://kitbox-1.ai.studio');
  const [qrSize, setQrSize] = useState(280);
  const [qrDark, setQrDark] = useState('#0F172A');

  useEffect(() => {
    const incoming = consumeHandoff('qr-studio', 'color');
    if (incoming && /^#[0-9a-f]{6}$/i.test(incoming.data)) {
      setTab('generate');
      setQrDark(incoming.data);
    }
  }, [consumeHandoff]);
  const [qrLight, setQrLight] = useState('#FFFFFF');
  const [qrError, setQrError] = useState<string | null>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Render generated QR code
  useEffect(() => {
    if (tab !== 'generate') return;
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const text = qrInput.trim();
    if (!text) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setQrError(null);
      return;
    }

    QRCode.toCanvas(
      canvas,
      text,
      {
        width: qrSize,
        margin: 2,
        color: {
          dark: qrDark,
          light: qrLight,
        },
      },
      (err) => {
        setQrError(err ? 'Could not generate QR code for this input.' : null);
      }
    );
  }, [tab, qrInput, qrSize, qrDark, qrLight]);

  const stopCamera = useCallback(() => {
    if (scanFrameRef.current !== null) {
      cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  useEffect(() => {
    if (tab !== 'scan' && scanning) {
      stopCamera();
    }
  }, [tab, scanning, stopCamera]);

  const startCamera = async () => {
    setScanError(null);
    setScanResult(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setScanError('Camera access is not supported in this browser. Upload an image instead.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanning(true);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      const offscreen = document.createElement('canvas');
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });

      const tick = () => {
        if (!videoRef.current || !streamRef.current) return;
        const vid = videoRef.current;
        if (vid.readyState === vid.HAVE_ENOUGH_DATA && ctx) {
          offscreen.width = vid.videoWidth;
          offscreen.height = vid.videoHeight;
          ctx.drawImage(vid, 0, 0, offscreen.width, offscreen.height);
          const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code?.data) {
            setScanResult(code.data);
            stopCamera();
            return;
          }
        }
        scanFrameRef.current = requestAnimationFrame(tick);
      };

      scanFrameRef.current = requestAnimationFrame(tick);
    } catch {
      setScanError('Camera permission was denied or no camera is available. You can upload a QR image below.');
      stopCamera();
    }
  };

  const handleDecodeImage = (file: File | undefined) => {
    if (!file) return;
    setScanError(null);
    setScanResult(null);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(data.data, data.width, data.height);
        if (code?.data) {
          setScanResult(code.data);
        } else {
          setScanError('No QR code detected in this image. Try a clearer, higher-contrast photo.');
        }
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setScanError('Could not read the selected image file.');
    };
    img.src = url;
  };

  const handleDownloadQr = () => {
    const canvas = qrCanvasRef.current;
    if (!canvas || !qrInput.trim()) return;
    const link = document.createElement('a');
    link.download = 'kitbox-qrcode.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const isUrl = scanResult ? /^https?:\/\//i.test(scanResult.trim()) : false;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            QR Scanner & Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Create custom high-resolution QR codes or decode codes from your camera or an image.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('generate')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'generate'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Generate QR
          </button>
          <button
            type="button"
            onClick={() => setTab('scan')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'scan'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Scan QR
          </button>
        </div>
      </div>

      {tab === 'generate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="qr-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Link, text, email, or Wi-Fi payload
              </label>
              <textarea
                id="qr-text"
                rows={4}
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="qr-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Size ({qrSize} px)
                </label>
                <input
                  id="qr-size"
                  type="range"
                  min={180}
                  max={480}
                  step={20}
                  value={qrSize}
                  onChange={(e) => setQrSize(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Code color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-fg"
                    type="color"
                    value={qrDark}
                    onChange={(e) => setQrDark(e.target.value)}
                    className="w-9 h-9 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{qrDark.toUpperCase()}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Background
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-bg"
                    type="color"
                    value={qrLight}
                    onChange={(e) => setQrLight(e.target.value)}
                    className="w-9 h-9 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{qrLight.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {qrError && <p className="text-sm text-rose-600 dark:text-rose-400">{qrError}</p>}
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center gap-5">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center min-h-[260px] w-full">
              {qrInput.trim() ? (
                <canvas ref={qrCanvasRef} className="max-w-full h-auto rounded-lg" aria-label="Generated QR code" />
              ) : (
                <span className="text-sm text-slate-500 dark:text-slate-400">Enter text to generate a QR code</span>
              )}
            </div>

            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrInput.trim() || Boolean(qrError)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>
              <CopyButton value={qrInput} label="Copy Text" />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${scanning ? 'block' : 'hidden'}`}
              />
              {!scanning && (
                <div className="text-center p-6 space-y-3">
                  <p className="text-sm text-slate-300">
                    Point your camera at a QR code or upload an image file.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      Start Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Image
                    </button>
                  </div>
                </div>
              )}
              {scanning && (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-slate-900/80 hover:bg-slate-900 rounded-lg cursor-pointer"
                >
                  <CameraOff className="w-4 h-4" />
                  Stop Camera
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleDecodeImage(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {scanError && (
              <div className="text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3">
                {scanError}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Decoded Result</h2>
            {scanResult ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono break-all text-slate-900 dark:text-slate-100">
                  {scanResult}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton value={scanResult} />
                  {isUrl && (
                    <a
                      href={scanResult}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Link
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No QR code scanned yet. Start your camera or upload an image containing a QR code.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
