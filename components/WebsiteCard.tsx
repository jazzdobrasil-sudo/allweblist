'use client';

import Link from 'next/link';
import Image from 'next/image';

interface Website {
  id: number;
  title: string;
  url: string;
  description: string | null;
  thumbnailUrl: string | null;
  faviconUrl: string | null;
  qualityScore: number | null;
  isFeatured?: boolean | null;
  category?: {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
  } | null;
}

export default function WebsiteCard({ website }: { website: Website }) {
  const handleClick = async () => {
    // Track click
    try {
      await fetch(`/api/websites/${website.id}/click`, { method: 'POST' });
    } catch (error) {
      console.error('Failed to track click:', error);
    }
  };

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-700">
      {/* Thumbnail */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 overflow-hidden">
        {website.thumbnailUrl ? (
          <Image
            src={website.thumbnailUrl}
            alt={website.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl">🌐</div>
          </div>
        )}
        {website.isFeatured && (
          <div className="absolute top-3 right-3 bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
            ⭐ Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          {website.faviconUrl && (
            <Image
              src={website.faviconUrl}
              alt=""
              width={24}
              height={24}
              className="rounded"
              unoptimized
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
              {website.title}
            </h3>
            {website.category && (
              <Link
                href={`/category/${website.category.slug}`}
                className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                <span>{website.category.icon}</span>
                <span>{website.category.name}</span>
              </Link>
            )}
          </div>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
          {website.description || 'No description available'}
        </p>

        <div className="flex items-center justify-between">
          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm transition"
          >
            Visit Website
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          {website.qualityScore && (
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-500 dark:text-gray-400">Quality:</span>
              <div className="flex items-center gap-1">
                <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-400 to-blue-500 transition-all"
                    style={{ width: `${website.qualityScore}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {website.qualityScore}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
