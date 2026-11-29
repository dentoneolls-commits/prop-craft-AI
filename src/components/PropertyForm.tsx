import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PriceUnit, PropertyInput } from '../types/propcraft';

interface PropertyFormProps {
  value: PropertyInput;
  onChange: (next: PropertyInput) => void;
  onSubmit: () => void;
  loading: boolean;
  error: string;
  selectedCurrency: string;
}

const PROPERTY_TYPES = [
  'Short-Term Airbnb Villa',
  'Luxury Apartment',
  'Single-Family Home',
  'Safari Eco-Lodge',
  'Modern Penthouse',
  'Grade-A Commercial Office Suite',
  'Boutique Hotel Suite',
];

const AUDIENCE_OPTIONS = [
  'High-Yield Airbnb Travelers',
  'Luxury Corporate Expats',
  'Family Homebuyers & Investors',
  'Remote Workers & Digital Nomads',
  'Ultra-High-Net-Worth Travelers',
  'Corporate & Retail Tenants',
];

const AMENITY_SUGGESTIONS = [
  'Infinity Pool',
  'High-Speed Fiber Wi-Fi',
  'Solar Power Backup',
  '24/7 Manned Security',
  'Ocean / Skyline View',
  'Smart Lock Self Check-In',
  "Chef's Kitchen",
  'Dedicated Workspace',
  'Private Parking / EV Charger',
  'Backup Borehole Water',
];

