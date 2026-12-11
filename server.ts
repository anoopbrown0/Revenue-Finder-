import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PlatformId =
  | 'youtube'
  | 'youtube_shorts'
  | 'instagram_reel'
  | 'instagram_post'
  | 'tiktok'
  | 'x'
  | 'facebook';

type NicheId =
  | 'finance'
  | 'tech'
  | 'business'
  | 'education'
  | 'health'
  | 'beauty'
  | 'lifestyle'
  | 'entertainment'
  | 'gaming'
  | 'music';

interface AnalyzeResult {
  platform: PlatformId;
  normalizedUrl: string;
  contentId: string;
  title: string;
  creatorName: string;
  creatorHandle: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  durationSeconds: number | null;
  views: number;
  likes: number;
  comments: number;
  detectedNiche: NicheId;
  metricsOrigin: 'live' | 'partial' | 'manual';
  liveFields: string[];
  fetchNote: string;
}

const ALLOWED_HOST_SET = new Set<string>([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'instagram.com',
  'www.instagram.com',
  'm.instagram.com',
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
  'publish.twitter.com',
  'cdn.syndication.twimg.com',
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'fb.watch',
]);

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB cap
const FETCH_TIMEOUT_MS = 8000;

function isAllowedUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_HOST_SET.has(host)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeThumbnailUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return null;
    return u.toString();
  } catch {
    return null;
  }
}

async function safeFetchText(
  initialUrl: string,
  headers: Record<string, string> = {}
): Promise<{ text: string; finalUrl: string; status: number } | null> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop < 4; hop++) {
    const validated = isAllowedUrl(currentUrl);
    if (!validated) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(validated.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          ...headers,
        },
      });

      clearTimeout(timer);

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) return null;
        const resolved = new URL(location, validated).toString();
        if (!isAllowedUrl(resolved)) return null;
        currentUrl = resolved;
        continue;
      }

      if (!response.ok || !response.body) {
        return { text: '', finalUrl: validated.toString(), status: response.status };
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > MAX_RESPONSE_BYTES) {
            chunks.push(value.slice(0, Math.max(0, value.byteLength - (total - MAX_RESPONSE_BYTES))));
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }

      const combined = new Uint8Array(Math.min(total, MAX_RESPONSE_BYTES));
      let offset = 0;
      for (const chunk of chunks) {
        combined.set(chunk, offset);
        offset += chunk.byteLength;
      }

      const text = new TextDecoder('utf-8', { fatal: false }).decode(combined);
      return { text, finalUrl: validated.toString(), status: response.status };
    } catch {
      clearTimeout(timer);
      return null;
    }
  }

  return null;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .trim();
}

function parseCompactCount(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.trim().replace(/,/g, '').toUpperCase();
  const match = cleaned.match(/^([\d.]+)\s*([KMB])?$/);
  if (!match) {
    const digits = cleaned.replace(/[^\d]/g, '');
    return digits ? Number.parseInt(digits, 10) : 0;
  }
  const num = Number.parseFloat(match[1]);
  if (!Number.isFinite(num)) return 0;
  const suffix = match[2];
  if (suffix === 'B') return Math.round(num * 1_000_000_000);
  if (suffix === 'M') return Math.round(num * 1_000_000);
  if (suffix === 'K') return Math.round(num * 1_000);
  return Math.round(num);
}

