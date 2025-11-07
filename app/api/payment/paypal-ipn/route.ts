import { NextRequest, NextResponse } from 'next/server';
import { db, submissions } from '@/lib/db';
import { eq } from 'drizzle-orm';

// PayPal IPN (Instant Payment Notification) handler
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params = new URLSearchParams();
    
    // Convert FormData to URLSearchParams
    formData.forEach((value, key) => {
      params.append(key, value.toString());
    });

    // Add cmd parameter for IPN verification
    params.append('cmd', '_notify-validate');

    // Verify with PayPal
    const paypalUrl = process.env.NODE_ENV === 'production'
      ? 'https://www.paypal.com/cgi-bin/webscr'
      : 'https://www.sandbox.paypal.com/cgi-bin/webscr';

    const verifyResponse = await fetch(paypalUrl, {
      method: 'POST',
      body: params.toString(),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const verifyResult = await verifyResponse.text();

    // Log IPN for debugging
    console.log('PayPal IPN received:', {
      verified: verifyResult === 'VERIFIED',
      payment_status: formData.get('payment_status'),
      txn_id: formData.get('txn_id'),
      custom: formData.get('custom'),
    });

    // Only process if verified by PayPal
    if (verifyResult === 'VERIFIED') {
      const paymentStatus = formData.get('payment_status');
      const submissionId = parseInt(formData.get('custom') as string || '0');
      const txnId = formData.get('txn_id');
      const amount = formData.get('mc_gross');

      if (paymentStatus === 'Completed' && submissionId) {
        // Update submission as paid
        await db
          .update(submissions)
          .set({
            isPaid: true,
            paymentIntentId: txnId as string,
            paymentAmount: parseFloat(amount as string) * 100, // Store in cents
            paymentStatus: 'completed',
            updatedAt: new Date(),
          })
          .where(eq(submissions.id, submissionId));

        console.log(`✅ Payment completed for submission ${submissionId}`);
      } else if (paymentStatus === 'Refunded' || paymentStatus === 'Reversed') {
        // Handle refunds/reversals
        await db
          .update(submissions)
          .set({
            paymentStatus: 'refunded',
            updatedAt: new Date(),
          })
          .where(eq(submissions.id, submissionId));

        console.log(`⚠️ Payment ${paymentStatus.toLowerCase()} for submission ${submissionId}`);
      }
    } else {
      console.error('❌ PayPal IPN verification failed');
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('PayPal IPN error:', error);
    // Still return 200 to prevent PayPal from retrying
    return NextResponse.json({ error: 'IPN handler failed', received: true });
  }
}
