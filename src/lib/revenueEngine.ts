import type {
  AnalyzedContent,
  GeoTierId,
  NicheId,
  PlatformId,
  RevenueBreakdown,
  RevenueRange,
} from '../types';
import { formatMoney, type CurrencyCode } from './i18n';

export interface PlatformMeta {
  id: PlatformId;
  label: string;
  shortLabel: string;
  formatLabel: string;
  monetizationModel: string;
  baseRpmLow: number;
  baseRpmMid: number;
  baseRpmHigh: number;
  sponsorshipCpmMid: number;
  adShareSplit: string;
  eligibilityNote: string;
  accentHex: string;
}

export const PLATFORM_META: Record<PlatformId, PlatformMeta> = {
  youtube: {
    id: 'youtube',
    label: 'YouTube',
    shortLabel: 'YouTube',
    formatLabel: 'Long-Form Video',
    monetizationModel: 'Partner Program AdSense (pre-roll, mid-roll, display)',
    baseRpmLow: 2.8,
    baseRpmMid: 5.5,
    baseRpmHigh: 10.5,
    sponsorshipCpmMid: 24,
    adShareSplit: '55% creator / 45% platform',
    eligibilityNote: '1,000 subscribers & 4,000 valid public watch hours',
    accentHex: '#DC2626',
  },
  youtube_shorts: {
    id: 'youtube_shorts',
    label: 'YouTube Shorts',
    shortLabel: 'YT Shorts',
    formatLabel: 'Short-Form Video',
    monetizationModel: 'Shorts Feed Ad Pool Revenue Share',
    baseRpmLow: 0.03,
    baseRpmMid: 0.06,
    baseRpmHigh: 0.12,
    sponsorshipCpmMid: 9,
    adShareSplit: '45% creator (after music licensing pool)',
    eligibilityNote: '1,000 subscribers & 10M Shorts views in 90 days',
    accentHex: '#EA580C',
  },
  instagram_reel: {
    id: 'instagram_reel',
    label: 'Instagram Reels',
    shortLabel: 'IG Reels',
    formatLabel: 'Short-Form Reel',
    monetizationModel: 'Reels Bonuses / Gifts + Brand Partnerships',
    baseRpmLow: 0.02,
    baseRpmMid: 0.05,
    baseRpmHigh: 0.11,
    sponsorshipCpmMid: 20,
    adShareSplit: 'Invite-only bonuses + direct brand sponsorships',
    eligibilityNote: 'Professional account; primary earnings from sponsorships',
    accentHex: '#DB2777',
  },
  instagram_post: {
    id: 'instagram_post',
    label: 'Instagram Post',
    shortLabel: 'IG Post',
    formatLabel: 'Feed Post / Carousel',
    monetizationModel: 'Sponsored Brand Placements & Affiliate Links',
    baseRpmLow: 0.0,
    baseRpmMid: 0.01,
    baseRpmHigh: 0.03,
    sponsorshipCpmMid: 26,
    adShareSplit: '100% creator on direct brand deals',
    eligibilityNote: 'No direct feed ad-share; monetized via partnerships',
    accentHex: '#C026D3',
  },
  tiktok: {
    id: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TikTok',
    formatLabel: 'Short-Form Video',
    monetizationModel: 'Creator Rewards Program (60s+ videos) & Sponsorships',
    baseRpmLow: 0.35,
    baseRpmMid: 0.75,
    baseRpmHigh: 1.25,
    sponsorshipCpmMid: 15,
    adShareSplit: 'Qualified views (60s+ original content)',
    eligibilityNote: '10,000 followers & 100,000 views in 30 days',
    accentHex: '#0F172A',
  },
  x: {
    id: 'x',
    label: 'X (Twitter)',
    shortLabel: 'X',
    formatLabel: 'Post / Video',
    monetizationModel: 'Creator Ad Revenue Sharing (Verified Impressions)',
    baseRpmLow: 0.008,
    baseRpmMid: 0.018,
    baseRpmHigh: 0.035,
    sponsorshipCpmMid: 11,
    adShareSplit: 'Verified reply-thread ad impressions',
    eligibilityNote: 'X Premium, 500+ followers, 5M impressions in 3 months',
    accentHex: '#334155',
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    shortLabel: 'Facebook',
    formatLabel: 'In-Stream Video / Reel',
    monetizationModel: 'In-Stream Ads & Performance Bonus Program',
    baseRpmLow: 1.1,
    baseRpmMid: 2.6,
    baseRpmHigh: 5.2,
    sponsorshipCpmMid: 14,
    adShareSplit: '55% creator on in-stream video ads',
    eligibilityNote: '5,000 followers & 60,000 eligible minutes viewed',
    accentHex: '#2563EB',
  },
};

