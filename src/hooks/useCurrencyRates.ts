import { useEffect, useMemo, useState } from 'react';
import {
  CURRENCY_COUNTRY_MAP,
  FALLBACK_USD_RATES,
  PRIORITY_CURRENCIES,
} from '../data/currencies';
import { CurrencyOption } from '../types/propcraft';

const STORAGE_RATES_KEY = 'propcraft_fx_rates_v1';
const STORAGE_CURRENCY_KEY = 'propcraft_selected_currency_v1';

export function useCurrencyRates() {
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_CURRENCY_KEY) || 'USD';
    } catch {
      return 'USD';
    }
  });

  const [rates, setRates] = useState<Record<string, number>>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_RATES_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed.rates === 'object') {
          return { ...FALLBACK_USD_RATES, ...parsed.rates };
        }
      }
    } catch {
      // ignore storage errors
    }
    return FALLBACK_USD_RATES;
  });

  const [rateSource, setRateSource] = useState<'live' | 'cached' | 'offline'>('cached');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, selectedCurrency);
    } catch {
      // ignore
    }
  }, [selectedCurrency]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('FX fetch failed');
        return res.json();
      })
      .then((data) => {
        if (!active || !data || typeof data.rates !== 'object') return;
        const merged = { ...FALLBACK_USD_RATES, ...data.rates };
        setRates(merged);
        setRateSource('live');
        try {
          localStorage.setItem(
            STORAGE_RATES_KEY,
            JSON.stringify({ updatedAt: Date.now(), rates: merged })
          );
        } catch {
          // ignore
        }
      })
      .catch(() => {
        if (!active) return;
        setRateSource(navigator.onLine ? 'cached' : 'offline');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const allCurrencyOptions: CurrencyOption[] = useMemo(() => {
    const seen = new Set<string>();
    const list: CurrencyOption[] = [];

    for (const item of PRIORITY_CURRENCIES) {
      seen.add(item.code);
      list.push(item);
    }

    const displayNames =
      typeof Intl !== 'undefined' && 'DisplayNames' in Intl
        ? new Intl.DisplayNames(['en'], { type: 'currency' })
        : null;

    Object.keys(rates)
      .sort()
      .forEach((code) => {
        if (seen.has(code)) return;
        seen.add(code);
        const meta = CURRENCY_COUNTRY_MAP[code];
        let localizedName = meta?.name || code;
        if (!meta && displayNames) {
          try {
            localizedName = displayNames.of(code) || code;
          } catch {
            localizedName = code;
          }
        }
        list.push({
          code,
          name: localizedName,
          country: meta?.country || 'International',
          symbol: code,
        });
      });

    return list;
  }, [rates]);

  return {
    selectedCurrency,
    setSelectedCurrency,
    rates,
    rateSource,
    allCurrencyOptions,
  };
}
