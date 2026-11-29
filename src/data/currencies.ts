import { CurrencyOption } from '../types/propcraft';

export const PRIORITY_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'US Dollar', country: 'United States', symbol: '$' },
  { code: 'KES', name: 'Kenyan Shilling', country: 'Kenya', symbol: 'KES' },
  { code: 'EUR', name: 'Euro', country: 'European Union', symbol: '€' },
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', symbol: '£' },
  { code: 'NGN', name: 'Nigerian Naira', country: 'Nigeria', symbol: '₦' },
  { code: 'ZAR', name: 'South African Rand', country: 'South Africa', symbol: 'R' },
  { code: 'UGX', name: 'Ugandan Shilling', country: 'Uganda', symbol: 'UGX' },
  { code: 'TZS', name: 'Tanzanian Shilling', country: 'Tanzania', symbol: 'TZS' },
  { code: 'AED', name: 'UAE Dirham', country: 'United Arab Emirates', symbol: 'AED' },
  { code: 'INR', name: 'Indian Rupee', country: 'India', symbol: '₹' },
  { code: 'CAD', name: 'Canadian Dollar', country: 'Canada', symbol: 'CA$' },
  { code: 'AUD', name: 'Australian Dollar', country: 'Australia', symbol: 'A$' },
];

// Offline fallback exchange rates relative to 1 USD (used if er-api.com is unreachable)
export const FALLBACK_USD_RATES: Record<string, number> = {
  USD: 1,
  KES: 129.0,
  EUR: 0.92,
  GBP: 0.79,
  NGN: 1580.0,
  ZAR: 18.1,
  UGX: 3690.0,
  TZS: 2680.0,
  AED: 3.67,
  INR: 84.4,
  CAD: 1.4,
  AUD: 1.53,
  JPY: 154.0,
  CHF: 0.88,
  CNY: 7.24,
  GHS: 15.9,
  RWF: 1370.0,
  ETB: 123.0,
  EGP: 49.5,
  MAD: 9.9,
  SAR: 3.75,
  QAR: 3.64,
  SGD: 1.34,
  NZD: 1.69,
  BRL: 5.8,
  MXN: 20.3,
  TRY: 34.6,
  PLN: 4.08,
  SEK: 10.9,
  NOK: 11.0,
  DKK: 6.89,
};

export const CURRENCY_COUNTRY_MAP: Record<string, { name: string; country: string }> = {
  USD: { name: 'US Dollar', country: 'United States' },
  KES: { name: 'Kenyan Shilling', country: 'Kenya' },
  EUR: { name: 'Euro', country: 'Eurozone' },
  GBP: { name: 'British Pound', country: 'United Kingdom' },
  NGN: { name: 'Nigerian Naira', country: 'Nigeria' },
  ZAR: { name: 'South African Rand', country: 'South Africa' },
  UGX: { name: 'Ugandan Shilling', country: 'Uganda' },
  TZS: { name: 'Tanzanian Shilling', country: 'Tanzania' },
  AED: { name: 'UAE Dirham', country: 'United Arab Emirates' },
  INR: { name: 'Indian Rupee', country: 'India' },
  CAD: { name: 'Canadian Dollar', country: 'Canada' },
  AUD: { name: 'Australian Dollar', country: 'Australia' },
  GHS: { name: 'Ghanaian Cedi', country: 'Ghana' },
  RWF: { name: 'Rwandan Franc', country: 'Rwanda' },
  ETB: { name: 'Ethiopian Birr', country: 'Ethiopia' },
  EGP: { name: 'Egyptian Pound', country: 'Egypt' },
  MAD: { name: 'Moroccan Dirham', country: 'Morocco' },
  SAR: { name: 'Saudi Riyal', country: 'Saudi Arabia' },
  QAR: { name: 'Qatari Riyal', country: 'Qatar' },
  SGD: { name: 'Singapore Dollar', country: 'Singapore' },
  JPY: { name: 'Japanese Yen', country: 'Japan' },
  CHF: { name: 'Swiss Franc', country: 'Switzerland' },
  CNY: { name: 'Chinese Yuan', country: 'China' },
  NZD: { name: 'New Zealand Dollar', country: 'New Zealand' },
  BRL: { name: 'Brazilian Real', country: 'Brazil' },
  MXN: { name: 'Mexican Peso', country: 'Mexico' },
  TRY: { name: 'Turkish Lira', country: 'Turkey' },
  PLN: { name: 'Polish Zloty', country: 'Poland' },
  SEK: { name: 'Swedish Krona', country: 'Sweden' },
  NOK: { name: 'Norwegian Krone', country: 'Norway' },
  DKK: { name: 'Danish Krone', country: 'Denmark' },
  BWP: { name: 'Botswana Pula', country: 'Botswana' },
  MUR: { name: 'Mauritian Rupee', country: 'Mauritius' },
  ZMW: { name: 'Zambian Kwacha', country: 'Zambia' },
  XOF: { name: 'West African CFA', country: 'WAEMU' },
  XAF: { name: 'Central African CFA', country: 'CEMAC' },
  THB: { name: 'Thai Baht', country: 'Thailand' },
  IDR: { name: 'Indonesian Rupiah', country: 'Indonesia' },
  MYR: { name: 'Malaysian Ringgit', country: 'Malaysia' },
  PHP: { name: 'Philippine Peso', country: 'Philippines' },
  PKR: { name: 'Pakistani Rupee', country: 'Pakistan' },
  BDT: { name: 'Bangladeshi Taka', country: 'Bangladesh' },
  KRW: { name: 'South Korean Won', country: 'South Korea' },
  HKD: { name: 'Hong Kong Dollar', country: 'Hong Kong' },
  ILS: { name: 'Israeli Shekel', country: 'Israel' },
};

export function formatMoney(
  usdAmount: number,
  currencyCode: string,
  rates: Record<string, number>,
  options?: { compact?: boolean }
): string {
  const rate = rates[currencyCode] ?? FALLBACK_USD_RATES[currencyCode] ?? 1;
  const converted = usdAmount * rate;
  const zeroDecimalCurrencies = new Set([
    'KES', 'UGX', 'TZS', 'NGN', 'JPY', 'KRW', 'RWF', 'IDR', 'XOF', 'XAF',
  ]);
  const maximumFractionDigits = zeroDecimalCurrencies.has(currencyCode) ? 0 : 2;
  const minimumFractionDigits =
    zeroDecimalCurrencies.has(currencyCode) || Number.isInteger(converted) ? 0 : 2;

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      notation: options?.compact ? 'compact' : 'standard',
      minimumFractionDigits: options?.compact ? 0 : minimumFractionDigits,
      maximumFractionDigits: options?.compact ? 1 : maximumFractionDigits,
    }).format(converted);
  } catch {
    return `${currencyCode} ${Math.round(converted).toLocaleString()}`;
  }
}

export function formatNativeCurrency(amount: number, currencyCode: string): string {
  const zeroDecimalCurrencies = new Set([
    'KES', 'UGX', 'TZS', 'NGN', 'JPY', 'KRW', 'RWF', 'IDR', 'XOF', 'XAF',
  ]);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: zeroDecimalCurrencies.has(currencyCode) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${Math.round(amount).toLocaleString()}`;
  }
}
