const viteEnv =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : ({} as Record<string, string | undefined>);

export const APP_CONFIG = {
  brandName: viteEnv.VITE_APP_NAME || 'PropCraft AI',
  tagline:
    'Instant AI Property Listing, Airbnb Welcome Guide & Real Estate Marketing Generator',
  domain: viteEnv.VITE_APP_DOMAIN || 'example.com',
  supportEmail: viteEnv.VITE_SUPPORT_EMAIL || 'support@example.com',

  // Public display payment settings (configure in .env via VITE_PAYMENT_PHONE / VITE_PAYMENT_DISPLAY_NAME)
  // Never store secret API keys, gateway secrets, or admin PINs in this client-side file.
  paymentPhone: viteEnv.VITE_PAYMENT_PHONE || '+1-000-000-0000',
  paymentDisplayName:
    viteEnv.VITE_PAYMENT_DISPLAY_NAME || 'Your Business Name',

  // Pricing (USD base)
  pricing: {
    singlePropertyUsd: 25,
    agencyMonthlyUsd: 59,
  },
};
