'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const submissionId = searchParams.get('submission');

  useEffect(() => {
    // Update submission as paid
    if (submissionId) {
      updateSubmissionStatus();
    }
  }, [submissionId]);

  const updateSubmissionStatus = async () => {
    try {
      await fetch(`/api/submissions/${submissionId}/mark-paid`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Error updating submission:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Payment Successful! 🎉
        </h1>

        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Thank you for your premium listing payment. Your website has been submitted and will be reviewed within 24 hours.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            What happens next?
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
              <span>Our team will review your submission within 24 hours</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
              <span>Once approved, your listing will be featured on the homepage</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
              <span>You'll receive priority placement in your category</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
              <span>Your website will get a premium featured badge</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <Link
            href="/"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition"
          >
            Back to Homepage
          </Link>
          <Link
            href="/browse"
            className="block w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium py-3 rounded-lg transition"
          >
            Browse Directory
          </Link>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
          Submission ID: {submissionId}
        </p>
      </div>
    </div>
  );
}
