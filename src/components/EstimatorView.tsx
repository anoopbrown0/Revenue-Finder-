import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Play, RotateCcw, Scale } from 'lucide-react';
import type { AnalyzedContent, GeoTierId, NicheId } from '../types';
import {
  GEO_TIER_META,
  NICHE_META,
  PLATFORM_META,
  calculateRevenue,
  formatDuration,
  formatNumber,
} from '../lib/revenueEngine';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';
import { PlatformGlyph } from './PlatformGlyph';
import { RevenueVisuals } from './RevenueVisuals';

interface EstimatorViewProps {
  activeContent: AnalyzedContent;
  isLoading: boolean;
  currency: CurrencyCode;
  t: TranslationStrings;
  onUpdateContent: (patch: Partial<AnalyzedContent>) => void;
  onToggleCompare: (item: AnalyzedContent) => void;
  onExportCsv: () => void;
  isInCompare: boolean;
}

const VIEWS_MIN = 1_000;
const VIEWS_MAX = 25_000_000;

function viewsToSlider(views: number): number {
  const clamped = Math.max(VIEWS_MIN, Math.min(VIEWS_MAX, views || VIEWS_MIN));
  const minLog = Math.log10(VIEWS_MIN);
  const maxLog = Math.log10(VIEWS_MAX);
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
}

function sliderToViews(sliderVal: number): number {
  const minLog = Math.log10(VIEWS_MIN);
  const maxLog = Math.log10(VIEWS_MAX);
  const raw = Math.pow(10, minLog + (sliderVal / 1000) * (maxLog - minLog));
  if (raw < 10_000) return Math.round(raw / 100) * 100;
  if (raw < 100_000) return Math.round(raw / 1_000) * 1_000;
  if (raw < 1_000_000) return Math.round(raw / 5_000) * 5_000;
  return Math.round(raw / 25_000) * 25_000;
}

