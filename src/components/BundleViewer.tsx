import React, { useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  Copy,
  FileDown,
  FileText,
  Lock,
  MessageSquareText,
  Printer,
  Share2,
} from 'lucide-react';
import {
  BundleTab,
  FullPropertyKit,
  GenerateKitResponse,
  PlanTier,
  PropertyInput,
  UnlockResponse,
} from '../types/propcraft';
import {
  downloadWelcomeBookPdf,
  downloadWordDocument,
} from '../utils/exportKit';
import { CheckoutPanel } from './CheckoutPanel';
import { RoiCalculator } from './RoiCalculator';

interface BundleViewerProps {
  kitResponse: GenerateKitResponse | null;
  propertyInput: PropertyInput;
  activeTab: BundleTab;
  onChangeTab: (tab: BundleTab) => void;
  selectedCurrency: string;
  rates: Record<string, number>;
  selectedTier: PlanTier;
  onSelectTier: (tier: PlanTier) => void;
  onUnlocked: (res: UnlockResponse) => void;
  onRequestGenerateFirst: () => void;
  loading: boolean;
}

const BlurredRedactedPlaceholder: React.FC<{ lines?: number }> = ({
  lines = 6,
}) => (
  <div
    aria-hidden="true"
    className="space-y-3 blur-md select-none pointer-events-none opacity-65"
  >
    {Array.from({ length: lines }).map((_, idx) => (
      <div
        key={idx}
        className={`h-3.5 rounded bg-slate-300 ${
          idx % 3 === 0 ? 'w-11/12' : idx % 3 === 1 ? 'w-full' : 'w-4/5'
        }`}
      />
    ))}
  </div>
);

