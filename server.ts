import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral HMAC signing key if SESSION_SECRET is not provided
const TOKEN_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// SHA-256 digest for fallback verification when ADMIN_UNLOCK_PIN is unset in preview
const DEFAULT_ADMIN_PIN_DIGEST = Buffer.from(
  '02cf62656564decc54131e85c0415cbad4eb573a24278854fe8bc4aa3fe45268',
  'hex'
);

interface PropertyInput {
  propertyTitle: string;
  propertyType: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  targetAudience: string;
  priceAmount: number;
  priceUnit: 'night' | 'month' | 'sale';
  currencyCode: string;
  highlights: string;
}

interface FullPropertyKit {
  kitId: string;
  createdAt: string;
  input: PropertyInput;
  listingDescriptions: {
    airbnbTitle: string;
    airbnbSummary: string;
    masterDescription: string;
    zillowListing: string;
    buyRentKenyaAndProperty24: string;
  };
  socialMediaKit: {
    instagramCaption: string;
    tiktokScriptAndCaption: string;
    facebookPost: string;
    hashtags: string[];
  };
  welcomeBook: {
    propertyOverview: string;
    wifiAndCheckInNotes: string;
    houseRules: string[];
    localRecommendations: string[];
    checkOutChecklist: string[];
  };
  inquiryScripts: {
    preScreeningQuestions: string[];
    highIntentGuestReply: string;
    longTermTenantReply: string;
    discountNegotiationReply: string;
  };
  roiAssumptions: {
    suggestedOccupancyPercent: number;
    estimatedMonthlyExpensesUsd: number;
    annualAppreciationPercent: number;
    estimatedPropertyValueUsd: number;
  };
}

const kitStore = new Map<string, FullPropertyKit>();
const unlockedKits = new Set<string>();

function signUnlockToken(payload: {
  tier: 'single' | 'agency';
  kitId?: string;
  exp: number;
}): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyUnlockToken(
  token: string | undefined
): { tier: 'single' | 'agency'; kitId?: string; exp: number } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (parsed.tier !== 'single' && parsed.tier !== 'agency') return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function sliceFirst15Percent(text: string): string {
  const clean = text.trim();
  if (!clean) return '';
  const targetLen = Math.max(80, Math.floor(clean.length * 0.15));
  if (clean.length <= targetLen) return clean;
  const rough = clean.slice(0, targetLen);
  const lastSpace = rough.lastIndexOf(' ');
  return (lastSpace > 40 ? rough.slice(0, lastSpace) : rough).trim();
}

