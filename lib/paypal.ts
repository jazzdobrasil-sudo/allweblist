// PayPal Configuration
export const PAYPAL_EMAIL = 'jazzdobrasil@gmail.com';
export const PREMIUM_LISTING_PRICE = 4.99; // $4.99 in dollars

// PayPal URLs based on environment
export const PAYPAL_URL = process.env.NODE_ENV === 'production' 
  ? 'https://www.paypal.com/cgi-bin/webscr'
  : 'https://www.sandbox.paypal.com/cgi-bin/webscr';

// Generate PayPal form data for submission
export function generatePayPalFormData(params: {
  submissionId: string;
  email: string;
  returnUrl: string;
  cancelUrl: string;
}) {
  return {
    business: PAYPAL_EMAIL,
    cmd: '_xclick',
    item_name: 'Premium Website Listing - AllWebList.org',
    item_number: params.submissionId,
    amount: PREMIUM_LISTING_PRICE.toString(),
    currency_code: 'USD',
    return: params.returnUrl,
    cancel_return: params.cancelUrl,
    notify_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/payment/paypal-ipn`,
    custom: params.submissionId,
    payer_email: params.email,
  };
}
