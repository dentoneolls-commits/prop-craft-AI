import React from 'react';
import { Check } from 'lucide-react';
import { formatMoney } from '../data/currencies';
import { PlanTier } from '../types/propcraft';
import { APP_CONFIG } from '../config';

interface PricingSectionProps {
  selectedCurrency: string;
  rates: Record<string, number>;
  onSelectPlanAndScroll: (tier: PlanTier) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  selectedCurrency,
  rates,
  onSelectPlanAndScroll,
}) => {
  const singleLocal = formatMoney(APP_CONFIG.pricing.singlePropertyUsd, selectedCurrency, rates);
  const agencyLocal = formatMoney(APP_CONFIG.pricing.agencyMonthlyUsd, selectedCurrency, rates);
  const kesRate = rates['KES'] ?? 129;

  return (
    <section
      id="pricing"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <div className="text-xs font-semibold text-emerald-700">
          Transparent Pricing · Live Currency Conversion ({selectedCurrency})
        </div>
        <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
          Pay per property or scale your entire portfolio
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Checkout securely via M-Pesa (Pochi la Biashara) or Card /
          International (Paystack &amp; Stripe).
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Single Property Kit */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Single Property Kit
                </h3>
                <p className="text-xs text-slate-500">
                  For individual hosts &amp; single-listing launches
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                  {singleLocal}
                </div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                  ${APP_CONFIG.pricing.singlePropertyUsd} USD · KES {Math.round(APP_CONFIG.pricing.singlePropertyUsd * kesRate).toLocaleString()}
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
              One-time payment — unlocks full listing copy, social captions,
              printable Guest Welcome PDF, and reply scripts.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Full Airbnb, Booking.com, Zillow, BuyRentKenya &amp; Property24 copy</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Instagram, TikTok &amp; Facebook captions + hashtags</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Printable Guest Welcome Book &amp; House Rules PDF + Word (.doc)</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Tenant / guest pre-screening &amp; discount negotiation scripts</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlanAndScroll('single')}
            className="mt-7 w-full rounded-xl border border-slate-300 bg-white py-3 text-xs font-bold text-[#0F172A] hover:bg-slate-50 transition-colors"
          >
            Select Single Property Kit ({singleLocal})
          </button>
        </div>

        {/* Agency & Superhost Unlimited */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#0F172A] bg-[#0F172A] p-6 sm:p-8 text-white">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Agency &amp; Superhost Unlimited
                </h3>
                <p className="text-xs text-slate-300">
                  For brokerages, co-hosts &amp; multi-unit portfolios
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {agencyLocal}
                  <span className="text-xs font-normal text-slate-300">/mo</span>
                </div>
                <div className="font-mono text-[11px] text-slate-300 tabular-nums">
                  ${APP_CONFIG.pricing.agencyMonthlyUsd}/mo · KES {Math.round(APP_CONFIG.pricing.agencyMonthlyUsd * kesRate).toLocaleString()}/mo
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-300 leading-relaxed border-t border-slate-800 pt-4">
              Unlimited properties, ROI calculator exports, and full saved
              property library with offline PWA access.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Unlimited 5-in-1 Property Kit generations every month</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>ROI &amp; Rental Yield CSV exports across 150+ currencies</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Full saved property library with offline PWA auto-save</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Instant PDF, Word (.doc), and 1-click copy across all properties</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlanAndScroll('agency')}
            className="mt-7 w-full rounded-xl bg-[#10B981] py-3 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
          >
            Unlock Agency Unlimited ({agencyLocal}/mo)
          </button>
        </div>
      </div>
    </section>
  );
};