export interface NicheMeta {
  id: NicheId;
  label: string;
  rpmMultiplier: number;
  sponsorshipMultiplier: number;
  affiliateRatePer1k: number;
  ytRpmLowUsd: number;
  ytRpmHighUsd: number;
}

export const NICHE_META: Record<NicheId, NicheMeta> = {
  finance: {
    id: 'finance',
    label: 'Finance & Investing',
    rpmMultiplier: 2.35,
    sponsorshipMultiplier: 1.65,
    affiliateRatePer1k: 3.4,
    ytRpmLowUsd: 12,
    ytRpmHighUsd: 24,
  },
  business: {
    id: 'business',
    label: 'Business & Marketing',
    rpmMultiplier: 1.9,
    sponsorshipMultiplier: 1.45,
    affiliateRatePer1k: 2.5,
    ytRpmLowUsd: 9.5,
    ytRpmHighUsd: 19,
  },
  tech: {
    id: 'tech',
    label: 'Tech & Software',
    rpmMultiplier: 1.55,
    sponsorshipMultiplier: 1.4,
    affiliateRatePer1k: 2.2,
    ytRpmLowUsd: 7,
    ytRpmHighUsd: 15,
  },
  education: {
    id: 'education',
    label: 'Education & How-To',
    rpmMultiplier: 1.25,
    sponsorshipMultiplier: 1.15,
    affiliateRatePer1k: 1.35,
    ytRpmLowUsd: 5.5,
    ytRpmHighUsd: 11.5,
  },
  health: {
    id: 'health',
    label: 'Health & Fitness',
    rpmMultiplier: 1.15,
    sponsorshipMultiplier: 1.2,
    affiliateRatePer1k: 1.6,
    ytRpmLowUsd: 5,
    ytRpmHighUsd: 10.5,
  },
  beauty: {
    id: 'beauty',
    label: 'Beauty & Fashion',
    rpmMultiplier: 1.05,
    sponsorshipMultiplier: 1.35,
    affiliateRatePer1k: 1.95,
    ytRpmLowUsd: 4.5,
    ytRpmHighUsd: 9.5,
  },
  lifestyle: {
    id: 'lifestyle',
    label: 'Lifestyle & Vlogs',
    rpmMultiplier: 0.9,
    sponsorshipMultiplier: 1.05,
    affiliateRatePer1k: 0.95,
    ytRpmLowUsd: 3.5,
    ytRpmHighUsd: 7.5,
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment & Comedy',
    rpmMultiplier: 0.72,
    sponsorshipMultiplier: 0.85,
    affiliateRatePer1k: 0.35,
    ytRpmLowUsd: 2.2,
    ytRpmHighUsd: 5.5,
  },
  gaming: {
    id: 'gaming',
    label: 'Gaming & Esports',
    rpmMultiplier: 0.65,
    sponsorshipMultiplier: 0.9,
    affiliateRatePer1k: 0.55,
    ytRpmLowUsd: 2,
    ytRpmHighUsd: 4.8,
  },
  music: {
    id: 'music',
    label: 'Music & Audio',
    rpmMultiplier: 0.45,
    sponsorshipMultiplier: 0.75,
    affiliateRatePer1k: 0.25,
    ytRpmLowUsd: 1.1,
    ytRpmHighUsd: 2.8,
  },
};

