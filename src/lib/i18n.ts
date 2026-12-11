export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'CAD' | 'AUD' | 'JPY';
export type LanguageCode = 'en' | 'hi' | 'es' | 'fr' | 'de' | 'ja';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  rateFromUsd: number;
  zeroDecimal?: boolean;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'Indian Rupee',
    locale: 'en-IN',
    rateFromUsd: 84.5,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'US Dollar',
    locale: 'en-US',
    rateFromUsd: 1,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'Euro',
    locale: 'de-DE',
    rateFromUsd: 0.92,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'British Pound',
    locale: 'en-GB',
    rateFromUsd: 0.79,
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    label: 'UAE Dirham',
    locale: 'en-AE',
    rateFromUsd: 3.67,
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    label: 'Canadian Dollar',
    locale: 'en-CA',
    rateFromUsd: 1.39,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    label: 'Australian Dollar',
    locale: 'en-AU',
    rateFromUsd: 1.53,
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    label: 'Japanese Yen',
    locale: 'ja-JP',
    rateFromUsd: 153,
    zeroDecimal: true,
  },
};

export interface LanguageConfig {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
}

export const LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  en: { code: 'en', shortLabel: 'EN', nativeName: 'English' },
  hi: { code: 'hi', shortLabel: 'HI', nativeName: 'हिन्दी' },
  es: { code: 'es', shortLabel: 'ES', nativeName: 'Español' },
  fr: { code: 'fr', shortLabel: 'FR', nativeName: 'Français' },
  de: { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch' },
  ja: { code: 'ja', shortLabel: 'JA', nativeName: '日本語' },
};

export function convertFromUsd(usdAmount: number, currency: CurrencyCode): number {
  if (!Number.isFinite(usdAmount)) return 0;
  return usdAmount * CURRENCIES[currency].rateFromUsd;
}

export function formatMoney(
  usdAmount: number,
  currency: CurrencyCode = 'INR',
  compact = false
): string {
  const cfg = CURRENCIES[currency];
  const converted = convertFromUsd(usdAmount, currency);

  if (!Number.isFinite(converted)) {
    return `${cfg.symbol}0`;
  }

  if (compact) {
    if (currency === 'INR') {
      if (converted >= 10_000_000) {
        return `₹${(converted / 10_000_000).toFixed(2)} Cr`;
      }
      if (converted >= 100_000) {
        return `₹${(converted / 100_000).toFixed(2)} L`;
      }
      if (converted >= 10_000) {
        return `₹${(converted / 1_000).toFixed(1)}K`;
      }
    } else {
      if (converted >= 1_000_000) {
        return `${cfg.symbol}${(converted / 1_000_000).toFixed(2)}M`;
      }
      if (converted >= 10_000) {
        return `${cfg.symbol}${(converted / 1_000).toFixed(1)}K`;
      }
    }
  }

  const showDecimals = !cfg.zeroDecimal && converted < 100;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(converted);
}

export interface TranslationStrings {
  navEstimate: string;
  navCompare: string;
  navBenchmarks: string;
  navHistory: string;
  exportCsv: string;
  currencyLabel: string;
  languageLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  pasteBtn: string;
  searchBtn: string;
  estimateBtn: string;
  loadingBtn: string;
  estimatedTotalRevenue: string;
  totalViews: string;
  impressionsViews: string;
  directPlatformPayout: string;
  effectiveRpm: string;
  engagementRate: string;
  watchOriginal: string;
  compare: string;
  inCompare: string;
  copyReport: string;
  copied: string;
  estimatedEarningsRange: string;
  conservative: string;
  expectedMidpoint: string;
  upperEstimate: string;
  revenueStreamBreakdown: string;
  activeStreamsTotaled: string;
  colStream: string;
  colRange: string;
  colExpected: string;
  colShare: string;
  excluded: string;
  calculationFactors: string;
  fineTuneAssumptions: string;
  adjustMetricsSubtitle: string;
  likes: string;
  comments: string;
  contentNiche: string;
  audienceGeography: string;
  videoLengthSec: string;
  additionalStreams: string;
  brandSponsorshipValue: string;
  estimatedDealValue: string;
  affiliateCommerce: string;
  productLinkConversions: string;
  searchResultsFor: string;
  videosClickBreakdown: string;
  estAdRevenue: string;
  viewDetails: string;
  noResultsTitle: string;
  noResultsDesc: string;
  searchPromptTitle: string;
  searchPromptDesc: string;
  compareTitle: string;
  compareEmptyTitle: string;
  compareEmptyDesc: string;
  loadSampleComparison: string;
  combinedRevenue: string;
  combinedViews: string;
  blendedRpm: string;
  earningsByPost: string;
  benchmarksTitle: string;
  benchmarksSubtitle: string;
  targetViews: string;
  nicheMultipliers: string;
  nicheMultipliersHint: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;
  analyzeFirstLink: string;
  filterHistoryPlaceholder: string;
  clearAll: string;
  footerNote: string;
  streamDirectLabel: string;
  streamSponsorLabel: string;
  streamAffiliateLabel: string;
  factorDirectRpm: string;
  factorCategoryMult: string;
  factorAudienceGeo: string;
  factorFormatLength: string;
}