export const PropertyForm: React.FC<PropertyFormProps> = ({
  value,
  onChange,
  onSubmit,
  loading,
  error,
  selectedCurrency,
}) => {
  const [customAmenity, setCustomAmenity] = useState('');

  const updateField = <K extends keyof PropertyInput>(
    key: K,
    val: PropertyInput[K]
  ) => {
    onChange({ ...value, [key]: val });
  };

  const toggleAmenity = (amenity: string) => {
    const exists = value.amenities.includes(amenity);
    const next = exists
      ? value.amenities.filter((a) => a !== amenity)
      : [...value.amenities, amenity];
    updateField('amenities', next);
  };

  const addCustomAmenity = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    if (!value.amenities.includes(trimmed)) {
      updateField('amenities', [...value.amenities, trimmed]);
    }
    setCustomAmenity('');
  };

  const applySample = (preset: 'diani' | 'kilimani' | 'mayfair') => {
    if (preset === 'diani') {
      onChange({
        ...value,
        propertyTitle: 'Coral Ridge Infinity Villa',
        propertyType: 'Short-Term Airbnb Villa',
        location: 'Diani Beach, Kwale',
        bedrooms: 4,
        bathrooms: 5,
        amenities: [
          'Infinity Pool',
          'High-Speed Fiber Wi-Fi',
          'Solar Power Backup',
          'Ocean / Skyline View',
          "Chef's Kitchen",
        ],
        targetAudience: 'High-Yield Airbnb Travelers',
        priceAmount: selectedCurrency === 'KES' ? 45000 : 350,
        priceUnit: 'night',
        currencyCode: selectedCurrency,
        highlights:
          'Direct private beach path, coral stone courtyard, optional private chef and airport transfers.',
      });
    } else if (preset === 'kilimani') {
      onChange({
        ...value,
        propertyTitle: 'Skyline Residence 14B',
        propertyType: 'Luxury Apartment',
        location: 'Kileleshwa, Nairobi',
        bedrooms: 2,
        bathrooms: 2,
        amenities: [
          'High-Speed Fiber Wi-Fi',
          '24/7 Manned Security',
          'Smart Lock Self Check-In',
          'Dedicated Workspace',
          'Solar Power Backup',
        ],
        targetAudience: 'Luxury Corporate Expats',
        priceAmount: selectedCurrency === 'KES' ? 14500 : 115,
        priceUnit: 'night',
        currencyCode: selectedCurrency,
        highlights:
          'Heated rooftop pool, 8 minutes to Westlands business district, blackout curtains, full backup generator.',
      });
    } else {
      onChange({
        ...value,
        propertyTitle: 'Grosvenor Mews Penthouse',
        propertyType: 'Modern Penthouse',
        location: 'Mayfair, London',
        bedrooms: 3,
        bathrooms: 3,
        amenities: [
          'High-Speed Fiber Wi-Fi',
          'Ocean / Skyline View',
          "Chef's Kitchen",
          'Private Parking / EV Charger',
        ],
        targetAudience: 'Ultra-High-Net-Worth Travelers',
        priceAmount: selectedCurrency === 'GBP' ? 780 : 980,
        priceUnit: 'night',
        currencyCode: selectedCurrency,
        highlights:
          'Private wrap-around terrace, travertine limestone bath, bespoke oak joinery, 24-hour porter.',
      });
    }
  };

  return (
    <section
      id="generator"
      className="mx-auto max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-emerald-700">
              Free Interactive Generator · 15% Instant Listing Preview
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Property Marketing Brief
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">Quick fill:</span>
            <button
              type="button"
              onClick={() => applySample('diani')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Diani Beach Villa
            </button>
            <button
              type="button"
              onClick={() => applySample('kilimani')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Nairobi Apartment
            </button>
            <button
              type="button"
              onClick={() => applySample('mayfair')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Mayfair Penthouse
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="mt-6 space-y-6"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="prop-title"
                className="block text-xs font-semibold text-slate-800"
              >
                Property Name / Headline (Optional)
              </label>
              <input
                id="prop-title"
                type="text"
                value={value.propertyTitle}
                onChange={(e) => updateField('propertyTitle', e.target.value)}
                placeholder="e.g. Coral Ridge Infinity Villa"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prop-type"
                className="block text-xs font-semibold text-slate-800"
              >
                Property Type
              </label>
              <select
                id="prop-type"
                value={value.propertyType}
                onChange={(e) => updateField('propertyType', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prop-location"
                className="block text-xs font-semibold text-slate-800"
              >
                Location / Neighborhood *
              </label>
              <input
                id="prop-location"
                type="text"
                required
                value={value.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Westlands, Nairobi or Camps Bay, Cape Town"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prop-beds"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Bedrooms
                </label>
                <input
                  id="prop-beds"
                  type="number"
                  min={0}
                  max={30}
                  value={value.bedrooms}
                  onChange={(e) =>
                    updateField('bedrooms', Math.max(0, Number(e.target.value)))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="prop-baths"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Bathrooms
                </label>
                <input
                  id="prop-baths"
                  type="number"
                  min={1}
                  max={30}
                  value={value.bathrooms}
                  onChange={(e) =>
                    updateField(
                      'bathrooms',
                      Math.max(1, Number(e.target.value))
                    )
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prop-audience"
                className="block text-xs font-semibold text-slate-800"
              >
                Target Audience
              </label>
              <select
                id="prop-audience"
                value={value.targetAudience}
                onChange={(e) => updateField('targetAudience', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                {AUDIENCE_OPTIONS.map((aud) => (
                  <option key={aud} value={aud}>
                    {aud}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prop-price"
                className="block text-xs font-semibold text-slate-800"
              >
                Asking Price / Nightly Rate ({selectedCurrency})
              </label>
              <div className="mt-1.5 flex rounded-lg border border-slate-200 overflow-hidden focus-within:border-emerald-500">
                <input
                  id="prop-price"
                  type="number"
                  min={1}
                  value={value.priceAmount}
                  onChange={(e) =>
                    updateField(
                      'priceAmount',
                      Math.max(1, Number(e.target.value))
                    )
                  }
                  className="w-full px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:outline-none"
                />
                <select
                  aria-label="Rate period"
                  value={value.priceUnit}
                  onChange={(e) =>
                    updateField('priceUnit', e.target.value as PriceUnit)
                  }
                  className="border-l border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="night">/ night</option>
                  <option value="month">/ month</option>
                  <option value="sale">asking sale</option>
                </select>
              </div>
            </div>
          </div>

          {/* Amenities Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-800">
              Key Amenities
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMENITY_SUGGESTIONS.map((amenity) => {
                const active = value.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {active && <Check className="h-3 w-3 text-emerald-600" />}
                    <span>{amenity}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex max-w-md gap-2">
              <input
                type="text"
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomAmenity();
                  }
                }}
                placeholder="Add custom amenity (e.g. Rooftop Jacuzzi)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomAmenity}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Add
              </button>
            </div>
          </div>

          {/* Additional Highlights */}
          <div>
            <label
              htmlFor="prop-highlights"
              className="block text-xs font-semibold text-slate-800"
            >
              Standout Selling Points &amp; Nearby Landmarks (Optional)
            </label>
            <textarea
              id="prop-highlights"
              rows={2}
              value={value.highlights}
              onChange={(e) => updateField('highlights', e.target.value)}
              placeholder="e.g. 5 min walk to Sarit Centre, heated pool, private garden terrace, complimentary airport pickup."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Auto-saved locally for offline resilience · Instant 15% free
              preview
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-60 whitespace-nowrap"
            >
              <span>
                {loading
                  ? 'Generating 5-in-1 Kit...'
                  : 'Generate Complete Property Marketing & Host Kit'}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
