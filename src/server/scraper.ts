import * as cheerio from 'cheerio';

export interface ScrapedPolicyResult {
  text: string;
  serviceName: string;
  sourceUrl: string;
  documentType: string;
  wordCount: number;
}

/**
 * Robust web scraping mechanism for Terms of Service and Privacy Policies.
 * Handles common structures, relative URL resolution, cookie banner stripping,
 * and intelligent detection of legal policy links from homepages.
 */
export async function scrapeLegalPolicy(rawUrl: string): Promise<ScrapedPolicyResult> {
  let targetUrl = rawUrl.trim();
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    throw new Error(`The provided URL "${rawUrl}" is invalid. Please enter a valid web address (e.g., https://example.com/terms).`);
  }

  const baseHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 (UnTrap AI Academic Auditor)',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
  };

  let html = '';
  let finalUrl = targetUrl;

  try {
    const response = await fetch(targetUrl, {
      headers: baseHeaders,
      redirect: 'follow',
      signal: AbortSignal.timeout(16000), // 16s timeout
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 401) {
        throw new Error(
          `Access denied (HTTP ${response.status}). The website "${parsedUrl.hostname}" uses anti-bot or Cloudflare protection that blocks automated server requests. Please copy and paste the agreement text directly into UnTrap AI.`
        );
      }
      if (response.status === 404) {
        throw new Error(
          `Page not found (HTTP 404) at ${targetUrl}. Please check the URL or copy and paste the policy text directly.`
        );
      }
      throw new Error(`Server returned HTTP ${response.status} when fetching ${targetUrl}.`);
    }

    finalUrl = response.url || targetUrl;
    html = await response.text();
  } catch (err: any) {
    if (err.name === 'TimeoutError' || err.message?.includes('timeout')) {
      throw new Error(`Request timed out while connecting to ${parsedUrl.hostname}. The website took longer than 15 seconds to respond.`);
    }
    if (err.message && err.message.includes('Access denied')) {
      throw err;
    }
    throw new Error(`Failed to access ${targetUrl}: ${err.message || 'Network connection failed'}. Please copy and paste the policy text directly.`);
  }

  if (!html || html.trim().length === 0) {
    throw new Error(`The webpage at ${finalUrl} returned an empty response. Please copy and paste the policy text directly.`);
  }

  let $ = cheerio.load(html);

  // Check if this is a homepage without much policy text, but has a footer link to Terms or Privacy
  const isHomepage = parsedUrl.pathname === '/' || parsedUrl.pathname === '' || parsedUrl.pathname.length <= 1;
  const initialTextLength = $('body').text().replace(/\s+/g, ' ').length;

  if (isHomepage || initialTextLength < 1500) {
    // Look for legal/terms/privacy links in the page
    const candidateLinks: { href: string; score: number }[] = [];

    $('a[href]').each((_, el) => {
      const href = $(el).attr('href') || '';
      const anchorText = $(el).text().toLowerCase().trim();
      const lowerHref = href.toLowerCase();

      let score = 0;
      if (anchorText.includes('terms of service') || anchorText.includes('terms of use') || lowerHref.includes('terms-of-service') || lowerHref.includes('/terms')) {
        score += 10;
      }
      if (anchorText.includes('privacy policy') || lowerHref.includes('privacy-policy') || lowerHref.includes('/privacy')) {
        score += 8;
      }
      if (anchorText.includes('legal') || lowerHref.includes('/legal')) {
        score += 5;
      }
      if (anchorText.includes('user agreement') || lowerHref.includes('user-agreement')) {
        score += 7;
      }

      if (score > 0 && href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        try {
          const resolvedHref = new URL(href, finalUrl).toString();
          candidateLinks.push({ href: resolvedHref, score });
        } catch {
          // ignore invalid relative url
        }
      }
    });

    if (candidateLinks.length > 0) {
      candidateLinks.sort((a, b) => b.score - a.score);
      const bestPolicyLink = candidateLinks[0].href;

      // Only follow if different from current url
      if (bestPolicyLink !== finalUrl && !finalUrl.includes(bestPolicyLink)) {
        try {
          const policyResponse = await fetch(bestPolicyLink, {
            headers: baseHeaders,
            redirect: 'follow',
            signal: AbortSignal.timeout(12000),
          });
          if (policyResponse.ok) {
            finalUrl = policyResponse.url || bestPolicyLink;
            html = await policyResponse.text();
            $ = cheerio.load(html);
          }
        } catch {
          // If sub-fetch fails, keep original page
        }
      }
    }
  }

  // Strip non-content and clutter elements
  $('script, style, noscript, nav, header, footer, aside, form, button, svg, iframe, object, embed').remove();
  $('.cookie-banner, #cookie-banner, .cookie-notice, #onetrust-banner-sdk, .consent-banner, .advertisement, [aria-modal="true"]').remove();

  // Infer service name from OpenGraph, title, or domain
  let serviceName = $('meta[property="og:site_name"]').attr('content') || '';
  if (!serviceName) {
    const pageTitle = $('title').text().trim();
    if (pageTitle) {
      // Split on typical separators like "|", "-", "—"
      serviceName = pageTitle.split(/[-|–—:]/)[0].trim();
    }
  }
  if (!serviceName || serviceName.length > 40) {
    serviceName = parsedUrl.hostname.replace(/^www\./, '').split('.')[0];
    serviceName = serviceName.charAt(0).toUpperCase() + serviceName.slice(1);
  }

  // Infer document type
  const pageTitleFull = ($('title').text() + ' ' + $('h1').text()).toLowerCase();
  let documentType = 'Terms of Service';
  if (pageTitleFull.includes('privacy')) {
    documentType = 'Privacy Policy';
  } else if (pageTitleFull.includes('license') || pageTitleFull.includes('eula')) {
    documentType = 'End User License Agreement (EULA)';
  } else if (pageTitleFull.includes('cookie')) {
    documentType = 'Cookie Policy';
  } else if (pageTitleFull.includes('subscription') || pageTitleFull.includes('billing')) {
    documentType = 'Subscription Terms';
  }

  // Target primary content container
  const selectors = [
    'main',
    'article',
    '[role="main"]',
    '.terms-of-service',
    '.policy-content',
    '.legal-content',
    '#terms-of-service',
    '#privacy-policy',
    '#content',
    '.content',
    '.entry-content',
    'body'
  ];

  let extractedText = '';
  for (const selector of selectors) {
    const el = $(selector);
    if (el.length > 0) {
      // Replace block tags with newlines so sentences don't run into each other
      el.find('p, h1, h2, h3, h4, h5, h6, li, tr').each((_, elem) => {
        $(elem).append('\n\n');
      });
      const text = el.text().trim();
      if (text.length > extractedText.length && text.length > 400) {
        extractedText = text;
      }
    }
  }

  if (!extractedText || extractedText.length < 200) {
    $('body').find('p, h1, h2, h3, h4, h5, h6, li').each((_, elem) => {
      $(elem).append('\n\n');
    });
    extractedText = $('body').text().trim();
  }

  // Normalize excessive spaces and clean up
  extractedText = extractedText
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();

  const words = extractedText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  if (wordCount < 40) {
    throw new Error(
      `Could only extract ${wordCount} words from ${finalUrl}. This page may rely heavily on client-side JavaScript rendering or require login. Please copy and paste the policy text directly into UnTrap AI.`
    );
  }

  return {
    text: extractedText,
    serviceName,
    sourceUrl: finalUrl,
    documentType,
    wordCount,
  };
}