function detectNicheFromText(text: string, ytCategory?: string): NicheId {
  const cat = (ytCategory || '').toLowerCase();
  const combined = `${text} ${cat}`.toLowerCase();

  if (/\b(stock|invest|crypto|bitcoin|dividend|finance|credit card|mortgage|wealth|tax|etf|trading|passive income|money|bank|portfolio)\b/.test(combined)) {
    return 'finance';
  }
  if (/\b(saas|startup|marketing|ecommerce|shopify|agency|dropshipping|b2b|entrepreneur|business|sales|real estate)\b/.test(combined)) {
    return 'business';
  }
  if (/\b(iphone|macbook|android|laptop|coding|programming|developer|software|ai|nvidia|tech|review|camera|pc build|gadget|apple|tesla)\b/.test(combined) || cat.includes('science & technology')) {
    return 'tech';
  }
  if (/\b(workout|fitness|gym|protein|nutrition|weight loss|yoga|running|health|doctor|sleep|diet)\b/.test(combined)) {
    return 'health';
  }
  if (/\b(makeup|skincare|fashion|outfit|haul|beauty|wardrobe|style|fragrance|perfume|hair)\b/.test(combined)) {
    return 'beauty';
  }
  if (/\b(minecraft|fortnite|valorant|gta|gaming|esports|ps5|xbox|nintendo|gameplay|speedrun|twitch|steam)\b/.test(combined) || cat.includes('gaming')) {
    return 'gaming';
  }
  if (/\b(official video|official audio|music video|lyric video|remix|album|song|concert|beat|ft\.|feat\.)\b/.test(combined) || cat.includes('music')) {
    return 'music';
  }
  if (/\b(tutorial|explained|course|lesson|how to|guide|history|science|physics|math|documentary|learn)\b/.test(combined) || cat.includes('education')) {
    return 'education';
  }
  if (/\b(vlog|day in the life|morning routine|travel|coffee|apartment|cooking|recipe|home tour)\b/.test(combined) || cat.includes('people & blogs') || cat.includes('howto & style')) {
    return 'lifestyle';
  }
  return 'entertainment';
}

function extractMetaTag(html: string, attrName: string, attrValue: string): string | null {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patternA = new RegExp(
    `<meta[^>]+${attrName}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const patternB = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escaped}["']`,
    'i'
  );
  const match = html.match(patternA) || html.match(patternB);
  return match ? decodeHtmlEntities(match[1]) : null;
}

