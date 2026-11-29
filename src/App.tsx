import React, { useEffect, useState } from 'react';
import { BookMarked, Building2, Trash2, WifiOff } from 'lucide-react';
import { AdminPinModal } from './components/AdminPinModal';
import { BundleViewer } from './components/BundleViewer';
import { Header } from './components/Header';
import { PricingSection } from './components/PricingSection';
import { PropertyForm } from './components/PropertyForm';
import { ShowcaseAndSeoSection } from './components/ShowcaseAndSeoSection';
import { SEO_PAGES, SEO_ROUTE_LIST, SeoPageConfig } from './data/seoPages';
import { useCurrencyRates } from './hooks/useCurrencyRates';
import {
  BundleTab,
  FullPropertyKit,
  GenerateKitResponse,
  PlanTier,
  PropertyInput,
  UnlockResponse,
} from './types/propcraft';

const DRAFT_STORAGE_KEY = 'propcraft_property_draft_v1';
const SAVED_LIBRARY_KEY = 'propcraft_unlocked_library_v1';
const AUTH_TOKEN_KEY = 'propcraft_unlock_token_v1';

const DEFAULT_PROPERTY_INPUT: PropertyInput = {
  propertyTitle: '',
  propertyType: 'Short-Term Airbnb Villa',
  location: 'Westlands, Nairobi',
  bedrooms: 3,
  bathrooms: 3,
  amenities: [
    'High-Speed Fiber Wi-Fi',
    'Solar Power Backup',
    'Smart Lock Self Check-In',
    '24/7 Manned Security',
  ],
  targetAudience: 'High-Yield Airbnb Travelers',
  priceAmount: 180,
  priceUnit: 'night',
  currencyCode: 'USD',
  highlights: '',
};

function updateHeadMetadata(page: SeoPageConfig) {
  document.title = page.title;
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute('content', page.metaDescription);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', page.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', page.metaDescription);
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute('content', page.title);
  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute('content', page.metaDescription);
}

