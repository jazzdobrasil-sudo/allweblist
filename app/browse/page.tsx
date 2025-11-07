import Link from 'next/link';
import { db, websites, categories } from '@/lib/db';
import { eq, desc, asc, ilike, and, or, sql } from 'drizzle-orm';
import WebsiteCard from '@/components/WebsiteCard';

export const dynamic = 'force-dynamic';

interface SearchParams {
  page?: string;
  search?: string;
  categoryId?: string;
  featured?: string;
  sort?: string;
}

async function getWebsites(params: SearchParams) {
  const page = parseInt(params.page || '1');
  const limit = 24;
  const offset = (page - 1) * limit;
  
  const conditions = [eq(websites.isActive, true)];
  
  if (params.categoryId) {
    conditions.push(eq(websites.categoryId, parseInt(params.categoryId)));
  }
  
  if (params.search) {
    conditions.push(
      or(
        ilike(websites.title, `%${params.search}%`),
        ilike(websites.description, `%${params.search}%`)
      )!
    );
  }
  
  if (params.featured === 'true') {
    conditions.push(eq(websites.isFeatured, true));
  }
  
  let orderBy;
  switch (params.sort) {
    case 'popular':
      orderBy = desc(websites.clickCount);
      break;
    case 'quality':
      orderBy = desc(websites.qualityScore);
      break;
    default:
      orderBy = desc(websites.createdAt);
  }
  
  const results = await db
    .select({
      id: websites.id,
      title: websites.title,
      url: websites.url,
      description: websites.description,
      thumbnailUrl: websites.thumbnailUrl,
      faviconUrl: websites.faviconUrl,
      qualityScore: websites.qualityScore,
      isFeatured: websites.isFeatured,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        icon: categories.icon,
      },
    })
    .from(websites)
    .leftJoin(categories, eq(websites.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);
  
  const [{ count }] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(websites)
    .where(and(...conditions));
  
  return {
    websites: results,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
}

async function getCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(categories.order);
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [{ websites: websitesList, pagination }, categoriesList] = await Promise.all([
    getWebsites(searchParams),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AllWebList
            </Link>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition">
                Home
              </Link>
              <Link href="/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                Submit Website
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md sticky top-24">
              <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Filters</h3>
              
              {/* Sort Options */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort by
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  value={searchParams.sort || 'recent'}
                  onChange={(e) => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('sort', e.target.value);
                    window.location.href = url.toString();
                  }}
                >
                  <option value="recent">Recently Added</option>
                  <option value="popular">Most Popular</option>
                  <option value="quality">Highest Quality</option>
                </select>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Categories
                </label>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  <Link
                    href="/browse"
                    className={`block px-3 py-2 rounded-lg text-sm transition ${
                      !searchParams.categoryId
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-medium'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    All Categories
                  </Link>
                  {categoriesList.map((category) => (
                    <Link
                      key={category.id}
                      href={`/browse?categoryId=${category.id}`}
                      className={`block px-3 py-2 rounded-lg text-sm transition ${
                        searchParams.categoryId === category.id.toString()
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {category.icon} {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {searchParams.search ? `Search results for "${searchParams.search}"` : 'Browse All Websites'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Showing {pagination.total} {pagination.total === 1 ? 'website' : 'websites'}
              </p>
            </div>

            {/* Websites Grid */}
            {websitesList.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {websitesList.map((website) => (
                    <WebsiteCard key={website.id} website={website} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center gap-2">
                    {pagination.page > 1 && (
                      <Link
                        href={`/browse?page=${pagination.page - 1}${searchParams.search ? `&search=${searchParams.search}` : ''}`}
                        className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      >
                        Previous
                      </Link>
                    )}
                    <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    {pagination.page < pagination.totalPages && (
                      <Link
                        href={`/browse?page=${pagination.page + 1}${searchParams.search ? `&search=${searchParams.search}` : ''}`}
                        className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      >
                        Next
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No websites found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
