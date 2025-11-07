import { NextRequest, NextResponse } from 'next/server';
import { db, submissions, websites, categories } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import { getAuthUser } from '@/lib/auth';
import { scrapeWebsiteMetadata, calculateQualityScore } from '@/lib/scraper';
import { validateEmail, normalizeUrl } from '@/lib/utils';

// GET /api/submissions - List submissions (admin only)
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    let query = db
      .select({
        id: submissions.id,
        websiteUrl: submissions.websiteUrl,
        websiteTitle: submissions.websiteTitle,
        websiteDescription: submissions.websiteDescription,
        categoryId: submissions.categoryId,
        submitterName: submissions.submitterName,
        submitterEmail: submissions.submitterEmail,
        isPaid: submissions.isPaid,
        paymentAmount: submissions.paymentAmount,
        status: submissions.status,
        createdAt: submissions.createdAt,
        category: {
          id: categories.id,
          name: categories.name,
        },
      })
      .from(submissions)
      .leftJoin(categories, eq(submissions.categoryId, categories.id))
      .orderBy(desc(submissions.createdAt));

    if (status) {
      query = query.where(eq(submissions.status, status)) as any;
    }

    const results = await query;

    return NextResponse.json({
      success: true,
      submissions: results,
    });
  } catch (error: any) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}

// POST /api/submissions - Create new submission
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      websiteUrl,
      websiteTitle,
      websiteDescription,
      categoryId,
      submitterName,
      submitterEmail,
      isPaid,
    } = body;

    // Validation
    if (!websiteUrl || !websiteTitle || !categoryId || !submitterEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!validateEmail(submitterEmail)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    const normalizedUrl = normalizeUrl(websiteUrl);

    // Check if URL already exists in websites
    const [existingWebsite] = await db
      .select()
      .from(websites)
      .where(eq(websites.url, normalizedUrl))
      .limit(1);

    if (existingWebsite) {
      return NextResponse.json(
        { error: 'This website is already listed in our directory' },
        { status: 409 }
      );
    }

    // Check if there's already a pending submission
    const [existingSubmission] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.websiteUrl, normalizedUrl))
      .limit(1);

    if (existingSubmission && existingSubmission.status === 'pending') {
      return NextResponse.json(
        { error: 'This website already has a pending submission' },
        { status: 409 }
      );
    }

    // Create submission
    const [submission] = await db
      .insert(submissions)
      .values({
        websiteUrl: normalizedUrl,
        websiteTitle,
        websiteDescription,
        categoryId,
        submitterName,
        submitterEmail,
        isPaid: isPaid || false,
        status: 'pending',
      })
      .returning();

    return NextResponse.json({
      success: true,
      submission,
      message: 'Submission received successfully',
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating submission:', error);
    return NextResponse.json(
      { error: 'Failed to create submission' },
      { status: 500 }
    );
  }
}
