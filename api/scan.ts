import type { VercelRequest, VercelResponse } from '@vercel/node';
import * as cheerio from 'cheerio';

// ─── Types ───────────────────────────────────────────────────────────────────

interface CheckResult {
  status: 'pass' | 'warning' | 'fail';
  message: string;
  value?: string;
}

interface ScanChecks {
  title: CheckResult;
  metaDescription: CheckResult;
  viewport: CheckResult;
  canonical: CheckResult;
  robots: CheckResult;
  charset: CheckResult;
  language: CheckResult;
  ogTitle: CheckResult;
  ogDescription: CheckResult;
  ogImage: CheckResult;
  ogUrl: CheckResult;
  ogType: CheckResult;
  twitterCard: CheckResult;
  twitterTitle: CheckResult;
  twitterDescription: CheckResult;
  twitterImage: CheckResult;
  h1Presence: CheckResult;
  h1Multiple: CheckResult;
  headingHierarchy: CheckResult;
  https: CheckResult;
  structuredData: CheckResult;
  imageAlts: CheckResult;
  pageLoadTime: CheckResult;
  pageSize: CheckResult;
}

interface ScanResponse {
  success: boolean;
  data?: {
    url: string;
    scannedAt: string;
    score: number;
    rating: string;
    checks: ScanChecks;
  };
  error?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function calculateScore(checks: ScanChecks): { score: number; rating: string } {
  const values = Object.values(checks);
  const total = values.length;
  let earned = 0;

  for (const check of values) {
    if (check.status === 'pass') earned += 1;
    else if (check.status === 'warning') earned += 0.5;
  }

  const score = Math.round((earned / total) * 100);
  let rating = 'Poor';
  if (score >= 80) rating = 'Excellent';
  else if (score >= 60) rating = 'Good';

  return { score, rating };
}

function checkMeta(
  $: cheerio.CheerioAPI,
  name: string,
  selector: string,
  attrName: string = 'content'
): { found: boolean; value: string } {
  const el = $(selector);
  if (el.length === 0) return { found: false, value: '' };
  const value = el.attr(attrName) || '';
  return { found: true, value };
}

// ─── Analysis Functions ──────────────────────────────────────────────────────

function analyzeTitle($: cheerio.CheerioAPI): CheckResult {
  const title = $('title').first().text().trim();
  if (!title) {
    return { status: 'fail', message: 'No <title> tag found.', value: '' };
  }
  if (title.length < 30) {
    return {
      status: 'warning',
      message: `Title is too short (${title.length} chars). Recommended: 30–60.`,
      value: title,
    };
  }
  if (title.length > 60) {
    return {
      status: 'warning',
      message: `Title is too long (${title.length} chars). Recommended: 30–60.`,
      value: title,
    };
  }
  return {
    status: 'pass',
    message: `Title length is optimal (${title.length} chars).`,
    value: title,
  };
}

function analyzeMetaDescription($: cheerio.CheerioAPI): CheckResult {
  const { found, value } = checkMeta($, 'description', 'meta[name="description"]');
  if (!found || !value) {
    return { status: 'fail', message: 'No meta description found.' };
  }
  if (value.length < 120) {
    return {
      status: 'warning',
      message: `Meta description is too short (${value.length} chars). Recommended: 120–160.`,
      value,
    };
  }
  if (value.length > 160) {
    return {
      status: 'warning',
      message: `Meta description is too long (${value.length} chars). Recommended: 120–160.`,
      value,
    };
  }
  return {
    status: 'pass',
    message: `Meta description length is optimal (${value.length} chars).`,
    value,
  };
}

function analyzeViewport($: cheerio.CheerioAPI): CheckResult {
  const { found, value } = checkMeta($, 'viewport', 'meta[name="viewport"]');
  if (!found) {
    return { status: 'fail', message: 'No viewport meta tag found.' };
  }
  if (value.includes('width=device-width')) {
    return { status: 'pass', message: 'Viewport is properly configured.', value };
  }
  return { status: 'warning', message: 'Viewport found but may not be optimal.', value };
}

function analyzeCanonical($: cheerio.CheerioAPI): CheckResult {
  const el = $('link[rel="canonical"]');
  if (el.length === 0) {
    return { status: 'warning', message: 'No canonical URL specified.' };
  }
  const href = el.attr('href') || '';
  if (!href) {
    return { status: 'warning', message: 'Canonical tag found but href is empty.' };
  }
  return { status: 'pass', message: 'Canonical URL is set.', value: href };
}

function analyzeRobots($: cheerio.CheerioAPI): CheckResult {
  const { found, value } = checkMeta($, 'robots', 'meta[name="robots"]');
  if (!found) {
    return { status: 'warning', message: 'No robots meta tag found. Defaults to index/follow.' };
  }
  if (value.includes('noindex')) {
    return { status: 'fail', message: 'Page is set to noindex — it will not appear in search.', value };
  }
  return { status: 'pass', message: 'Robots meta tag is properly configured.', value };
}

function analyzeCharset($: cheerio.CheerioAPI): CheckResult {
  const charsetMeta = $('meta[charset]');
  const contentTypeMeta = $('meta[http-equiv="Content-Type"]');

  if (charsetMeta.length > 0) {
    const val = (charsetMeta.attr('charset') || '').toUpperCase();
    if (val === 'UTF-8') {
      return { status: 'pass', message: 'Charset is UTF-8.', value: val };
    }
    return { status: 'warning', message: `Charset is ${val}, UTF-8 recommended.`, value: val };
  }

  if (contentTypeMeta.length > 0) {
    const content = contentTypeMeta.attr('content') || '';
    if (content.toLowerCase().includes('utf-8')) {
      return { status: 'pass', message: 'Charset is UTF-8 (via Content-Type).', value: 'UTF-8' };
    }
    return { status: 'warning', message: 'Content-Type found but charset may not be UTF-8.', value: content };
  }

  return { status: 'fail', message: 'No charset declaration found.' };
}

function analyzeLanguage($: cheerio.CheerioAPI): CheckResult {
  const lang = $('html').attr('lang');
  if (!lang) {
    return { status: 'fail', message: 'No lang attribute on <html> element.' };
  }
  return { status: 'pass', message: `Language attribute is set.`, value: lang };
}

function analyzeOG($: cheerio.CheerioAPI, property: string, label: string): CheckResult {
  const { found, value } = checkMeta($, property, `meta[property="${property}"]`);
  if (!found || !value) {
    return { status: 'fail', message: `Missing ${label} (${property}).` };
  }
  return { status: 'pass', message: `${label} is set.`, value };
}

function analyzeTwitter($: cheerio.CheerioAPI, name: string, label: string): CheckResult {
  // Twitter cards can use either name or property attribute
  let { found, value } = checkMeta($, name, `meta[name="${name}"]`);
  if (!found) {
    ({ found, value } = checkMeta($, name, `meta[property="${name}"]`));
  }
  if (!found || !value) {
    return { status: 'fail', message: `Missing ${label} (${name}).` };
  }
  return { status: 'pass', message: `${label} is set.`, value };
}

function analyzeH1($: cheerio.CheerioAPI): { presence: CheckResult; multiple: CheckResult } {
  const h1s = $('h1');
  const count = h1s.length;

  let presence: CheckResult;
  let multiple: CheckResult;

  if (count === 0) {
    presence = { status: 'fail', message: 'No H1 tag found on the page.' };
    multiple = { status: 'pass', message: 'No duplicate H1 issue (none found).' };
  } else {
    const firstH1 = h1s.first().text().trim().substring(0, 120);
    presence = { status: 'pass', message: 'H1 tag is present.', value: firstH1 };
    if (count > 1) {
      multiple = {
        status: 'warning',
        message: `Multiple H1 tags found (${count}). Best practice is a single H1.`,
        value: String(count),
      };
    } else {
      multiple = { status: 'pass', message: 'Only one H1 tag found — good practice.' };
    }
  }

  return { presence, multiple };
}

function analyzeHeadingHierarchy($: cheerio.CheerioAPI): CheckResult {
  const headings: number[] = [];
  $('h1, h2, h3, h4, h5, h6').each((_, el) => {
    const tag = (el as cheerio.TagElement).tagName;
    headings.push(parseInt(tag.replace('h', ''), 10));
  });

  if (headings.length === 0) {
    return { status: 'fail', message: 'No heading tags found on the page.' };
  }

  let skipped = false;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] > headings[i - 1] + 1) {
      skipped = true;
      break;
    }
  }

  if (skipped) {
    return {
      status: 'warning',
      message: 'Heading hierarchy has skipped levels (e.g., H1 → H3). Use sequential headings.',
      value: headings.map((h) => `H${h}`).join(' → '),
    };
  }

  return {
    status: 'pass',
    message: 'Heading hierarchy is properly structured.',
    value: headings.map((h) => `H${h}`).join(' → '),
  };
}