export const BundleViewer: React.FC<BundleViewerProps> = ({
  kitResponse,
  propertyInput,
  activeTab,
  onChangeTab,
  selectedCurrency,
  rates,
  selectedTier,
  onSelectTier,
  onUnlocked,
  onRequestGenerateFirst,
  loading,
}) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const isUnlocked = Boolean(kitResponse?.unlocked && kitResponse?.fullKit);
  const fullKit: FullPropertyKit | undefined = isUnlocked
    ? kitResponse?.fullKit
    : undefined;

  const copyText = async (key: string, text: string) => {
    if (!isUnlocked) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 1800);
  };

  const tabs: Array<{
    id: BundleTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'listings',
      label: '01. Listing Copy',
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      id: 'social',
      label: '02. Social Captions',
      icon: <Share2 className="h-3.5 w-3.5" />,
    },
    {
      id: 'welcome',
      label: '03. Welcome Book PDF',
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
    {
      id: 'scripts',
      label: '04. Reply Scripts',
      icon: <MessageSquareText className="h-3.5 w-3.5" />,
    },
    {
      id: 'roi',
      label: '05. ROI Calculator',
      icon: <Calculator className="h-3.5 w-3.5" />,
    },
  ];

  const renderCopyButton = (key: string, text: string, label = 'Copy') => {
    if (!isUnlocked) return null;
    const isCopied = copiedSection === key;
    return (
      <button
        type="button"
        onClick={() => copyText(key, text)}
        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
      >
        {isCopied ? (
          <>
            <Check className="h-3 w-3 text-emerald-600" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>{label}</span>
          </>
        )}
      </button>
    );
  };

  return (
    <section
      id="bundle"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {/* Top Bundle Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>5-in-1 Property Marketing &amp; Host Bundle</span>
              <span aria-hidden="true">·</span>
              <span>
                {isUnlocked
                  ? 'Full Kit Unlocked'
                  : kitResponse
                  ? '15% Free Preview Active'
                  : 'Ready to Generate'}
              </span>
            </div>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[#0F172A]">
              {propertyInput.propertyTitle ||
                (propertyInput.location
                  ? `${propertyInput.propertyType} in ${propertyInput.location}`
                  : 'Generated Marketing & Host Kit')}
            </h2>
          </div>

          {/* Export Buttons: STRICTLY HIDDEN until payment is verified */}
          {isUnlocked && fullKit ? (
            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => downloadWelcomeBookPdf(fullKit)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors whitespace-nowrap"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Download Printable PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadWordDocument(fullKit)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Export Word (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Guide</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              <span>PDF, Word &amp; Copy unlock after verification</span>
            </div>
          )}
        </div>

        {/* 5-Tab Bar */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-white px-4 sm:px-6 no-print">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#10B981] text-[#0F172A]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Viewport */}
        <div className="p-5 sm:p-8">
          {loading ? (
            <div className="space-y-4 py-8">
              <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
              <p className="pt-2 text-xs font-medium text-slate-500">
                Crafting multi-portal listings, social reels copy, Guest Welcome
                Book, screening scripts, and ROI projections...
              </p>
            </div>
          ) : activeTab === 'roi' ? (
            <RoiCalculator
              selectedCurrency={selectedCurrency}
              rates={rates}
              initialRateLocal={propertyInput.priceAmount}
              priceUnit={propertyInput.priceUnit}
              assumptions={kitResponse?.roiAssumptions ?? null}
              isUnlocked={isUnlocked}
              onRequestUnlock={() => setShowCheckoutModal(true)}
            />
          ) : !kitResponse ? (
            <div className="py-10 text-center max-w-lg mx-auto">
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Generate your property kit above to preview live output
              </h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Enter your property type, neighborhood, bedrooms, amenities, and
                rate, then click Generate Complete Property Marketing &amp; Host
                Kit.
              </p>
              <button
                type="button"
                onClick={onRequestGenerateFirst}
                className="mt-4 rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
              >
                Go to Property Brief
              </button>
            </div>
          ) : !isUnlocked ? (
            /* STRICT PAYWALL VIEW: Only 15% of listing description visible; 0 unpurchased text in DOM */
            <div className="space-y-8">
              {activeTab === 'listings' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">
                      Master Property Listing Preview (First 15% Unlocked Free)
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {kitResponse.stats.totalWords} words total across 5 portals
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-800">
                    <p>
                      {kitResponse.previewListing}
                      <span className="text-slate-400">...</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Locked & Blurred Section with Zero Unpurchased DOM Text Leakage */}
              <div className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 overflow-hidden">
                <div className="space-y-5">
                  <BlurredRedactedPlaceholder lines={7} />
                  <BlurredRedactedPlaceholder lines={5} />
                </div>

                <div className="mt-6 lg:mt-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
                  <div className="lg:col-span-5 space-y-3 pb-6 lg:pb-0">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
                      <Lock className="h-3.5 w-3.5" />
                      <span>85% Remaining + All 5 Deliverables Locked</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A]">
                      Unlock your complete {kitResponse.stats.totalWords}-word
                      property kit
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                      <li>
                        • Complete Airbnb, Booking.com, Zillow, BuyRentKenya &amp;
                        Property24 copy
                      </li>
                      <li>
                        • {kitResponse.stats.socialPostsCount} ready-to-post
                        Instagram, TikTok &amp; Facebook scripts + hashtags
                      </li>
                      <li>
                        • Printable Guest Welcome Book PDF ({kitResponse.stats.houseRulesCount}{' '}
                        House Rules &amp; Check-Out checklist)
                      </li>
                      <li>
                        • {kitResponse.stats.screeningQuestionsCount} Tenant /
                        Guest pre-screening &amp; negotiation scripts
                      </li>
                    </ul>
                  </div>

                  <div className="lg:col-span-7">
                    <CheckoutPanel
                      kitId={kitResponse.kitId}
                      selectedCurrency={selectedCurrency}
                      rates={rates}
                      selectedTier={selectedTier}
                      onSelectTier={onSelectTier}
                      onUnlocked={onUnlocked}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* UNLOCKED FULL 5-IN-1 PROPERTY BUNDLE */
            fullKit && (
              <div className="space-y-8">
                {activeTab === 'listings' && (
                  <div className="space-y-6">
                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xs font-bold text-slate-500">
                          Airbnb Search Title &amp; Hook
                        </h3>
                        {renderCopyButton(
                          'airbnbTitle',
                          `${fullKit.listingDescriptions.airbnbTitle}\n\n${fullKit.listingDescriptions.airbnbSummary}`
                        )}
                      </div>
                      <p className="mt-2 font-display text-lg font-bold text-[#0F172A]">
                        {fullKit.listingDescriptions.airbnbTitle}
                      </p>
                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                        {fullKit.listingDescriptions.airbnbSummary}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xs font-bold text-slate-500">
                          Master Editorial Listing Description
                        </h3>
                        {renderCopyButton(
                          'master',
                          fullKit.listingDescriptions.masterDescription
                        )}
                      </div>
                      <p className="mt-3 whitespace-pre-line text-sm text-slate-800 leading-relaxed">
                        {fullKit.listingDescriptions.masterDescription}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-xs font-bold text-slate-500">
                            Zillow / MLS Format
                          </h3>
                          {renderCopyButton(
                            'zillow',
                            fullKit.listingDescriptions.zillowListing
                          )}
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                          {fullKit.listingDescriptions.zillowListing}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-xs font-bold text-slate-500">
                            BuyRentKenya &amp; Property24 Format
                          </h3>
                          {renderCopyButton(
                            'brk',
                            fullKit.listingDescriptions.buyRentKenyaAndProperty24
                          )}
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                          {fullKit.listingDescriptions.buyRentKenyaAndProperty24}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'social' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-[#0F172A]">
                              Instagram Carousel Caption
                            </h3>
                            {renderCopyButton(
                              'ig',
                              fullKit.socialMediaKit.instagramCaption
                            )}
                          </div>
                          <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                            {fullKit.socialMediaKit.instagramCaption}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-[#0F172A]">
                              TikTok / Reels Hook &amp; Script
                            </h3>
                            {renderCopyButton(
                              'tiktok',
                              fullKit.socialMediaKit.tiktokScriptAndCaption
                            )}
                          </div>
                          <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                            {fullKit.socialMediaKit.tiktokScriptAndCaption}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-[#0F172A]">
                              Facebook / Marketplace Post
                            </h3>
                            {renderCopyButton(
                              'fb',
                              fullKit.socialMediaKit.facebookPost
                            )}
                          </div>
                          <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                            {fullKit.socialMediaKit.facebookPost}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xs font-bold text-[#0F172A]">
                          Targeted Property Hashtags
                        </h3>
                        {renderCopyButton(
                          'hashtags',
                          fullKit.socialMediaKit.hashtags.join(' '),
                          'Copy All Hashtags'
                        )}
                      </div>
                      <p className="mt-2 font-mono text-xs text-slate-700 leading-relaxed">
                        {fullKit.socialMediaKit.hashtags.join(' ')}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'welcome' && (
                  <div className="space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#0F172A]">
                            Guest Welcome Book &amp; House Rules
                          </h3>
                          <p className="text-xs text-slate-500">
                            Ready to export as a formatted PDF or print directly
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadWelcomeBookPdf(fullKit)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors no-print"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          <span>Download Guest Welcome PDF</span>
                        </button>
                      </div>

                      <div className="mt-5 space-y-5 text-sm text-slate-700">
                        <div>
                          <h4 className="text-xs font-bold text-[#0F172A]">
                            Welcome &amp; Residence Overview
                          </h4>
                          <p className="mt-1.5 leading-relaxed">
                            {fullKit.welcomeBook.propertyOverview}
                          </p>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-[#0F172A]">
                            Wi-Fi &amp; Check-In Instructions
                          </h4>
                          <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                            {fullKit.welcomeBook.wifiAndCheckInNotes}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <h4 className="text-xs font-bold text-[#0F172A]">
                              House Rules
                            </h4>
                            <ol className="mt-2.5 space-y-2 text-xs text-slate-700 list-decimal pl-4">
                              {fullKit.welcomeBook.houseRules.map((rule, i) => (
                                <li key={i}>{rule}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <h4 className="text-xs font-bold text-[#0F172A]">
                              Check-Out Checklist
                            </h4>
                            <ol className="mt-2.5 space-y-2 text-xs text-slate-700 list-decimal pl-4">
                              {fullKit.welcomeBook.checkOutChecklist.map(
                                (item, i) => (
                                  <li key={i}>{item}</li>
                                )
                              )}
                            </ol>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <h4 className="text-xs font-bold text-[#0F172A]">
                            Local Dining &amp; Neighborhood Guide
                          </h4>
                          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                            {fullKit.welcomeBook.localRecommendations.map(
                              (rec, i) => (
                                <li key={i}>{rec}</li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'scripts' && (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xs font-bold text-[#0F172A]">
                          Pre-Screening Questions
                        </h3>
                        {renderCopyButton(
                          'screening',
                          fullKit.inquiryScripts.preScreeningQuestions
                            .map((q, idx) => `${idx + 1}. ${q}`)
                            .join('\n')
                        )}
                      </div>
                      <ol className="mt-3 space-y-2 text-sm text-slate-700 list-decimal pl-5">
                        {fullKit.inquiryScripts.preScreeningQuestions.map(
                          (q, idx) => (
                            <li key={idx}>{q}</li>
                          )
                        )}
                      </ol>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-bold text-[#0F172A]">
                            High-Intent Guest Reply
                          </h3>
                          {renderCopyButton(
                            'guestReply',
                            fullKit.inquiryScripts.highIntentGuestReply
                          )}
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                          {fullKit.inquiryScripts.highIntentGuestReply}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-bold text-[#0F172A]">
                            Long-Term Tenant Reply
                          </h3>
                          {renderCopyButton(
                            'tenantReply',
                            fullKit.inquiryScripts.longTermTenantReply
                          )}
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                          {fullKit.inquiryScripts.longTermTenantReply}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-bold text-[#0F172A]">
                            Discount Negotiation Script
                          </h3>
                          {renderCopyButton(
                            'discountReply',
                            fullKit.inquiryScripts.discountNegotiationReply
                          )}
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                          {fullKit.inquiryScripts.discountNegotiationReply}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>

      {/* Modal for triggering checkout from ROI tab */}
      {showCheckoutModal && !isUnlocked && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto"
        >
          <div className="relative w-full max-w-xl">
            <button
              type="button"
              onClick={() => setShowCheckoutModal(false)}
              className="mb-2 ml-auto block rounded-lg bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow"
            >
              Close
            </button>
            <CheckoutPanel
              kitId={kitResponse?.kitId ?? null}
              selectedCurrency={selectedCurrency}
              rates={rates}
              selectedTier={selectedTier}
              onSelectTier={onSelectTier}
              onUnlocked={(res) => {
                setShowCheckoutModal(false);
                onUnlocked(res);
              }}
              onRequestGenerateFirst={() => {
                setShowCheckoutModal(false);
                onRequestGenerateFirst();
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
};