const EN: TranslationStrings = {
  navEstimate: 'Estimate',
  navCompare: 'Compare',
  navBenchmarks: 'Benchmarks',
  navHistory: 'History',
  exportCsv: 'Export CSV',
  currencyLabel: 'Currency',
  languageLabel: 'Language',
  heroTitle: 'See what any video or post earns.',
  heroSubtitle:
    'Search YouTube videos directly or paste any link from YouTube, Instagram, TikTok, X, or Facebook.',
  searchPlaceholder: 'Search YouTube or paste a video / post link...',
  pasteBtn: 'Paste',
  searchBtn: 'Search',
  estimateBtn: 'Estimate',
  loadingBtn: 'Loading',
  estimatedTotalRevenue: 'Estimated Total Revenue',
  totalViews: 'Total Views',
  impressionsViews: 'Impressions / Views',
  directPlatformPayout: 'Direct Platform Payout',
  effectiveRpm: 'Effective RPM',
  engagementRate: 'Engagement Rate',
  watchOriginal: 'Watch Original',
  compare: 'Compare',
  inCompare: 'In Compare',
  copyReport: 'Copy Report',
  copied: 'Copied',
  estimatedEarningsRange: 'Estimated Earnings Range',
  conservative: 'Conservative',
  expectedMidpoint: 'Expected Midpoint',
  upperEstimate: 'Upper Estimate',
  revenueStreamBreakdown: 'Revenue Stream Breakdown',
  activeStreamsTotaled: 'Active streams totaled',
  colStream: 'Stream',
  colRange: 'Range',
  colExpected: 'Expected',
  colShare: 'Share',
  excluded: 'Excluded',
  calculationFactors: 'Calculation Factors',
  fineTuneAssumptions: 'Fine-Tune Assumptions',
  adjustMetricsSubtitle: 'Adjust any metric to recalculate live.',
  likes: 'Likes',
  comments: 'Comments',
  contentNiche: 'Content Niche',
  audienceGeography: 'Audience Geography',
  videoLengthSec: 'Video Length (seconds)',
  additionalStreams: 'Additional Revenue Streams',
  brandSponsorshipValue: 'Brand Sponsorship Value',
  estimatedDealValue: 'estimated deal value',
  affiliateCommerce: 'Affiliate & Commerce',
  productLinkConversions: 'product link conversions',
  searchResultsFor: 'Results for',
  videosClickBreakdown: 'videos · Click any video for full breakdown',
  estAdRevenue: 'est. ad revenue',
  viewDetails: 'View Details',
  noResultsTitle: 'No YouTube results for',
  noResultsDesc:
    'Try another search term or paste a direct link from YouTube, Instagram, TikTok, X, or Facebook above.',
  searchPromptTitle: 'Search YouTube for instant revenue estimates',
  searchPromptDesc:
    'Type any creator or topic into the centered search bar above to preview estimated earnings across live YouTube results.',
  compareTitle: 'Cross-Platform Comparison',
  compareEmptyTitle: 'Compare posts side by side',
  compareEmptyDesc:
    'Analyze links or search videos, then click “Compare” to evaluate earnings across YouTube, Instagram, TikTok, X, and Facebook.',
  loadSampleComparison: 'Load 4-Platform Comparison',
  combinedRevenue: 'Combined Estimated Revenue',
  combinedViews: 'Combined Views / Reach',
  blendedRpm: 'Blended Portfolio RPM',
  earningsByPost: 'Estimated Earnings by Post',
  benchmarksTitle: 'Platform Monetization Benchmarks',
  benchmarksSubtitle:
    'Compare estimated payouts for identical view counts across major platforms by content niche and audience geography.',
  targetViews: 'Target Views',
  nicheMultipliers: 'Niche Advertiser Multipliers',
  nicheMultipliersHint: 'Click any niche row to recalculate the platform payout matrix above.',
  historyEmptyTitle: 'No history yet',
  historyEmptyDesc:
    'Every link you analyze or video you inspect is stored locally so you can revisit or compare posts anytime.',
  analyzeFirstLink: 'Analyze First Link',
  filterHistoryPlaceholder: 'Filter by title, creator, or URL...',
  clearAll: 'Clear All',
  footerNote:
    'Estimates are modeled from published creator RPM ranges and brand sponsorship benchmarks.',
  streamDirectLabel: 'Direct Platform Ad & Fund Payout',
  streamSponsorLabel: 'Brand Sponsorship Value',
  streamAffiliateLabel: 'Affiliate & Commerce Upside',
  factorDirectRpm: 'Direct Ad RPM',
  factorCategoryMult: 'Category Multiplier',
  factorAudienceGeo: 'Audience Geography',
  factorFormatLength: 'Format & Length',
};

