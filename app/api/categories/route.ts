import { NextRequest, NextResponse } from 'next/server';
import { db, categories, websites } from '@/lib/db';
import { eq, sql, and } from 'drizzle-orm';
import { getAuthUser } from '@/lib/auth';

// GET /api/categories - List all categories with website counts
export async function GET(request: NextRequest) {
  try {
    const result = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        icon: categories.icon,
        order: categories.order,
        isActive: categories.isActive,
        websiteCount: sql<number>`cast(count(${websites.id}) as int)`,
      })
      .from(categories)
      .leftJoin(
        websites,
        and(
          eq(categories.id, websites.categoryId),
          eq(websites.isActive, true)
        )
      )
      .where(eq(categories.isActive, true))
      .groupBy(categories.id)
      .orderBy(categories.order);

    return NextResponse.json({
      success: true,
      categories: result,
    });
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create new category (admin only)
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, description, icon } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    const [category] = await db
      .insert(categories)
      .values({
        name,
        slug,
        description,
        icon,
        isActive: true,
      })
      .returning();

    return NextResponse.json({
      success: true,
      category,
    });
  } catch (error: any) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
