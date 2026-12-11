import { useState } from 'react';
import { Scale, Search, Trash2 } from 'lucide-react';
import type { AnalyzedContent, PlatformId } from '../types';
import {
  NICHE_META,
  PLATFORM_META,
  calculateRevenue,
  formatNumber,
} from '../lib/revenueEngine';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';
import { PlatformGlyph } from './PlatformGlyph';

interface HistoryViewProps {
  history: AnalyzedContent[];
  compareIds: Set<string>;
  currency: CurrencyCode;
  t: TranslationStrings;
  onOpenItem: (item: AnalyzedContent) => void;
  onToggleCompare: (item: AnalyzedContent) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  onGoToEstimator: () => void;
}

type FilterKey = 'all' | 'youtube' | 'instagram' | 'tiktok' | 'other';

function matchesPlatformFilter(platform: PlatformId, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'youtube') return platform === 'youtube' || platform === 'youtube_shorts';
  if (filter === 'instagram') return platform === 'instagram_reel' || platform === 'instagram_post';
  if (filter === 'tiktok') return platform === 'tiktok';
  return platform === 'x' || platform === 'facebook';
}

export function HistoryView({
  history,
  compareIds,
  currency,
  t,
  onOpenItem,
  onToggleCompare,
  onDeleteItem,
  onClearHistory,
  onGoToEstimator,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<FilterKey>('all');

  const filtered = history.filter((item) => {
    if (!matchesPlatformFilter(item.platform, platformFilter)) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.creatorName.toLowerCase().includes(q) ||
      item.creatorHandle.toLowerCase().includes(q) ||
      item.normalizedUrl.toLowerCase().includes(q)
    );
  });

  if (history.length === 0) {
    return (
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-12 text-center max-w-xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight text-white">{t.historyEmptyTitle}</h1>
        <p className="text-sm text-[#aaaaaa] mt-2 leading-relaxed">{t.historyEmptyDesc}</p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onGoToEstimator}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#ff0033] hover:bg-[#e6002e] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.analyzeFirstLink}
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.filterHistoryPlaceholder}
            className="w-full h-10 pl-10 pr-4 text-sm bg-[#121212] border border-white/[0.12] rounded-full text-white placeholder:text-[#717171] focus:outline-none focus:border-[#ff0033]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#121212] border border-white/[0.08] rounded-xl">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'youtube', label: 'YouTube' },
                { id: 'instagram', label: 'Instagram' },
                { id: 'tiktok', label: 'TikTok' },
                { id: 'other', label: 'X & FB' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlatformFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  platformFilter === tab.id
                    ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                    : 'text-[#aaaaaa] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClearHistory}
            className="px-3 py-1.5 text-xs font-medium text-[#aaaaaa] hover:text-[#ff4d6d] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.clearAll}
          </button>
        </div>
      </section>

      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-4 sm:p-6 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#aaaaaa]">
            No saved estimates match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-[#aaaaaa]">
                  <th className="py-3 px-3 font-medium">Post / Video</th>
                  <th className="py-3 px-3 text-right font-medium">{t.totalViews}</th>
                  <th className="py-3 px-3 text-right font-medium">{t.estimatedTotalRevenue}</th>
                  <th className="py-3 px-3 text-right font-medium">{t.effectiveRpm}</th>
                  <th className="py-3 px-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filtered.map((item) => {
                  const breakdown = calculateRevenue(item, currency);
                  const platformMeta = PLATFORM_META[item.platform];
                  const nicheMeta = NICHE_META[item.niche];
                  const inCompare = compareIds.has(item.id);
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-3 max-w-md">
                        <div className="flex items-start gap-2.5">
                          <PlatformGlyph
                            platform={item.platform}
                            className="w-4 h-4 text-[#ff0033] mt-0.5 shrink-0"
                          />
                          <div className="min-w-0">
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
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#e5e5e5] whitespace-nowrap">
                        {formatNumber(item.views, true)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-semibold tabular-nums text-[#4ade80] whitespace-nowrap">
                        {formatMoney(breakdown.totalEstimated.mid, currency)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#3ea6ff] whitespace-nowrap">
                        {formatMoney(breakdown.effectiveRpm.mid, currency)}
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleCompare(item)}
                            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors inline-flex items-center gap-1 cursor-pointer ${
                              inCompare
                                ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                                : 'bg-[#272727] text-white hover:bg-[#383838]'
                            }`}
                          >
                            <Scale className="w-3 h-3" />
                            {inCompare ? t.inCompare : t.compare}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 text-[#888888] hover:text-[#ff0033] rounded-full transition-colors cursor-pointer"
                            title="Delete from history"
                            aria-label="Delete from history"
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
        )}
      </section>
    </div>
  );
}