export function EstimatorView({
  activeContent,
  isLoading,
  currency,
  t,
  onUpdateContent,
  onToggleCompare,
  onExportCsv,
  isInCompare,
}: EstimatorViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [lastThumbUrl, setLastThumbUrl] = useState<string | null>(activeContent.thumbnailUrl);

  if (activeContent.thumbnailUrl !== lastThumbUrl) {
    setLastThumbUrl(activeContent.thumbnailUrl);
    setImgFailed(false);
  }

  const breakdown = calculateRevenue(activeContent, currency);
  const platformMeta = PLATFORM_META[activeContent.platform];
  const nicheMeta = NICHE_META[activeContent.niche];

  const handleCopySummary = async () => {
    const lines = [
      `Revenue Finder Estimate (${currency}) — ${activeContent.title}`,
      `Platform: ${platformMeta.label} (${platformMeta.formatLabel})`,
      `Creator: ${activeContent.creatorName} (${activeContent.creatorHandle})`,
      `Views: ${formatNumber(activeContent.views)} | Likes: ${formatNumber(activeContent.likes)} | Comments: ${formatNumber(activeContent.comments)}`,
      `Estimated Total Revenue: ${formatMoney(breakdown.totalEstimated.mid, currency)} (Range: ${formatMoney(breakdown.totalEstimated.low, currency)} – ${formatMoney(breakdown.totalEstimated.high, currency)})`,
      `Direct Platform Ad Payout: ${formatMoney(breakdown.directAdRevenue.mid, currency)}`,
      `Effective RPM: ${formatMoney(breakdown.effectiveRpm.mid, currency)} / 1K views`,
      `Source: ${activeContent.normalizedUrl}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isVideoPlatform =
    activeContent.platform === 'youtube' ||
    activeContent.platform === 'youtube_shorts' ||
    activeContent.platform === 'tiktok' ||
    activeContent.platform === 'instagram_reel' ||
    activeContent.platform === 'facebook';

  const metricsOriginLabel =
    activeContent.metricsOrigin === 'live'
      ? 'Live public metrics'
      : activeContent.metricsOrigin === 'partial'
        ? 'Partial live metadata'
        : activeContent.isExample
          ? 'Example benchmark'
          : 'Calibrated estimate';

  const getFactorLabel = (label: string): string => {
    if (label === 'Direct Ad RPM') return t.factorDirectRpm;
    if (label === 'Category Multiplier') return t.factorCategoryMult;
    if (label === 'Audience Geography') return t.factorAudienceGeo;
    if (label === 'Format & Length') return t.factorFormatLength;
    return label;
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-64 rounded-3xl bg-[#181818] border border-white/[0.08]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 rounded-3xl bg-[#181818] border border-white/[0.08]" />
          <div className="lg:col-span-5 h-96 rounded-3xl bg-[#181818] border border-white/[0.08]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Marquee YouTube-Dark Apple Showcase Card */}
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-6 sm:p-9">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          {/* Left: YouTube 16:9 Thumbnail + Editorial Metadata */}
          <div className="flex flex-col sm:flex-row items-start gap-5 flex-1 min-w-0">
            <div className="relative w-full sm:w-52 aspect-video rounded-2xl overflow-hidden bg-[#101010] border border-white/[0.08] shrink-0 flex items-center justify-center">
              {activeContent.thumbnailUrl && !imgFailed ? (
                <img
                  src={activeContent.thumbnailUrl}
                  alt={activeContent.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 text-[#aaaaaa] p-4">
                  <PlatformGlyph
                    platform={activeContent.platform}
                    className="w-7 h-7 text-[#ff0033]"
                  />
                  <span className="text-xs font-medium">{platformMeta.label}</span>
                </div>
              )}
              {activeContent.durationSeconds ? (
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[11px] font-mono tabular-nums bg-black/85 text-white rounded-md">
                  {formatDuration(activeContent.durationSeconds)}
                </span>
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-[#aaaaaa] flex-wrap">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <PlatformGlyph
                    platform={activeContent.platform}
                    className="w-3.5 h-3.5 text-[#ff0033]"
                  />
                  {platformMeta.label}
                </span>
                <span aria-hidden="true">·</span>
                <span>{platformMeta.formatLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{nicheMeta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{metricsOriginLabel}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white mt-2 leading-snug line-clamp-2">
                {activeContent.title}
              </h2>

              <p className="text-xs text-[#aaaaaa] mt-1.5">
                <span className="font-medium text-[#f1f1f1]">{activeContent.creatorName}</span>
                {' · '}
                {activeContent.creatorHandle}
                {activeContent.publishedAt ? ` · ${activeContent.publishedAt}` : ''}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 mt-4 text-xs font-medium">
                <a
                  href={activeContent.normalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-[#ff0033] hover:bg-[#e6002e] text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-current" />
                  {t.watchOriginal}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onToggleCompare(activeContent)}
                  className={`px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    isInCompare
                      ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                      : 'bg-[#272727] hover:bg-[#363636] text-[#f1f1f1]'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  {isInCompare ? t.inCompare : t.compare}
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="px-3.5 py-1.5 rounded-full bg-[#272727] hover:bg-[#363636] text-[#f1f1f1] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {t.copyReport}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onExportCsv}
                  className="px-3.5 py-1.5 rounded-full bg-[#272727] hover:bg-[#363636] text-[#f1f1f1] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.exportCsv}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Keynote-Scale Estimated Revenue Centerpiece */}
          <div className="lg:text-right lg:pl-8 lg:border-l lg:border-white/[0.08] shrink-0">
            <p className="text-xs font-medium text-[#aaaaaa]">{t.estimatedTotalRevenue}</p>
            <p className="text-4xl sm:text-5xl font-mono font-semibold tabular-nums tracking-tight text-[#4ade80] mt-1">
              {formatMoney(breakdown.totalEstimated.mid, currency)}
            </p>
            <p className="text-xs font-mono tabular-nums text-[#aaaaaa] mt-1.5">
              {formatMoney(breakdown.totalEstimated.low, currency)} –{' '}
              {formatMoney(breakdown.totalEstimated.high, currency)}
            </p>
          </div>
        </div>

        {/* Clean 4-Metric Hairline Strip */}
        <div className="mt-7 pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.totalViews}</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
              {formatNumber(activeContent.views, true)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.directPlatformPayout}</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
              {formatMoney(breakdown.directAdRevenue.mid, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.effectiveRpm}</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-[#3ea6ff] mt-1">
              {formatMoney(breakdown.effectiveRpm.mid, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.engagementRate}</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-white mt-1">
              {breakdown.engagementRate.toFixed(2)}%
            </p>
          </div>
        </div>

        {activeContent.fetchNote && (
          <p className="mt-5 pt-4 border-t border-white/[0.06] text-xs text-[#aaaaaa] leading-relaxed">
            {activeContent.fetchNote}
          </p>
        )}
      </section>

      {/* Asymmetric Apple Bento Grid in YouTube Dark Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-[#181818] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-8">
          <RevenueVisuals breakdown={breakdown} currency={currency} t={t} />

          <div className="pt-6 border-t border-white/[0.08]">
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="text-base font-semibold tracking-tight text-white">
                {t.calculationFactors}
              </h3>
              <span className="text-xs text-[#aaaaaa]">{platformMeta.adShareSplit}</span>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {breakdown.monetizationFactors.map((factor) => (
                <div
                  key={factor.label}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <div>
                    <p className="text-sm font-medium text-[#f1f1f1]">
                      {getFactorLabel(factor.label)}
                    </p>
                    <p className="text-xs text-[#aaaaaa]">{factor.detail}</p>
                  </div>
                  <p className="text-sm font-mono font-medium tabular-nums text-white sm:text-right shrink-0">
                    {factor.value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-5 pt-4 border-t border-white/[0.06] text-xs text-[#888888] leading-relaxed">
              Eligibility: {platformMeta.eligibilityNote}.
            </p>
          </div>
        </section>

        <aside className="lg:col-span-5 bg-[#181818] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-white">
                {t.fineTuneAssumptions}
              </h3>
              <p className="text-xs text-[#aaaaaa] mt-0.5">{t.adjustMetricsSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateContent({
                  geoTier: 'tier1',
                  includeSponsorship:
                    activeContent.platform === 'instagram_post' ||
                    activeContent.platform === 'instagram_reel',
                  includeAffiliate: false,
                })
              }
              className="p-2 text-[#aaaaaa] hover:text-white hover:bg-[#272727] rounded-full transition-colors cursor-pointer"
              title="Reset assumptions to platform defaults"
              aria-label="Reset assumptions to platform defaults"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Views Input + Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="views-input" className="text-xs font-medium text-[#e5e5e5]">
                {activeContent.platform === 'x' ? t.impressionsViews : t.totalViews}
              </label>
              <span className="text-xs font-mono tabular-nums text-[#aaaaaa]">
                {formatNumber(activeContent.views, true)}
              </span>
            </div>
            <input
              id="views-input"
              type="number"
              min={0}
              max={1_000_000_000}
              step={1000}
              value={activeContent.views}
              onChange={(e) => {
                const val = Math.max(0, Number.parseInt(e.target.value || '0', 10));
                onUpdateContent({ views: Number.isNaN(val) ? 0 : val, metricsOrigin: 'manual' });
              }}
              className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
            />
            <input
              type="range"
              min={0}
              max={1000}
              value={viewsToSlider(activeContent.views)}
              onChange={(e) =>
                onUpdateContent({
                  views: sliderToViews(Number(e.target.value)),
                  metricsOrigin: 'manual',
                })
              }
              aria-label="Adjust total views slider"
              className="yield-slider w-full mt-3.5"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#717171] mt-1.5">
              <span>1K</span>
              <span>50K</span>
              <span>500K</span>
              <span>5M</span>
              <span>25M</span>
            </div>
          </div>

          {/* Likes & Comments */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="likes-input" className="block text-xs font-medium text-[#e5e5e5] mb-1.5">
                {t.likes}
              </label>
              <input
                id="likes-input"
                type="number"
                min={0}
                value={activeContent.likes}
                onChange={(e) => {
                  const val = Math.max(0, Number.parseInt(e.target.value || '0', 10));
                  onUpdateContent({ likes: Number.isNaN(val) ? 0 : val });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
              />
            </div>
            <div>
              <label htmlFor="comments-input" className="block text-xs font-medium text-[#e5e5e5] mb-1.5">
                {t.comments}
              </label>
              <input
                id="comments-input"
                type="number"
                min={0}
                value={activeContent.comments}
                onChange={(e) => {
                  const val = Math.max(0, Number.parseInt(e.target.value || '0', 10));
                  onUpdateContent({ comments: Number.isNaN(val) ? 0 : val });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
              />
            </div>
          </div>

          {/* Niche Select */}
          <div>
            <label htmlFor="niche-select" className="block text-xs font-medium text-[#e5e5e5] mb-1.5">
              {t.contentNiche}
            </label>
            <select
              id="niche-select"
              value={activeContent.niche}
              onChange={(e) => onUpdateContent({ niche: e.target.value as NicheId })}
              className="w-full h-10 px-3 text-sm bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
            >
              {(Object.keys(NICHE_META) as NicheId[]).map((nicheId) => {
                const meta = NICHE_META[nicheId];
                return (
                  <option key={nicheId} value={nicheId} className="bg-[#181818] text-white">
                    {meta.label} ({meta.rpmMultiplier.toFixed(2)}x RPM)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Audience Geography Segmented Control */}
          <div>
            <span className="block text-xs font-medium text-[#e5e5e5] mb-1.5">
              {t.audienceGeography}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#121212] border border-white/[0.08] rounded-xl">
              {(Object.keys(GEO_TIER_META) as GeoTierId[]).map((geoId) => {
                const geo = GEO_TIER_META[geoId];
                const active = activeContent.geoTier === geoId;
                return (
                  <button
                    key={geoId}
                    type="button"
                    onClick={() => onUpdateContent({ geoTier: geoId })}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap truncate cursor-pointer ${
                      active
                        ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                        : 'text-[#aaaaaa] hover:text-white hover:bg-[#222222]'
                    }`}
                  >
                    {geo.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Video Duration */}
          {isVideoPlatform && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="duration-input" className="text-xs font-medium text-[#e5e5e5]">
                  {t.videoLengthSec}
                </label>
                <span className="text-xs font-mono tabular-nums text-[#aaaaaa]">
                  {formatDuration(activeContent.durationSeconds)}
                </span>
              </div>
              <input
                id="duration-input"
                type="number"
                min={5}
                max={36000}
                step={10}
                value={activeContent.durationSeconds ?? 60}
                onChange={(e) => {
                  const val = Math.max(1, Number.parseInt(e.target.value || '0', 10));
                  onUpdateContent({ durationSeconds: Number.isNaN(val) ? 60 : val });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
              />
              <p className="text-[11px] text-[#888888] mt-1.5">
                {activeContent.platform === 'youtube'
                  ? '480s (8 min) unlocks YouTube mid-roll ads.'
                  : activeContent.platform === 'tiktok'
                    ? '60s+ required for TikTok Creator Rewards.'
                    : activeContent.platform === 'facebook'
                      ? '180s (3 min) unlocks Facebook In-Stream ads.'
                      : 'Short-form feeds use pooled ad revenue share.'}
              </p>
            </div>
          )}

          {/* Dark iOS-Style Revenue Stream Toggle Switches */}
          <div className="pt-5 border-t border-white/[0.08] space-y-4">
            <p className="text-xs font-medium text-[#aaaaaa]">{t.additionalStreams}</p>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">{t.brandSponsorshipValue}</p>
                <p className="text-xs text-[#aaaaaa]">
                  +{formatMoney(breakdown.sponsorshipValue.mid, currency)} {t.estimatedDealValue}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeContent.includeSponsorship}
                aria-label={t.brandSponsorshipValue}
                onClick={() =>
                  onUpdateContent({ includeSponsorship: !activeContent.includeSponsorship })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200 cursor-pointer ${
                  activeContent.includeSponsorship ? 'bg-[#ff0033]' : 'bg-[#333333]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 mt-0.5 ${
                    activeContent.includeSponsorship ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">{t.affiliateCommerce}</p>
                <p className="text-xs text-[#aaaaaa]">
                  +{formatMoney(breakdown.affiliateValue.mid, currency)} {t.productLinkConversions}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeContent.includeAffiliate}
                aria-label={t.affiliateCommerce}
                onClick={() =>
                  onUpdateContent({ includeAffiliate: !activeContent.includeAffiliate })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200 cursor-pointer ${
                  activeContent.includeAffiliate ? 'bg-[#ff0033]' : 'bg-[#333333]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 mt-0.5 ${
                    activeContent.includeAffiliate ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