const HI: TranslationStrings = {
  navEstimate: 'अनुमान',
  navCompare: 'तुलना',
  navBenchmarks: 'बेंचमार्क',
  navHistory: 'इतिहास',
  exportCsv: 'CSV निर्यात',
  currencyLabel: 'मुद्रा (Currency)',
  languageLabel: 'भाषा (Language)',
  heroTitle: 'जानें कोई भी वीडियो या पोस्ट कितना कमाती है।',
  heroSubtitle:
    'सीधे YouTube वीडियो खोजें या YouTube, Instagram, TikTok, X या Facebook का कोई भी लिंक पेस्ट करें।',
  searchPlaceholder: 'YouTube खोजें या कोई वीडियो / पोस्ट लिंक पेस्ट करें...',
  pasteBtn: 'पेस्ट',
  searchBtn: 'खोजें',
  estimateBtn: 'अनुमान लगाएं',
  loadingBtn: 'लोड हो रहा है',
  estimatedTotalRevenue: 'अनुमानित कुल कमाई',
  totalViews: 'कुल व्यूज',
  impressionsViews: 'इंप्रेशन / व्यूज',
  directPlatformPayout: 'सीधा प्लेटफॉर्म पेआउट',
  effectiveRpm: 'प्रभावी RPM',
  engagementRate: 'एंगेजमेंट दर',
  watchOriginal: 'मूल पोस्ट देखें',
  compare: 'तुलना करें',
  inCompare: 'तुलना में',
  copyReport: 'रिपोर्ट कॉपी करें',
  copied: 'कॉपी किया गया',
  estimatedEarningsRange: 'अनुमानित कमाई की सीमा',
  conservative: 'न्यूनतम',
  expectedMidpoint: 'औसत अनुमान',
  upperEstimate: 'अधिकतम अनुमान',
  revenueStreamBreakdown: 'कमाई के स्रोतों का विवरण',
  activeStreamsTotaled: 'सक्रिय स्रोतों का योग',
  colStream: 'स्रोत',
  colRange: 'सीमा',
  colExpected: 'अनुमानित',
  colShare: 'हिस्सा',
  excluded: 'शामिल नहीं',
  calculationFactors: 'गणना के कारक',
  fineTuneAssumptions: 'अनुमान समायोजित करें',
  adjustMetricsSubtitle: 'तुरंत नई गणना के लिए कोई भी मान बदलें।',
  likes: 'लाइक्स',
  comments: 'कमेंट्स',
  contentNiche: 'कंटेंट श्रेणी',
  audienceGeography: 'दर्शकों का क्षेत्र',
  videoLengthSec: 'वीडियो की लंबाई (सेकंड)',
  additionalStreams: 'अतिरिक्त कमाई के स्रोत',
  brandSponsorshipValue: 'ब्रांड स्पॉन्सरशिप मूल्य',
  estimatedDealValue: 'अनुमानित डील मूल्य',
  affiliateCommerce: 'एफिलिएट और कॉमर्स',
  productLinkConversions: 'प्रोडक्ट लिंक कन्वर्जन',
  searchResultsFor: 'परिणाम:',
  videosClickBreakdown: 'वीडियो · विस्तृत कमाई देखने के लिए क्लिक करें',
  estAdRevenue: 'अनुमानित विज्ञापन आय',
  viewDetails: 'विवरण देखें',
  noResultsTitle: 'कोई YouTube परिणाम नहीं मिला:',
  noResultsDesc:
    'कोई अन्य शब्द खोजें या ऊपर YouTube, Instagram, TikTok, X या Facebook का सीधा लिंक पेस्ट करें।',
  searchPromptTitle: 'तुरंत कमाई जानने के लिए YouTube खोजें',
  searchPromptDesc:
    'लाइव YouTube परिणामों की अनुमानित कमाई देखने के लिए ऊपर सर्च बार में किसी क्रिएटर या विषय का नाम लिखें।',
  compareTitle: 'क्रॉस-प्लेटफॉर्म तुलना',
  compareEmptyTitle: 'पोस्ट की तुलना करें',
  compareEmptyDesc:
    'लिंक का विश्लेषण करें और “तुलना करें” पर क्लिक करके विभिन्न प्लेटफॉर्म की कमाई की तुलना करें।',
  loadSampleComparison: '4-प्लेटफॉर्म उदाहरण लोड करें',
  combinedRevenue: 'कुल अनुमानित कमाई',
  combinedViews: 'कुल व्यूज / रीच',
  blendedRpm: 'औसत पोर्टफोलियो RPM',
  earningsByPost: 'पोस्ट के अनुसार अनुमानित कमाई',
  benchmarksTitle: 'प्लेटफॉर्म मोनेटाइजेशन बेंचमार्क',
  benchmarksSubtitle:
    'श्रेणी और दर्शक क्षेत्र के अनुसार प्रमुख प्लेटफॉर्म पर समान व्यूज की अनुमानित कमाई की तुलना करें।',
  targetViews: 'लक्ष्य व्यूज',
  nicheMultipliers: 'श्रेणी विज्ञापन मल्टीप्लायर',
  nicheMultipliersHint: 'ऊपर की तालिका बदलने के लिए किसी भी श्रेणी पर क्लिक करें।',
  historyEmptyTitle: 'अभी कोई इतिहास नहीं',
  historyEmptyDesc:
    'आपके द्वारा विश्लेषित हर लिंक स्थानीय रूप से सहेजा जाता है ताकि आप उसे कभी भी देख सकें।',
  analyzeFirstLink: 'पहला लिंक जांचें',
  filterHistoryPlaceholder: 'शीर्षक, क्रिएटर या लिंक से खोजें...',
  clearAll: 'सभी हटाएं',
  footerNote: 'अनुमान प्रकाशित क्रिएटर RPM रेंज और ब्रांड स्पॉन्सरशिप बेंचमार्क पर आधारित हैं।',
  streamDirectLabel: 'सीधा प्लेटफॉर्म विज्ञापन पेआउट',
  streamSponsorLabel: 'ब्रांड स्पॉन्सरशिप मूल्य',
  streamAffiliateLabel: 'एफिलिएट और कॉमर्स आय',
  factorDirectRpm: 'सीधा विज्ञापन RPM',
  factorCategoryMult: 'श्रेणी गुणक',
  factorAudienceGeo: 'दर्शक क्षेत्र',
  factorFormatLength: 'फॉर्मेट और अवधि',
};

