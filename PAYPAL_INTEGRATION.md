# PayPal Integration Guide

## Overview

AllWebList uses **PayPal** for processing premium listing payments. This is a simple, secure integration that doesn't require API keys or complex setup.

## Payment Details

- **Payment Processor:** PayPal
- **PayPal Email:** jazzdobrasil@gmail.com
- **Premium Listing Price:** $4.99 USD
- **Payment Method:** PayPal form submission (Buy Now button)

## How It Works

### For Users

1. User submits website via submission form
2. User checks "Make this a Premium Listing ($4.99)"
3. User is redirected to payment page
4. User clicks "Pay with PayPal" button
5. User is redirected to PayPal to complete payment
6. After payment, user is redirected back to success page
7. Submission is automatically marked as paid

### For Admins

1. PayPal sends Instant Payment Notification (IPN) to your server
2. Server verifies IPN with PayPal
3. If verified and payment completed, submission is marked as paid
4. Admin reviews and approves premium submissions
5. Premium features are activated (featured badge, priority placement)

## Setup Instructions

### 1. No API Keys Required

Unlike Stripe, PayPal integration via form submission doesn't require:
- ❌ API keys
- ❌ Webhook secrets
- ❌ SDK installation
- ❌ Complex configuration

### 2. Environment Variables

The only configuration needed is in your `.env.local`:

```env
# Application URL (for return/cancel URLs)
NEXT_PUBLIC_SITE_URL="https://allweblist.org"
```

### 3. PayPal IPN Setup

To receive payment notifications automatically:

1. **Login to PayPal** (jazzdobrasil@gmail.com)
2. Go to **Account Settings** → **Notifications**
3. Click **Instant Payment Notifications**
4. Click **Update**
5. Set IPN URL to: `https://allweblist.org/api/payment/paypal-ipn`
6. Enable IPN

**Note:** IPN is optional. If not configured, you'll need to manually verify payments in your PayPal account and mark submissions as paid in the admin dashboard.

## Testing

### Using PayPal Sandbox

For testing in development:

1. Create a PayPal Sandbox account: https://developer.paypal.com
2. Create test buyer and seller accounts
3. Update `lib/paypal.ts` to use sandbox URL:
   ```typescript
   export const PAYPAL_URL = 'https://www.sandbox.paypal.com/cgi-bin/webscr';
   ```
4. Test payments with sandbox accounts

### Testing in Production

1. Use real PayPal account with small amounts
2. Complete test transaction
3. Verify IPN notification received
4. Check submission marked as paid
5. Refund test payment if needed

## Payment Flow Diagram

```
User Submits Form
       ↓
[Check Premium?]
       ↓ Yes
Payment Page (/payment/[id])
       ↓
[PayPal Form Submission]
       ↓
PayPal Website
       ↓
User Completes Payment
       ↓
[PayPal sends IPN] ──→ Server (/api/payment/paypal-ipn)
       ↓                     ↓
Success Page            Update Database
(/payment/success)      (mark as paid)
       ↓
Admin Reviews
       ↓
Approve/Activate
```

## API Endpoints

### POST /api/payment/paypal-ipn

Receives PayPal IPN notifications and processes them.

**Request:** FormData from PayPal
**Response:** `{ received: true }`

**Process:**
1. Receives IPN from PayPal
2. Verifies IPN authenticity with PayPal
3. If verified and payment completed:
   - Marks submission as paid
   - Updates payment status
   - Logs transaction ID

### POST /api/submissions/[id]/mark-paid

Manually marks a submission as paid (fallback if IPN fails).

**Request:** Empty POST
**Response:** `{ success: true }`

## Premium Features

When a submission is paid:

✅ `isPaid = true`
✅ `paymentStatus = 'completed'`
✅ `paymentIntentId = PayPal transaction ID`
✅ `paymentAmount = 499` (in cents)

After admin approval:

✅ `isFeatured = true` (featured badge)
✅ `isPremium = true` (premium status)
✅ Homepage visibility
✅ Priority placement in category

## Troubleshooting

### Payment Not Marked as Paid