export interface GeoTierMeta {
  id: GeoTierId;
  label: string;
  shortLabel: string;
  multiplier: number;
}

export const GEO_TIER_META: Record<GeoTierId, GeoTierMeta> = {
  tier1: {
    id: 'tier1',
    label: 'Tier 1 (US, UK, CA, AU)',
    shortLabel: 'Tier 1 (US/UK)',
    multiplier: 1.0,
  },
  tier2: {
    id: 'tier2',
    label: 'Tier 2 (EU & Developed APAC)',
    shortLabel: 'Tier 2 (EU/APAC)',
    multiplier: 0.72,
  },
  global: {
    id: 'global',
    label: 'Global Blended Audience',
    shortLabel: 'Global Mix',
    multiplier: 0.58,
  },
  emerging: {
    id: 'emerging',
    label: 'Emerging Markets',
    shortLabel: 'Emerging',
    multiplier: 0.24,
  },
};

function roundCurrency(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  if (value < 10) return Math.round(value * 100) / 100;
  if (value < 1000) return Math.round(value * 10) / 10;
  return Math.round(value);
}

function makeRange(low: number, mid: number, high: number): RevenueRange {
  return {
    low: roundCurrency(low),
    mid: roundCurrency(mid),
    high: roundCurrency(high),
  };
}

