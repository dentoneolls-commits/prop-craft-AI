import React, { useEffect, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { formatNativeCurrency } from '../data/currencies';
import { PriceUnit, RoiAssumptions } from '../types/propcraft';

interface RoiCalculatorProps {
  selectedCurrency: string;
  rates: Record<string, number>;
  initialRateLocal: number;
  priceUnit: PriceUnit;
  assumptions: RoiAssumptions | null;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
}

export const RoiCalculator: React.FC<RoiCalculatorProps> = ({
  selectedCurrency,
  rates,
  initialRateLocal,
  priceUnit,
  assumptions,
  isUnlocked,
  onRequestUnlock,
}) => {
  const fxRate = rates[selectedCurrency] ?? 1;

  const [rateLocal, setRateLocal] = useState<number>(initialRateLocal || 180);
  const [occupancyPercent, setOccupancyPercent] = useState<number>(
    assumptions?.suggestedOccupancyPercent ?? 72
  );
  const [propertyValueLocal, setPropertyValueLocal] = useState<number>(
    Math.round((assumptions?.estimatedPropertyValueUsd ?? 240000) * fxRate)
  );
  const [monthlyExpensesLocal, setMonthlyExpensesLocal] = useState<number>(
    Math.round((assumptions?.estimatedMonthlyExpensesUsd ?? 480) * fxRate)
  );
  const [managementFeePercent, setManagementFeePercent] = useState<number>(15);

  useEffect(() => {
    setRateLocal(initialRateLocal || Math.round(180 * fxRate));
  }, [initialRateLocal, fxRate]);

  useEffect(() => {
    if (assumptions) {
      setOccupancyPercent(assumptions.suggestedOccupancyPercent);
      setPropertyValueLocal(
        Math.round(assumptions.estimatedPropertyValueUsd * fxRate)
      );
      setMonthlyExpensesLocal(
        Math.round(assumptions.estimatedMonthlyExpensesUsd * fxRate)
      );
    }
  }, [assumptions, fxRate]);

  const grossAnnualRevenue =
    priceUnit === 'night'
      ? rateLocal * 365 * (occupancyPercent / 100)
      : priceUnit === 'month'
      ? rateLocal * 12 * (occupancyPercent / 100)
      : propertyValueLocal * 0.085; // implied annual rent at 8.5% gross yield for sale listings

  const annualManagementFee = grossAnnualRevenue * (managementFeePercent / 100);
  const annualOperatingExpenses = monthlyExpensesLocal * 12;
  const netAnnualIncome =
    grossAnnualRevenue - annualManagementFee - annualOperatingExpenses;
  const netMonthlyCashFlow = netAnnualIncome / 12;

  const grossYieldPercent =
    propertyValueLocal > 0 ? (grossAnnualRevenue / propertyValueLocal) * 100 : 0;
  const netCapRatePercent =
    propertyValueLocal > 0 ? (netAnnualIncome / propertyValueLocal) * 100 : 0;

  const paybackYears =
    netAnnualIncome > 0 ? propertyValueLocal / netAnnualIncome : 0;

  const handleExportCsv = () => {
    if (!isUnlocked) {
      onRequestUnlock();
      return;
    }
    const rows = [
      ['Metric', `Value (${selectedCurrency})`],
      ['Property Acquisition / Value', Math.round(propertyValueLocal).toString()],
      [
        priceUnit === 'night' ? 'Nightly Rate' : 'Monthly Rent',
        Math.round(rateLocal).toString(),
      ],
      ['Occupancy Assumption (%)', occupancyPercent.toString()],
      ['Management Fee (%)', managementFeePercent.toString()],
      ['Gross Annual Revenue', Math.round(grossAnnualRevenue).toString()],
      ['Annual Operating Expenses', Math.round(annualOperatingExpenses).toString()],
      ['Annual Management Fee', Math.round(annualManagementFee).toString()],
      ['Net Annual Operating Income', Math.round(netAnnualIncome).toString()],
      ['Net Monthly Cash Flow', Math.round(netMonthlyCashFlow).toString()],
      ['Gross Rental Yield (%)', grossYieldPercent.toFixed(2)],
      ['Net Cap Rate (%)', netCapRatePercent.toFixed(2)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `propcraft-roi-${selectedCurrency.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#0F172A]">
            Rental Yield &amp; ROI Profit Calculator
          </h3>
          <p className="text-xs text-slate-500">
            Synced live with {selectedCurrency} · Adjust underwriting parameters
            below
          </p>
        </div>

        {isUnlocked ? (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-600" />
            <span>Export ROI CSV</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRequestUnlock}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Unlock CSV Export</span>
          </button>
        )}
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-[11px] font-medium text-slate-500">
            Gross Annual Revenue
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums">
            {formatNativeCurrency(Math.round(grossAnnualRevenue), selectedCurrency)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-[11px] font-medium text-slate-500">
            Net Annual Cash Flow
          </div>
          <div
            className={`mt-1 font-mono text-lg font-bold tabular-nums ${
              netAnnualIncome >= 0 ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {formatNativeCurrency(Math.round(netAnnualIncome), selectedCurrency)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-[11px] font-medium text-slate-500">
            Net Cap Rate
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums">
            {netCapRatePercent.toFixed(1)}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-[11px] font-medium text-slate-500">
            Gross Yield / Payback
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums">
            {grossYieldPercent.toFixed(1)}% ·{' '}
            {paybackYears > 0 && paybackYears < 99
              ? `${paybackYears.toFixed(1)}y`
              : '—'}
          </div>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>
                {priceUnit === 'night'
                  ? 'Nightly Rate'
                  : priceUnit === 'month'
                  ? 'Monthly Rent'
                  : 'Implied Monthly Market Rent'}{' '}
                ({selectedCurrency})
              </span>
              <span className="font-mono font-bold tabular-nums">
                {formatNativeCurrency(rateLocal, selectedCurrency)}
              </span>
            </div>
            <input
              type="number"
              min={1}
              value={rateLocal}
              onChange={(e) => setRateLocal(Math.max(0, Number(e.target.value)))}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Projected Occupancy</span>
              <span className="font-mono font-bold tabular-nums">
                {occupancyPercent}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={98}
              value={occupancyPercent}
              onChange={(e) => setOccupancyPercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Co-Host / Property Management Fee</span>
              <span className="font-mono font-bold tabular-nums">
                {managementFeePercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={managementFeePercent}
              onChange={(e) => setManagementFeePercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Property Acquisition / Capital Basis ({selectedCurrency})
            </label>
            <input
              type="number"
              min={1000}
              value={propertyValueLocal}
              onChange={(e) =>
                setPropertyValueLocal(Math.max(0, Number(e.target.value)))
              }
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Monthly Operating Costs (Wi-Fi, Cleaning, Power, HOA) (
              {selectedCurrency})
            </label>
            <input
              type="number"
              min={0}
              value={monthlyExpensesLocal}
              onChange={(e) =>
                setMonthlyExpensesLocal(Math.max(0, Number(e.target.value)))
              }
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center justify-between">
            <span>Net Monthly Cash Flow</span>
            <span className="font-mono font-bold text-[#0F172A] tabular-nums">
              {formatNativeCurrency(
                Math.round(netMonthlyCashFlow),
                selectedCurrency
              )}
              /mo
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
