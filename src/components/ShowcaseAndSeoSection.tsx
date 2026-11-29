import React, { useState } from 'react';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { SEO_ROUTE_LIST, SeoPageConfig } from '../data/seoPages';

interface ShowcaseAndSeoSectionProps {
  currentSeoPage: SeoPageConfig;
  onNavigate: (path: string, hash?: string) => void;
}

const ResilientPhoto: React.FC<{
  src: string;
  alt: string;
  fallbackTitle: string;
}> = ({ src, alt, fallbackTitle }) => {
  const [errored, setErrored] = useState(false);
  if (errored) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
        <Building2 className="h-8 w-8 text-slate-400" />
        <span className="mt-2 text-xs font-semibold text-slate-600">
          {fallbackTitle}
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className="h-full w-full object-cover"
    />
  );
};

export const ShowcaseAndSeoSection: React.FC<ShowcaseAndSeoSectionProps> = ({
  currentSeoPage,
  onNavigate,
}) => {
  return (
    <>
      {/* Editorial Real-Estate Proof & Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-semibold text-emerald-700">
              Built for Global Brokerages &amp; Superhosts
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              From urban penthouses to coastal eco-villas
            </h2>
            <div className="space-y-4">
              {currentSeoPage.highlights.map((item, idx) => (
                <div key={idx} className="border-t border-slate-200 pt-3.5">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    0{idx + 1}. {item.heading}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                <ResilientPhoto
                  src="/src/assets/images/showcase_penthouse_1795976504243.jpg"
                  alt="Sunlit urban penthouse living room with skyline view"
                  fallbackTitle="Urban Penthouse Showcase"
                />
              </div>
              <div className="p-4">
                <div className="text-[11px] text-slate-500">
                  Zillow · BuyRentKenya · Property24
                </div>
                <div className="mt-1 text-sm font-bold text-[#0F172A]">
                  Luxury Urban Penthouses &amp; Condos
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                <ResilientPhoto
                  src="/src/assets/images/showcase_safari_lodge_1795976504673.jpg"
                  alt="Modern eco-villa timber deck and plunge pool at sunrise"
                  fallbackTitle="Eco-Villa Hospitality Showcase"
                />
              </div>
              <div className="p-4">
                <div className="text-[11px] text-slate-500">
                  Airbnb · Booking.com · Welcome PDF
                </div>
                <div className="mt-1 text-sm font-bold text-[#0F172A]">
                  Boutique Villas &amp; Safari Retreats
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Page-specific FAQs */}
      {currentSeoPage.faqs.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-100">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {currentSeoPage.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Dedicated 8 High-Traffic Real Estate SEO Pages Directory */}
      <section
        id="seo-tools"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 border-t border-slate-200"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-emerald-700">
              Specialized Real Estate Workflows
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0F172A]">
              Explore dedicated generators &amp; calculators
            </h2>
          </div>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4"
          >
            XML Sitemap
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SEO_ROUTE_LIST.map((page) => {
            const active = currentSeoPage.path === page.path;
            return (
              <a
                key={page.path}
                href={page.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(page.path);
                }}
                className={`group rounded-xl border p-4 transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    {page.navLabel}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {page.metaDescription}
                </p>
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
};
