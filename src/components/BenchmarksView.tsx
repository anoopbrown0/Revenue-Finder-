import { useState } from 'react';
import type { GeoTierId, NicheId, PlatformId } from '../types';
import {
  GEO_TIER_META,
  NICHE_META,
  PLATFORM_META,
  calculateRevenue,
  formatNumber,
} from '../lib/revenueEngine';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';
import { PlatformGlyph } from './PlatformGlyph';

interface BenchmarksViewProps {
  currency: CurrencyCode;
  t: TranslationStrings;
}

const BENCHMARK_PLATFORMS: PlatformId[] = [
  'youtube',
  'youtube_shorts',
  'instagram_reel',
  'instagram_post',
  'tiktok',
  'facebook',
  'x',
];

const VIEW_PRESETS = [100_000, 500_000, 1_000_000];

export function BenchmarksView({ currency, t }: BenchmarksViewProps) {
  const [niche, setNiche] = useState<NicheId>('tech');
  const [geoTier, setGeoTier] = useState<GeoTierId>('tier1');
  const [sampleViews, setSampleViews] = useState<number>(1_000_000);

  return (
    <div className="space-y-6">
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-7 sm:p-9">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white">
              {t.benchmarksTitle}
            </h1>
            <p className="text-sm text-[#aaaaaa] mt-1.5 max-w-xl">{t.benchmarksSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="bench-niche" className="block text-xs font-medium text-[#aaaaaa] mb-1">
                {t.contentNiche}
              </label>
              <select
                id="bench-niche"
                value={niche}
                onChange={(e) => setNiche(e.target.value as NicheId)}
                className="h-9 px-3 text-xs font-medium bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
              >
                {(Object.keys(NICHE_META) as NicheId[]).map((id) => (
                  <option key={id} value={id} className="bg-[#181818] text-white">
                    {NICHE_META[id].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bench-geo" className="block text-xs font-medium text-[#aaaaaa] mb-1">
                {t.audienceGeography}
              </label>
              <select
                id="bench-geo"
                value={geoTier}
                onChange={(e) => setGeoTier(e.target.value as GeoTierId)}
                className="h-9 px-3 text-xs font-medium bg-[#121212] border border-white/[0.12] rounded-xl text-white focus:outline-none focus:border-[#ff0033]"
              >
                {(Object.keys(GEO_TIER_META) as GeoTierId[]).map((id) => (
                  <option key={id} value={id} className="bg-[#181818] text-white">
                    {GEO_TIER_META[id].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#aaaaaa] mb-1">{t.targetViews}</span>
              <div className="flex items-center gap-1 p-1 bg-[#121212] border border-white/[0.08] rounded-xl h-9">
                {VIEW_PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSampleViews(v)}
                    className={`px-2.5 h-7 text-xs font-mono tabular-nums font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      sampleViews === v
                        ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                        : 'text-[#aaaaaa] hover:text-white'
                    }`}
                  >
                    {formatNumber(v, true)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-4 sm:p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#aaaaaa]">
                <th className="py-3 px-3 font-medium">Platform &amp; Format</th>
                <th className="py-3 px-3 text-right font-medium">{t.factorDirectRpm}</th>
                <th className="py-3 px-3 text-right font-medium">
                  {t.directPlatformPayout} ({formatNumber(sampleViews, true)})
                </th>
                <th className="py-3 px-3 text-right font-medium">{t.brandSponsorshipValue}</th>
                <th className="py-3 px-3 font-medium">Monetization Structure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {BENCHMARK_PLATFORMS.map((platformId) => {
                const meta = PLATFORM_META[platformId];
                const sampleCalc = calculateRevenue(
                  {
                    id: `bench-${platformId}`,
                    url: '',
                    normalizedUrl: '',
                    platform: platformId,
                    contentId: '',
                    title: '',
                    creatorName: '',
                    creatorHandle: '',
                    thumbnailUrl: null,
                    publishedAt: null,
                    durationSeconds:
                      platformId === 'youtube'
                        ? 720
                        : platformId === 'tiktok'
                          ? 75
                          : platformId === 'facebook'
                            ? 210
                            : 40,
                    views: sampleViews,
                    likes: Math.round(sampleViews * 0.042),
                    comments: Math.round(sampleViews * 0.002),
                    niche,
                    geoTier,
                    includeSponsorship: false,
                    includeAffiliate: false,
                    metricsOrigin: 'manual',
                    liveFields: [],
                    fetchNote: '',
                    analyzedAt: '',
                  },
                  currency
                );

                const directRpmLowUsd = (sampleCalc.directAdRevenue.low / sampleViews) * 1000;
                const directRpmHighUsd = (sampleCalc.directAdRevenue.high / sampleViews) * 1000;

                return (
                  <tr key={platformId} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <PlatformGlyph
                          platform={platformId}
                          className="w-4 h-4 text-[#ff0033] shrink-0"
                        />
                        <div>
                          <p className="font-medium text-white">{meta.label}</p>
                          <p className="text-xs text-[#aaaaaa]">{meta.formatLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-[#cccccc] whitespace-nowrap">
                      {formatMoney(directRpmLowUsd, currency)} –{' '}
                      {formatMoney(directRpmHighUsd, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold tabular-nums text-[#4ade80] whitespace-nowrap">
                      {formatMoney(sampleCalc.directAdRevenue.mid, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-white whitespace-nowrap">
                      {formatMoney(sampleCalc.sponsorshipValue.mid, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#aaaaaa] max-w-xs">
                      <p className="text-[#f1f1f1] font-medium">{meta.adShareSplit}</p>
                      <p className="text-[#888888] mt-0.5">{meta.eligibilityNote}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-6 sm:p-8">
        <div className="mb-4">
          <h2 className="text-base font-semibold tracking-tight text-white">
            {t.nicheMultipliers}
          </h2>
          <p className="text-xs text-[#aaaaaa] mt-0.5">{t.nicheMultipliersHint}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#aaaaaa]">
                <th className="py-2.5 pr-4 font-medium">{t.contentNiche}</th>
                <th className="py-2.5 px-3 text-right font-medium">Ad RPM Index</th>
                <th className="py-2.5 px-3 text-right font-medium">Sponsor Index</th>
                <th className="py-2.5 pl-3 text-right font-medium">
                  Typical YouTube Long-Form RPM ({currency})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {(Object.keys(NICHE_META) as NicheId[]).map((id) => {
                const item = NICHE_META[id];
                const isSelected = id === niche;
                return (
                  <tr
                    key={id}
                    onClick={() => setNiche(id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#ff0033]/15' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-3 pr-4 font-medium text-white">{item.label}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#cccccc]">
                      {item.rpmMultiplier.toFixed(2)}x
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#cccccc]">
                      {item.sponsorshipMultiplier.toFixed(2)}x
                    </td>
                    <td className="py-3 pl-3 text-right font-mono font-medium tabular-nums text-[#4ade80]">
                      {formatMoney(item.ytRpmLowUsd, currency)} –{' '}
                      {formatMoney(item.ytRpmHighUsd, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
