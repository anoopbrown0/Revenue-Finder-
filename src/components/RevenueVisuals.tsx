import type { RevenueBreakdown } from '../types';
import { formatMoney, type CurrencyCode, type TranslationStrings } from '../lib/i18n';

interface RevenueVisualsProps {
  breakdown: RevenueBreakdown;
  currency: CurrencyCode;
  t: TranslationStrings;
}

const STREAM_BAR_COLORS: Record<string, string> = {
  direct: 'bg-[#ff0033]',
  sponsorship: 'bg-[#3ea6ff]',
  affiliate: 'bg-[#4ade80]',
};

export function RevenueVisuals({ breakdown, currency, t }: RevenueVisualsProps) {
  const { totalEstimated, streamSummary } = breakdown;
  const maxRange = Math.max(totalEstimated.high, 1);
  const lowPct = Math.min(100, Math.max(0, (totalEstimated.low / maxRange) * 100));
  const midPct = Math.min(100, Math.max(lowPct, (totalEstimated.mid / maxRange) * 100));

  const includedStreams = streamSummary.filter((s) => s.included && s.mid > 0);

  const getStreamTitle = (id: string, fallback: string): string => {
    if (id === 'direct') return t.streamDirectLabel;
    if (id === 'sponsorship') return t.streamSponsorLabel;
    if (id === 'affiliate') return t.streamAffiliateLabel;
    return fallback;
  };

  return (
    <div className="space-y-7">
      {/* Range Distribution Bar */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-base font-semibold tracking-tight text-white">
            {t.estimatedEarningsRange}
          </h3>
          <span className="text-xs font-mono tabular-nums text-[#aaaaaa]">
            {formatMoney(totalEstimated.low, currency)} – {formatMoney(totalEstimated.high, currency)}
          </span>
        </div>

        <div className="relative h-8 flex items-center">
          <div className="w-full h-2 bg-[#2b2b2b] rounded-full overflow-hidden" />
          <div
            className="absolute h-2 bg-gradient-to-r from-[#ff0033]/70 via-[#ff0033] to-[#4ade80] rounded-full transition-all duration-200"
            style={{ left: `${lowPct}%`, width: `${Math.max(2, 100 - lowPct)}%` }}
          />
          <div
            className="absolute w-3 h-3 rounded-full bg-[#aaaaaa] border-2 border-[#181818] -translate-x-1/2 transition-all duration-200"
            style={{ left: `${lowPct}%` }}
            title={`${t.conservative}: ${formatMoney(totalEstimated.low, currency)}`}
          />
          <div
            className="absolute w-4 h-4 rounded-full bg-[#ff0033] border-2 border-white shadow-[0_0_12px_rgba(255,0,51,0.55)] -translate-x-1/2 transition-all duration-200"
            style={{ left: `${midPct}%` }}
            title={`${t.expectedMidpoint}: ${formatMoney(totalEstimated.mid, currency)}`}
          />
          <div
            className="absolute w-3 h-3 rounded-full bg-[#4ade80] border-2 border-[#181818] -translate-x-1/2 transition-all duration-200"
            style={{ left: '100%' }}
            title={`${t.upperEstimate}: ${formatMoney(totalEstimated.high, currency)}`}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-white/[0.08]">
          <div>
            <p className="text-xs text-[#aaaaaa]">{t.conservative}</p>
            <p className="text-sm font-mono font-medium tabular-nums text-[#e5e5e5] mt-0.5">
              {formatMoney(totalEstimated.low, currency)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#aaaaaa]">{t.expectedMidpoint}</p>
            <p className="text-sm font-mono font-semibold tabular-nums text-[#4ade80] mt-0.5">
              {formatMoney(totalEstimated.mid, currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#aaaaaa]">{t.upperEstimate}</p>
            <p className="text-sm font-mono font-medium tabular-nums text-white mt-0.5">
              {formatMoney(totalEstimated.high, currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Revenue Stream Breakdown */}
      <div className="pt-6 border-t border-white/[0.08]">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-base font-semibold tracking-tight text-white">
            {t.revenueStreamBreakdown}
          </h3>
          <span className="text-xs text-[#aaaaaa]">{t.activeStreamsTotaled}</span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#2b2b2b] overflow-hidden flex mb-5">
          {includedStreams.length > 0 ? (
            includedStreams.map((stream) => (
              <div
                key={stream.id}
                className={`${STREAM_BAR_COLORS[stream.id] || 'bg-[#717171]'} h-full transition-all duration-200`}
                style={{ width: `${Math.max(2, stream.sharePercent)}%` }}
                title={`${getStreamTitle(stream.id, stream.label)}: ${formatMoney(stream.mid, currency)} (${stream.sharePercent}%)`}
              />
            ))
          ) : (
            <div className="h-full w-full bg-[#303030]" />
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#aaaaaa]">
                <th className="py-2.5 pr-3 font-medium">{t.colStream}</th>
                <th className="py-2.5 px-2 text-right font-medium">{t.colRange}</th>
                <th className="py-2.5 px-2 text-right font-medium">{t.colExpected}</th>
                <th className="py-2.5 pl-2 text-right font-medium">{t.colShare}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {streamSummary.map((stream) => (
                <tr
                  key={stream.id}
                  className={stream.included ? 'text-[#f1f1f1]' : 'text-[#717171]'}
                >
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                          stream.included
                            ? STREAM_BAR_COLORS[stream.id] || 'bg-[#717171]'
                            : 'bg-[#383838]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-medium leading-snug">
                          {getStreamTitle(stream.id, stream.label)}
                          {!stream.included && (
                            <span className="ml-2 text-xs font-normal text-[#717171]">
                              {t.excluded}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#aaaaaa] leading-snug mt-0.5">{stream.note}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[#cccccc]">
                    {formatMoney(stream.low, currency)} – {formatMoney(stream.high, currency)}
                  </td>
                  <td className="py-3 px-2 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                    {formatMoney(stream.mid, currency)}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[#aaaaaa]">
                    {stream.included ? `${stream.sharePercent}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
