import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CirclePlay, ClipboardPaste, Loader2, Menu, Search, X } from 'lucide-react';
import type { AnalyzeApiResponse, AnalyzedContent, YouTubeSearchResult } from './types';
import { NICHE_META, PLATFORM_META, calculateRevenue } from './lib/revenueEngine';
import {
  CURRENCIES,
  LANGUAGES,
  TRANSLATIONS,
  convertFromUsd,
  type CurrencyCode,
  type LanguageCode,
} from './lib/i18n';
import { INITIAL_EXAMPLE_ANALYSIS, QUICK_SAMPLE_LINKS, type QuickSampleLink } from './lib/sampleData';
import { EstimatorView } from './components/EstimatorView';
import { SearchResultsView } from './components/SearchResultsView';
import { CompareView } from './components/CompareView';
import { BenchmarksView } from './components/BenchmarksView';
import { HistoryView } from './components/HistoryView';
import { PreferencesMenu } from './components/PreferencesMenu';

type NavTab = 'estimator' | 'search' | 'compare' | 'benchmarks' | 'history';

const STORAGE_HISTORY_KEY = 'yieldlens_history_v1';
const STORAGE_COMPARE_KEY = 'yieldlens_compare_ids_v1';
const STORAGE_CURRENCY_KEY = 'yieldlens_currency_v1';
const STORAGE_LANGUAGE_KEY = 'yieldlens_language_v1';

function loadStoredHistory(): AnalyzedContent[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalyzedContent[]) : [];
  } catch {
    return [];
  }
}

function loadStoredCompareIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMPARE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function loadStoredCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENCY_KEY) as CurrencyCode | null;
    if (raw && raw in CURRENCIES) return raw;
  } catch {
    // Ignore storage error
  }
  return 'INR';
}

function loadStoredLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem(STORAGE_LANGUAGE_KEY) as LanguageCode | null;
    if (raw && raw in LANGUAGES) return raw;
  } catch {
    // Ignore storage error
  }
  return 'en';
}

