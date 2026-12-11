import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import {
  CURRENCIES,
  LANGUAGES,
  type CurrencyCode,
  type LanguageCode,
  type TranslationStrings,
} from '../lib/i18n';

interface PreferencesMenuProps {
  currency: CurrencyCode;
  language: LanguageCode;
  t: TranslationStrings;
  onCurrencyChange: (code: CurrencyCode) => void;
  onLanguageChange: (code: LanguageCode) => void;
}

const CURRENCY_ORDER: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'JPY'];
const LANGUAGE_ORDER: LanguageCode[] = ['en', 'hi', 'es', 'fr', 'de', 'ja'];

export function PreferencesMenu({
  currency,
  language,
  t,
  onCurrencyChange,
  onLanguageChange,
}: PreferencesMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeCurrency = CURRENCIES[currency];
  const activeLanguage = LANGUAGES[language];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="h-8 px-3 text-xs font-medium text-[#f1f1f1] bg-[#212121] hover:bg-[#2e2e2e] border border-white/[0.1] rounded-full inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-[#aaaaaa]" />
        <span className="font-mono tabular-nums">
          {activeCurrency.symbol} {activeCurrency.code}
        </span>
        <span className="text-[#666666]" aria-hidden="true">
          ·
        </span>
        <span>{activeLanguage.shortLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#aaaaaa] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Language and currency preferences"
          className="absolute right-0 mt-2 w-80 sm:w-96 p-4 rounded-2xl bg-[#1c1c1e]/95 backdrop-blur-2xl border border-white/[0.14] shadow-[0_24px_60px_rgba(0,0,0,0.65)] z-50 space-y-4"
        >
          {/* Currency Picker */}
          <div>
            <p className="text-xs font-medium text-[#aaaaaa] mb-2">{t.currencyLabel}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {CURRENCY_ORDER.map((code) => {
                const item = CURRENCIES[code];
                const selected = code === currency;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onCurrencyChange(code)}
                    title={item.label}
                    className={`px-2 py-2 rounded-xl text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-[#ff0033] text-white'
                        : 'bg-[#2a2a2d] text-[#e5e5e5] hover:bg-[#38383b]'
                    }`}
                  >
                    {item.symbol} {item.code}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Picker */}
          <div className="pt-3 border-t border-white/[0.08]">
            <p className="text-xs font-medium text-[#aaaaaa] mb-2">{t.languageLabel}</p>
            <div className="grid grid-cols-3 gap-1.5">
              {LANGUAGE_ORDER.map((code) => {
                const item = LANGUAGES[code];
                const selected = code === language;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                      selected
                        ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                        : 'bg-[#2a2a2d] text-[#e5e5e5] hover:bg-[#38383b]'
                    }`}
                  >
                    {item.nativeName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
