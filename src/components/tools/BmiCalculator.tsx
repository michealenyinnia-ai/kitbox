import { useState, useMemo } from 'react';
import { Printer } from 'lucide-react';
import { calculateBmi } from '../../utils/calculations';
import { printCurrentView } from '../../utils/toolWorkflows';

type UnitSystem = 'metric' | 'imperial';

export function BmiCalculator() {
  const [system, setSystem] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(9);
  const [pounds, setPounds] = useState(154);

  const effectiveHeightCm = system === 'metric' ? heightCm : (feet * 12 + inches) * 2.54;
  const effectiveWeightKg = system === 'metric' ? weightKg : pounds * 0.45359237;

  const result = useMemo(
    () => calculateBmi(effectiveHeightCm, effectiveWeightKg),
    [effectiveHeightCm, effectiveWeightKg]
  );

  const clampedMarker = result ? Math.max(0, Math.min(100, ((result.bmi - 12) / (40 - 12)) * 100)) : 0;

  const categoryColor =
    result?.category === 'Healthy Weight'
      ? 'text-emerald-600 dark:text-emerald-400'
      : result?.category === 'Underweight'
        ? 'text-sky-600 dark:text-sky-400'
        : result?.category === 'Overweight'
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-rose-600 dark:text-rose-400';

  const formatWeight = (kg: number) =>
    system === 'metric' ? `${kg.toFixed(1)} kg` : `${(kg / 0.45359237).toFixed(1)} lb`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            BMI Calculator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Calculate your body mass index and reference weight range in metric or imperial units.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          {(['metric', 'imperial'] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setSystem(unit)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md capitalize transition-colors cursor-pointer ${
                system === unit
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          {system === 'metric' ? (
            <>
              <div className="space-y-1.5">
                <label htmlFor="bmi-cm" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Height (cm)
                </label>
                <input
                  id="bmi-cm"
                  type="number"
                  min={50}
                  max={260}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="bmi-kg" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Weight (kg)
                </label>
                <input
                  id="bmi-kg"
                  type="number"
                  min={15}
                  max={350}
                  step={0.5}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="bmi-ft" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Feet
                  </label>
                  <input
                    id="bmi-ft"
                    type="number"
                    min={2}
                    max={8}
                    value={feet}
                    onChange={(e) => setFeet(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="bmi-in" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Inches
                  </label>
                  <input
                    id="bmi-in"
                    type="number"
                    min={0}
                    max={11}
                    value={inches}
                    onChange={(e) => setInches(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="bmi-lb" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Weight (lb)
                </label>
                <input
                  id="bmi-lb"
                  type="number"
                  min={30}
                  max={770}
                  value={pounds}
                  onChange={(e) => setPounds(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
            </>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          {result ? (
            <>
              <div className="space-y-1">
                <div className="text-sm text-slate-500 dark:text-slate-400">Your BMI</div>
                <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.bmi.toFixed(1)}
                </div>
                <div className={`text-sm font-semibold ${categoryColor}`}>{result.category}</div>
              </div>

              <div className="space-y-2">
                <div className="relative h-3 rounded-full overflow-hidden flex">
                  <div className="w-[23%] bg-sky-400" />
                  <div className="w-[23%] bg-emerald-500" />
                  <div className="w-[18%] bg-amber-400" />
                  <div className="flex-1 bg-rose-500" />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-slate-900 dark:bg-white shadow"
                    style={{ left: `calc(${clampedMarker}% - 2px)` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>12</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>40+</span>
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 text-sm text-slate-600 dark:text-slate-400">
                Reference healthy range for your height:{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatWeight(result.healthyMinKg)} – {formatWeight(result.healthyMaxKg)}
                </strong>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  BMI is a general screening estimate and does not account for muscle mass, age, or body composition.
                </p>
                <button
                  type="button"
                  onClick={printCurrentView}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Summary
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Enter a valid height and weight to calculate BMI.</p>
          )}
        </div>
      </div>
    </div>
  );
}