const ES: TranslationStrings = {
  navEstimate: 'Estimar',
  navCompare: 'Comparar',
  navBenchmarks: 'Referencias',
  navHistory: 'Historial',
  exportCsv: 'Exportar CSV',
  currencyLabel: 'Moneda',
  languageLabel: 'Idioma',
  heroTitle: 'Descubre cuánto gana cualquier video o publicación.',
  heroSubtitle:
    'Busca videos de YouTube directamente o pega cualquier enlace de YouTube, Instagram, TikTok, X o Facebook.',
  searchPlaceholder: 'Busca en YouTube o pega un enlace...',
  pasteBtn: 'Pegar',
  searchBtn: 'Buscar',
  estimateBtn: 'Estimar',
  loadingBtn: 'Cargando',
  estimatedTotalRevenue: 'Ingresos totales estimados',
  totalViews: 'Vistas totales',
  impressionsViews: 'Impresiones / Vistas',
  directPlatformPayout: 'Pago directo de plataforma',
  effectiveRpm: 'RPM efectivo',
  engagementRate: 'Tasa de interacción',
  watchOriginal: 'Ver original',
  compare: 'Comparar',
  inCompare: 'En comparación',
  copyReport: 'Copiar informe',
  copied: 'Copiado',
  estimatedEarningsRange: 'Rango estimado de ingresos',
  conservative: 'Conservador',
  expectedMidpoint: 'Estimación media',
  upperEstimate: 'Estimación alta',
  revenueStreamBreakdown: 'Desglose de fuentes de ingresos',
  activeStreamsTotaled: 'Fuentes activas sumadas',
  colStream: 'Fuente',
  colRange: 'Rango',
  colExpected: 'Estimado',
  colShare: 'Cuota',
  excluded: 'Excluido',
  calculationFactors: 'Factores de cálculo',
  fineTuneAssumptions: 'Ajustar supuestos',
  adjustMetricsSubtitle: 'Modifica cualquier métrica para recalcular en vivo.',
  likes: 'Me gusta',
  comments: 'Comentarios',
  contentNiche: 'Categoría de contenido',
  audienceGeography: 'Geografía de audiencia',
  videoLengthSec: 'Duración del video (seg)',
  additionalStreams: 'Fuentes adicionales',
  brandSponsorshipValue: 'Valor de patrocinio',
  estimatedDealValue: 'valor estimado de acuerdo',
  affiliateCommerce: 'Afiliados y comercio',
  productLinkConversions: 'conversiones de enlaces',
  searchResultsFor: 'Resultados para',
  videosClickBreakdown: 'videos · Haz clic para ver el desglose',
  estAdRevenue: 'ingresos publicitarios est.',
  viewDetails: 'Ver detalles',
  noResultsTitle: 'Sin resultados en YouTube para',
  noResultsDesc: 'Prueba con otro término o pega un enlace directo arriba.',
  searchPromptTitle: 'Busca en YouTube para estimar ingresos al instante',
  searchPromptDesc: 'Escribe un creador o tema arriba para ver ingresos estimados en vivo.',
  compareTitle: 'Comparación multiplataforma',
  compareEmptyTitle: 'Compara publicaciones lado a lado',
  compareEmptyDesc: 'Analiza enlaces y haz clic en “Comparar” para evaluar ingresos entre plataformas.',
  loadSampleComparison: 'Cargar comparación de 4 plataformas',
  combinedRevenue: 'Ingresos combinados estimados',
  combinedViews: 'Vistas / Alcance combinado',
  blendedRpm: 'RPM promedio',
  earningsByPost: 'Ingresos estimados por publicación',
  benchmarksTitle: 'Referencias de monetización por plataforma',
  benchmarksSubtitle: 'Compara pagos estimados para el mismo número de vistas según nicho y región.',
  targetViews: 'Vistas objetivo',
  nicheMultipliers: 'Multiplicadores por nicho',
  nicheMultipliersHint: 'Haz clic en cualquier fila para recalcular la matriz superior.',
  historyEmptyTitle: 'Aún no hay historial',
  historyEmptyDesc: 'Cada enlace analizado se guarda localmente para revisarlo cuando quieras.',
  analyzeFirstLink: 'Analizar primer enlace',
  filterHistoryPlaceholder: 'Filtrar por título, creador o URL...',
  clearAll: 'Borrar todo',
  footerNote: 'Estimaciones modeladas con rangos públicos de RPM y patrocinios.',
  streamDirectLabel: 'Pago directo de anuncios y fondos',
  streamSponsorLabel: 'Valor de patrocinio de marca',
  streamAffiliateLabel: 'Ingresos de afiliados y comercio',
  factorDirectRpm: 'RPM directo',
  factorCategoryMult: 'Multiplicador de nicho',
  factorAudienceGeo: 'Geografía de audiencia',
  factorFormatLength: 'Formato y duración',
};