function analyzeHTTPS(url: string): CheckResult {
  if (url.startsWith('https://')) {
    return { status: 'pass', message: 'Site uses HTTPS.', value: 'HTTPS' };
  }
  return { status: 'fail', message: 'Site does not use HTTPS.', value: 'HTTP' };
}

function analyzeStructuredData($: cheerio.CheerioAPI): CheckResult {
  const jsonLd = $('script[type="application/ld+json"]');
  if (jsonLd.length === 0) {
    return { status: 'warning', message: 'No JSON-LD structured data found.' };
  }
  return {
    status: 'pass',
    message: `Found ${jsonLd.length} JSON-LD structured data block(s).`,
    value: String(jsonLd.length),
  };
}

function analyzeImageAlts($: cheerio.CheerioAPI): CheckResult {
  const images = $('img');
  const total = images.length;

  if (total === 0) {
    return { status: 'pass', message: 'No images found on the page.' };
  }

  let missing = 0;
  images.each((_, img) => {
    const alt = $(img).attr('alt');
    if (alt === undefined || alt.trim() === '') {
      missing++;
    }
  });

  if (missing === 0) {
    return {
      status: 'pass',
      message: `All ${total} image(s) have alt attributes.`,
      value: `${total}/${total}`,
    };
  }

  const pct = Math.round(((total - missing) / total) * 100);
  if (missing / total > 0.5) {
    return {
      status: 'fail',
      message: `${missing} of ${total} images are missing alt attributes (${100 - pct}%).`,
      value: `${total - missing}/${total}`,
    };
  }

  return {
    status: 'warning',
    message: `${missing} of ${total} images are missing alt attributes.`,
    value: `${total - missing}/${total}`,
  };
}

