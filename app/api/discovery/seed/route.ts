import { NextRequest, NextResponse } from 'next/server';
import { db, discoveryQueue } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

// POST /api/discovery/seed - Seed discovery queue with initial URLs
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Seed URLs - high-quality directories and curated lists
    const seedUrls = [
      // Tech directories
      { source: 'seed', url: 'https://news.ycombinator.com', priority: 9 },
      { source: 'seed', url: 'https://www.producthunt.com', priority: 9 },
      { source: 'seed', url: 'https://github.com/topics', priority: 8 },
      { source: 'seed', url: 'https://www.indiehackers.com', priority: 8 },
      
      // Business
      { source: 'seed', url: 'https://www.forbes.com', priority: 7 },
      { source: 'seed', url: 'https://techcrunch.com', priority: 7 },
      
      // Education
      { source: 'seed', url: 'https://www.coursera.org', priority: 7 },
      { source: 'seed', url: 'https://www.khanacademy.org', priority: 7 },
      
      // Tools
      { source: 'seed', url: 'https://www.notion.so', priority: 7 },
      { source: 'seed', url: 'https://www.figma.com', priority: 7 },
      
      // Design
      { source: 'seed', url: 'https://dribbble.com', priority: 7 },
      { source: 'seed', url: 'https://www.behance.net', priority: 7 },
      
      // News
      { source: 'seed', url: 'https://www.bbc.com', priority: 6 },
      { source: 'seed', url: 'https://www.theguardian.com', priority: 6 },
    ];

    let added = 0;
    let skipped = 0;

    for (const { source, url, priority } of seedUrls) {
      try {
        await db
          .insert(discoveryQueue)
          .values({
            sourceUrl: source,
            foundUrl: url,
            status: 'pending',
            priority,
          })
          .onConflictDoNothing();
        added++;
      } catch (error) {
        skipped++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Seeded ${added} URLs to discovery queue`,
      stats: {
        added,
        skipped,
      },
    });
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Failed to seed discovery queue' },
      { status: 500 }
    );
  }
}