const FR: TranslationStrings = {
  navEstimate: 'Estimer',
  navCompare: 'Comparer',
  navBenchmarks: 'Références',
  navHistory: 'Historique',
  exportCsv: 'Exporter CSV',
  currencyLabel: 'Devise',
  languageLabel: 'Langue',
  heroTitle: 'Estimez les revenus de toute vidéo ou publication.',
  heroSubtitle:
    'Recherchez des vidéos YouTube ou collez un lien YouTube, Instagram, TikTok, X ou Facebook.',
  searchPlaceholder: 'Rechercher sur YouTube ou coller un lien...',
  pasteBtn: 'Coller',
  searchBtn: 'Rechercher',
  estimateBtn: 'Estimer',
  loadingBtn: 'Chargement',
  estimatedTotalRevenue: 'Revenus totaux estimés',
  totalViews: 'Vues totales',
  impressionsViews: 'Impressions / Vues',
  directPlatformPayout: 'Paiement direct plateforme',
  effectiveRpm: 'RPM effectif',
  engagementRate: 'Taux d’engagement',
  watchOriginal: 'Voir l’original',
  compare: 'Comparer',
  inCompare: 'Comparé',
  copyReport: 'Copier le rapport',
  copied: 'Copié',
  estimatedEarningsRange: 'Fourchette de revenus estimés',
  conservative: 'Prudent',
  expectedMidpoint: 'Estimation moyenne',
  upperEstimate: 'Estimation haute',
  revenueStreamBreakdown: 'Répartition des revenus',
  activeStreamsTotaled: 'Sources actives cumulées',
  colStream: 'Source',
  colRange: 'Fourchette',
  colExpected: 'Estimé',
  colShare: 'Part',
  excluded: 'Exclu',
  calculationFactors: 'Facteurs de calcul',
  fineTuneAssumptions: 'Affiner les hypothèses',
  adjustMetricsSubtitle: 'Ajustez chaque métrique pour recalculer en direct.',
  likes: 'J’aime',
  comments: 'Commentaires',
  contentNiche: 'Catégorie de contenu',
  audienceGeography: 'Zone d’audience',
  videoLengthSec: 'Durée vidéo (sec)',
  additionalStreams: 'Revenus supplémentaires',
  brandSponsorshipValue: 'Valeur de sponsoring',
  estimatedDealValue: 'valeur estimée du partenariat',
  affiliateCommerce: 'Affiliation & commerce',
  productLinkConversions: 'conversions liens produits',
  searchResultsFor: 'Résultats pour',
  videosClickBreakdown: 'vidéos · Cliquez pour le détail',
  estAdRevenue: 'revenus pub est.',
  viewDetails: 'Voir les détails',
  noResultsTitle: 'Aucun résultat YouTube pour',
  noResultsDesc: 'Essayez un autre mot-clé ou collez un lien direct ci-dessus.',
  searchPromptTitle: 'Recherchez sur YouTube pour estimer instantanément',
  searchPromptDesc: 'Tapez un créateur ou un sujet ci-dessus pour voir les revenus estimés.',
  compareTitle: 'Comparaison multi-plateformes',
  compareEmptyTitle: 'Comparez les publications côte à côte',
  compareEmptyDesc: 'Analysez des liens puis cliquez sur « Comparer » pour évaluer les revenus.',
  loadSampleComparison: 'Charger 4 exemples',
  combinedRevenue: 'Revenus combinés estimés',
  combinedViews: 'Vues combinées',
  blendedRpm: 'RPM moyen',
  earningsByPost: 'Revenus estimés par publication',
  benchmarksTitle: 'Références de monétisation',
  benchmarksSubtitle: 'Comparez les paiements estimés pour le même nombre de vues selon le secteur.',
  targetViews: 'Vues cibles',
  nicheMultipliers: 'Multiplicateurs par niche',
  nicheMultipliersHint: 'Cliquez sur une ligne pour recalculer la matrice ci-dessus.',
  historyEmptyTitle: 'Aucun historique',
  historyEmptyDesc: 'Chaque lien analysé est enregistré localement dans votre navigateur.',
  analyzeFirstLink: 'Analyser un premier lien',
  filterHistoryPlaceholder: 'Filtrer par titre, créateur ou URL...',
  clearAll: 'Tout effacer',
  footerNote: 'Estimations basées sur les fourchettes RPM publiques et les tarifs de sponsoring.',
  streamDirectLabel: 'Revenus publicitaires directs',
  streamSponsorLabel: 'Valeur de sponsoring de marque',
  streamAffiliateLabel: 'Affiliation et commerce',
  factorDirectRpm: 'RPM publicitaire direct',
  factorCategoryMult: 'Multiplicateur de niche',
  factorAudienceGeo: 'Zone d’audience',
  factorFormatLength: 'Format et durée',
};

