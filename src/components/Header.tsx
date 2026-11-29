import React from 'react';
import { CurrencyOption } from '../types/propcraft';
import { CurrencySelector } from './CurrencySelector';
import { PWAInstallControl } from './PWAInstallControl';

interface HeaderProps {
  selectedCurrency: string;
  onSelectCurrency: (code: string) => void;
  currencyOptions: CurrencyOption[];
  rateSource: 'live' | 'cached' | 'offline';
  onNavigate: (path: string, hash?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCurrency,
  onSelectCurrency,
  currencyOptions,
  rateSource,
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          PropCraft AI
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#generator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', '#generator');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Generator
          </a>
          <a
            href="#bundle"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', '#bundle');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            5-in-1 Bundle
          </a>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', '#pricing');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Pricing
          </a>
          <a
            href="#seo-tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', '#seo-tools');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            SEO Tools
          </a>
        </nav>

        {/* Zone 3: Top-Right Currency Converter + Prominent Get App PWA Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <CurrencySelector
            selectedCurrency={selectedCurrency}
            onSelectCurrency={onSelectCurrency}
            options={currencyOptions}
            rateSource={rateSource}
          />
          <PWAInstallControl />
        </div>
      </div>
    </header>
  );
};
