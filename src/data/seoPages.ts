import { BundleTab, PropertyInput } from '../types/propcraft';

export interface SeoPageConfig {
  path: string;
  navLabel: string;
  title: string;
  metaDescription: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  defaultTab: BundleTab;
  prefill: Partial<PropertyInput>;
  highlights: Array<{ heading: string; body: string }>;
  faqs: Array<{ question: string; answer: string }>;
}

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  '/': {
    path: '/',
    navLabel: 'Home',
    title: 'PropCraft AI – Property Listing, Airbnb Guide & ROI Generator',
    metaDescription:
      'Generate high-converting property listings, Airbnb welcome books, social captions, tenant screening scripts, and rental ROI forecasts with PropCraft AI.',
    heroEyebrow: '5-in-1 Property Marketing & Host Operating Kit',
    heroHeadline: 'Turn any property brief into a complete marketing & host kit in seconds.',
    heroSubheadline:
      'Built for real estate agents, landlords, and short-term rental hosts across Airbnb, Zillow, BuyRentKenya, and Property24.',
    defaultTab: 'listings',
    prefill: {},
    highlights: [
      {
        heading: 'Multi-Portal Listing Copy',
        body: 'Tailored copy calibrated for Airbnb search headlines, Booking.com amenities, Zillow editorial briefs, BuyRentKenya, and Property24.',
      },
      {
        heading: 'Printable Guest Welcome Book',
        body: 'Export a formatted house rules, Wi-Fi check-in, and local guide PDF ready for dining tables or digital WhatsApp handoffs.',
      },
      {
        heading: 'Global Currency ROI Modeling',
        body: 'Live exchange-rate yield projections across USD, KES, EUR, GBP, NGN, ZAR, AED, and 150+ currencies with offline fallback.',
      },
    ],
    faqs: [
      {
        question: 'What is included in the 5-in-1 Property Bundle?',
        answer:
          'Every generation creates multi-portal listing descriptions, Instagram/TikTok/Facebook captions with hashtags, a printable Guest Welcome Book & House Rules PDF, tenant/guest screening scripts, and a live Rental Yield & ROI calculator.',
      },
      {
        question: 'How does the Single Property Kit compare to Agency Unlimited?',
        answer:
          'Single Property Kit ($25 one-time) unlocks the complete bundle and PDF/Word exports for your active listing. Agency & Superhost Unlimited ($59/month) unlocks unlimited properties, ROI exports, and your saved offline property library.',
      },
    ],
  },
  '/airbnb-description-generator': {
    path: '/airbnb-description-generator',
    navLabel: 'Airbnb Descriptions',
    title: 'Airbnb Description Generator – High-Converting Host Copy | PropCraft AI',
    metaDescription:
      'Write irresistible Airbnb titles, space summaries, and Booking.com descriptions that boost click-through rates and direct bookings.',
    heroEyebrow: 'Airbnb & Booking.com Listing Engine',
    heroHeadline: 'Airbnb descriptions engineered to convert browsers into booked nights.',
    heroSubheadline:
      'Generate punchy 50-character Airbnb titles, sensory walkthrough paragraphs, and amenity highlights tailored to your guest demographic.',
    defaultTab: 'listings',
    prefill: {
      propertyType: 'Short-Term Airbnb Apartment',
      priceUnit: 'night',
      targetAudience: 'High-Yield Airbnb Travelers',
    },
    highlights: [
      {
        heading: '50-Character Search Hooks',
        body: 'Craft titles optimized for mobile Airbnb search cards where the first 32 characters determine click-through rate.',
      },
      {
        heading: 'Sensory Room-by-Room Flow',
        body: 'Guide guests from morning coffee on the balcony to evening workspace comfort without generic clichés.',
      },
      {
        heading: 'Instant Booking.com Adaptation',
        body: 'Get a parallel structured summary built for Booking.com and Vrbo travelers.',
      },
    ],
    faqs: [
      {
        question: 'Does the generator follow Airbnb title character limits?',
        answer:
          'Yes. PropCraft AI formats your headline to stay crisp within Airbnb’s mobile display limits while front-loading high-demand amenities.',
      },
    ],
  },
  '/real-estate-listing-writer': {
    path: '/real-estate-listing-writer',
    navLabel: 'Listing Writer',
    title: 'Real Estate Listing Writer for Zillow, BuyRentKenya & Property24 | PropCraft AI',
    metaDescription:
      'Create persuasive residential and investment property listings for Zillow, BuyRentKenya, and Property24 in seconds.',
    heroEyebrow: 'Multi-Portal Brokerage Copywriter',
    heroHeadline: 'Editorial real estate listings for Zillow, BuyRentKenya & Property24.',
    heroSubheadline:
      'Transform raw specs—bedrooms, neighborhood, finishes, and asking price—into authoritative sales and leasing prose.',
    defaultTab: 'listings',
    prefill: {
      propertyType: 'Luxury Residence for Sale',
      priceUnit: 'sale',
      targetAudience: 'Family Homebuyers & Investors',
    },
    highlights: [
      {
        heading: 'Regional Portal Nuance',
        body: 'Includes dedicated variations for North American MLS/Zillow buyers as well as East & Southern African portal conventions.',
      },
      {
        heading: 'Neighborhood Positioning',
        body: 'Highlights schools, transit corridors, security infrastructure, and lifestyle anchors naturally.',
      },
      {
        heading: 'Zero Cliché Filtering',
        body: 'Replaces tired filler phrases with concrete architectural finishes and spatial benefits.',
      },
    ],
    faqs: [
      {
        question: 'Can I switch between rental and sale listing copy?',
        answer:
          'Yes. Choose Per Night, Per Month, or Asking Sale Price in the form and the copy automatically adapts to buyers or tenants.',
      },
    ],
  },
  '/airbnb-house-rules-template': {
    path: '/airbnb-house-rules-template',
    navLabel: 'House Rules PDF',
    title: 'Airbnb House Rules Template & Printable Welcome Book PDF | PropCraft AI',
    metaDescription:
      'Generate a customized, printable Airbnb Guest Welcome Book and House Rules PDF with Wi-Fi instructions and checkout checklists.',
    heroEyebrow: 'Guest Experience & Property Protection',
    heroHeadline: 'Printable Airbnb Welcome Books & clear House Rules PDFs.',
    heroSubheadline:
      'Protect your property with polite, unambiguous house rules, self-check-in notes, local dining picks, and a 1-page checkout checklist.',
    defaultTab: 'welcome',
    prefill: {
      propertyType: 'Short-Term Airbnb Villa',
      priceUnit: 'night',
      targetAudience: 'Vacation Families & Remote Workers',
    },
    highlights: [
      {
        heading: 'Print-Ready A4 / Letter PDF',
        body: 'Download a clean, typographic Guest Welcome Dossier PDF ready to frame or bind on your coffee table.',
      },
      {
        heading: 'Firm Yet Hospitable Tone',
        body: 'Communicate quiet hours, visitor policies, and pool safety without sounding hostile to five-star guests.',
      },
      {
        heading: 'Checkout Friction Reduction',
        body: 'Clear 5-step departure instructions that keep turnover cleaners on schedule.',
      },
    ],
    faqs: [
      {
        question: 'Can I download the Welcome Book as a real PDF?',
        answer:
          'Yes. Once unlocked, click Download Printable PDF to generate a formatted multi-section PDF document directly in your browser.',
      },
    ],
  },
  '/rental-yield-calculator': {
    path: '/rental-yield-calculator',
    navLabel: 'ROI Calculator',
    title: 'Rental Yield & Airbnb ROI Calculator (Global Currencies) | PropCraft AI',
    metaDescription:
      'Calculate gross yield, net cap rate, annual cash flow, and payback period in USD, KES, EUR, GBP, NGN, and 150+ currencies.',
    heroEyebrow: 'Real-Time Property Underwriting',
    heroHeadline: 'Rental yield & net ROI forecasts synced to live global currencies.',
    heroSubheadline:
      'Model occupancy scenarios, operating expenses, management fees, and net annual cash flow across 150+ currencies.',
    defaultTab: 'roi',
    prefill: {
      propertyType: 'Investment Apartment',
      priceUnit: 'night',
      targetAudience: 'Real Estate Investors',
    },
    highlights: [
      {
        heading: 'Live er-api.com FX Sync',
        body: 'Compare nightly rates and acquisition costs seamlessly across KES, USD, GBP, EUR, NGN, ZAR, and AED.',
      },
      {
        heading: 'Net vs. Gross Clarity',
        body: 'Accounts for occupancy sensitivity, utility overhead, maintenance reserves, and co-host management fees.',
      },
      {
        heading: 'Tabular Financial Precision',
        body: 'Audit-grade tabular figures for investor pitch decks and owner onboarding.',
      },
    ],
    faqs: [
      {
        question: 'Are currency rates updated live?',
        answer:
          'Yes. PropCraft AI fetches live exchange rates via er-api.com and retains verified offline fallback rates if you lose connectivity.',
      },
    ],
  },
  '/property-instagram-captions': {
    path: '/property-instagram-captions',
    navLabel: 'Social Captions',
    title: 'Property Instagram, TikTok & Facebook Captions Generator | PropCraft AI',
    metaDescription:
      'Generate scroll-stopping real estate Instagram captions, TikTok video hooks, Facebook Marketplace copy, and targeted hashtags.',
    heroEyebrow: 'Social Video & Carousel Copy',
    heroHeadline: 'Scroll-stopping Instagram, TikTok & Facebook property copy.',
    heroSubheadline:
      'Pair your property reels and walkthrough carousels with hook-first scripts, buyer CTAs, and hyper-local real estate hashtags.',
    defaultTab: 'social',
    prefill: {
      propertyType: 'Modern Penthouse',
      priceUnit: 'month',
      targetAudience: 'Young Professionals & Expats',
    },
    highlights: [
      {
        heading: '3-Second TikTok & Reels Hooks',
        body: 'Opening visual and spoken hooks designed to hold attention on vertical video tours.',
      },
      {
        heading: 'Instagram Carousel Storytelling',
        body: 'Structured captions with line breaks, amenity bullets, and DM-trigger calls to action.',
      },
      {
        heading: 'Localized Hashtag Clusters',
        body: 'Balanced mix of neighborhood tags, luxury lifestyle tags, and buyer-intent tags.',
      },
    ],
    faqs: [
      {
        question: 'Does it work for Facebook Marketplace and WhatsApp Channels?',
        answer:
          'Yes. The Social Media Kit outputs dedicated copy formatted for Instagram, TikTok scripts, and Facebook Groups/Marketplace.',
      },
    ],
  },
  '/landlord-tenant-screening-kit': {
    path: '/landlord-tenant-screening-kit',
    navLabel: 'Screening Kit',
    title: 'Landlord Tenant Screening & Guest Inquiry Reply Scripts | PropCraft AI',
    metaDescription:
      'Pre-screen Airbnb guests and long-term tenants with diplomatic vetting questions and instant discount-negotiation reply templates.',
    heroEyebrow: 'Lead Qualification & Vetting Scripts',
    heroHeadline: 'Tenant screening questions & high-converting inquiry reply scripts.',
    heroSubheadline:
      'Respond to WhatsApp, Airbnb, and email inquiries in seconds while filtering out party risks and unqualified applicants.',
    defaultTab: 'scripts',
    prefill: {
      propertyType: 'Furnished Long-Term Apartment',
      priceUnit: 'month',
      targetAudience: 'Corporate Tenants & Diplomats',
    },
    highlights: [
      {
        heading: 'Pre-Screening Questionnaires',
        body: 'Verify occupancy count, employment or travel purpose, stay duration, and house-rule acknowledgement upfront.',
      },
      {
        heading: 'Firm Discount Pushback',
        body: 'Polite scripts that hold your nightly rate while offering value-adds instead of margin erosion.',
      },
      {
        heading: 'WhatsApp & Email Ready',
        body: 'Concise message blocks formatted for fast mobile copy-paste replies.',
      },
    ],
    faqs: [
      {
        question: 'Can these scripts be used for both short-term and long-term rentals?',
        answer:
          'Yes. Every kit includes separate templates for short-term Airbnb guests, long-term lease applicants, and rate negotiations.',
      },
    ],
  },
  '/luxury-villa-listing-generator': {
    path: '/luxury-villa-listing-generator',
    navLabel: 'Luxury Villas',
    title: 'Luxury Villa & Coastal Estate Listing Generator | PropCraft AI',
    metaDescription:
      'Craft bespoke architectural marketing narratives for luxury beachfront villas, safari estates, and trophy penthouses.',
    heroEyebrow: 'Private Client & Trophy Asset Copy',
    heroHeadline: 'Architectural narratives for luxury villas, estates & penthouses.',
    heroSubheadline:
      'Elevate high-ticket listings with refined editorial prose covering materiality, indoor-outdoor flow, privacy, and concierge services.',
    defaultTab: 'listings',
    prefill: {
      propertyType: 'Luxury Coastal Villa',
      bedrooms: 5,
      bathrooms: 6,
      priceUnit: 'night',
      targetAudience: 'Ultra-High-Net-Worth Travelers',
    },
    highlights: [
      {
        heading: 'Editorial Tone Without Puffery',
        body: 'Architectural Digest-grade phrasing that lets travertine, infinity pools, and panoramic views speak with authority.',
      },
      {
        heading: 'Private Concierge Positioning',
        body: 'Highlights private chefs, airport transfers, solar backup, and gated security seamlessly.',
      },
      {
        heading: 'Multi-Currency Price Framing',
        body: 'Present rates accurately to international buyers in USD, EUR, GBP, AED, KES, or ZAR.',
      },
    ],
    faqs: [
      {
        question: 'Is this suited for boutique coastal villas in Diani, Cape Town, or Mallorca?',
        answer:
          'Yes. Specify any neighborhood or coastal destination and PropCraft AI weaves local lifestyle markers into every section.',
      },
    ],
  },
  '/commercial-property-brochure': {
    path: '/commercial-property-brochure',
    navLabel: 'Commercial',
    title: 'Commercial Property Brochure & Office Leasing Copy Generator | PropCraft AI',
    metaDescription:
      'Generate commercial real estate brochures, Grade-A office leasing briefs, retail frontage summaries, and cap rate projections.',
    heroEyebrow: 'Commercial & Mixed-Use Assets',
    heroHeadline: 'Commercial property brochures & Grade-A leasing briefs in seconds.',
    heroSubheadline:
      'Turn square footage, parking ratios, power backup, and NNN lease terms into crisp institutional-grade marketing packages.',
    defaultTab: 'listings',
    prefill: {
      propertyType: 'Grade-A Commercial Office Suite',
      bedrooms: 0,
      bathrooms: 4,
      priceUnit: 'month',
      targetAudience: 'Corporate & Retail Tenants',
    },
    highlights: [
      {
        heading: 'Tenant-Ready Spec Breakdown',
        body: 'Communicate fiber redundancy, backup generators, loading access, and floorplate efficiency clearly.',
      },
      {
        heading: 'Institutional Yield Calculator',
        body: 'Project gross/net lease yields and operating expense ratios in local or USD reporting currencies.',
      },
      {
        heading: 'Brokerage Inquiry Qualification',
        body: 'Pre-screen prospective corporate tenants on lease horizon, fit-out requirements, and space expansion.',
      },
    ],
    faqs: [
      {
        question: 'Can I enter 0 bedrooms for commercial spaces?',
        answer:
          'Yes. Setting bedrooms to 0 tailors the generated copy specifically for office, retail, or industrial commercial leasing.',
      },
    ],
  },
};

export const SEO_ROUTE_LIST = Object.values(SEO_PAGES).filter((p) => p.path !== '/');
