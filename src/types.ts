export type PlatformId =
  | 'youtube'
  | 'youtube_shorts'
  | 'instagram_reel'
  | 'instagram_post'
  | 'tiktok'
  | 'x'
  | 'facebook';

export type NicheId =
  | 'finance'
  | 'tech'
  | 'business'
  | 'education'
  | 'health'
  | 'beauty'
  | 'lifestyle'
  | 'entertainment'
  | 'gaming'
  | 'music';

export type GeoTierId = 'tier1' | 'tier2' | 'global' | 'emerging';

export type MetricsOrigin = 'live' | 'partial' | 'manual';

export interface AnalyzedContent {
  id: string;
  url: string;
  normalizedUrl: string;
  platform: PlatformId;
  contentId: string;
  title: string;
  creatorName: string;
  creatorHandle: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  durationSeconds: number | null;
  views: number;
  likes: number;
  comments: number;
  niche: NicheId;
  geoTier: GeoTierId;
  includeSponsorship: boolean;
  includeAffiliate: boolean;
  metricsOrigin: MetricsOrigin;
  liveFields: string[];
  fetchNote: string;
  analyzedAt: string;
  isExample?: boolean;
}

export interface RevenueRange {
  low: number;
  mid: number;
  high: number;
}

export interface RevenueBreakdown {
  directAdRevenue: RevenueRange;
  sponsorshipValue: RevenueRange;
  affiliateValue: RevenueRange;
  totalEstimated: RevenueRange;
  effectiveRpm: RevenueRange;
  engagementRate: number;
  monetizationFactors: {
    label: string;
    value: string;
    detail: string;
  }[];
  streamSummary: {
    id: string;
    label: string;
    mid: number;
    low: number;
    high: number;
    sharePercent: number;
    included: boolean;
    note: string;
  }[];
}

export interface AnalyzeApiResponse {
  platform: PlatformId;
  normalizedUrl: string;
  contentId: string;
  title: string;
  creatorName: string;
  creatorHandle: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  durationSeconds: number | null;
  views: number;
  likes: number;
  comments: number;
  detectedNiche: NicheId;
  metricsOrigin: MetricsOrigin;
  liveFields: string[];
  fetchNote: string;
}

export interface YouTubeSearchResult {
  videoId: string;
  url: string;
  title: string;
  creatorName: string;
  thumbnailUrl: string;
  views: number;
  durationSeconds: number | null;
  durationText: string;
  publishedText: string;
  detectedNiche: NicheId;
  isShort: boolean;
}

