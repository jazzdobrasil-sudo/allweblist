import { NextRequest, NextResponse } from 'next/server';
import { db, submissions } from '@/lib/db';
import { eq } from 'drizzle-orm';

// POST /api/submissions/[id]/mark-paid - Mark submission as paid
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    // Update submission as paid
    const [updated] = await db
      .update(submissions)
      .set({
        isPaid: true,
        paymentStatus: 'completed',
        updatedAt: new Date(),
      })
      .where(eq(submissions.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Submission marked as paid',
    });
  } catch (error: any) {
    console.error('Error marking submission as paid:', error);
    return NextResponse.json(
      { error: 'Failed to update submission' },
      { status: 500 }
    );
  }
}