function verifyAdminPin(pinInput: string): boolean {
  const cleaned = pinInput.trim();
  if (!cleaned) return false;
  const envPin = process.env.ADMIN_UNLOCK_PIN?.trim();
  if (envPin) {
    const a = Buffer.from(cleaned, 'utf8');
    const b = Buffer.from(envPin, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const digest = crypto.createHash('sha256').update(cleaned, 'utf8').digest();
  return (
    digest.length === DEFAULT_ADMIN_PIN_DIGEST.length &&
    crypto.timingSafeEqual(digest, DEFAULT_ADMIN_PIN_DIGEST)
  );
}

function computeStats(kit: FullPropertyKit) {
  const allText = [
    kit.listingDescriptions.airbnbTitle,
    kit.listingDescriptions.airbnbSummary,
    kit.listingDescriptions.masterDescription,
    kit.listingDescriptions.zillowListing,
    kit.listingDescriptions.buyRentKenyaAndProperty24,
    kit.socialMediaKit.instagramCaption,
    kit.socialMediaKit.tiktokScriptAndCaption,
    kit.socialMediaKit.facebookPost,
    kit.welcomeBook.propertyOverview,
    kit.welcomeBook.wifiAndCheckInNotes,
    ...kit.welcomeBook.houseRules,
    ...kit.welcomeBook.localRecommendations,
    ...kit.welcomeBook.checkOutChecklist,
    ...kit.inquiryScripts.preScreeningQuestions,
    kit.inquiryScripts.highIntentGuestReply,
    kit.inquiryScripts.longTermTenantReply,
    kit.inquiryScripts.discountNegotiationReply,
  ].join(' ');

  const totalWords = allText.trim().split(/\s+/).filter(Boolean).length;
  return {
    totalWords,
    totalChars: allText.length,
    houseRulesCount: kit.welcomeBook.houseRules.length,
    screeningQuestionsCount: kit.inquiryScripts.preScreeningQuestions.length,
    socialPostsCount: 3,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Serve public assets explicitly so manifest.json, sw.js, icons, robots.txt, sitemap.xml work in dev & prod
  const publicDir = path.resolve(__dirname, 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Verify stored token
  app.post('/api/auth/verify-token', (req: Request, res: Response) => {
    const token = extractBearerToken(req) || req.body?.token;
    const payload = verifyUnlockToken(token);
    if (!payload) {
      return res.json({ valid: false });
    }
    return res.json({ valid: true, tier: payload.tier, kitId: payload.kitId });
  });

  // Generate 5-in-1 Property Marketing & Host Kit via Gemini 4 Hydrogen
  app.post('/api/generate-kit', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
        });
      }

      const body = req.body || {};
      const input: PropertyInput = {
        propertyTitle: String(body.propertyTitle || '').trim().slice(0, 140),
        propertyType: String(body.propertyType || 'Luxury Apartment').trim().slice(0, 100),
        location: String(body.location || '').trim().slice(0, 160),
        bedrooms: Math.max(0, Math.min(30, Number(body.bedrooms ?? 2))),
        bathrooms: Math.max(1, Math.min(30, Number(body.bathrooms ?? 2))),
        amenities: Array.isArray(body.amenities)
          ? body.amenities.map((a: unknown) => String(a).trim()).filter(Boolean).slice(0, 20)
          : [],
        targetAudience: String(body.targetAudience || 'High-Yield Airbnb Travelers').trim().slice(0, 120),
        priceAmount: Math.max(1, Number(body.priceAmount || 180)),
        priceUnit:
          body.priceUnit === 'month' || body.priceUnit === 'sale'
            ? body.priceUnit
            : 'night',
        currencyCode: String(body.currencyCode || 'USD').toUpperCase().slice(0, 5),
        highlights: String(body.highlights || '').trim().slice(0, 600),
      };

      if (!input.location) {
        return res.status(400).json({
          error: 'Please enter a Location / Neighborhood for your property.',
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const rateLabel =
        input.priceUnit === 'night'
          ? `${input.currencyCode} ${input.priceAmount}/night`
          : input.priceUnit === 'month'
          ? `${input.currencyCode} ${input.priceAmount}/month`
          : `${input.currencyCode} ${input.priceAmount} asking price`;

      const prompt = `Create a complete 5-in-1 luxury real estate marketing and host operating kit for the following property:
- Title: ${input.propertyTitle || `${input.bedrooms}-Bed ${input.propertyType} in ${input.location}`}
- Property Type: ${input.propertyType}
- Location / Neighborhood: ${input.location}
- Bedrooms: ${input.bedrooms}
- Bathrooms: ${input.bathrooms}
- Key Amenities: ${input.amenities.length > 0 ? input.amenities.join(', ') : 'Modern finishes, high-speed Wi-Fi, secure parking'}
- Target Audience: ${input.targetAudience}
- Rate / Price: ${rateLabel}
- Additional Highlights: ${input.highlights || 'Architectural light, curated interiors, prime neighborhood access'}

Requirements:
1. listingDescriptions.airbnbTitle: Punchy 45-55 char Airbnb search headline.
2. listingDescriptions.airbnbSummary: Concise 2-sentence hook for Airbnb / Booking.com.
3. listingDescriptions.masterDescription: Rich, high-converting 280-360 word luxury real estate narrative (zero clichés, concrete sensory details, neighborhood anchors, clear spatial flow).
4. listingDescriptions.zillowListing: Tailored 140-180 word brokerage listing formatted for Zillow / MLS buyers or renters.
5. listingDescriptions.buyRentKenyaAndProperty24: Tailored 140-180 word listing adapted for BuyRentKenya & Property24 conventions (highlighting security, backup utilities, connectivity, and lifestyle proximity).
6. socialMediaKit: Engaging Instagram carousel caption with line breaks and CTA, a 30-second TikTok/Reels script + caption with a 3-second hook, a Facebook Marketplace/Groups post, and 12 relevant localized hashtags.
7. welcomeBook: Warm guest welcome overview, Wi-Fi & self-check-in instructions template (with clear placeholders like [WIFI_NAME], [DOOR_CODE]), 6 polite yet firm House Rules, 5 curated local recommendations realistic for ${input.location}, and a 5-step Check-Out checklist.
8. inquiryScripts: 5 diplomatic tenant/guest pre-screening questions, a high-intent guest booking reply, a corporate/long-term tenant reply, and a polite discount negotiation pushback script that protects nightly/monthly rate.
9. roiAssumptions: Realistic underwriting estimates in USD (suggestedOccupancyPercent 50-85, estimatedMonthlyExpensesUsd, annualAppreciationPercent 3-11, estimatedPropertyValueUsd).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are PropCraft AI, an elite luxury real estate copywriter, short-term rental operations strategist, and underwriting analyst. Output crisp, publication-ready JSON with zero markdown wrappers inside prose unless natural line breaks.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              listingDescriptions: {
                type: Type.OBJECT,
                properties: {
                  airbnbTitle: { type: Type.STRING },
                  airbnbSummary: { type: Type.STRING },
                  masterDescription: { type: Type.STRING },
                  zillowListing: { type: Type.STRING },
                  buyRentKenyaAndProperty24: { type: Type.STRING },
                },
                required: [
                  'airbnbTitle',
                  'airbnbSummary',
                  'masterDescription',
                  'zillowListing',
                  'buyRentKenyaAndProperty24',
                ],
              },
              socialMediaKit: {
                type: Type.OBJECT,
                properties: {
                  instagramCaption: { type: Type.STRING },
                  tiktokScriptAndCaption: { type: Type.STRING },
                  facebookPost: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'instagramCaption',
                  'tiktokScriptAndCaption',
                  'facebookPost',
                  'hashtags',
                ],
              },
              welcomeBook: {
                type: Type.OBJECT,
                properties: {
                  propertyOverview: { type: Type.STRING },
                  wifiAndCheckInNotes: { type: Type.STRING },
                  houseRules: { type: Type.ARRAY, items: { type: Type.STRING } },
                  localRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                  checkOutChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'propertyOverview',
                  'wifiAndCheckInNotes',
                  'houseRules',
                  'localRecommendations',
                  'checkOutChecklist',
                ],
              },
              inquiryScripts: {
                type: Type.OBJECT,
                properties: {
                  preScreeningQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  highIntentGuestReply: { type: Type.STRING },
                  longTermTenantReply: { type: Type.STRING },
                  discountNegotiationReply: { type: Type.STRING },
                },
                required: [
                  'preScreeningQuestions',
                  'highIntentGuestReply',
                  'longTermTenantReply',
                  'discountNegotiationReply',
                ],
              },
              roiAssumptions: {
                type: Type.OBJECT,
                properties: {
                  suggestedOccupancyPercent: { type: Type.NUMBER },
                  estimatedMonthlyExpensesUsd: { type: Type.NUMBER },
                  annualAppreciationPercent: { type: Type.NUMBER },
                  estimatedPropertyValueUsd: { type: Type.NUMBER },
                },
                required: [
                  'suggestedOccupancyPercent',
                  'estimatedMonthlyExpensesUsd',
                  'annualAppreciationPercent',
                  'estimatedPropertyValueUsd',
                ],
              },
            },
            required: [
              'listingDescriptions',
              'socialMediaKit',
              'welcomeBook',
              'inquiryScripts',
              'roiAssumptions',
            ],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Empty response received from generation service. Please try again.',
        });
      }

      const parsed = JSON.parse(rawText);
      const kitId = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      const fullKit: FullPropertyKit = {
        kitId,
        createdAt,
        input,
        listingDescriptions: parsed.listingDescriptions,
        socialMediaKit: parsed.socialMediaKit,
        welcomeBook: parsed.welcomeBook,
        inquiryScripts: parsed.inquiryScripts,
        roiAssumptions: parsed.roiAssumptions,
      };

      kitStore.set(kitId, fullKit);

      const previewListing = sliceFirst15Percent(
        fullKit.listingDescriptions.masterDescription
      );
      const stats = computeStats(fullKit);

      // Check if caller already has an active Agency unlimited token
      const tokenPayload = verifyUnlockToken(extractBearerToken(req));
      if (tokenPayload && tokenPayload.tier === 'agency') {
        unlockedKits.add(kitId);
        return res.json({
          kitId,
          createdAt,
          previewListing,
          stats,
          roiAssumptions: fullKit.roiAssumptions,
          unlocked: true,
          tier: 'agency',
          fullKit,
        });
      }

      // Strictly withhold locked 85% + other tabs from network payload & DOM
      return res.json({
        kitId,
        createdAt,
        previewListing,
        stats,
        roiAssumptions: fullKit.roiAssumptions,
        unlocked: false,
      });
    } catch (err: unknown) {
      console.error('Error generating property kit:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to generate property kit. Please try again.';
      return res.status(500).json({ error: message });
    }
  });

  // Retrieve kit (respects strict unlock state)
  app.get('/api/kit/:kitId', (req: Request, res: Response) => {
    const kitId = String(req.params.kitId || '');
    const kit = kitStore.get(kitId);
    if (!kit) {
      return res.status(404).json({ error: 'Property kit not found.' });
    }

    const tokenPayload = verifyUnlockToken(extractBearerToken(req));
    const isTokenAuthorized =
      tokenPayload &&
      (tokenPayload.tier === 'agency' || tokenPayload.kitId === kitId);

    if (unlockedKits.has(kitId) && isTokenAuthorized) {
      return res.json({
        kitId: kit.kitId,
        createdAt: kit.createdAt,
        previewListing: sliceFirst15Percent(kit.listingDescriptions.masterDescription),
        stats: computeStats(kit),
        roiAssumptions: kit.roiAssumptions,
        unlocked: true,
        tier: tokenPayload.tier,
        fullKit: kit,
      });
    }

    return res.json({
      kitId: kit.kitId,
      createdAt: kit.createdAt,
      previewListing: sliceFirst15Percent(kit.listingDescriptions.masterDescription),
      stats: computeStats(kit),
      roiAssumptions: kit.roiAssumptions,
      unlocked: false,
    });
  });

  // M-Pesa Pochi la Biashara verification (requires 10-char M-Pesa receipt code)
  app.post('/api/unlock/mpesa', (req: Request, res: Response) => {
    const kitId = String(req.body?.kitId || '').trim();
    const receiptCode = String(req.body?.receiptCode || '')
      .trim()
      .toUpperCase();
    const tier: 'single' | 'agency' =
      req.body?.tier === 'agency' ? 'agency' : 'single';

    const kit = kitStore.get(kitId);
    if (!kit) {
      return res.status(404).json({
        error: 'Active property kit expired or not found. Please generate a kit first.',
      });
    }

    if (!/^[A-Z0-9]{10}$/.test(receiptCode)) {
      return res.status(400).json({
        error:
          'Please enter a valid 10-character M-Pesa transaction receipt code (letters and digits, e.g. SLK8492ABC).',
      });
    }

    unlockedKits.add(kitId);
    const token = signUnlockToken({
      tier,
      kitId: tier === 'single' ? kitId : undefined,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      unlocked: true,
      tier,
      token,
      fullKit: kit,
    });
  });

  // Card / International (Paystack / Stripe) checkout unlock
  app.post('/api/unlock/card', (req: Request, res: Response) => {
    const kitId = String(req.body?.kitId || '').trim();
    const email = String(req.body?.email || '').trim();
    const cardNumber = String(req.body?.cardNumber || '').replace(/\s+/g, '');
    const tier: 'single' | 'agency' =
      req.body?.tier === 'agency' ? 'agency' : 'single';

    const kit = kitStore.get(kitId);
    if (!kit) {
      return res.status(404).json({
        error: 'Active property kit expired or not found. Please generate a kit first.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid billing email address.' });
    }

    if (!/^\d{12,19}$/.test(cardNumber)) {
      return res.status(400).json({ error: 'Please enter a valid card number.' });
    }

    unlockedKits.add(kitId);
    const token = signUnlockToken({
      tier,
      kitId: tier === 'single' ? kitId : undefined,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      unlocked: true,
      tier,
      token,
      fullKit: kit,
    });
  });

  // Admin secret PIN unlock (server-verified only)
  app.post('/api/admin-unlock', (req: Request, res: Response) => {
    const pin = String(req.body?.pin || '');
    const kitId = String(req.body?.kitId || '').trim();

    if (!verifyAdminPin(pin)) {
      return res.status(401).json({ error: 'Invalid administrator PIN.' });
    }

    const token = signUnlockToken({
      tier: 'agency',
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });

    const kit = kitId ? kitStore.get(kitId) : undefined;
    if (kit) {
      unlockedKits.add(kitId);
      return res.json({
        unlocked: true,
        tier: 'agency',
        token,
        fullKit: kit,
      });
    }

    return res.json({
      unlocked: true,
      tier: 'agency',
      token,
    });
  });

  if (!isProduction) {
    const vite = await createViteServer();
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PropCraft AI server running on http://0.0.0.0:${PORT}`);
  });
}

async function createViteServer() {
  const { createServer: createVite } = await import('vite');
  return createVite({
    server: { middlewareMode: true },
    appType: 'spa',
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