export function calculateRevenue(
  content: AnalyzedContent,
  currency: CurrencyCode = 'INR'
): RevenueBreakdown {
  const platform = PLATFORM_META[content.platform];
  const niche = NICHE_META[content.niche];
  const geo = GEO_TIER_META[content.geoTier];

  const views = Math.max(0, content.views);
  const likes = Math.max(0, content.likes);
  const comments = Math.max(0, content.comments);
  const viewsInThousands = views / 1000;

  // Engagement rate: likes + weighted comments relative to views
  const engagementRate =
    views > 0 ? Math.min(45, ((likes + comments * 2.5) / views) * 100) : 0;

  // Engagement quality modifier for sponsorships & retention
  const engagementBoost =
    engagementRate >= 8
      ? 1.32
      : engagementRate >= 4.5
        ? 1.15
        : engagementRate >= 2
          ? 1.0
          : engagementRate > 0
            ? 0.85
            : 0.95;

  // Duration / format multiplier for direct platform payouts
  let durationMultiplier = 1.0;
  let durationLabel = 'Standard format';
  let durationDetail = 'Default baseline ad density';

  if (content.platform === 'youtube') {
    const secs = content.durationSeconds ?? 600;
    if (secs >= 1200) {
      durationMultiplier = 1.55;
      durationLabel = `${formatDuration(secs)} (20m+ mid-rolls)`;
      durationDetail = 'High mid-roll inventory unlocks +55% ad revenue potential';
    } else if (secs >= 480) {
      durationMultiplier = 1.32;
      durationLabel = `${formatDuration(secs)} (8m+ mid-rolls)`;
      durationDetail = 'Eligible for YouTube mid-roll ads (+32% RPM lift)';
    } else {
      durationMultiplier = 0.86;
      durationLabel = `${formatDuration(secs)} (Under 8m)`;
      durationDetail = 'Pre-roll and post-roll ads only (no mid-roll slots)';
    }
  } else if (content.platform === 'tiktok') {
    const secs = content.durationSeconds ?? 65;
    if (secs >= 60) {
      durationMultiplier = 1.0;
      durationLabel = `${formatDuration(secs)} (60s+ Rewards eligible)`;
      durationDetail = 'Qualifies for TikTok Creator Rewards (~45% qualified views)';
    } else {
      durationMultiplier = 0.08;
      durationLabel = `${formatDuration(secs)} (Under 60s)`;
      durationDetail = 'Under 60s clips are ineligible for full Creator Rewards RPM';
    }
  } else if (content.platform === 'facebook') {
    const secs = content.durationSeconds ?? 180;
    if (secs >= 180) {
      durationMultiplier = 1.15;
      durationLabel = `${formatDuration(secs)} (In-Stream eligible)`;
      durationDetail = '3+ minute videos support full in-stream ad breaks';
    } else {
      durationMultiplier = 0.12;
      durationLabel = `${formatDuration(secs)} (Short Reel)`;
      durationDetail = 'Short Reels monetize at lower overlay-ad RPM rates';
    }
  } else if (content.platform === 'instagram_post') {
    durationMultiplier = 1.0;
    durationLabel = 'Static / Carousel Feed';
    durationDetail = 'Direct ad-share is negligible; value comes from brand deals';
  } else if (content.platform === 'instagram_reel') {
    durationMultiplier = 1.0;
    durationLabel = content.durationSeconds
      ? `${formatDuration(content.durationSeconds)} Reel`
      : 'Short-form Reel';
    durationDetail = 'Direct bonus payouts are modest; brand integrations lead';
  } else if (content.platform === 'youtube_shorts') {
    durationMultiplier = 1.0;
    durationLabel = content.durationSeconds
      ? `${formatDuration(content.durationSeconds)} Short`
      : 'Vertical Short (<60s)';
    durationDetail = 'Monetized from pooled Shorts Feed ad revenue';
  } else if (content.platform === 'x') {
    durationMultiplier = 1.0;
    durationLabel = 'Feed Post Impressions';
    durationDetail = 'Payouts depend on verified subscriber impressions in replies';
  }

  // TikTok Creator Rewards counts ~45-55% of total views as qualified 5s+ FYP views
  const qualifiedRatio = content.platform === 'tiktok' ? 0.5 : 1.0;

  // Direct Ad Revenue calculation
  const rpmLow =
    platform.baseRpmLow * niche.rpmMultiplier * geo.multiplier * durationMultiplier * qualifiedRatio;
  const rpmMid =
    platform.baseRpmMid * niche.rpmMultiplier * geo.multiplier * durationMultiplier * qualifiedRatio;
  const rpmHigh =
    platform.baseRpmHigh * niche.rpmMultiplier * geo.multiplier * durationMultiplier * qualifiedRatio;

  const directAdRevenue = makeRange(
    viewsInThousands * rpmLow,
    viewsInThousands * rpmMid,
    viewsInThousands * rpmHigh
  );

  // Sponsored / Brand Integration valuation (estimated market value if sponsored)
  const scaleDampener =
    views > 2_000_000 ? 0.62 : views > 500_000 ? 0.78 : views > 100_000 ? 0.92 : 1.0;
  const effectiveSponsorCpm =
    platform.sponsorshipCpmMid *
    niche.sponsorshipMultiplier *
    (0.45 + geo.multiplier * 0.55) *
    engagementBoost *
    scaleDampener;

  const sponsorBasisThousands =
    content.platform === 'instagram_post' && views === 0 && likes > 0
      ? (likes * 9) / 1000
      : viewsInThousands;

  const sponsorshipValue = makeRange(
    sponsorBasisThousands * effectiveSponsorCpm * 0.6,
    sponsorBasisThousands * effectiveSponsorCpm,
    sponsorBasisThousands * effectiveSponsorCpm * 1.45
  );

  // Affiliate / Link-in-bio / Shopping conversion estimate
  const affiliatePlatformFactor =
    content.platform === 'youtube'
      ? 1.0
      : content.platform === 'instagram_reel' || content.platform === 'instagram_post'
        ? 0.85
        : content.platform === 'tiktok'
          ? 0.75
          : 0.4;

  const affiliateMidPer1k =
    niche.affiliateRatePer1k *
    geo.multiplier *
    affiliatePlatformFactor *
    (0.7 + engagementBoost * 0.3);

  const affiliateValue = makeRange(
    viewsInThousands * affiliateMidPer1k * 0.5,
    viewsInThousands * affiliateMidPer1k,
    viewsInThousands * affiliateMidPer1k * 1.6
  );

  const totalLow =
    directAdRevenue.low +
    (content.includeSponsorship ? sponsorshipValue.low : 0) +
    (content.includeAffiliate ? affiliateValue.low : 0);
  const totalMid =
    directAdRevenue.mid +
    (content.includeSponsorship ? sponsorshipValue.mid : 0) +
    (content.includeAffiliate ? affiliateValue.mid : 0);
  const totalHigh =
    directAdRevenue.high +
    (content.includeSponsorship ? sponsorshipValue.high : 0) +
    (content.includeAffiliate ? affiliateValue.high : 0);

  const totalEstimated = makeRange(totalLow, totalMid, totalHigh);

  const effectiveRpm = makeRange(
    viewsInThousands > 0 ? totalLow / viewsInThousands : 0,
    viewsInThousands > 0 ? totalMid / viewsInThousands : 0,
    viewsInThousands > 0 ? totalHigh / viewsInThousands : 0
  );

  const activeTotalMid = Math.max(0.01, totalMid);

  const streamSummary = [
    {
      id: 'direct',
      label: 'Direct Platform Ad & Fund Payout',
      low: directAdRevenue.low,
      mid: directAdRevenue.mid,
      high: directAdRevenue.high,
      sharePercent: totalMid > 0 ? Math.round((directAdRevenue.mid / activeTotalMid) * 100) : 100,
      included: true,
      note: platform.monetizationModel,
    },
    {
      id: 'sponsorship',
      label: 'Brand Sponsorship Value',
      low: sponsorshipValue.low,
      mid: sponsorshipValue.mid,
      high: sponsorshipValue.high,
      sharePercent:
        content.includeSponsorship && totalMid > 0
          ? Math.round((sponsorshipValue.mid / activeTotalMid) * 100)
          : 0,
      included: content.includeSponsorship,
      note: `Est. ${formatMoney(effectiveSponsorCpm, currency)} sponsored CPM adjusted for engagement`,
    },
    {
      id: 'affiliate',
      label: 'Affiliate & Commerce Upside',
      low: affiliateValue.low,
      mid: affiliateValue.mid,
      high: affiliateValue.high,
      sharePercent:
        content.includeAffiliate && totalMid > 0
          ? Math.round((affiliateValue.mid / activeTotalMid) * 100)
          : 0,
      included: content.includeAffiliate,
      note: `Product link / TikTok Shop / description conversions (${niche.label})`,
    },
  ];

  return {
    directAdRevenue,
    sponsorshipValue,
    affiliateValue,
    totalEstimated,
    effectiveRpm,
    engagementRate: Math.round(engagementRate * 100) / 100,
    monetizationFactors: [
      {
        label: 'Direct Ad RPM',
        value: `${formatMoney(rpmLow, currency)} – ${formatMoney(rpmHigh, currency)}`,
        detail: `${platform.label} net creator payout per 1,000 views`,
      },
      {
        label: 'Category Multiplier',
        value: `${niche.rpmMultiplier.toFixed(2)}x`,
        detail: `${niche.label} advertiser demand benchmark`,
      },
      {
        label: 'Audience Geography',
        value: `${Math.round(geo.multiplier * 100)}% index`,
        detail: geo.label,
      },
      {
        label: 'Format & Length',
        value: durationLabel,
        detail: durationDetail,
      },
    ],
    streamSummary,
  };
}

export function formatCurrency(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '$0';
  if (compact && value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (compact && value >= 10_000) {
    return `$${(value / 1_000).toFixed(1)}K`;
  }
  if (value >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value < 100 ? 2 : 0,
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}

export function formatNumber(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '0';
  if (compact) {
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return '—';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  if (mins > 0) {
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  }
  return `${secs}s`;
}
