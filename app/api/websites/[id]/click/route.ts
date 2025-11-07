import { NextRequest, NextResponse } from 'next/server';
import { db, websites } from '@/lib/db';
import { eq } from 'drizzle-orm';

// POST /api/websites/[id]/click - Track click
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    const [website] = await db
      .select()
      .from(websites)
      .where(eq(websites.id, id))
      .limit(1);

    if (!website) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      );
    }

    // Increment click count
    await db
      .update(websites)
      .set({ clickCount: website.clickCount + 1 })
      .where(eq(websites.id, id));

    return NextResponse.json({
      success: true,
      url: website.url,
    });
  } catch (error: any) {
    console.error('Error tracking click:', error);
    return NextResponse.json(
      { error: 'Failed to track click' },
      { status: 500 }
    );
  }
}
