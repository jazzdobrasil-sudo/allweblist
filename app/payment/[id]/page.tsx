'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PAYPAL_EMAIL, PREMIUM_LISTING_PRICE, PAYPAL_URL } from '@/lib/paypal';

export default function PaymentPage() {
  const params = useParams();
  const submissionId = params.id as string;
  const [submission, setSubmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubmission();
  }, []);

  const loadSubmission = async () => {
    try {
      const response = await fetch(`/api/submissions/${submissionId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setSubmission(data.submission);
      }
    } catch (error) {
      console.error('Error loading submission:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-xl text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  const returnUrl = `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/payment/success?submission=${submissionId}`;
  const cancelUrl = `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/payment/cancelled?submission=${submissionId}`;
  const notifyUrl = `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/api/payment/paypal-ipn`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Complete Your Premium Listing
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              You're almost done! Complete payment to activate your premium listing.
            </p>
          </div>

          {/* Submission Details */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Website:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {submission?.websiteTitle || 'Your Website'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Listing Type:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  Premium Featured
                </span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-600 pt-3 mt-3">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    ${PREMIUM_LISTING_PRICE}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Premium Features */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              What You Get:
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                ⭐ Featured Badge - Stand out from other listings
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                🏠 Homepage Visibility - Featured on main page
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                ⚡ Priority Placement - Top of category listings
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                🚀 Fast-Track Approval - Reviewed within 24 hours
              </li>
            </ul>
          </div>

          {/* PayPal Payment Form */}
          <form action={PAYPAL_URL} method="post" className="space-y-4">
            <input type="hidden" name="business" value={PAYPAL_EMAIL} />
            <input type="hidden" name="cmd" value="_xclick" />
            <input type="hidden" name="item_name" value="Premium Website Listing - AllWebList.org" />
            <input type="hidden" name="item_number" value={submissionId} />
            <input type="hidden" name="amount" value={PREMIUM_LISTING_PRICE.toString()} />
            <input type="hidden" name="currency_code" value="USD" />
            <input type="hidden" name="return" value={returnUrl} />
            <input type="hidden" name="cancel_return" value={cancelUrl} />
            <input type="hidden" name="notify_url" value={notifyUrl} />
            <input type="hidden" name="custom" value={submissionId} />
            
            <button
              type="submit"
              className="w-full bg-[#0070ba] hover:bg-[#005ea6] text-white font-semibold py-4 px-6 rounded-lg transition flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.067 8.478c.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 00-.794.68l-.04.22-.63 3.993-.028.15a.806.806 0 01-.795.68H7.72a.483.483 0 01-.477-.558L7.418 21l.84-5.32.038-.205a.805.805 0 01.794-.68h.5c3.238 0 5.774-1.314 6.514-5.12.256-1.313.192-2.447-.3-3.327a2.733 2.733 0 00-.427-.563c.943.085 1.77.308 2.44.691 1.01.578 1.643 1.49 1.85 2.702z"/>
                <path d="M11.066 8.478c.207-.997.907-1.435 1.907-1.435h4.67c.568 0 1.103.038 1.608.118.448.07.878.174 1.282.32.404.145.776.33 1.11.558.943.085 1.77.308 2.44.691 1.01.578 1.643 1.49 1.85 2.702.025.148.044.298.057.45.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 00-.794.68l-.04.22-.63 3.993-.028.15a.806.806 0 01-.795.68H7.72a.483.483 0 01-.477-.558l.84-5.32.038-.205a.805.805 0 01.794-.68h.5c3.238 0 5.774-1.314 6.514-5.12.256-1.313.192-2.447-.3-3.327z"/>
              </svg>
              Pay with PayPal - ${PREMIUM_LISTING_PRICE}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              🔒 Secure payment processing via PayPal
            </p>
            <a
              href={`/submit`}
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm mt-2 inline-block"
            >
              ← Back to submission form
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