function escapeCsvCell(value: string | number): string {
  let s = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function looksLikeSocialUrl(input: string): boolean {
  const trimmed = input.trim().toLowerCase();
  if (/^https?:\/\//.test(trimmed)) return true;
  return /^(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|x\.com|twitter\.com|facebook\.com|fb\.watch)\//.test(
    trimmed
  );
}

const QUICK_SHORTCUTS: { label: string; type: 'search' | 'sample'; value: string | number }[] = [
  { label: 'YouTube Tech', type: 'sample', value: 0 },
  { label: 'Instagram Reel', type: 'sample', value: 1 },
  { label: 'TikTok 60s+', type: 'sample', value: 2 },
  { label: 'YouTube Shorts', type: 'sample', value: 3 },
  { label: 'Search MKBHD', type: 'search', value: 'MKBHD tech review' },
  { label: 'Search Finance', type: 'search', value: 'personal finance investing explained' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('estimator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [currency, setCurrency] = useState<CurrencyCode>(() => loadStoredCurrency());
  const [language, setLanguage] = useState<LanguageCode>(() => loadStoredLanguage());

  const [history, setHistory] = useState<AnalyzedContent[]>(() => loadStoredHistory());
  const [compareIdsList, setCompareIdsList] = useState<string[]>(() => loadStoredCompareIds());
  const [activeContent, setActiveContent] = useState<AnalyzedContent>(() => {
    const stored = loadStoredHistory();
    return stored.length > 0 ? stored[0] : INITIAL_EXAMPLE_ANALYSIS;
  });

  const [searchBarInput, setSearchBarInput] = useState<string>('');
  const [activeShortcut, setActiveShortcut] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<YouTubeSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(compareIdsList));
    } catch {
      // Ignore storage quota errors
    }
  }, [compareIdsList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANGUAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore storage quota errors
    }
  }, [language]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const compareIdsSet = useMemo(() => new Set(compareIdsList), [compareIdsList]);

  const compareItems = useMemo(() => {
    const map = new Map<string, AnalyzedContent>();
    for (const item of history) map.set(item.id, item);
    map.set(activeContent.id, activeContent);
    return compareIdsList
      .map((id) => map.get(id))
      .filter((item): item is AnalyzedContent => Boolean(item));
  }, [history, activeContent, compareIdsList]);

  const upsertHistory = (item: AnalyzedContent) => {
    setHistory((prev) => {
      const withoutDup = prev.filter((p) => p.id !== item.id);
      return [item, ...withoutDup].slice(0, 50);
    });
  };

  const handleAnalyzeUrl = async (rawUrl: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setActiveTab('estimator');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl }),
      });

      const data = (await response.json()) as AnalyzeApiResponse & { error?: string };

      if (!response.ok || data.error) {
        setErrorMessage(
          data.error || 'Could not analyze that link. Please check the URL and try again.'
        );
        setIsLoading(false);
        return;
      }

      const defaultIncludeSponsor =
        data.platform === 'instagram_reel' || data.platform === 'instagram_post';

      const analyzed: AnalyzedContent = {
        id: `${data.platform}-${data.contentId}-${Date.now()}`,
        url: rawUrl,
        normalizedUrl: data.normalizedUrl,
        platform: data.platform,
        contentId: data.contentId,
        title: data.title,
        creatorName: data.creatorName,
        creatorHandle: data.creatorHandle,
        thumbnailUrl: data.thumbnailUrl,
        publishedAt: data.publishedAt,
        durationSeconds: data.durationSeconds,
        views: data.views,
        likes: data.likes,
        comments: data.comments,
        niche: data.detectedNiche,
        geoTier: 'tier1',
        includeSponsorship: defaultIncludeSponsor,
        includeAffiliate: false,
        metricsOrigin: data.metricsOrigin,
        liveFields: data.liveFields,
        fetchNote: data.fetchNote,
        analyzedAt: new Date().toISOString(),
        isExample: false,
      };

      setActiveContent(analyzed);
      upsertHistory(analyzed);
    } catch {
      setErrorMessage('Network error while contacting the analyzer service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleYouTubeSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    setSearchQuery(trimmed);
    setSearchBarInput(trimmed);
    setErrorMessage(null);
    setActiveTab('search');
    setIsSearching(true);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      const data = (await response.json()) as { results?: YouTubeSearchResult[]; error?: string };
      if (!response.ok || data.error) {
        setSearchResults([]);
      } else {
        setSearchResults(Array.isArray(data.results) ? data.results : []);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchBarSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = searchBarInput.trim();
    if (!raw || isLoading || isSearching) return;
    setActiveShortcut('');
    if (looksLikeSocialUrl(raw)) {
      void handleAnalyzeUrl(raw);
    } else {
      void handleYouTubeSearch(raw);
    }
  };

  const handleClipboardPaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        const cleaned = text.trim();
        setSearchBarInput(cleaned);
        if (looksLikeSocialUrl(cleaned)) {
          void handleAnalyzeUrl(cleaned);
        }
      }
    } catch {
      // Clipboard read may be blocked by browser permissions
    }
  };

  const handleSelectSearchVideo = (video: YouTubeSearchResult) => {
    setSearchBarInput(video.url);
    void handleAnalyzeUrl(video.url);
  };

  const handleSelectSample = (sample: QuickSampleLink) => {
    setErrorMessage(null);
    setSearchBarInput(sample.url);
    const sampleRecord: AnalyzedContent = {
      ...sample.preset,
      id: `sample-${sample.preset.platform}-${sample.preset.contentId}`,
      analyzedAt: new Date().toISOString(),
    };
    setActiveContent(sampleRecord);
    upsertHistory(sampleRecord);
    setActiveTab('estimator');
  };

  const handleShortcutClick = (shortcut: (typeof QUICK_SHORTCUTS)[number]) => {
    setActiveShortcut(shortcut.label);
    if (shortcut.type === 'search' && typeof shortcut.value === 'string') {
      void handleYouTubeSearch(shortcut.value);
    } else if (shortcut.type === 'sample' && typeof shortcut.value === 'number') {
      const sample = QUICK_SAMPLE_LINKS[shortcut.value];
      if (sample) handleSelectSample(sample);
    }
  };

  const handleUpdateActiveContent = (patch: Partial<AnalyzedContent>) => {
    setActiveContent((prev) => {
      const updated = { ...prev, ...patch };
      setHistory((hist) =>
        hist.some((h) => h.id === updated.id)
          ? hist.map((h) => (h.id === updated.id ? updated : h))
          : hist
      );
      return updated;
    });
  };

  const handleToggleCompare = (item: AnalyzedContent) => {
    upsertHistory(item);
    setCompareIdsList((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );
  };

  const handleOpenItem = (item: AnalyzedContent) => {
    setActiveContent(item);
    setSearchBarInput(item.normalizedUrl);
    setErrorMessage(null);
    setActiveTab('estimator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    setCompareIdsList((prev) => prev.filter((cid) => cid !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    setCompareIdsList([]);
  };

  const handleLoadSampleComparison = () => {
    const samples: AnalyzedContent[] = QUICK_SAMPLE_LINKS.map((s) => ({
      ...s.preset,
      id: `sample-${s.preset.platform}-${s.preset.contentId}`,
      analyzedAt: new Date().toISOString(),
    }));
    setHistory((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const additions = samples.filter((s) => !existingIds.has(s.id));
      return [...additions, ...prev].slice(0, 50);
    });
    setCompareIdsList(samples.map((s) => s.id));
  };

  const handleExportCsv = (itemsToExport: AnalyzedContent[]) => {
    if (itemsToExport.length === 0) return;
    const headers = [
      'Title',
      'Platform',
      'Creator',
      'Niche',
      'Views',
      'Likes',
      'Comments',
      `Direct Ad Mid (${currency})`,
      `Sponsorship Mid (${currency})`,
      `Total Mid (${currency})`,
      `Total Low (${currency})`,
      `Total High (${currency})`,
      `Effective RPM (${currency})`,
      'URL',
    ];
    const csvRows = [headers.join(',')];
    for (const item of itemsToExport) {
      const b = calculateRevenue(item, currency);
      csvRows.push(
        [
          item.title,
          PLATFORM_META[item.platform].label,
          item.creatorHandle,
          NICHE_META[item.niche].label,
          item.views,
          item.likes,
          item.comments,
          Math.round(convertFromUsd(b.directAdRevenue.mid, currency)),
          item.includeSponsorship
            ? Math.round(convertFromUsd(b.sponsorshipValue.mid, currency))
            : 0,
          Math.round(convertFromUsd(b.totalEstimated.mid, currency)),
          Math.round(convertFromUsd(b.totalEstimated.low, currency)),
          Math.round(convertFromUsd(b.totalEstimated.high, currency)),
          Math.round(convertFromUsd(b.effectiveRpm.mid, currency) * 100) / 100,
          item.normalizedUrl,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `revenue-finder-${currency.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
  };

  const navLinks: { id: NavTab; label: string }[] = [
    { id: 'estimator', label: t.navEstimate },
    { id: 'compare', label: t.navCompare },
    { id: 'benchmarks', label: t.navBenchmarks },
    { id: 'history', label: t.navHistory },
  ];

  const showCenteredHero = activeTab === 'estimator' || activeTab === 'search';

  return (
    <div
      className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1] flex flex-col"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 70% 420px at 50% 0%, rgba(255, 0, 51, 0.11), transparent 72%)',
      }}
    >
      {/* Frosted Dark Glass 3-Zone Top Bar */}
      <header className="h-14 sticky top-0 z-30 bg-[#0f0f0f]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark with Video Play Icon */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('estimator');
              setMobileMenuOpen(false);
            }}
            className="inline-flex items-center gap-2 text-lg font-semibold tracking-[-0.025em] text-white whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="w-7 h-7 rounded-lg bg-[#ff0033] flex items-center justify-center shrink-0">
              <CirclePlay className="w-4 h-4 text-white" />
            </span>
            Revenue Finder
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => {
              const isActive =
                activeTab === link.id || (link.id === 'estimator' && activeTab === 'search');
              const count =
                link.id === 'compare'
                  ? compareItems.length
                  : link.id === 'history'
                    ? history.length
                    : 0;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActiveTab(link.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-white' : 'text-[#aaaaaa] hover:text-white'
                  }`}
                >
                  {link.label}
                  {count > 0 && (
                    <span className="ml-1 text-[11px] font-mono tabular-nums text-[#717171]">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Desktop Preferences & Mobile Hamburger Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:block">
              <PreferencesMenu
                currency={currency}
                language={language}
                t={t}
                onCurrencyChange={setCurrency}
                onLanguageChange={setLanguage}
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-11 h-11 -mr-1.5 inline-flex items-center justify-center rounded-full text-[#f1f1f1] hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Menu Panel (All Navigation + Currency + Language Options) */}
        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 top-14 bg-black/65 backdrop-blur-xs md:hidden z-40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-label="Mobile menu"
              className="md:hidden fixed left-0 right-0 top-14 z-50 bg-[#161618]/98 backdrop-blur-2xl border-b border-white/[0.12] px-5 py-5 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] max-h-[calc(100vh-3.5rem)] overflow-y-auto"
            >
              {/* Navigation Links */}
              <nav className="space-y-1" aria-label="Mobile navigation">
                {navLinks.map((link) => {
                  const isActive =
                    activeTab === link.id || (link.id === 'estimator' && activeTab === 'search');
                  const count =
                    link.id === 'compare'
                      ? compareItems.length
                      : link.id === 'history'
                        ? history.length
                        : 0;
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(link.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#ff0033] text-white'
                          : 'text-[#e5e5e5] hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{link.label}</span>
                      {count > 0 && (
                        <span
                          className={`text-xs font-mono tabular-nums ${
                            isActive ? 'text-white/90' : 'text-[#888888]'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Currency Selector */}
              <div className="pt-4 border-t border-white/[0.08]">
                <p className="text-xs font-medium text-[#aaaaaa] mb-2.5">{t.currencyLabel}</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'JPY'] as CurrencyCode[]).map(
                    (code) => {
                      const item = CURRENCIES[code];
                      const selected = code === currency;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`px-2 py-2.5 rounded-xl text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            selected
                              ? 'bg-[#ff0033] text-white'
                              : 'bg-[#262629] text-[#e5e5e5] hover:bg-[#333337]'
                          }`}
                        >
                          {item.symbol} {item.code}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Language Selector */}
              <div className="pt-4 border-t border-white/[0.08]">
                <p className="text-xs font-medium text-[#aaaaaa] mb-2.5">{t.languageLabel}</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['en', 'hi', 'es', 'fr', 'de', 'ja'] as LanguageCode[]).map((code) => {
                    const item = LANGUAGES[code];
                    const selected = code === language;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={`px-2.5 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                          selected
                            ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                            : 'bg-[#262629] text-[#e5e5e5] hover:bg-[#333337]'
                        }`}
                      >
                        {item.nativeName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      {/* Centered Apple-Proportioned Hero + YouTube-Themed Search Bar */}
      {showCenteredHero && (
        <section className="pt-12 pb-10 sm:pt-16 sm:pb-12 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1
              className="font-bold tracking-[-0.035em] text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)' }}
            >
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#aaaaaa] mt-4 max-w-xl mx-auto leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Centered Floating YouTube-Dark Spotlight Search Pill */}
            <form
              onSubmit={handleSearchBarSubmit}
              className="mt-8 max-w-2xl mx-auto"
              role="search"
            >
              <div className="flex items-center h-14 pl-5 pr-2 rounded-full bg-[#181818] border border-white/[0.12] shadow-[0_10px_40px_rgba(0,0,0,0.45)] focus-within:bg-[#141414] focus-within:border-[#ff0033] focus-within:shadow-[0_12px_44px_rgba(255,0,51,0.18)] transition-all duration-200">
                <Search className="w-5 h-5 text-[#aaaaaa] shrink-0 mr-3" aria-hidden="true" />

                <input
                  type="text"
                  value={searchBarInput}
                  onChange={(e) => setSearchBarInput(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder:text-[#888888] focus:outline-none min-w-0"
                />

                {searchBarInput ? (
                  <button
                    type="button"
                    onClick={() => setSearchBarInput('')}
                    className="p-2 text-[#aaaaaa] hover:text-white rounded-full transition-colors shrink-0 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClipboardPaste}
                    className="px-3 py-1.5 text-xs font-medium text-[#aaaaaa] hover:text-white rounded-full inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer mr-1"
                    title="Paste link from clipboard"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.pasteBtn}</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isLoading || isSearching || !searchBarInput.trim()}
                  className="h-10 px-5 text-sm font-medium text-white bg-[#ff0033] hover:bg-[#e6002e] disabled:bg-[#2a2a2a] disabled:text-[#717171] disabled:cursor-not-allowed rounded-full inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isLoading || isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="hidden sm:inline">{t.loadingBtn}</span>
                    </>
                  ) : looksLikeSocialUrl(searchBarInput) ? (
                    t.estimateBtn
                  ) : (
                    t.searchBtn
                  )}
                </button>
              </div>
            </form>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 max-w-2xl mx-auto px-4 py-2.5 rounded-2xl bg-[#ff0033]/12 border border-[#ff0033]/40 text-xs text-[#ffb3c0]"
              >
                {errorMessage}
              </div>
            )}

            {/* Centered Quick Shortcuts */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {QUICK_SHORTCUTS.map((item) => {
                const isSelected = activeShortcut === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleShortcutClick(item)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                        : 'bg-[#212121] text-[#e5e5e5] hover:bg-[#303030] border border-white/[0.06]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[#888888]">
              YouTube · Shorts · Instagram Reels &amp; Posts · TikTok · X · Facebook
            </p>
          </div>
        </section>
      )}

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        {activeTab === 'estimator' && (
          <EstimatorView
            activeContent={activeContent}
            isLoading={isLoading}
            currency={currency}
            t={t}
            onUpdateContent={handleUpdateActiveContent}
            onToggleCompare={handleToggleCompare}
            onExportCsv={() => handleExportCsv([activeContent])}
            isInCompare={compareIdsSet.has(activeContent.id)}
          />
        )}

        {activeTab === 'search' && (
          <SearchResultsView
            query={searchQuery}
            results={searchResults}
            isSearching={isSearching}
            currency={currency}
            t={t}
            onSelectVideo={handleSelectSearchVideo}
            onQuickSearch={(q) => void handleYouTubeSearch(q)}
          />
        )}

        {activeTab === 'compare' && (
          <div className="pt-10">
            <CompareView
              items={compareItems}
              currency={currency}
              t={t}
              onRemoveItem={(id) =>
                setCompareIdsList((prev) => prev.filter((itemId) => itemId !== id))
              }
              onOpenItem={handleOpenItem}
              onLoadSampleComparison={handleLoadSampleComparison}
              onExportCsv={handleExportCsv}
            />
          </div>
        )}

        {activeTab === 'benchmarks' && (
          <div className="pt-10">
            <BenchmarksView currency={currency} t={t} />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="pt-10">
            <HistoryView
              history={history}
              compareIds={compareIdsSet}
              currency={currency}
              t={t}
              onOpenItem={handleOpenItem}
              onToggleCompare={handleToggleCompare}
              onDeleteItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
              onGoToEstimator={() => setActiveTab('estimator')}
            />
          </div>
        )}
      </main>

      {/* Quiet Dark Footer */}
      <footer className="border-t border-white/[0.08] bg-[#141414]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#888888]">
          <span className="inline-flex items-center gap-2 font-medium text-[#f1f1f1]">
            <span className="w-5 h-5 rounded-md bg-[#ff0033] inline-flex items-center justify-center">
              <CirclePlay className="w-3.5 h-3.5 text-white" />
            </span>
            Revenue Finder
          </span>
          <p className="text-center sm:text-right">{t.footerNote}</p>
        </div>
      </footer>
    </div>
  );
}
