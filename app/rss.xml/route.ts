import { NextResponse } from 'next/server';
import { db, websites, categories } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://allweblist.org';

  // Get recent websites
  const recentWebsites = await db
    .select({
      id: websites.id,
      title: websites.title,
      url: websites.url,
      description: websites.description,
      createdAt: websites.createdAt,
      category: {
        name: categories.name,
      },
    })
    .from(websites)
    .leftJoin(categories, eq(websites.categoryId, categories.id))
    .where(eq(websites.isActive, true))
    .orderBy(desc(websites.createdAt))
    .limit(50);

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AllWebList - Recently Added Websites</title>
    <link>${baseUrl}</link>
    <description>Discover quality websites across all categories</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${recentWebsites
      .map(
        (website) => `
    <item>
      <title>${escapeXml(website.title)}</title>
      <link>${website.url}</link>
      <description>${escapeXml(website.description || '')}</description>
      <category>${escapeXml(website.category?.name || 'Uncategorized')}</category>
      <pubDate>${website.createdAt?.toUTCString() || new Date().toUTCString()}</pubDate>
      <guid isPermaLink="false">${baseUrl}/website/${website.id}</guid>
    </item>`
      )
      .join('')}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate',
    },
  });
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
