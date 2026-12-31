import { useState, useMemo } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  calculateTip,
  calculateDiscountTax,
  calculatePercentChange,
  calculateCompoundInterest,
} from '../../utils/calculations';
import { downloadCsv, printCurrentView } from '../../utils/toolWorkflows';

type MoneyTab = 'tip' | 'discount' | 'percent' | 'compound';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function MoneyCalculators() {
  const [tab, setTab] = useState<MoneyTab>('tip');

  // Tip
  const [bill, setBill] = useState(84);
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(3);

  // Discount & Tax
  const [price, setPrice] = useState(149);
  const [discountPct, setDiscountPct] = useState(20);
  const [taxPct, setTaxPct] = useState(8.25);

  // Percent Change
  const [fromVal, setFromVal] = useState(120);
  const [toVal, setToVal] = useState(156);

  // Compound Interest
  const [initial, setInitial] = useState(5000);
  const [monthlyAdd, setMonthlyAdd] = useState(300);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(10);

  const tipRes = useMemo(() => calculateTip(bill, tipPct, people), [bill, tipPct, people]);
  const discRes = useMemo(() => calculateDiscountTax(price, discountPct, taxPct), [price, discountPct, taxPct]);
  const pctRes = useMemo(() => calculatePercentChange(fromVal, toVal), [fromVal, toVal]);
  const compRes = useMemo(
    () => calculateCompoundInterest(initial, monthlyAdd, rate, years),
    [initial, monthlyAdd, rate, years]
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Tip, Discount & Tax Calculators
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Everyday money math: split bills, compute discounts and VAT, percentage change, and savings growth.
        </p>
      </div>

      <div className="inline-flex flex-wrap p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg gap-1">
        {[
          { id: 'tip' as const, label: 'Tip & Split' },
          { id: 'discount' as const, label: 'Discount & Tax' },
          { id: 'percent' as const, label: 'Percent Change' },
          { id: 'compound' as const, label: 'Compound Growth' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'tip' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="tip-bill" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Bill Amount ($)
              </label>
              <input
                id="tip-bill"
                type="number"
                min={0}
                value={bill}
                onChange={(e) => setBill(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="tip-pct" className="font-medium text-slate-700 dark:text-slate-300">
                  Tip Percentage
                </label>
                <span className="font-mono tabular-nums text-slate-500">{tipPct}%</span>
              </div>
              <div className="flex gap-2">
                {[10, 15, 18, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTipPct(pct)}
                    className={`flex-1 py-1.5 text-sm font-medium rounded-lg border cursor-pointer ${
                      tipPct === pct
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <input
                id="tip-pct"
                type="range"
                min={0}
                max={40}
                value={tipPct}
                onChange={(e) => setTipPct(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tip-people" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Split Between (People)
              </label>
              <input
                id="tip-people"
                type="number"
                min={1}
                max={50}
                value={people}
                onChange={(e) => setPeople(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Total Per Person</div>
              <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {money.format(tipRes.perPerson)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 font-mono tabular-nums">
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Total Tip</div>
                <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{money.format(tipRes.tipAmount)}</div>
              </div>
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Grand Total</div>
                <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{money.format(tipRes.totalAmount)}</div>
              </div>
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Tip / Person</div>
                <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{money.format(tipRes.tipPerPerson)}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'discount' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="disc-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Original Price ($)
              </label>
              <input
                id="disc-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="disc-pct" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Discount (%)
              </label>
              <input
                id="disc-pct"
                type="number"
                min={0}
                max={100}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="tax-pct" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Sales Tax / VAT (%)
              </label>
              <input
                id="tax-pct"
                type="number"
                min={0}
                step={0.25}
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Final Checkout Total</div>
              <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {money.format(discRes.finalTotal)}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 font-mono tabular-nums">
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">You Save</div>
                <div className="text-base font-semibold text-emerald-600 dark:text-emerald-400">
                  {money.format(discRes.discountAmount)}
                </div>
              </div>
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Subtotal</div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {money.format(discRes.afterDiscount)}
                </div>
              </div>
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Tax</div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {money.format(discRes.taxAmount)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'percent' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="pct-from" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Starting Value
              </label>
              <input
                id="pct-from"
                type="number"
                value={fromVal}
                onChange={(e) => setFromVal(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pct-to" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                New Value
              </label>
              <input
                id="pct-to"
                type="number"
                value={toVal}
                onChange={(e) => setToVal(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Percentage Change</div>
              <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {pctRes.percent === null
                  ? 'N/A (from 0)'
                  : `${pctRes.percent >= 0 ? '+' : ''}${pctRes.percent.toFixed(2)}%`}
              </div>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4 font-mono tabular-nums">
              Difference: {pctRes.diff >= 0 ? '+' : ''}
              {pctRes.diff}
            </div>
          </div>
        </div>
      )}

      {tab === 'compound' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="comp-init" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Initial ($)
                </label>
                <input
                  id="comp-init"
                  type="number"
                  min={0}
                  value={initial}
                  onChange={(e) => setInitial(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="comp-mo" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Monthly ($)
                </label>
                <input
                  id="comp-mo"
                  type="number"
                  min={0}
                  value={monthlyAdd}
                  onChange={(e) => setMonthlyAdd(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="comp-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Annual Return (%)
                </label>
                <input
                  id="comp-rate"
                  type="number"
                  min={0}
                  step={0.25}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="comp-years" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Years
                </label>
                <input
                  id="comp-years"
                  type="number"
                  min={1}
                  max={60}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Future Value</div>
              <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {money.format(compRes.futureValue)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 font-mono tabular-nums">
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Contributed</div>
                <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {money.format(compRes.totalContributed)}
                </div>
              </div>
              <div>
                <div className="text-xs font-sans text-slate-500 dark:text-slate-400">Interest Earned</div>
                <div className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                  {money.format(compRes.totalInterest)}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const rows: (string | number)[][] = [];
                  let bal = initial;
                  let contributed = initial;
                  const monthlyRate = rate / 100 / 12;
                  for (let y = 1; y <= years; y++) {
                    for (let m = 0; m < 12; m++) {
                      bal = bal * (1 + monthlyRate) + monthlyAdd;
                      contributed += monthlyAdd;
                    }
                    rows.push([y, contributed.toFixed(2), (bal - contributed).toFixed(2), bal.toFixed(2)]);
                  }
                  downloadCsv('compound-growth.csv', ['Year', 'Total Contributed', 'Interest Earned', 'Balance'], rows);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={printCurrentView}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