const DE: TranslationStrings = {
  navEstimate: 'Schätzen',
  navCompare: 'Vergleichen',
  navBenchmarks: 'Benchmarks',
  navHistory: 'Verlauf',
  exportCsv: 'CSV Export',
  currencyLabel: 'Währung',
  languageLabel: 'Sprache',
  heroTitle: 'Sieh, was jedes Video oder jeder Post verdient.',
  heroSubtitle:
    'Durchsuche YouTube direkt oder füge einen Link von YouTube, Instagram, TikTok, X oder Facebook ein.',
  searchPlaceholder: 'Auf YouTube suchen oder Link einfügen...',
  pasteBtn: 'Einfügen',
  searchBtn: 'Suchen',
  estimateBtn: 'Schätzen',
  loadingBtn: 'Lädt',
  estimatedTotalRevenue: 'Geschätzter Gesamtumsatz',
  totalViews: 'Aufrufe gesamt',
  impressionsViews: 'Impressionen / Aufrufe',
  directPlatformPayout: 'Direkte Plattform-Auszahlung',
  effectiveRpm: 'Effektiver RPM',
  engagementRate: 'Engagement-Rate',
  watchOriginal: 'Original ansehen',
  compare: 'Vergleichen',
  inCompare: 'Im Vergleich',
  copyReport: 'Bericht kopieren',
  copied: 'Kopiert',
  estimatedEarningsRange: 'Geschätzte Einnahmespanne',
  conservative: 'Konservativ',
  expectedMidpoint: 'Erwarteter Mittelwert',
  upperEstimate: 'Obere Schätzung',
  revenueStreamBreakdown: 'Einnahmequellen-Aufschlüsselung',
  activeStreamsTotaled: 'Aktive Quellen summiert',
  colStream: 'Quelle',
  colRange: 'Spanne',
  colExpected: 'Erwartet',
  colShare: 'Anteil',
  excluded: 'Ausgeschlossen',
  calculationFactors: 'Berechnungsfaktoren',
  fineTuneAssumptions: 'Annahmen verfeinern',
  adjustMetricsSubtitle: 'Passe Werte für eine Live-Neuberechnung an.',
  likes: 'Likes',
  comments: 'Kommentare',
  contentNiche: 'Inhaltskategorie',
  audienceGeography: 'Zielgruppen-Region',
  videoLengthSec: 'Videolänge (Sek.)',
  additionalStreams: 'Zusätzliche Einnahmen',
  brandSponsorshipValue: 'Sponsoring-Wert',
  estimatedDealValue: 'geschätzter Deal-Wert',
  affiliateCommerce: 'Affiliate & Commerce',
  productLinkConversions: 'Produktlink-Provisionen',
  searchResultsFor: 'Ergebnisse für',
  videosClickBreakdown: 'Videos · Für Details anklicken',
  estAdRevenue: 'gesch. Werbeumsatz',
  viewDetails: 'Details ansehen',
  noResultsTitle: 'Keine YouTube-Ergebnisse für',
  noResultsDesc: 'Versuche einen anderen Suchbegriff oder füge oben einen direkten Link ein.',
  searchPromptTitle: 'YouTube durchsuchen für sofortige Schätzungen',
  searchPromptDesc: 'Gib oben einen Creator oder ein Thema ein, um Live-Schätzungen zu sehen.',
  compareTitle: 'Plattformübergreifender Vergleich',
  compareEmptyTitle: 'Posts direkt vergleichen',
  compareEmptyDesc: 'Analysiere Links und klicke auf „Vergleichen“, um Einnahmen gegenüberzustellen.',
  loadSampleComparison: '4-Plattform-Beispiel laden',
  combinedRevenue: 'Geschätzter Gesamtumsatz',
  combinedViews: 'Gesamtaufrufe',
  blendedRpm: 'Durchschnittlicher RPM',
  earningsByPost: 'Geschätzte Einnahmen pro Post',
  benchmarksTitle: 'Plattform-Monetarisierungs-Benchmarks',
  benchmarksSubtitle: 'Vergleiche Auszahlungen bei gleicher Aufrufzahl nach Nische und Region.',
  targetViews: 'Ziel-Aufrufe',
  nicheMultipliers: 'Nischen-Multiplikatoren',
  nicheMultipliersHint: 'Klicke auf eine Nische, um die Matrix oben neu zu berechnen.',
  historyEmptyTitle: 'Noch kein Verlauf',
  historyEmptyDesc: 'Jeder analysierte Link wird lokal in deinem Browser gespeichert.',
  analyzeFirstLink: 'Ersten Link analysieren',
  filterHistoryPlaceholder: 'Nach Titel, Creator oder URL filtern...',
  clearAll: 'Alle löschen',
  footerNote: 'Schätzungen basieren auf veröffentlichten RPM-Werten und Sponsoring-Benchmarks.',
  streamDirectLabel: 'Direkte Werbe- & Fonds-Auszahlung',
  streamSponsorLabel: 'Marken-Sponsoring-Wert',
  streamAffiliateLabel: 'Affiliate- & Commerce-Potenzial',
  factorDirectRpm: 'Direkter Werbe-RPM',
  factorCategoryMult: 'Kategorie-Multiplikator',
  factorAudienceGeo: 'Zielgruppen-Region',
  factorFormatLength: 'Format & Länge',
};

