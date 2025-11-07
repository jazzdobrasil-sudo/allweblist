import { NextRequest, NextResponse } from 'next/server';
import { db, submissions, websites } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { getAuthUser } from '@/lib/auth';
import { scrapeWebsiteMetadata, calculateQualityScore } from '@/lib/scraper';

// PUT /api/submissions/[id] - Update submission status (admin only)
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
    const { status, reviewNotes } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const [submission] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, id))
      .limit(1);

    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      );
    }

    // If approving, create website entry
    let websiteId = null;
    if (status === 'approved') {
      // Scrape metadata
      const metadata = await scrapeWebsiteMetadata(submission.websiteUrl);
      
      if (metadata) {
        const qualityScore = calculateQualityScore(metadata);

        const [website] = await db
          .insert(websites)
          .values({
            title: submission.websiteTitle,
            url: submission.websiteUrl,
            description: submission.websiteDescription || metadata.description,
            categoryId: submission.categoryId,
            thumbnailUrl: metadata.thumbnailUrl,
            faviconUrl: metadata.faviconUrl,
            tags: metadata.keywords || [],
            qualityScore,
            hasHttps: metadata.hasHttps,
            isPremium: submission.isPaid,
            isFeatured: submission.isPaid,
            isAutoDiscovered: false,
            submittedBy: submission.submitterEmail,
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

        websiteId = website.id;
      }
    }

    // Update submission
    const [updated] = await db
      .update(submissions)
      .set({
        status,
        reviewNotes,
        reviewedBy: user.username,
        reviewedAt: new Date(),
        websiteId,
        updatedAt: new Date(),
      })
      .where(eq(submissions.id, id))
      .returning();

    return NextResponse.json({
      success: true,
      submission: updated,
      message: `Submission ${status} successfully`,
    });
  } catch (error: any) {
    console.error('Error updating submission:', error);
    return NextResponse.json(
      { error: 'Failed to update submission' },
      { status: 500 }
    );
  }
}

// DELETE /api/submissions/[id] - Delete submission (admin only)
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

    await db.delete(submissions).where(eq(submissions.id, id));

    return NextResponse.json({
      success: true,
      message: 'Submission deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting submission:', error);
    return NextResponse.json(
      { error: 'Failed to delete submission' },
      { status: 500 }
    );
  }
}
