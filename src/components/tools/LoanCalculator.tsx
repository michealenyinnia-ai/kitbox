import { useState, useMemo } from 'react';
import { Download, Printer } from 'lucide-react';
import { calculateLoan } from '../../utils/calculations';
import { downloadCsv, printCurrentView } from '../../utils/toolWorkflows';

const fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function LoanCalculator() {
  const [principal, setPrincipal] = useState(350000);
  const [downPayment, setDownPayment] = useState(70000);
  const [annualRate, setAnnualRate] = useState(6.25);
  const [years, setYears] = useState(30);

  const result = useMemo(
    () =>
      calculateLoan({
        principal,
        downPayment,
        annualRatePercent: annualRate,
        years,
      }),
    [principal, downPayment, annualRate, years]
  );

  const principalPct = result.totalPayment > 0 ? (result.loanAmount / result.totalPayment) * 100 : 100;
  const interestPct = Math.max(0, 100 - principalPct);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Loan & Mortgage Calculator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Estimate monthly payments, interest cost, and year-by-year payoff balance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="loan-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Home / Loan Price ($)
            </label>
            <input
              id="loan-price"
              type="number"
              min={0}
              step={1000}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="loan-down" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Down Payment ($)
            </label>
            <input
              id="loan-down"
              type="number"
              min={0}
              step={1000}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="loan-rate" className="font-medium text-slate-700 dark:text-slate-300">
                Annual Interest Rate (%)
              </label>
              <span className="font-mono tabular-nums text-slate-500">{annualRate}%</span>
            </div>
            <input
              id="loan-rate"
              type="number"
              min={0}
              max={35}
              step={0.05}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <label htmlFor="loan-years" className="font-medium text-slate-700 dark:text-slate-300">
                Loan Term (Years)
              </label>
              <span className="font-mono tabular-nums text-slate-500">{years} yrs</span>
            </div>
            <input
              id="loan-years"
              type="range"
              min={1}
              max={40}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex gap-2">
              {[5, 10, 15, 20, 30].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setYears(term)}
                  className={`flex-1 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                    years === term
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {term}y
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-sm text-slate-500 dark:text-slate-400">Estimated Monthly Payment</div>
              <div
                data-testid="loan-monthly"
                className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100"
              >
                {fmt.format(result.monthlyPayment)}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Loan Amount</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {fmt.format(result.loanAmount)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Interest</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {fmt.format(result.totalInterest)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Paid</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {fmt.format(result.totalPayment)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                <div className="h-full bg-blue-600" style={{ width: `${principalPct}%` }} />
                <div className="h-full bg-amber-500" style={{ width: `${interestPct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span>Principal {principalPct.toFixed(1)}%</span>
                <span>Interest {interestPct.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Yearly Amortization Schedule
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'loan-amortization.csv',
                      ['Year', 'Principal Paid', 'Interest Paid', 'Remaining Balance'],
                      result.schedule.map((r) => [
                        r.year,
                        r.principalPaid.toFixed(2),
                        r.interestPaid.toFixed(2),
                        r.remainingBalance.toFixed(2),
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={printCurrentView}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
              </div>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 text-left font-medium">Year</th>
                    <th className="py-2.5 px-4 text-right font-medium">Principal</th>
                    <th className="py-2.5 px-4 text-right font-medium">Interest</th>
                    <th className="py-2.5 px-4 text-right font-medium">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                  {result.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-4 text-left text-slate-600 dark:text-slate-400">{row.year}</td>
                      <td className="py-2 px-4 text-right text-slate-900 dark:text-slate-100">
                        {fmt.format(row.principalPaid)}
                      </td>
                      <td className="py-2 px-4 text-right text-slate-600 dark:text-slate-400">
                        {fmt.format(row.interestPaid)}
                      </td>
                      <td className="py-2 px-4 text-right text-slate-900 dark:text-slate-100">
                        {fmt.format(row.remainingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
