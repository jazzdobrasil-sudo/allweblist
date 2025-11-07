import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedMetadata {
  title: string;
  description: string;
  url: string;
  thumbnailUrl?: string;
  faviconUrl?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  language?: string;
  hasHttps: boolean;
  isAccessible: boolean;
}

export async function scrapeWebsiteMetadata(url: string): Promise<ScrapedMetadata | null> {
  try {
    // Ensure URL has protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AllWebList/1.0; +https://allweblist.org)',
      },
      maxRedirects: 5,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Extract metadata
    const title = 
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').text() ||
      'Untitled';

    const description = 
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="twitter:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';

    const ogImage = 
      $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      '';

    const keywords = $('meta[name="keywords"]').attr('content')?.split(',').map(k => k.trim()) || [];
    
    const language = 
      $('html').attr('lang') ||
      $('meta[http-equiv="content-language"]').attr('content') ||
      'en';

    // Get favicon
    let faviconUrl = $('link[rel="icon"]').attr('href') ||
                     $('link[rel="shortcut icon"]').attr('href') ||
                     '/favicon.ico';
    
    if (faviconUrl && !faviconUrl.startsWith('http')) {
      const urlObj = new URL(url);
      faviconUrl = urlObj.origin + (faviconUrl.startsWith('/') ? faviconUrl : '/' + faviconUrl);
    }

    // Resolve thumbnail URL
    let thumbnailUrl = ogImage;
    if (thumbnailUrl && !thumbnailUrl.startsWith('http')) {
      const urlObj = new URL(url);
      thumbnailUrl = urlObj.origin + (thumbnailUrl.startsWith('/') ? thumbnailUrl : '/' + thumbnailUrl);
    }

    return {
      title: title.trim().substring(0, 200),
      description: description.trim().substring(0, 500),
      url: response.request.res.responseUrl || url,
      thumbnailUrl: thumbnailUrl || undefined,
      faviconUrl: faviconUrl || undefined,
      keywords,
      ogTitle: $('meta[property="og:title"]').attr('content'),
      ogDescription: $('meta[property="og:description"]').attr('content'),
      ogImage: ogImage || undefined,
      language,
      hasHttps: url.startsWith('https://'),
      isAccessible: true,
    };
  } catch (error: any) {
    console.error('Error scraping website:', url, error.message);
    return null;
  }
}

export async function checkWebsiteStatus(url: string): Promise<boolean> {
  try {
    const response = await axios.head(url, {
      timeout: 5000,
      maxRedirects: 5,
    });
    return response.status >= 200 && response.status < 400;
  } catch (error) {
    return false;
  }
}

export function calculateQualityScore(metadata: ScrapedMetadata): number {
  let score = 50; // Base score

  // HTTPS bonus
  if (metadata.hasHttps) score += 10;

  // Has description
  if (metadata.description && metadata.description.length > 50) score += 10;

  // Has thumbnail/image
  if (metadata.thumbnailUrl) score += 10;

  // Has favicon
  if (metadata.faviconUrl) score += 5;

  // Has keywords
  if (metadata.keywords && metadata.keywords.length > 0) score += 5;

  // Title quality
  if (metadata.title && metadata.title.length > 10 && metadata.title !== 'Untitled') {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}

export function extractLinksFromHtml(html: string, baseUrl: string): string[] {
  const $ = cheerio.load(html);
  const links: string[] = [];
  
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      try {
        const absoluteUrl = new URL(href, baseUrl).href;
        // Only include external links
        if (!absoluteUrl.startsWith(baseUrl)) {
          links.push(absoluteUrl);
        }
      } catch (error) {
        // Invalid URL, skip
      }
    }
  });

  return [...new Set(links)]; // Remove duplicates
}
