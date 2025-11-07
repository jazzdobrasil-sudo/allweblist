import { NextRequest, NextResponse } from 'next/server';
import { db, discoveryQueue, websites, categories } from '@/lib/db';
import { eq, and, sql } from 'drizzle-orm';
import { getAuthUser } from '@/lib/auth';
import { scrapeWebsiteMetadata, calculateQualityScore, extractLinksFromHtml } from '@/lib/scraper';
import axios from 'axios';

const MAX_SITES_TO_PROCESS = parseInt(process.env.MAX_SITES_PER_DISCOVERY || '10');
const MIN_QUALITY_SCORE = 60; // Only auto-add sites with quality score above this

// POST /api/discovery/run - Run automated web discovery
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const processed: string[] = [];
    const failed: string[] = [];
    const added: string[] = [];

    // Get pending items from queue
    const queueItems = await db
      .select()
      .from(discoveryQueue)
      .where(eq(discoveryQueue.status, 'pending'))
      .limit(MAX_SITES_TO_PROCESS)
      .orderBy(discoveryQueue.priority, discoveryQueue.createdAt);

    for (const item of queueItems) {
      try {
        // Update status to processing
        await db
          .update(discoveryQueue)
          .set({ 
            status: 'processing', 
            lastAttempt: new Date(),
            attempts: item.attempts + 1,
          })
          .where(eq(discoveryQueue.id, item.id));

        // Check if URL already exists
        const [existing] = await db
          .select()
          .from(websites)
          .where(eq(websites.url, item.foundUrl))
          .limit(1);

        if (existing) {
          await db
            .update(discoveryQueue)
            .set({ status: 'duplicate' })
            .where(eq(discoveryQueue.id, item.id));
          processed.push(item.foundUrl);
          continue;
        }

        // Scrape metadata
        const metadata = await scrapeWebsiteMetadata(item.foundUrl);

        if (!metadata || !metadata.isAccessible) {
          await db
            .update(discoveryQueue)
            .set({ 
              status: 'failed',
              errorMessage: 'Unable to access or scrape website',
            })
            .where(eq(discoveryQueue.id, item.id));
          failed.push(item.foundUrl);
          continue;
        }

        const qualityScore = calculateQualityScore(metadata);

        // Only auto-add high-quality sites
        if (qualityScore >= MIN_QUALITY_SCORE) {
          // Determine category (simplified - in production, use ML or better logic)
          const categoryId = await autoCategorizeSite(metadata);

          // Add to websites
          const [website] = await db
            .insert(websites)
            .values({
              title: metadata.title,
              url: metadata.url,
              description: metadata.description,
              categoryId,
              thumbnailUrl: metadata.thumbnailUrl,
              faviconUrl: metadata.faviconUrl,
              tags: metadata.keywords || [],
              qualityScore,
              hasHttps: metadata.hasHttps,
              isAutoDiscovered: true,
              metadata: {
                ogTitle: metadata.ogTitle,
                ogDescription: metadata.ogDescription,
                ogImage: metadata.ogImage,
                keywords: metadata.keywords,
                language: metadata.language,
              },
              isActive: true,
              approvedAt: new Date(),
            })
            .returning();

          added.push(metadata.url);
        }

        // Mark as completed
        await db
          .update(discoveryQueue)
          .set({ 
            status: 'completed',
            processedAt: new Date(),
          })
          .where(eq(discoveryQueue.id, item.id));

        processed.push(item.foundUrl);

      } catch (error: any) {
        console.error('Error processing queue item:', item.foundUrl, error);
        await db
          .update(discoveryQueue)
          .set({ 
            status: 'failed',
            errorMessage: error.message,
          })
          .where(eq(discoveryQueue.id, item.id));
        failed.push(item.foundUrl);
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        processed: processed.length,
        added: added.length,
        failed: failed.length,
      },
      details: {
        processed,
        added,
        failed,
      },
    });
  } catch (error: any) {
    console.error('Discovery error:', error);
    return NextResponse.json(
      { error: 'Failed to run discovery' },
      { status: 500 }
    );
  }
}

// Helper function to auto-categorize based on keywords
async function autoCategorizeSite(metadata: any): Promise<number> {
  const allCategories = await db.select().from(categories);
  
  const content = `${metadata.title} ${metadata.description} ${metadata.keywords?.join(' ') || ''}`.toLowerCase();

  // Simple keyword matching (in production, use better ML-based categorization)
  const categoryKeywords: Record<string, string[]> = {
    technology: ['tech', 'software', 'code', 'programming', 'developer', 'api', 'cloud'],
    business: ['business', 'startup', 'entrepreneur', 'company', 'corporate', 'marketing'],
    education: ['education', 'learning', 'course', 'tutorial', 'school', 'university', 'teach'],
    entertainment: ['entertainment', 'movie', 'music', 'game', 'fun', 'video', 'stream'],
    health: ['health', 'fitness', 'medical', 'wellness', 'doctor', 'hospital'],
    finance: ['finance', 'money', 'invest', 'bank', 'stock', 'crypto', 'trading'],
    news: ['news', 'journalist', 'media', 'press', 'current events'],
    tools: ['tool', 'utility', 'productivity', 'app', 'service'],
  };

  for (const [slug, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => content.includes(keyword))) {
      const category = allCategories.find(c => c.slug === slug);
      if (category) return category.id;
    }
  }

  // Default to Technology category
  return allCategories.find(c => c.slug === 'technology')?.id || 1;
}