**Possible causes:**
1. IPN not configured in PayPal
2. IPN URL incorrect
3. Server not accessible to PayPal
4. IPN verification failed

**Solution:**
- Check PayPal IPN settings
- Verify IPN URL: `https://allweblist.org/api/payment/paypal-ipn`
- Check server logs for IPN errors
- Manually mark as paid via: `/api/submissions/[id]/mark-paid`

### User Not Redirected After Payment

**Possible causes:**
1. Return URL not set correctly
2. PayPal auto-return not enabled

**Solution:**
- Verify return URL in payment form
- Enable Auto Return in PayPal settings
- Set return URL to: `https://allweblist.org/payment/success`

### IPN Verification Failed

**Possible causes:**
1. Using sandbox URL in production
2. Using production URL in sandbox
3. PayPal server issues

**Solution:**
- Check `PAYPAL_URL` matches environment
- Verify with PayPal IPN simulator
- Check PayPal status page

## Manual Payment Verification

If IPN fails, you can manually verify payments:

1. **Login to PayPal Dashboard**
2. **Check Recent Transactions**
3. **Find transaction with submission ID**
4. **Verify payment completed**
5. **Mark submission as paid:**
   ```bash
   curl -X POST https://allweblist.org/api/submissions/[ID]/mark-paid
   ```

## Security

### PayPal Security Features

✅ **IPN Verification:** All IPNs verified with PayPal
✅ **Secure Payment:** PayPal handles all payment data
✅ **No Stored Credentials:** No credit card data on your server
✅ **Transaction IDs:** Each payment has unique ID
✅ **Refund Protection:** PayPal dispute resolution

### Best Practices

1. **Always verify IPN** with PayPal before processing
2. **Log all transactions** for audit trail
3. **Check payment amount** matches expected price
4. **Verify PayPal email** matches your account
5. **Handle duplicate IPNs** (use transaction ID)

## Customization

### Change Price

Edit `lib/paypal.ts`:

```typescript
export const PREMIUM_LISTING_PRICE = 4.99; // Change to your price
```

### Change PayPal Email

Edit `lib/paypal.ts`:

```typescript
export const PAYPAL_EMAIL = 'your-email@example.com';
```

### Change Payment Description

Edit `app/payment/[id]/page.tsx`:

```typescript
<input type="hidden" name="item_name" value="Your Custom Description" />
```

## Monitoring

### Check Payment Status

**Admin Dashboard:**
- Pending submissions show payment status
- Filter by `isPaid = true`
- View payment transaction IDs

**Database Query:**
```sql
SELECT id, website_title, is_paid, payment_status, payment_intent_id
FROM submissions
WHERE is_paid = true
ORDER BY created_at DESC;
```

### PayPal Transaction History

1. Login to PayPal
2. Go to Activity → All Transactions
3. Filter by date/amount
4. View transaction details
5. Match with submission IDs

## Advantages Over Stripe

✅ **No API Keys** - Simpler setup
✅ **No Monthly Fees** - Only transaction fees
✅ **Familiar to Users** - 400M+ PayPal users
✅ **International** - Supports 200+ countries
✅ **No PCI Compliance** - PayPal handles it
✅ **Simple Integration** - Just HTML forms

## Transaction Fees

**PayPal Fees (US):**
- 2.9% + $0.30 per transaction
- For $4.99 payment: $0.44 fee
- Net received: $4.55

## Support

### PayPal Support
- Help Center: https://www.paypal.com/us/smarthelp/home
- Phone: 1-888-221-1161
- Developer: https://developer.paypal.com/support/

### Your Integration
- Check server logs for IPN errors
- Test with PayPal IPN Simulator
- Review PayPal transaction history
- Contact PayPal support if issues persist

---

## Quick Reference

**Payment URL:** PayPal form submission
**IPN URL:** `/api/payment/paypal-ipn`
**Success URL:** `/payment/success`
**Cancel URL:** `/payment/cancelled`
**Price:** $4.99
**Email:** jazzdobrasil@gmail.com
**Currency:** USD

---

**Your PayPal integration is ready to accept premium listing payments! 💰**
