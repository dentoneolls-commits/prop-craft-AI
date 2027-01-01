import React, { useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Smartphone,
} from 'lucide-react';
import { formatMoney } from '../data/currencies';
import { PlanTier, UnlockResponse } from '../types/propcraft';
import { APP_CONFIG } from '../config';

interface CheckoutPanelProps {
  kitId: string | null;
  selectedCurrency: string;
  rates: Record<string, number>;
  selectedTier: PlanTier;
  onSelectTier: (tier: PlanTier) => void;
  onUnlocked: (res: UnlockResponse) => void;
  onRequestGenerateFirst?: () => void;
}

const phone = APP_CONFIG.paymentPhone;
const digitsOnly = phone.replace(/\D/g, '');
const POCHI_MASKED =
  digitsOnly.length >= 10
    ? `${digitsOnly.slice(0, 4)} XXX ${digitsOnly.slice(-3)}`
    : '+1-XXX-XXX-0000';
const POCHI_REVEALED = phone;
const POCHI_COPY_RAW = phone;

export const CheckoutPanel: React.FC<CheckoutPanelProps> = ({
  kitId,
  selectedCurrency,
  rates,
  selectedTier,
  onSelectTier,
  onUnlocked,
  onRequestGenerateFirst,
}) => {
  const [payTab, setPayTab] = useState<'mpesa' | 'card'>('mpesa');
  const [pochiRevealed, setPochiRevealed] = useState(false);
  const [copiedPochi, setCopiedPochi] = useState(false);

  // M-Pesa state
  const [receiptCode, setReceiptCode] = useState('');
  const [mpesaError, setMpesaError] = useState('');
  const [mpesaLoading, setMpesaLoading] = useState(false);

  // Card / International state
  const [gateway, setGateway] = useState<'paystack' | 'stripe'>('stripe');
  const [billingEmail, setBillingEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardError, setCardError] = useState('');
  const [cardLoading, setCardLoading] = useState(false);

  const usdPrice = selectedTier === 'agency' ? APP_CONFIG.pricing.agencyMonthlyUsd : APP_CONFIG.pricing.singlePropertyUsd;
  const kesRate = rates['KES'] ?? 129;
  const kesExactAmount = Math.round(usdPrice * kesRate);
  const displayLocalPrice = formatMoney(usdPrice, selectedCurrency, rates);

  const handleCopyPochi = async () => {
    try {
      await navigator.clipboard.writeText(POCHI_COPY_RAW);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2000);
    } catch {
      // Clipboard fallback
      const input = document.createElement('input');
      input.value = POCHI_COPY_RAW;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2000);
    }
  };

  const handleMpesaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMpesaError('');

    if (!kitId) {
      onRequestGenerateFirst?.();
      setMpesaError('Generate a property kit first to unlock it.');
      return;
    }

    const cleaned = receiptCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
      setMpesaError(
        'Enter a valid 10-character M-Pesa receipt code (e.g. XXXXXXXXXX).'
      );
      return;
    }

    setMpesaLoading(true);
    try {
      const res = await fetch('/api/unlock/mpesa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kitId,
          receiptCode: cleaned,
          tier: selectedTier,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMpesaError(data.error || 'Could not verify M-Pesa code.');
        setMpesaLoading(false);
        return;
      }
      onUnlocked(data as UnlockResponse);
    } catch {
      setMpesaError('Network error verifying M-Pesa payment.');
    } finally {
      setMpesaLoading(false);
    }
  };

  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardError('');

    if (!kitId) {
      onRequestGenerateFirst?.();
      setCardError('Generate a property kit first to unlock it.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail.trim())) {
      setCardError('Please enter a valid billing email address.');
      return;
    }

    const digits = cardNumber.replace(/\s+/g, '');
    if (!/^\d{12,19}$/.test(digits)) {
      setCardError('Please enter a valid 12–19 digit card number.');
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setCardError('Enter expiry in MM/YY format.');
      return;
    }

    if (!/^\d{3,4}$/.test(cardCvc.trim())) {
      setCardError('Enter a valid 3 or 4 digit CVC.');
      return;
    }

    setCardLoading(true);
    try {
      const res = await fetch('/api/unlock/card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kitId,
          email: billingEmail.trim(),
          cardNumber: digits,
          tier: selectedTier,
          paymentMethod: gateway,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCardError(data.error || 'Payment verification failed.');
        setCardLoading(false);
        return;
      }
      onUnlocked(data as UnlockResponse);
    } catch {
      setCardError('Network error processing payment.');
    } finally {
      setCardLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <Lock className="h-3.5 w-3.5" />
          <span>Unlock Full 5-in-1 Property Marketing &amp; Host Kit</span>
        </div>
        <h3 className="font-display text-lg font-bold text-[#0F172A]">
          Choose your plan &amp; verify payment
        </h3>
      </div>

      {/* Plan Toggle Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelectTier('single')}
          className={`rounded-xl border p-3.5 text-left transition-colors ${
            selectedTier === 'single'
              ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">
              Single Property Kit
            </span>
            <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
              {formatMoney(APP_CONFIG.pricing.singlePropertyUsd, selectedCurrency, rates)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
            One-time payment · Unlocks full listing copy, social captions,
            Welcome PDF, and reply scripts.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTier('agency')}
          className={`rounded-xl border p-3.5 text-left transition-colors ${
            selectedTier === 'agency'
              ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">
              Agency &amp; Superhost
            </span>
            <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
              {formatMoney(APP_CONFIG.pricing.agencyMonthlyUsd, selectedCurrency, rates)}/mo
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
            Unlimited properties · ROI calculator exports &amp; full saved
            property library.
          </p>
        </button>
      </div>

      {/* Payment Method Tabs */}
      <div className="mt-5 flex rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setPayTab('mpesa')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            payTab === 'mpesa'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
          <span>M-Pesa (Pochi la Biashara)</span>
        </button>
        <button
          type="button"
          onClick={() => setPayTab('card')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            payTab === 'card'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CreditCard className="h-3.5 w-3.5 text-slate-600" />
          <span>Card / Paystack / Stripe</span>
        </button>
      </div>

      {payTab === 'mpesa' ? (
        <form onSubmit={handleMpesaSubmit} className="mt-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">
                Exact M-Pesa Amount Due
              </span>
              <span className="font-mono text-base font-bold text-[#0F172A] tabular-nums">
                KES {kesExactAmount.toLocaleString()}
              </span>
            </div>

            <div className="mt-3 border-t border-slate-200 pt-3">
              <div className="text-[11px] font-medium text-slate-500">
                Send via M-Pesa &rarr; Lipa na M-Pesa &rarr; Pochi la Biashara
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-500">
                    Pochi Number:
                  </span>
                  <span
                    className={`font-mono text-sm font-bold tracking-wide text-[#0F172A] tabular-nums transition ${
                      pochiRevealed ? '' : 'blur-[2.5px] select-none'
                    }`}
                  >
                    {pochiRevealed ? POCHI_REVEALED : POCHI_MASKED}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPochiRevealed((r) => !r)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    {pochiRevealed ? (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" />
                        <span>Reveal</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPochi}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0F172A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    {copiedPochi ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Number</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="mpesa-receipt-input"
              className="block text-xs font-semibold text-slate-800"
            >
              M-Pesa 10-Character Receipt Code
            </label>
            <input
              id="mpesa-receipt-input"
              type="text"
              maxLength={10}
              value={receiptCode}
              onChange={(e) =>
                setReceiptCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
              }
              placeholder="e.g. XXXXXXXXXX"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-mono text-sm uppercase tracking-wider text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Unlocks immediately once your 10-character M-Pesa confirmation code
              is verified.
            </p>
          </div>

          {mpesaError && (
            <p className="text-xs font-medium text-red-600">{mpesaError}</p>
          )}

          <button
            type="submit"
            disabled={mpesaLoading}
            className="w-full rounded-lg bg-[#10B981] py-2.5 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-600 disabled:opacity-60"
          >
            {mpesaLoading
              ? 'Verifying M-Pesa Receipt...'
              : `Verify Receipt & Unlock (${displayLocalPrice})`}
          </button>
        </form>
      ) : (
        <form onSubmit={handleCardSubmit} className="mt-4 space-y-3.5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <div className="text-xs font-medium text-slate-600">
                Total Due ({selectedCurrency})
              </div>
              <div className="text-[11px] text-slate-500">
                ${usdPrice} USD {selectedTier === 'agency' ? 'per month' : 'one-time'}
              </div>
            </div>
            <div className="font-mono text-base font-bold text-[#0F172A] tabular-nums">
              {displayLocalPrice}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setGateway('stripe')}
              className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                gateway === 'stripe'
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Stripe International
            </button>
            <button
              type="button"
              onClick={() => setGateway('paystack')}
              className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                gateway === 'paystack'
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Paystack Africa &amp; Cards
            </button>
          </div>

          <div>
            <label
              htmlFor="billing-email"
              className="block text-xs font-semibold text-slate-800"
            >
              Receipt Email
            </label>
            <input
              id="billing-email"
              type="email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              placeholder="support@example.com"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="card-number"
              className="block text-xs font-semibold text-slate-800"
            >
              Card Number
            </label>
            <input
              id="card-number"
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={(e) =>
                setCardNumber(
                  e.target.value
                    .replace(/[^\d]/g, '')
                    .slice(0, 16)
                    .replace(/(\d{4})(?=\d)/g, '$1 ')
                )
              }
              placeholder="0000 0000 0000 0000"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="card-expiry"
                className="block text-xs font-semibold text-slate-800"
              >
                Expiry (MM/YY)
              </label>
              <input
                id="card-expiry"
                type="text"
                maxLength={5}
                value={cardExpiry}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                  setCardExpiry(
                    raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw
                  );
                }}
                placeholder="MM/YY"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="card-cvc"
                className="block text-xs font-semibold text-slate-800"
              >
                CVC
              </label>
              <input
                id="card-cvc"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={cardCvc}
                onChange={(e) =>
                  setCardCvc(e.target.value.replace(/[^\d]/g, '').slice(0, 4))
                }
                placeholder="000"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {cardError && (
            <p className="text-xs font-medium text-red-600">{cardError}</p>
          )}

          <button
            type="submit"
            disabled={cardLoading}
            className="w-full rounded-lg bg-[#10B981] py-2.5 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-600 disabled:opacity-60"
          >
            {cardLoading
              ? 'Confirming Payment...'
              : `Pay ${displayLocalPrice} via ${
                  gateway === 'paystack' ? 'Paystack' : 'Stripe'
                } & Unlock`}
          </button>
        </form>
      )}
    </div>
  );
};
