import { NextRequest, NextResponse } from 'next/server';
import { db, websites, categories } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { getAuthUser } from '@/lib/auth';

// GET /api/websites/[id] - Get single website details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    const [result] = await db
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
        hasHttps: websites.hasHttps,
        metadata: websites.metadata,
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
      .where(eq(websites.id, id))
      .limit(1);

    if (!result) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      );
    }

    // Increment view count
    await db
      .update(websites)
      .set({ viewCount: result.viewCount + 1 })
      .where(eq(websites.id, id));

    return NextResponse.json({
      success: true,
      website: result,
    });
  } catch (error: any) {
    console.error('Error fetching website:', error);
    return NextResponse.json(
      { error: 'Failed to fetch website' },
      { status: 500 }
    );
  }
}

// PUT /api/websites/[id] - Update website (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = parseInt(params.id);
    const body = await request.json();

    const [updated] = await db
      .update(websites)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(websites.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      website: updated,
    });
  } catch (error: any) {
    console.error('Error updating website:', error);
    return NextResponse.json(
      { error: 'Failed to update website' },
      { status: 500 }
    );
  }
}

// DELETE /api/websites/[id] - Delete website (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = parseInt(params.id);

    // Soft delete
    await db
      .update(websites)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(websites.id, id));

    return NextResponse.json({
      success: true,
      message: 'Website deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting website:', error);
    return NextResponse.json(
      { error: 'Failed to delete website' },
      { status: 500 }
    );
  }
}
