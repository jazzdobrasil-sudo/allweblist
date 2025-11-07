'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    websites: 0,
    submissions: 0,
    categories: 0,
  });
  const [submissions, setSubmissions] = useState<any[]>([]);

  useEffect(() => {
    verifyAuth();
    loadStats();
    loadSubmissions();
  }, []);

  const verifyAuth = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin');
      return;
    }

    try {
      const response = await fetch('/api/auth/verify', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('adminToken');
        router.push('/admin');
      }
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const [websitesRes, categoriesRes, submissionsRes] = await Promise.all([
        fetch('/api/websites'),
        fetch('/api/categories'),
        fetch('/api/submissions', {
          headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        }),
      ]);

      const websitesData = await websitesRes.json();
      const categoriesData = await categoriesRes.json();
      const submissionsData = await submissionsRes.json();

      setStats({
        websites: websitesData.pagination?.total || 0,
        categories: categoriesData.categories?.length || 0,
        submissions: submissionsData.submissions?.filter((s: any) => s.status === 'pending').length || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadSubmissions = async () => {
    try {
      const response = await fetch('/api/submissions?status=pending', {
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });
      const data = await response.json();
      setSubmissions(data.submissions || []);
    } catch (error) {
      console.error('Error loading submissions:', error);
    }
  };

  const handleApprove = async (id: number) => {
    if (!confirm('Approve this submission?')) return;

    try {
      const response = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ status: 'approved' }),
      });

      if (response.ok) {
        alert('✅ Submission approved!');
        loadSubmissions();
        loadStats();
      } else {
        alert('❌ Failed to approve submission');
      }
    } catch (error) {
      alert('❌ Error approving submission');
    }
  };

  const handleReject = async (id: number) => {
    const reason = prompt('Reason for rejection (optional):');
    
    try {
      const response = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ status: 'rejected', reviewNotes: reason }),
      });

      if (response.ok) {
        alert('✅ Submission rejected');
        loadSubmissions();
        loadStats();
      } else {
        alert('❌ Failed to reject submission');
      }
    } catch (error) {
      alert('❌ Error rejecting submission');
    }
  };

  const runDiscovery = async () => {
    if (!confirm('Run automated web discovery? This will process pending URLs.')) return;

    try {
      const response = await fetch('/api/discovery/run', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });

      const data = await response.json();
      
      if (response.ok) {
        alert(`✅ Discovery completed!\nProcessed: ${data.stats.processed}\nAdded: ${data.stats.added}\nFailed: ${data.stats.failed}`);
        loadStats();
      } else {
        alert('❌ Discovery failed');
      }
    } catch (error) {
      alert('❌ Error running discovery');
    }
  };

  const seedDiscovery = async () => {
    if (!confirm('Seed discovery queue with initial URLs?')) return;

    try {
      const response = await fetch('/api/discovery/seed', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });

      const data = await response.json();
      
      if (response.ok) {
        alert(`✅ ${data.message}`);
      } else {
        alert('❌ Seeding failed');
      }
    } catch (error) {
      alert('❌ Error seeding queue');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-xl text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                AllWebList Admin
              </h1>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Welcome, {user?.username}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition">
                View Site
              </Link>
              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
              {stats.websites}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Total Websites</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
              {stats.submissions}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Pending Submissions</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
              {stats.categories}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Categories</div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={runDiscovery}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition font-medium"
            >
              🤖 Run Auto-Discovery
            </button>
            <button
              onClick={seedDiscovery}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition font-medium"
            >
              🌱 Seed Discovery Queue
            </button>
            <Link
              href="/browse"
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition font-medium"
            >
              📋 View All Websites
            </Link>
          </div>
        </div>

        {/* Pending Submissions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Pending Submissions ({submissions.length})
          </h2>
          
          {submissions.length > 0 ? (
            <div className="space-y-4">
              {submissions.map((submission) => (
                <div
                  key={submission.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {submission.websiteTitle}
                      </h3>
                      <a
                        href={submission.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                      >
                        {submission.websiteUrl}
                      </a>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        {submission.websiteDescription}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>Category: {submission.category?.name}</span>
                        <span>By: {submission.submitterEmail}</span>
                        {submission.isPaid && (
                          <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                            💰 Paid
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApprove(submission.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition text-sm"
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => handleReject(submission.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition text-sm"
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              No pending submissions
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
