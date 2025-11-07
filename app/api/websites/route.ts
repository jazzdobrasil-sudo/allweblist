import { NextRequest, NextResponse } from 'next/server';
import { db, websites, categories } from '@/lib/db';
import { eq, desc, asc, ilike, and, or, sql } from 'drizzle-orm';

// GET /api/websites - List websites with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const sort = searchParams.get('sort') || 'recent'; // recent, popular, quality

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [eq(websites.isActive, true)];

    if (categoryId) {
      conditions.push(eq(websites.categoryId, parseInt(categoryId)));
    }

    if (search) {
      conditions.push(
        or(
          ilike(websites.title, `%${search}%`),
          ilike(websites.description, `%${search}%`)
        )!
      );
    }

    if (featured === 'true') {
      conditions.push(eq(websites.isFeatured, true));
    }

    // Determine sort order
    let orderBy;
    switch (sort) {
      case 'popular':
        orderBy = desc(websites.clickCount);
        break;
      case 'quality':
        orderBy = desc(websites.qualityScore);
        break;
      default:
        orderBy = desc(websites.createdAt);
    }

    // Fetch websites
    const results = await db
      .select({
        id: websites.id,
        title: websites.title,
        url: websites.url,
        description: websites.description,
        thumbnailUrl: websites.thumbnailUrl,
        faviconUrl: websites.faviconUrl,
        tags: websites.tags,
        qualityScore: websites.qualityScore,
        viewCount: websites.viewCount,
        clickCount: websites.clickCount,
        isPremium: websites.isPremium,
        isFeatured: websites.isFeatured,
        createdAt: websites.createdAt,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          icon: categories.icon,
        },
      })
      .from(websites)
      .leftJoin(categories, eq(websites.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(websites)
      .where(and(...conditions));

    return NextResponse.json({
      success: true,
      websites: results,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error: any) {
    console.error('Error fetching websites:', error);
    return NextResponse.json(
      { error: 'Failed to fetch websites' },
      { status: 500 }
    );
  }
}