export default function App() {
  const {
    selectedCurrency,
    setSelectedCurrency,
    rates,
    rateSource,
    allCurrencyOptions,
  } = useCurrencyRates();

  const [currentPath, setCurrentPath] = useState<string>(() => {
    const p = window.location.pathname;
    return SEO_PAGES[p] ? p : '/';
  });

  const currentSeoPage: SeoPageConfig = SEO_PAGES[currentPath] || SEO_PAGES['/'];

  const [propertyInput, setPropertyInput] = useState<PropertyInput>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROPERTY_INPUT, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROPERTY_INPUT;
  });

  const [activeTab, setActiveTab] = useState<BundleTab>(currentSeoPage.defaultTab);
  const [kitResponse, setKitResponse] = useState<GenerateKitResponse | null>(null);
  const [selectedTier, setSelectedTier] = useState<PlanTier>('single');
  const [unlockToken, setUnlockToken] = useState<string>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [savedLibrary, setSavedLibrary] = useState<FullPropertyKit[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_LIBRARY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [heroImgError, setHeroImgError] = useState(false);

  // Sync browser online/offline indicator
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Sync document SEO tags & browser history
  useEffect(() => {
    updateHeadMetadata(currentSeoPage);
  }, [currentSeoPage]);

  useEffect(() => {
    const handlePopState = () => {
      const next = SEO_PAGES[window.location.pathname]
        ? window.location.pathname
        : '/';
      setCurrentPath(next);
      const page = SEO_PAGES[next] || SEO_PAGES['/'];
      setActiveTab(page.defaultTab);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Offline auto-save to localStorage + Service Worker cache
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(propertyInput));
      if (navigator.serviceWorker?.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SAVE_DRAFT',
          payload: propertyInput,
        });
      }
    } catch {
      // ignore storage quota errors
    }
  }, [propertyInput]);

  // Keep property input currencyCode aligned with global converter
  useEffect(() => {
    setPropertyInput((prev) =>
      prev.currencyCode === selectedCurrency
        ? prev
        : { ...prev, currencyCode: selectedCurrency }
    );
  }, [selectedCurrency]);

  const navigateTo = (path: string, hash?: string) => {
    const target = SEO_PAGES[path] ? path : '/';
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    const page = SEO_PAGES[target] || SEO_PAGES['/'];
    setActiveTab(page.defaultTab);

    if (Object.keys(page.prefill).length > 0) {
      setPropertyInput((prev) => ({
        ...prev,
        ...page.prefill,
      }));
    }

    if (hash) {
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGenerate = async () => {
    setGenError('');
    setGenerating(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (unlockToken) {
        headers['Authorization'] = `Bearer ${unlockToken}`;
      }

      const res = await fetch('/api/generate-kit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...propertyInput,
          currencyCode: selectedCurrency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(
          data.error || 'Unable to generate property kit. Please try again.'
        );
        setGenerating(false);
        return;
      }

      const parsed = data as GenerateKitResponse;
      setKitResponse(parsed);

      if (parsed.unlocked && parsed.fullKit) {
        persistToLibrary(parsed.fullKit);
      }

      setTimeout(() => {
        document.getElementById('bundle')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } catch {
      setGenError(
        isOnline
          ? 'Network error connecting to generator service.'
          : 'You are currently offline. Your property draft is auto-saved and ready once reconnected.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const persistToLibrary = (fullKit: FullPropertyKit) => {
    setSavedLibrary((prev) => {
      const filtered = prev.filter((item) => item.kitId !== fullKit.kitId);
      const next = [fullKit, ...filtered].slice(0, 20);
      try {
        localStorage.setItem(SAVED_LIBRARY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleUnlocked = (res: UnlockResponse) => {
    setUnlockToken(res.token);
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, res.token);
    } catch {
      // ignore
    }

    setKitResponse((prev) =>
      prev
        ? {
            ...prev,
            unlocked: true,
            tier: res.tier,
            fullKit: res.fullKit,
          }
        : {
            kitId: res.fullKit.kitId,
            createdAt: res.fullKit.createdAt,
            previewListing:
              res.fullKit.listingDescriptions.masterDescription.slice(0, 120),
            stats: {
              totalWords: 600,
              totalChars: 3800,
              houseRulesCount: res.fullKit.welcomeBook.houseRules.length,
              screeningQuestionsCount:
                res.fullKit.inquiryScripts.preScreeningQuestions.length,
              socialPostsCount: 3,
            },
            roiAssumptions: res.fullKit.roiAssumptions,
            unlocked: true,
            tier: res.tier,
            fullKit: res.fullKit,
          }
    );

    if (res.fullKit) {
      persistToLibrary(res.fullKit);
    }
  };

  const handleAdminUnlockSuccess = (data: {
    token: string;
    fullKit?: unknown;
  }) => {
    setUnlockToken(data.token);
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    } catch {
      // ignore
    }

    if (data.fullKit) {
      const kit = data.fullKit as FullPropertyKit;
      setKitResponse((prev) =>
        prev
          ? {
              ...prev,
              unlocked: true,
              tier: 'agency',
              fullKit: kit,
            }
          : null
      );
      persistToLibrary(kit);
    }
  };

  const loadFromLibrary = (kit: FullPropertyKit) => {
    setPropertyInput(kit.input);
    setKitResponse({
      kitId: kit.kitId,
      createdAt: kit.createdAt,
      previewListing: kit.listingDescriptions.masterDescription.slice(0, 140),
      stats: {
        totalWords: 600,
        totalChars: 3800,
        houseRulesCount: kit.welcomeBook.houseRules.length,
        screeningQuestionsCount: kit.inquiryScripts.preScreeningQuestions.length,
        socialPostsCount: 3,
      },
      roiAssumptions: kit.roiAssumptions,
      unlocked: true,
      tier: 'agency',
      fullKit: kit,
    });
    document.getElementById('bundle')?.scrollIntoView({ behavior: 'smooth' });
  };

  const removeFromLibrary = (kitId: string) => {
    setSavedLibrary((prev) => {
      const next = prev.filter((k) => k.kitId !== kitId);
      try {
        localStorage.setItem(SAVED_LIBRARY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Header
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        currencyOptions={allCurrencyOptions}
        rateSource={rateSource}
        onNavigate={navigateTo}
      />

      {!isOnline && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900 flex items-center justify-center gap-2 no-print">
          <WifiOff className="h-3.5 w-3.5" />
          <span>
            Offline Mode — Property drafts and unlocked kits remain accessible
            locally.
          </span>
        </div>
      )}

      <main className="flex-1">
        {/* Luxury Editorial Hero */}
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 lg:px-8 lg:pt-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs font-semibold text-emerald-700">
                {currentSeoPage.heroEyebrow}
              </div>
              <h1
                className="mt-2 font-display font-extrabold tracking-tight text-[#0F172A] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.35rem)',
                  textWrap: 'balance',
                }}
              >
                {currentSeoPage.heroHeadline}
              </h1>
              <p className="mt-4 max-w-xl text-base text-slate-600 leading-relaxed">
                {currentSeoPage.heroSubheadline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#generator"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById('generator')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors whitespace-nowrap"
                >
                  Start Free 15% Preview
                </a>
                <span className="text-xs text-slate-500">
                  Airbnb · Zillow · BuyRentKenya · Property24
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-64 sm:h-80 lg:h-full lg:min-h-[340px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                {heroImgError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0F172A] p-8 text-center text-white">
                    <Building2 className="h-10 w-10 text-emerald-400" />
                    <span className="mt-3 font-display text-lg font-bold">
                      PropCraft AI Luxury Property Suite
                    </span>
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/hero_luxury_villa_1795976505339.jpg"
                    alt="Modern glass and limestone luxury coastal villa with infinity pool at twilight"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Property Brief Input Form */}
        <PropertyForm
          value={propertyInput}
          onChange={setPropertyInput}
          onSubmit={handleGenerate}
          loading={generating}
          error={genError}
          selectedCurrency={selectedCurrency}
        />

        {/* 5-in-1 Property Bundle Workspace & Strict Blurred Paywall */}
        <BundleViewer
          kitResponse={kitResponse}
          propertyInput={propertyInput}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          selectedCurrency={selectedCurrency}
          rates={rates}
          selectedTier={selectedTier}
          onSelectTier={setSelectedTier}
          onUnlocked={handleUnlocked}
          onRequestGenerateFirst={() => {
            document
              .getElementById('generator')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
          loading={generating}
        />

        {/* Saved Unlocked Property Library (Offline PWA Cache) */}
        {savedLibrary.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 no-print">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <BookMarked className="h-4 w-4 text-emerald-600" />
                <span>Saved Property Library (Offline Ready)</span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {savedLibrary.map((kit) => (
                  <div
                    key={kit.kitId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => loadFromLibrary(kit)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-bold text-[#0F172A]">
                        {kit.input.propertyTitle ||
                          `${kit.input.propertyType} — ${kit.input.location}`}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500">
                        {kit.input.location} · {kit.input.bedrooms} Bed /{' '}
                        {kit.input.bathrooms} Bath
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromLibrary(kit.kitId)}
                      aria-label="Delete saved kit"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Pricing Section */}
        <PricingSection
          selectedCurrency={selectedCurrency}
          rates={rates}
          onSelectPlanAndScroll={(tier) => {
            setSelectedTier(tier);
            document
              .getElementById('bundle')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Editorial Showcases + SEO Directory */}
        <ShowcaseAndSeoSection
          currentSeoPage={currentSeoPage}
          onNavigate={navigateTo}
        />
      </main>

      {/* Quiet Footer with Subtle Admin Test Unlock Link */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 no-print">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-display font-bold text-[#0F172A]">
              PropCraft AI
            </span>
            <span aria-hidden="true">·</span>
            <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            {SEO_ROUTE_LIST.slice(0, 4).map((page) => (
              <a
                key={page.path}
                href={page.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(page.path);
                }}
                className="hover:text-[#0F172A] transition-colors whitespace-nowrap"
              >
                {page.navLabel}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="text-slate-400 hover:text-slate-700 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      <AdminPinModal
        open={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        kitId={kitResponse?.kitId ?? null}
        onSuccess={handleAdminUnlockSuccess}
      />
    </div>
  );
}