function parseYouTubeUrl(url: URL): { platform: PlatformId; videoId: string; normalizedUrl: string } | null {
  const host = url.hostname.toLowerCase();
  let videoId = '';
  let isShort = false;

  if (host === 'youtu.be') {
    videoId = url.pathname.replace(/^\//, '').split('/')[0] || '';
  } else if (url.pathname.startsWith('/shorts/')) {
    isShort = true;
    videoId = url.pathname.split('/')[2] || '';
  } else if (url.pathname.startsWith('/embed/')) {
    videoId = url.pathname.split('/')[2] || '';
  } else if (url.pathname.startsWith('/live/')) {
    videoId = url.pathname.split('/')[2] || '';
  } else {
    videoId = url.searchParams.get('v') || '';
  }

  videoId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!videoId || videoId.length < 6 || videoId.length > 20) return null;

  return {
    platform: isShort ? 'youtube_shorts' : 'youtube',
    videoId,
    normalizedUrl: isShort
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`,
  };
}

async function analyzeYouTube(url: URL): Promise<AnalyzeResult> {
  const parsed = parseYouTubeUrl(url);
  if (!parsed) {
    throw new Error('Could not find a valid YouTube video or Shorts ID in that link.');
  }

  const liveFields: string[] = [];
  let title = 'YouTube Video';
  let creatorName = 'YouTube Creator';
  let creatorHandle = '@creator';
  let thumbnailUrl: string | null = `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`;
  let views = 0;
  let likes = 0;
  let comments = 0;
  let durationSeconds: number | null = parsed.platform === 'youtube_shorts' ? 45 : 600;
  let publishedAt: string | null = null;
  let category = '';

  // 1. Official YouTube oEmbed (fast & reliable)
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.normalizedUrl)}&format=json`;
  const oembedRes = await safeFetchText(oembedUrl);
  if (oembedRes && oembedRes.status === 200 && oembedRes.text) {
    try {
      const data = JSON.parse(oembedRes.text) as {
        title?: string;
        author_name?: string;
        author_url?: string;
        thumbnail_url?: string;
      };
      if (data.title) {
        title = data.title;
        liveFields.push('title');
      }
      if (data.author_name) {
        creatorName = data.author_name;
        liveFields.push('creator');
      }
      if (data.author_url) {
        const handleMatch = data.author_url.match(/youtube\.com\/(@[^/?#]+)/i);
        creatorHandle = handleMatch ? handleMatch[1] : `@${creatorName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      }
      if (data.thumbnail_url) {
        thumbnailUrl = sanitizeThumbnailUrl(data.thumbnail_url) || thumbnailUrl;
      }
    } catch {
      // Ignore JSON error, continue with watch page
    }
  }

  // 2. Public watch HTML metadata extraction (viewCount, lengthSeconds, category, publishDate, likes)
  const watchRes = await safeFetchText(`https://www.youtube.com/watch?v=${parsed.videoId}`);
  if (watchRes && watchRes.status === 200 && watchRes.text) {
    const html = watchRes.text;

    const viewMatch = html.match(/"viewCount":"(\d+)"/);
    if (viewMatch) {
      views = Number.parseInt(viewMatch[1], 10);
      liveFields.push('views');
    }

    const lengthMatch = html.match(/"lengthSeconds":"(\d+)"/);
    if (lengthMatch) {
      durationSeconds = Number.parseInt(lengthMatch[1], 10);
      liveFields.push('duration');
    }

    const catMatch = html.match(/"category":"([^"]+)"/);
    if (catMatch) {
      category = catMatch[1].replace(/\\u0026/g, '&');
      liveFields.push('category');
    }

    const pubMatch = html.match(/"publishDate":"(\d{4}-\d{2}-\d{2})"/);
    if (pubMatch) {
      publishedAt = pubMatch[1];
    }

    const likeMatch =
      html.match(/"likeCount":"(\d+)"/) ||
      html.match(/"defaultText":\{"accessibility":\{"accessibilityData":\{"label":"([\d,]+) likes"\}\}/i) ||
      html.match(/like this video along with ([\d,]+) other people/i);
    if (likeMatch) {
      likes = parseCompactCount(likeMatch[1]);
      if (likes > 0) liveFields.push('likes');
    }

    if (!liveFields.includes('title')) {
      const ogTitle = extractMetaTag(html, 'property', 'og:title');
      if (ogTitle) {
        title = ogTitle;
        liveFields.push('title');
      }
    }
  }

  // If likes weren't exposed in HTML, infer realistic baseline (~3.8% for long-form, ~5.5% for Shorts)
  if (views > 0 && likes === 0) {
    likes = Math.round(views * (parsed.platform === 'youtube_shorts' ? 0.055 : 0.038));
  }
  if (views > 0 && comments === 0) {
    comments = Math.round(views * (parsed.platform === 'youtube_shorts' ? 0.0012 : 0.0025));
  }

  // If views couldn't be retrieved (e.g., consent gate), set sensible default for user adjustment
  let metricsOrigin: 'live' | 'partial' | 'manual' = 'live';
  let fetchNote = `Fetched live YouTube metadata (${liveFields.join(', ')}). Adjust audience geography or niche below to refine RPM.`;

  if (!liveFields.includes('views')) {
    views = parsed.platform === 'youtube_shorts' ? 250_000 : 120_000;
    likes = Math.round(views * 0.04);
    comments = Math.round(views * 0.002);
    metricsOrigin = liveFields.length > 0 ? 'partial' : 'manual';
    fetchNote =
      'Video metadata was identified, but YouTube did not return a public view count for this request. Enter the exact view count below for a precise estimate.';
  }

  return {
    platform: parsed.platform,
    normalizedUrl: parsed.normalizedUrl,
    contentId: parsed.videoId,
    title,
    creatorName,
    creatorHandle,
    thumbnailUrl,
    publishedAt,
    durationSeconds,
    views,
    likes,
    comments,
    detectedNiche: detectNicheFromText(title, category),
    metricsOrigin,
    liveFields,
    fetchNote,
  };
}

async function analyzeInstagram(url: URL): Promise<AnalyzeResult> {
  const segments = url.pathname.split('/').filter(Boolean);
  // Supports /reel/CODE, /reels/CODE, /p/CODE, /tv/CODE, or /username/reel/CODE
  let formatSegment = '';
  let shortcode = '';
  let handleFromUrl = '';

  const markerIdx = segments.findIndex((s) => ['reel', 'reels', 'p', 'tv'].includes(s.toLowerCase()));
  if (markerIdx !== -1 && segments[markerIdx + 1]) {
    formatSegment = segments[markerIdx].toLowerCase();
    shortcode = segments[markerIdx + 1].replace(/[^a-zA-Z0-9_-]/g, '');
    if (markerIdx > 0) {
      handleFromUrl = segments[markerIdx - 1];
    }
  }

  if (!shortcode) {
    throw new Error('Could not find an Instagram Reel or Post ID. Copy a link to a specific Reel (/reel/...) or Post (/p/...).');
  }

  const isReel = formatSegment === 'reel' || formatSegment === 'reels' || formatSegment === 'tv';
  const platform: PlatformId = isReel ? 'instagram_reel' : 'instagram_post';
  const normalizedUrl = isReel
    ? `https://www.instagram.com/reel/${shortcode}/`
    : `https://www.instagram.com/p/${shortcode}/`;

  const liveFields: string[] = [];
  let title = isReel ? `Instagram Reel (${shortcode})` : `Instagram Post (${shortcode})`;
  let creatorName = handleFromUrl || 'Instagram Creator';
  let creatorHandle = handleFromUrl ? `@${handleFromUrl}` : '@instagram_creator';
  let thumbnailUrl: string | null = null;
  let likes = 0;
  let comments = 0;
  let views = 0;

  const pageRes = await safeFetchText(normalizedUrl);
  if (pageRes && pageRes.status === 200 && pageRes.text) {
    const html = pageRes.text;
    const ogTitle = extractMetaTag(html, 'property', 'og:title');
    const ogDesc =
      extractMetaTag(html, 'property', 'og:description') ||
      extractMetaTag(html, 'name', 'description');
    const ogImage = extractMetaTag(html, 'property', 'og:image');

    if (ogImage && !ogImage.includes('static.cdninstagram.com/rsrc')) {
      thumbnailUrl = sanitizeThumbnailUrl(ogImage);
    }

    if (ogDesc) {
      // Instagram meta description pattern: "45K likes, 312 comments - username on October 12, 2026: "Caption...""
      const likesMatch = ogDesc.match(/([\d.,]+[KMB]?)\s+likes?/i);
      const commentsMatch = ogDesc.match(/([\d.,]+[KMB]?)\s+comments?/i);
      const authorMatch = ogDesc.match(/-\s*([a-zA-Z0-9._]+)\s+on\s+/i);
      const captionMatch = ogDesc.match(/:\s*["“]([^"”]+)["”]/);

      if (likesMatch) {
        likes = parseCompactCount(likesMatch[1]);
        if (likes > 0) liveFields.push('likes');
      }
      if (commentsMatch) {
        comments = parseCompactCount(commentsMatch[1]);
        if (comments > 0) liveFields.push('comments');
      }
      if (authorMatch && authorMatch[1]) {
        creatorName = authorMatch[1];
        creatorHandle = `@${authorMatch[1]}`;
        liveFields.push('creator');
      }
      if (captionMatch && captionMatch[1]) {
        title = captionMatch[1].slice(0, 140);
        liveFields.push('caption');
      }
    }

    if (ogTitle && !liveFields.includes('caption') && !ogTitle.toLowerCase().startsWith('instagram')) {
      const cleaned = ogTitle.replace(/\s+on Instagram:?/i, ' — ').trim();
      title = cleaned.slice(0, 140);
      liveFields.push('title');
    }
  }

  // Instagram public meta does not expose raw Reel play counts; derive views from live likes when available
  let metricsOrigin: 'live' | 'partial' | 'manual' = 'partial';
  let fetchNote = '';

  if (likes > 0) {
    // Typical Reels have ~14x views per like; Feed posts have ~9x reach per like
    views = Math.round(likes * (isReel ? 14 : 9));
    metricsOrigin = 'partial';
    fetchNote =
      'Fetched live Instagram engagement (likes/comments). Because Instagram keeps raw play counts private to creators, views are estimated from engagement — edit the views field if you know the exact count.';
  } else {
    views = isReel ? 185_000 : 65_000;
    likes = isReel ? 11_400 : 5_200;
    comments = isReel ? 290 : 145;
    metricsOrigin = 'manual';
    fetchNote =
      'Instagram restricted automated preview access for this link. Enter the post’s visible views, likes, and comments below for an accurate earnings estimate.';
  }

  return {
    platform,
    normalizedUrl,
    contentId: shortcode,
    title,
    creatorName,
    creatorHandle,
    thumbnailUrl,
    publishedAt: null,
    durationSeconds: isReel ? 35 : null,
    views,
    likes,
    comments,
    detectedNiche: detectNicheFromText(title),
    metricsOrigin,
    liveFields,
    fetchNote,
  };
}

async function analyzeTikTok(url: URL): Promise<AnalyzeResult> {
  const liveFields: string[] = [];
  let normalizedUrl = url.toString();
  let title = 'TikTok Video';
  let creatorName = 'TikTok Creator';
  let creatorHandle = '@tiktok_creator';
  let thumbnailUrl: string | null = null;
  let views = 0;
  let likes = 0;
  let comments = 0;
  let durationSeconds: number | null = 65;

  const idMatch = url.pathname.match(/\/video\/(\d+)/);
  let contentId = idMatch ? idMatch[1] : url.pathname.replace(/\W+/g, '').slice(0, 16) || 'tiktok';
  const handleMatch = url.pathname.match(/\/(@[a-zA-Z0-9._]+)/);
  if (handleMatch) {
    creatorHandle = handleMatch[1];
    creatorName = handleMatch[1].slice(1);
  }

  // 1. Official TikTok oEmbed API
  const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(normalizedUrl)}`;
  const oembedRes = await safeFetchText(oembedUrl);
  if (oembedRes && oembedRes.status === 200 && oembedRes.text) {
    try {
      const data = JSON.parse(oembedRes.text) as {
        title?: string;
        author_name?: string;
        author_unique_id?: string;
        thumbnail_url?: string;
        embed_product_id?: string;
      };
      if (data.title) {
        title = data.title.slice(0, 140);
        liveFields.push('title');
      }
      if (data.author_name) {
        creatorName = data.author_name;
        liveFields.push('creator');
      }
      if (data.author_unique_id) {
        creatorHandle = `@${data.author_unique_id}`;
      }
      if (data.thumbnail_url) {
        thumbnailUrl = sanitizeThumbnailUrl(data.thumbnail_url);
      }
      if (data.embed_product_id) {
        contentId = data.embed_product_id;
      }
    } catch {
      // Ignore parse error
    }
  }

  // 2. Attempt public TikTok HTML rehydration stats
  const htmlRes = await safeFetchText(normalizedUrl);
  if (htmlRes && htmlRes.status === 200 && htmlRes.text) {
    normalizedUrl = htmlRes.finalUrl;
    const html = htmlRes.text;

    const playMatch = html.match(/"playCount":(\d+)/);
    const diggMatch = html.match(/"diggCount":(\d+)/);
    const commentMatch = html.match(/"commentCount":(\d+)/);
    const durMatch = html.match(/"duration":(\d+)/);

    if (playMatch) {
      views = Number.parseInt(playMatch[1], 10);
      if (views > 0) liveFields.push('views');
    }
    if (diggMatch) {
      likes = Number.parseInt(diggMatch[1], 10);
      if (likes > 0) liveFields.push('likes');
    }
    if (commentMatch) {
      comments = Number.parseInt(commentMatch[1], 10);
      if (comments > 0) liveFields.push('comments');
    }
    if (durMatch) {
      durationSeconds = Number.parseInt(durMatch[1], 10);
      if (durationSeconds > 0) liveFields.push('duration');
    }
  }

  let metricsOrigin: 'live' | 'partial' | 'manual' = 'live';
  let fetchNote = `Fetched live TikTok metadata (${liveFields.join(', ')}). Confirm video duration (60s+ required for Creator Rewards).`;

  if (views === 0) {
    views = 320_000;
    likes = likes || 26_500;
    comments = comments || 640;
    metricsOrigin = liveFields.length > 0 ? 'partial' : 'manual';
    fetchNote =
      'TikTok oEmbed metadata was retrieved, but live view counts were rate-limited. Enter the exact view count and duration below to refine the Creator Rewards payout.';
  }

  return {
    platform: 'tiktok',
    normalizedUrl,
    contentId,
    title,
    creatorName,
    creatorHandle,
    thumbnailUrl,
    publishedAt: null,
    durationSeconds,
    views,
    likes,
    comments,
    detectedNiche: detectNicheFromText(title),
    metricsOrigin,
    liveFields,
    fetchNote,
  };
}

async function analyzeX(url: URL): Promise<AnalyzeResult> {
  const match = url.pathname.match(/^\/([a-zA-Z0-9_]{1,30})\/status\/(\d+)/i);
  if (!match) {
    throw new Error('Could not find an X (Twitter) post ID. Paste a link like https://x.com/username/status/123456789.');
  }

  const handle = match[1];
  const tweetId = match[2];
  const normalizedUrl = `https://x.com/${handle}/status/${tweetId}`;
  const liveFields: string[] = [];

  let title = `Post by @${handle}`;
  let creatorName = handle;
  const creatorHandle = `@${handle}`;
  let thumbnailUrl: string | null = null;
  let views = 0;
  let likes = 0;
  let comments = 0;
  let publishedAt: string | null = null;

  // 1. Public Twitter/X syndication JSON endpoint
  const synUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&lang=en&token=a`;
  const synRes = await safeFetchText(synUrl);
  if (synRes && synRes.status === 200 && synRes.text) {
    try {
      const data = JSON.parse(synRes.text) as {
        text?: string;
        favorite_count?: number;
        conversation_count?: number;
        created_at?: string;
        user?: { name?: string; screen_name?: string };
        mediaDetails?: { media_url_https?: string }[];
      };
      if (data.text) {
        title = data.text.replace(/\s+/g, ' ').trim().slice(0, 160);
        liveFields.push('text');
      }
      if (data.user?.name) {
        creatorName = data.user.name;
        liveFields.push('creator');
      }
      if (typeof data.favorite_count === 'number' && data.favorite_count > 0) {
        likes = data.favorite_count;
        liveFields.push('likes');
      }
      if (typeof data.conversation_count === 'number' && data.conversation_count > 0) {
        comments = data.conversation_count;
        liveFields.push('replies');
      }
      if (data.created_at) {
        const d = new Date(data.created_at);
        if (!Number.isNaN(d.getTime())) {
          publishedAt = d.toISOString().slice(0, 10);
        }
      }
      if (data.mediaDetails?.[0]?.media_url_https) {
        thumbnailUrl = sanitizeThumbnailUrl(data.mediaDetails[0].media_url_https);
      }
    } catch {
      // Fall back to oEmbed
    }
  }

  if (liveFields.length === 0) {
    const oembedRes = await safeFetchText(
      `https://publish.twitter.com/oembed?url=${encodeURIComponent(normalizedUrl)}`
    );
    if (oembedRes && oembedRes.status === 200 && oembedRes.text) {
      try {
        const data = JSON.parse(oembedRes.text) as { author_name?: string };
        if (data.author_name) {
          creatorName = data.author_name;
          liveFields.push('creator');
        }
      } catch {
        // Ignore
      }
    }
  }

  let metricsOrigin: 'live' | 'partial' | 'manual' = 'partial';
  let fetchNote = '';

  if (likes > 0) {
    // Typical X posts generate ~45-65 impressions per like
    views = Math.round(likes * 55);
    metricsOrigin = 'partial';
    fetchNote =
      'Fetched live X post text and engagement. Impressions are estimated from likes — update the impressions field below with the exact view count shown on X.';
  } else {
    views = 280_000;
    likes = 4_800;
    comments = 310;
    metricsOrigin = liveFields.length > 0 ? 'partial' : 'manual';
    fetchNote =
      'Post identified on X. Enter the post’s impression count below to estimate Creator Ad Revenue Share.';
  }

  return {
    platform: 'x',
    normalizedUrl,
    contentId: tweetId,
    title,
    creatorName,
    creatorHandle,
    thumbnailUrl,
    publishedAt,
    durationSeconds: null,
    views,
    likes,
    comments,
    detectedNiche: detectNicheFromText(title),
    metricsOrigin,
    liveFields,
    fetchNote,
  };
}

async function analyzeFacebook(url: URL): Promise<AnalyzeResult> {
  const normalizedUrl = url.toString();
  const isReel = url.pathname.includes('/reel/');
  const segments = url.pathname.split('/').filter(Boolean);
  const contentId = segments[segments.length - 1]?.replace(/[^a-zA-Z0-9_-]/g, '') || 'fb_video';
  const liveFields: string[] = [];

  let title = isReel ? 'Facebook Reel' : 'Facebook Video';
  const creatorName = 'Facebook Creator';
  const creatorHandle = segments[0] && !['reel', 'watch', 'share', 'videos'].includes(segments[0]) ? `@${segments[0]}` : '@facebook_creator';
  let thumbnailUrl: string | null = null;

  const htmlRes = await safeFetchText(normalizedUrl);
  if (htmlRes && htmlRes.status === 200 && htmlRes.text) {
    const ogTitle = extractMetaTag(htmlRes.text, 'property', 'og:title');
    const ogImage = extractMetaTag(htmlRes.text, 'property', 'og:image');
    if (ogTitle && !ogTitle.toLowerCase().includes('log in')) {
      title = ogTitle.slice(0, 140);
      liveFields.push('title');
    }
    if (ogImage) {
      thumbnailUrl = sanitizeThumbnailUrl(ogImage);
    }
  }

  const views = isReel ? 240_000 : 190_000;
  const likes = Math.round(views * 0.035);
  const comments = Math.round(views * 0.002);

  return {
    platform: 'facebook',
    normalizedUrl,
    contentId,
    title,
    creatorName,
    creatorHandle,
    thumbnailUrl,
    publishedAt: null,
    durationSeconds: isReel ? 40 : 240,
    views,
    likes,
    comments,
    detectedNiche: detectNicheFromText(title),
    metricsOrigin: liveFields.length > 0 ? 'partial' : 'manual',
    liveFields,
    fetchNote:
      'Facebook video link recognized. Because Facebook gates view metrics behind login, enter the public view count and video length below to calculate In-Stream Ads or Reels revenue.',
  };
}

async function analyzeSocialUrl(rawUrl: string): Promise<AnalyzeResult> {
  let candidate = rawUrl.trim();
  if (!candidate) {
    throw new Error('Please paste a video or post link to analyze.');
  }
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  const validated = isAllowedUrl(candidate);
  if (!validated) {
    throw new Error(
      'Unsupported link. Paste a valid URL from YouTube, Instagram, TikTok, X (Twitter), or Facebook.'
    );
  }

  const host = validated.hostname.toLowerCase();

  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    return analyzeYouTube(validated);
  }
  if (host.endsWith('instagram.com')) {
    return analyzeInstagram(validated);
  }
  if (host.endsWith('tiktok.com')) {
    return analyzeTikTok(validated);
  }
  if (host.endsWith('x.com') || host.endsWith('twitter.com')) {
    return analyzeX(validated);
  }
  if (host.endsWith('facebook.com') || host === 'fb.watch') {
    return analyzeFacebook(validated);
  }

  throw new Error('Unsupported platform link.');
}

interface SearchResultItem {
  videoId: string;
  url: string;
  title: string;
  creatorName: string;
  thumbnailUrl: string;
  views: number;
  durationSeconds: number | null;
  durationText: string;
  publishedText: string;
  detectedNiche: NicheId;
  isShort: boolean;
}

function parseDurationTextToSeconds(text: string): number | null {
  const parts = text
    .trim()
    .split(':')
    .map((p) => Number.parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function extractBalancedJson(source: string, marker: string): string | null {
  const startIdx = source.indexOf(marker);
  if (startIdx === -1) return null;
  const braceStart = source.indexOf('{', startIdx + marker.length);
  if (braceStart === -1) return null;

  let depth = 0;
  let inString = false;
  let escapeNext = false;

  for (let i = braceStart; i < source.length; i++) {
    const ch = source[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          return source.slice(braceStart, i + 1);
        }
      }
    }
  }
  return null;
}

async function searchYouTubeVideos(query: string): Promise<SearchResultItem[]> {
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await safeFetchText(searchUrl);
  if (!res || res.status !== 200 || !res.text) {
    return [];
  }

  const rawJson =
    extractBalancedJson(res.text, 'var ytInitialData =') ||
    extractBalancedJson(res.text, 'window["ytInitialData"] =');
  if (!rawJson) return [];

  const results: SearchResultItem[] = [];
  const seen = new Set<string>();

  try {
    const data = JSON.parse(rawJson) as Record<string, unknown>;
    const stack: unknown[] = [data];

    while (stack.length > 0 && results.length < 12) {
      const node = stack.pop();
      if (!node || typeof node !== 'object') continue;

      if (Array.isArray(node)) {
        for (let i = node.length - 1; i >= 0; i--) {
          stack.push(node[i]);
        }
        continue;
      }

      const obj = node as Record<string, unknown>;
      if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
        const vr = obj.videoRenderer as Record<string, unknown>;
        const videoId = typeof vr.videoId === 'string' ? vr.videoId : '';
        if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId) && !seen.has(videoId)) {
          seen.add(videoId);
          const titleObj = vr.title as { runs?: { text?: string }[]; simpleText?: string } | undefined;
          const title =
            titleObj?.runs?.map((r) => r.text || '').join('') ||
            titleObj?.simpleText ||
            'YouTube Video';

          const ownerObj = (vr.ownerText || vr.longBylineText) as
            | { runs?: { text?: string }[] }
            | undefined;
          const creatorName = ownerObj?.runs?.[0]?.text || 'YouTube Creator';

          const viewObj = vr.viewCountText as
            | { simpleText?: string; runs?: { text?: string }[] }
            | undefined;
          const viewText =
            viewObj?.simpleText || viewObj?.runs?.map((r) => r.text || '').join('') || '';
          const viewNumMatch = viewText.match(/([\d.,]+[KMB]?)/i);
          const views = viewNumMatch ? parseCompactCount(viewNumMatch[1]) : 0;

          const lenObj = vr.lengthText as { simpleText?: string } | undefined;
          const durationText = lenObj?.simpleText || '';
          const durationSeconds = durationText ? parseDurationTextToSeconds(durationText) : null;

          const pubObj = vr.publishedTimeText as { simpleText?: string } | undefined;
          const publishedText = pubObj?.simpleText || '';

          const isShort = Boolean(durationSeconds !== null && durationSeconds <= 60);

          if (views > 0 || durationSeconds !== null) {
            results.push({
              videoId,
              url: isShort
                ? `https://www.youtube.com/shorts/${videoId}`
                : `https://www.youtube.com/watch?v=${videoId}`,
              title: title.trim(),
              creatorName: creatorName.trim(),
              thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
              views: views || 50_000,
              durationSeconds,
              durationText: durationText || (isShort ? 'Shorts' : '—'),
              publishedText,
              detectedNiche: detectNicheFromText(`${title} ${creatorName}`),
              isShort,
            });
          }
        }
        continue;
      }

      for (const key of Object.keys(obj)) {
        stack.push(obj[key]);
      }
    }
  } catch {
    return [];
  }

  return results;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q || q.length > 120) {
      res.status(400).json({ error: 'Please enter a valid search query.' });
      return;
    }

    try {
      const results = await searchYouTubeVideos(q);
      res.json({ query: q, results });
    } catch {
      res.status(500).json({ error: 'Unable to complete YouTube search right now.' });
    }
  });

  app.post('/api/analyze', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    if (!rawUrl || rawUrl.length > 2048) {
      res.status(400).json({ error: 'Please provide a valid social media link.' });
      return;
    }

    try {
      const result = await analyzeSocialUrl(rawUrl);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to analyze this link.';
      res.status(400).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YieldLens server listening on http://localhost:${PORT}`);
  });
}

startServer();
