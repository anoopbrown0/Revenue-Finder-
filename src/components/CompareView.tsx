import { Download, ExternalLink, Plus, Trash2 } from 'lucide-react';
import type { AnalyzedContent } from '../types';
import {
  NICHE_META,
  PLATFORM_META,
  calculateRevenue,
  formatNumber,
} from '../lib/revenueEngine';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';
import { PlatformGlyph } from './PlatformGlyph';

interface CompareViewProps {
  items: AnalyzedContent[];
  currency: CurrencyCode;
  t: TranslationStrings;
  onRemoveItem: (id: string) => void;
  onOpenItem: (item: AnalyzedContent) => void;
  onLoadSampleComparison: () => void;
  onExportCsv: (items: AnalyzedContent[]) => void;
}

export function CompareView({
  items,
  currency,
  t,
  onRemoveItem,
  onOpenItem,
  onLoadSampleComparison,
  onExportCsv,
}: CompareViewProps) {
  if (items.length === 0) {
    return (
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-12 text-center max-w-xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {t.compareEmptyTitle}
        </h1>
        <p className="text-sm text-[#aaaaaa] mt-2 leading-relaxed">{t.compareEmptyDesc}</p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onLoadSampleComparison}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#ff0033] hover:bg-[#e6002e] rounded-full inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.loadSampleComparison}
          </button>
        </div>
      </section>
    );
  }

  const rows = items.map((item) => ({
    item,
    breakdown: calculateRevenue(item, currency),
  }));

  const maxMid = Math.max(...rows.map((r) => r.breakdown.totalEstimated.mid), 1);
  const totalCombinedMid = rows.reduce((acc, r) => acc + r.breakdown.totalEstimated.mid, 0);
  const totalCombinedViews = rows.reduce((acc, r) => acc + r.item.views, 0);
  const blendedRpm = totalCombinedViews > 0 ? (totalCombinedMid / totalCombinedViews) * 1000 : 0;

  return (
    <div className="space-y-6">
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-7 sm:p-9">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white">
              {t.compareTitle}
            </h1>
            <p className="text-sm text-[#aaaaaa] mt-1">
              {items.length} {items.length === 1 ? 'post' : 'posts'} · {currency}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExportCsv(items)}
            className="px-4 py-2 text-xs font-medium text-white bg-[#272727] hover:bg-[#383838] rounded-full inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.exportCsv}
          </button>
        </div>

        <div className="mt-7 pt-6 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.combinedRevenue}</p>
            <p className="text-3xl font-mono font-semibold tabular-nums text-[#4ade80] mt-1">
              {formatMoney(totalCombinedMid, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.combinedViews}</p>
            <p className="text-3xl font-mono font-semibold tabular-nums text-white mt-1">
              {formatNumber(totalCombinedViews, true)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.blendedRpm}</p>
            <p className="text-3xl font-mono font-semibold tabular-nums text-[#3ea6ff] mt-1">
              {formatMoney(blendedRpm, currency)}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-7 sm:p-8">
        <h2 className="text-base font-semibold tracking-tight text-white mb-5">
          {t.earningsByPost}
        </h2>
        <div className="space-y-4">
          {rows.map(({ item, breakdown }) => {
            const pct = Math.max(2, (breakdown.totalEstimated.mid / maxMid) * 100);
            const platformMeta = PLATFORM_META[item.platform];
            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <PlatformGlyph
                      platform={item.platform}
                      className="w-3.5 h-3.5 text-[#ff0033] shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenItem(item)}
                      className="font-medium text-white hover:text-[#ff4d6d] truncate text-left cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <span className="text-[#888888] shrink-0 hidden sm:inline">
                      {platformMeta.shortLabel} · {formatNumber(item.views, true)} views
                    </span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-[#4ade80] shrink-0">
                    {formatMoney(breakdown.totalEstimated.mid, currency)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#2a2a2a] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ff0033] to-[#ff4d6d] rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-4 sm:p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#aaaaaa]">
                <th className="py-3 px-3 font-medium">Content &amp; Platform</th>
                <th className="py-3 px-3 text-right font-medium">{t.totalViews}</th>
                <th className="py-3 px-3 text-right font-medium">{t.directPlatformPayout}</th>
                <th className="py-3 px-3 text-right font-medium">{t.brandSponsorshipValue}</th>
                <th className="py-3 px-3 text-right font-medium">{t.colExpected}</th>
                <th className="py-3 px-3 text-right font-medium">{t.effectiveRpm}</th>
                <th className="py-3 px-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {rows.map(({ item, breakdown }) => {
                const platformMeta = PLATFORM_META[item.platform];
                const nicheMeta = NICHE_META[item.niche];
                return (
                  <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-3 max-w-xs">
                      <button
                        type="button"
                        onClick={() => onOpenItem(item)}
                        className="font-medium text-white hover:text-[#ff4d6d] text-left line-clamp-1 cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <p className="text-xs text-[#aaaaaa] mt-0.5 truncate">
                        {platformMeta.label} · {nicheMeta.label} · {item.creatorHandle}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#e5e5e5] whitespace-nowrap">
                      {formatNumber(item.views, true)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#e5e5e5] whitespace-nowrap">
                      {formatMoney(breakdown.directAdRevenue.mid, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#aaaaaa] whitespace-nowrap">
                      {item.includeSponsorship
                        ? formatMoney(breakdown.sponsorshipValue.mid, currency)
                        : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold tabular-nums text-[#4ade80] whitespace-nowrap">
                      {formatMoney(breakdown.totalEstimated.mid, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#3ea6ff] whitespace-nowrap">
                      {formatMoney(breakdown.effectiveRpm.mid, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={item.normalizedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-[#888888] hover:text-white rounded-full transition-colors"
                          title="Open original post"
                          aria-label="Open original post"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1.5 text-[#888888] hover:text-[#ff0033] rounded-full transition-colors cursor-pointer"
                          title="Remove from comparison"
                          aria-label="Remove from comparison"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