function analyzePageLoadTime(durationMs: number): CheckResult {
  const seconds = (durationMs / 1000).toFixed(2);
  if (durationMs < 2000) {
    return { status: 'pass', message: `Page fetched in ${seconds}s.`, value: `${seconds}s` };
  }
  if (durationMs < 5000) {
    return { status: 'warning', message: `Page fetch took ${seconds}s. Aim for under 2s.`, value: `${seconds}s` };
  }
  return { status: 'fail', message: `Page fetch took ${seconds}s. This is very slow.`, value: `${seconds}s` };
}

function analyzePageSize(html: string): CheckResult {
  const sizeBytes = Buffer.byteLength(html, 'utf-8');
  const sizeKB = (sizeBytes / 1024).toFixed(1);

  if (sizeBytes < 100 * 1024) {
    return { status: 'pass', message: `Page size is ${sizeKB} KB.`, value: `${sizeKB} KB` };
  }
  if (sizeBytes < 500 * 1024) {
    return {
      status: 'warning',
      message: `Page size is ${sizeKB} KB. Consider optimizing.`,
      value: `${sizeKB} KB`,
    };
  }
  return {
    status: 'fail',
    message: `Page size is ${sizeKB} KB. This is very large.`,
    value: `${sizeKB} KB`,
  };
}

// ─── Main Handler ────────────────────────────────────────────────────────────

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  const { url } = req.body || {};

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ success: false, error: 'Missing or invalid "url" field in request body.' });
  }

  const targetUrl = url.startsWith('http') ? url : `https://${url}`;

  if (!isValidUrl(targetUrl)) {
    return res.status(400).json({ success: false, error: 'Invalid URL format. Include http:// or https://.' });
  }

  let html: string;
  let fetchDuration: number;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const startTime = Date.now();
    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; SEOReadinessChecker/1.0; +https://seo-readiness-checker.vercel.app)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
    });
    fetchDuration = Date.now() - startTime;
    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        error: `Failed to fetch URL. Server returned ${response.status} ${response.statusText}.`,
      });
    }

    html = await response.text();
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ success: false, error: 'Request timed out after 15 seconds.' });
    }
    return res.status(502).json({
      success: false,
      error: `Could not fetch the URL: ${err.message || 'Network error.'}`,
    });
  }

  // Parse HTML
  const $ = cheerio.load(html);

  // Run all checks
  const h1Analysis = analyzeH1($);

  const checks: ScanChecks = {
    title: analyzeTitle($),
    metaDescription: analyzeMetaDescription($),
    viewport: analyzeViewport($),
    canonical: analyzeCanonical($),
    robots: analyzeRobots($),
    charset: analyzeCharset($),
    language: analyzeLanguage($),
    ogTitle: analyzeOG($, 'og:title', 'Open Graph Title'),
    ogDescription: analyzeOG($, 'og:description', 'Open Graph Description'),
    ogImage: analyzeOG($, 'og:image', 'Open Graph Image'),
    ogUrl: analyzeOG($, 'og:url', 'Open Graph URL'),
    ogType: analyzeOG($, 'og:type', 'Open Graph Type'),
    twitterCard: analyzeTwitter($, 'twitter:card', 'Twitter Card Type'),
    twitterTitle: analyzeTwitter($, 'twitter:title', 'Twitter Title'),
    twitterDescription: analyzeTwitter($, 'twitter:description', 'Twitter Description'),
    twitterImage: analyzeTwitter($, 'twitter:image', 'Twitter Image'),
    h1Presence: h1Analysis.presence,
    h1Multiple: h1Analysis.multiple,
    headingHierarchy: analyzeHeadingHierarchy($),
    https: analyzeHTTPS(targetUrl),
    structuredData: analyzeStructuredData($),
    imageAlts: analyzeImageAlts($),
    pageLoadTime: analyzePageLoadTime(fetchDuration),
    pageSize: analyzePageSize(html),
  };

  const { score, rating } = calculateScore(checks);

  const responseData: ScanResponse = {
    success: true,
    data: {
      url: targetUrl,
      scannedAt: new Date().toISOString(),
      score,
      rating,
      checks,
    },
  };

  return res.status(200).json(responseData);
}