const JA: TranslationStrings = {
  navEstimate: '収益試算',
  navCompare: '比較',
  navBenchmarks: '基準値',
  navHistory: '履歴',
  exportCsv: 'CSV出力',
  currencyLabel: '通貨',
  languageLabel: '言語',
  heroTitle: '動画や投稿の推定収益をすぐに確認。',
  heroSubtitle:
    'YouTube動画を直接検索するか、YouTube・Instagram・TikTok・X・Facebookのリンクを貼り付けてください。',
  searchPlaceholder: 'YouTubeを検索、または動画・投稿リンクを貼り付け...',
  pasteBtn: '貼付',
  searchBtn: '検索',
  estimateBtn: '試算する',
  loadingBtn: '読み込み中',
  estimatedTotalRevenue: '推定合計収益',
  totalViews: '合計再生数',
  impressionsViews: 'インプレッション / 再生数',
  directPlatformPayout: 'プラットフォーム広告収益',
  effectiveRpm: '実効RPM',
  engagementRate: 'エンゲージメント率',
  watchOriginal: '元の投稿を見る',
  compare: '比較に追加',
  inCompare: '比較中',
  copyReport: 'レポートをコピー',
  copied: 'コピー完了',
  estimatedEarningsRange: '推定収益レンジ',
  conservative: '控えめ',
  expectedMidpoint: '標準予測',
  upperEstimate: '上限予測',
  revenueStreamBreakdown: '収益内訳',
  activeStreamsTotaled: '有効な収益源の合計',
  colStream: '収益源',
  colRange: 'レンジ',
  colExpected: '予測額',
  colShare: '割合',
  excluded: '除外中',
  calculationFactors: '算出ロジック',
  fineTuneAssumptions: '条件を調整',
  adjustMetricsSubtitle: '数値を変更するとリアルタイムで再計算されます。',
  likes: '高評価',
  comments: 'コメント',
  contentNiche: 'コンテンツジャンル',
  audienceGeography: '視聴者地域',
  videoLengthSec: '動画の長さ（秒）',
  additionalStreams: '追加収益オプション',
  brandSponsorshipValue: '企業案件・タイアップ価値',
  estimatedDealValue: '推定案件単価',
  affiliateCommerce: 'アフィリエイト・物販',
  productLinkConversions: '商品リンク成果予測',
  searchResultsFor: '検索結果:',
  videosClickBreakdown: '件の動画 · クリックして詳細収益を確認',
  estAdRevenue: '推定広告収益',
  viewDetails: '詳細を見る',
  noResultsTitle: 'YouTube検索結果が見つかりません:',
  noResultsDesc: '別のキーワードで検索するか、上のバーに動画リンクを直接貼り付けてください。',
  searchPromptTitle: 'YouTube動画を検索して収益を即座に試算',
  searchPromptDesc: '上の検索バーにチャンネル名やトピックを入力して推定収益を確認できます。',
  compareTitle: 'プラットフォーム横断比較',
  compareEmptyTitle: '投稿を並べて比較',
  compareEmptyDesc: 'リンクを分析し「比較に追加」を押すと、複数プラットフォームの収益を比較できます。',
  loadSampleComparison: '4プラットフォームの例を読み込む',
  combinedRevenue: '合計推定収益',
  combinedViews: '合計再生数 / リーチ',
  blendedRpm: '平均RPM',
  earningsByPost: '投稿ごとの推定収益',
  benchmarksTitle: 'プラットフォーム別収益ベンチマーク',
  benchmarksSubtitle: 'ジャンルと視聴者地域ごとの主要プラットフォームの推定収益を比較します。',
  targetViews: '目標再生数',
  nicheMultipliers: 'ジャンル別単価係数',
  nicheMultipliersHint: 'ジャンル行をクリックすると上の表が再計算されます。',
  historyEmptyTitle: '履歴はまだありません',
  historyEmptyDesc: '分析したリンクはブラウザに保存され、いつでも再確認できます。',
  analyzeFirstLink: '最初のリンクを分析',
  filterHistoryPlaceholder: 'タイトル、クリエイター、URLで絞り込み...',
  clearAll: 'すべて削除',
  footerNote: '公開されているRPM水準とスポンサー相場モデルに基づく推定値です。',
  streamDirectLabel: 'プラットフォーム広告・基金収益',
  streamSponsorLabel: 'ブランドスポンサー価値',
  streamAffiliateLabel: 'アフィリエイト・コマース収益',
  factorDirectRpm: '広告RPM',
  factorCategoryMult: 'ジャンル係数',
  factorAudienceGeo: '視聴者地域',
  factorFormatLength: '形式と動画尺',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: EN,
  hi: HI,
  es: ES,
  fr: FR,
  de: DE,
  ja: JA,
};
