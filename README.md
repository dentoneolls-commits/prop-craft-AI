# PropCraft AI

Instant AI Property Listing, Airbnb Welcome Guide & Real Estate Marketing Generator with global currency conversion, PWA offline support, SEO landing pages, and a gated 5-in-1 property kit bundle.

## Quick Setup & Rebranding Guide

All personal contact details, verification tokens, admin PINs, and payment credentials have been stripped from this codebase so you can safely configure your own instance in minutes.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

#### Where to Add Your Gemini API Key
- Set `GEMINI_API_KEY` in `.env` (or in your hosting platform's **Secrets / Environment Variables** panel).
- Keep this key **server-side only**—it is used exclusively in `server.ts` and never sent to the browser.

#### Where to Set Your Admin Unlock PIN
- Set `ADMIN_UNLOCK_PIN` in `.env` (or server environment variables).
- The footer **Admin** unlock endpoint (`POST /api/admin-unlock`) validates strictly against `process.env.ADMIN_UNLOCK_PIN`. If it is left empty, admin PIN unlock is disabled.

#### Where to Add Your Branding & Support Contact Info
Update the public variables in `.env`:
- `VITE_APP_NAME` — Your brand name (default: `PropCraft AI`)
- `VITE_APP_DOMAIN` — Your production domain (default: `example.com`)
- `VITE_SUPPORT_EMAIL` — Your support email address (default: `support@example.com`)

You can also customize pricing (`singlePropertyUsd` and `agencyMonthlyUsd`) in `src/config.ts`.

#### Where to Add Your Payment Credentials
- **M-Pesa / Mobile Money display details**: Set `VITE_PAYMENT_PHONE` and `VITE_PAYMENT_DISPLAY_NAME` in `.env`.
- **M-Pesa Daraja API (optional live verification)**: Set `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, and `MPESA_SHORTCODE` server-side in `.env`.
- **PayPal (optional)**: Set `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `PAYPAL_MERCHANT_EMAIL` in `.env`.
- **Stripe (optional)**: Set `STRIPE_SECRET_KEY` (server-side) and `VITE_STRIPE_PUBLISHABLE_KEY` (client-side) in `.env`.
- **Paystack (optional)**: Set `PAYSTACK_SECRET_KEY` (server-side) and `VITE_PAYSTACK_PUBLIC_KEY` (client-side) in `.env`.

> **Note:** Payment checkout endpoints in `server.ts` currently validate form formats and receipt codes for immediate unlocking. Before accepting live payments in production, connect `/api/unlock/mpesa` and `/api/unlock/card` to your live gateway webhook/verification APIs using the credentials above.

### 3. Update Domain & Search Console Tags

Before launching on your custom domain:
1. Replace `https://example.com` in `public/robots.txt` and `public/sitemap.xml` with your live domain.
2. Add your own Google Search Console verification meta tag inside `index.html` (replacing the placeholder comment).
3. Update `APP_URL` in `.env` to match your deployed URL.

### 4. Run Locally

```bash
npm run dev
```

The Express server + Vite middleware starts on `http://localhost:3000`.

### 5. Build & Run for Production

```bash
npm run build
npm run start
```
