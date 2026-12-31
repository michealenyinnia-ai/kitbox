import { useState } from 'react';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { hexToRgb, rgbToHsl, calculateContrastRatio } from '../../utils/calculations';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useToolHandoff } from '../../context/ToolHandoffContext';
import { CopyButton } from '../CopyButton';

export function ColorStudio() {
  const { sendToTool } = useToolHandoff();
  const [color, setColor] = useState('#2563EB');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [swatches, setSwatches] = useLocalStorage<string[]>('kitbox-color-swatches', [
    '#0F172A',
    '#2563EB',
    '#0EA5E9',
    '#10B981',
    '#F59E0B',
  ]);

  const rgb = hexToRgb(color) ?? { r: 37, g: 99, b: 235 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const ratio = calculateContrastRatio(color, textColor);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3;
  const aaaNormal = ratio >= 7;

  const handleAddSwatch = () => {
    const upper = color.toUpperCase();
    if (!swatches.includes(upper)) {
      setSwatches((prev) => [upper, ...prev.slice(0, 11)]);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Color Picker & Contrast Checker
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Convert between HEX, RGB, and HSL, verify WCAG accessibility contrast, and save swatches.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-4">
            <input
              type="color"
              aria-label="Pick primary color"
              value={color}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
              className="w-20 h-20 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
            />
            <div className="space-y-2 flex-1 min-w-0">
              <label htmlFor="color-hex" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Background Color (HEX)
              </label>
              <input
                id="color-hex"
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2 text-base font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleAddSwatch}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Save to palette
              </button>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            {[
              { label: 'HEX', value: color.toUpperCase() },
              { label: 'RGB', value: rgbString },
              { label: 'HSL', value: hslString },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-9">{row.label}</span>
                  <span className="text-sm font-mono text-slate-900 dark:text-slate-100 truncate">{row.value}</span>
                </div>
                <CopyButton value={row.value} />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              sendToTool({
                target: 'qr-studio',
                type: 'color',
                data: color.toUpperCase(),
              })
            }
            className="w-full inline-flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 cursor-pointer"
          >
            <span>Use color in QR Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">WCAG Contrast Preview</h2>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Text</span>
              <input
                type="color"
                aria-label="Pick text color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value.toUpperCase())}
                className="w-7 h-7 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
              />
            </label>
          </div>

          <div
            className="rounded-xl p-6 border border-slate-200 dark:border-slate-700 space-y-2"
            style={{ backgroundColor: hexToRgb(color) ? color : '#2563EB', color: textColor }}
          >
            <div className="text-xl font-bold">Readable interface heading</div>
            <p className="text-sm opacity-95">
              Good contrast keeps labels, metrics, and buttons effortless to read on every screen.
            </p>
          </div>

          <div className="flex items-center justify-between text-sm border-t border-slate-200 dark:border-slate-800 pt-4">
            <span className="text-slate-600 dark:text-slate-400">Contrast Ratio</span>
            <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {ratio.toFixed(2)} : 1
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: 'AA Normal', pass: aaNormal },
              { label: 'AA Large', pass: aaLarge },
              { label: 'AAA Normal', pass: aaaNormal },
            ].map((check) => (
              <div
                key={check.label}
                className={`p-2.5 rounded-lg border text-center font-medium ${
                  check.pass
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                }`}
              >
                {check.label} · {check.pass ? 'Pass' : 'Fail'}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Saved Palette Swatches</div>
        <div className="flex flex-wrap gap-3">
          {swatches.map((hex) => (
            <div key={hex} className="group flex items-center gap-2 pr-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Select swatch ${hex}`}
                className="w-9 h-9 cursor-pointer shrink-0"
                style={{ backgroundColor: hex }}
              />
              <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{hex}</span>
              <button
                type="button"
                onClick={() => setSwatches((prev) => prev.filter((s) => s !== hex))}
                aria-label={`Remove swatch ${hex}`}
                className="text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
