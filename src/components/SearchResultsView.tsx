import { ArrowRight, Play, Search } from 'lucide-react';
import type { YouTubeSearchResult } from '../types';
import { NICHE_META, calculateRevenue, formatNumber } from '../lib/revenueEngine';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';
import { PlatformGlyph } from './PlatformGlyph';

interface SearchResultsViewProps {
  query: string;
  results: YouTubeSearchResult[];
  isSearching: boolean;
  currency: CurrencyCode;
  t: TranslationStrings;
  onSelectVideo: (video: YouTubeSearchResult) => void;
  onQuickSearch: (query: string) => void;
}

const SUGGESTED_SEARCHES = [
  'MKBHD tech review',
  'MrBeast latest video',
  'personal finance investing',
  'lofi study music',
];

export function SearchResultsView({
  query,
  results,
  isSearching,
  currency,
  t,
  onSelectVideo,
  onQuickSearch,
}: SearchResultsViewProps) {
  if (isSearching) {
    return (
      <div className="max-w-5xl mx-auto space-y-4" aria-busy="true">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="flex flex-col sm:flex-row gap-5 p-4 rounded-3xl bg-[#181818] border border-white/[0.08] animate-pulse"
          >
            <div className="w-full sm:w-72 aspect-video rounded-2xl bg-[#262626] shrink-0" />
            <div className="flex-1 py-2 space-y-3">
              <div className="h-5 bg-[#262626] rounded-lg w-3/4" />
              <div className="h-3.5 bg-[#202020] rounded-lg w-1/3" />
              <div className="h-4 bg-[#202020] rounded-lg w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!query) {
    return (
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-10 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-full bg-[#242424] mx-auto flex items-center justify-center mb-4">
          <Search className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {t.searchPromptTitle}
        </h2>
        <p className="text-sm text-[#aaaaaa] mt-2 max-w-md mx-auto">
          {t.searchPromptDesc}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {SUGGESTED_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQuickSearch(term)}
              className="px-4 py-2 text-xs font-medium text-white bg-[#272727] hover:bg-[#383838] rounded-full transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (results.length === 0) {
    return (
      <section className="bg-[#181818] border border-white/[0.08] rounded-3xl p-10 text-center max-w-xl mx-auto">
        <h2 className="text-lg font-semibold text-white">
          {t.noResultsTitle} “{query}”
        </h2>
        <p className="text-sm text-[#aaaaaa] mt-1.5">{t.noResultsDesc}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {SUGGESTED_SEARCHES.slice(0, 3).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQuickSearch(term)}
              className="px-4 py-2 text-xs font-medium text-white bg-[#272727] hover:bg-[#383838] rounded-full transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-baseline justify-between px-1 pb-2">
        <h2 className="text-lg font-semibold tracking-tight text-white">
          {t.searchResultsFor} “{query}”
        </h2>
        <span className="text-xs text-[#aaaaaa]">
          {results.length} {t.videosClickBreakdown}
        </span>
      </div>

      <div className="space-y-3.5">
        {results.map((video) => {
          const previewBreakdown = calculateRevenue(
            {
              id: video.videoId,
              url: video.url,
              normalizedUrl: video.url,
              platform: video.isShort ? 'youtube_shorts' : 'youtube',
              contentId: video.videoId,
              title: video.title,
              creatorName: video.creatorName,
              creatorHandle: `@${video.creatorName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              thumbnailUrl: video.thumbnailUrl,
              publishedAt: null,
              durationSeconds: video.durationSeconds,
              views: video.views,
              likes: Math.round(video.views * 0.04),
              comments: Math.round(video.views * 0.002),
              niche: video.detectedNiche,
              geoTier: 'tier1',
              includeSponsorship: false,
              includeAffiliate: false,
              metricsOrigin: 'live',
              liveFields: ['title', 'creator', 'views'],
              fetchNote: '',
              analyzedAt: '',
            },
            currency
          );

          const nicheMeta = NICHE_META[video.detectedNiche];

          return (
            <article
              key={video.videoId}
              onClick={() => onSelectVideo(video)}
              className="group flex flex-col md:flex-row gap-5 p-4 rounded-3xl bg-[#181818] hover:bg-[#222222] border border-white/[0.08] hover:border-white/[0.16] transition-colors cursor-pointer"
            >
              <div className="relative w-full md:w-72 aspect-video rounded-2xl overflow-hidden bg-[#101010] shrink-0">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="w-11 h-11 rounded-full bg-[#ff0033] text-white flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
                {video.durationText && (
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[11px] font-mono tabular-nums bg-black/85 text-white rounded-md">
                    {video.durationText}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#aaaaaa] flex-wrap">
                    <span className="inline-flex items-center gap-1.5 font-medium text-white">
                      <PlatformGlyph
                        platform={video.isShort ? 'youtube_shorts' : 'youtube'}
                        className="w-3.5 h-3.5 text-[#ff0033]"
                      />
                      {video.creatorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#d4d4d4]">
                      {formatNumber(video.views, true)} views
                    </span>
                    {video.publishedText && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{video.publishedText}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{nicheMeta.label}</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold tracking-tight text-white mt-1.5 leading-snug line-clamp-2">
                    {video.title}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xl font-mono font-semibold tabular-nums text-[#4ade80]">
                      {formatMoney(previewBreakdown.directAdRevenue.mid, currency)}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#aaaaaa]">
                      {t.estAdRevenue} ({formatMoney(previewBreakdown.directAdRevenue.low, currency)} –{' '}
                      {formatMoney(previewBreakdown.directAdRevenue.high, currency)})
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#f1f1f1] group-hover:text-[#ff0033] transition-colors whitespace-nowrap">
                    {t.viewDetails}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
