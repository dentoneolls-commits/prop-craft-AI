export type PriceUnit = 'night' | 'month' | 'sale';

export type BundleTab =
  | 'listings'
  | 'social'
  | 'welcome'
  | 'scripts'
  | 'roi';

export type PlanTier = 'single' | 'agency';

export interface PropertyInput {
  propertyTitle: string;
  propertyType: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  targetAudience: string;
  priceAmount: number;
  priceUnit: PriceUnit;
  currencyCode: string;
  highlights: string;
}

export interface ListingDescriptions {
  airbnbTitle: string;
  airbnbSummary: string;
  masterDescription: string;
  zillowListing: string;
  buyRentKenyaAndProperty24: string;
}

export interface SocialMediaKit {
  instagramCaption: string;
  tiktokScriptAndCaption: string;
  facebookPost: string;
  hashtags: string[];
}

export interface WelcomeBook {
  propertyOverview: string;
  wifiAndCheckInNotes: string;
  houseRules: string[];
  localRecommendations: string[];
  checkOutChecklist: string[];
}

export interface InquiryScripts {
  preScreeningQuestions: string[];
  highIntentGuestReply: string;
  longTermTenantReply: string;
  discountNegotiationReply: string;
}

export interface RoiAssumptions {
  suggestedOccupancyPercent: number;
  estimatedMonthlyExpensesUsd: number;
  annualAppreciationPercent: number;
  estimatedPropertyValueUsd: number;
}

export interface KitStats {
  totalWords: number;
  totalChars: number;
  houseRulesCount: number;
  screeningQuestionsCount: number;
  socialPostsCount: number;
}

export interface FullPropertyKit {
  kitId: string;
  createdAt: string;
  input: PropertyInput;
  listingDescriptions: ListingDescriptions;
  socialMediaKit: SocialMediaKit;
  welcomeBook: WelcomeBook;
  inquiryScripts: InquiryScripts;
  roiAssumptions: RoiAssumptions;
}

export interface GenerateKitResponse {
  kitId: string;
  createdAt: string;
  previewListing: string;
  stats: KitStats;
  roiAssumptions: RoiAssumptions;
  unlocked: boolean;
  tier?: PlanTier;
  fullKit?: FullPropertyKit;
}

export interface UnlockResponse {
  unlocked: boolean;
  tier: PlanTier;
  token: string;
  fullKit: FullPropertyKit;
}

export interface CurrencyOption {
  code: string;
  name: string;
  country: string;
  symbol: string;
}
