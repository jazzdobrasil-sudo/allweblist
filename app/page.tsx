import Link from 'next/link';
import { db, websites, categories } from '@/lib/db';
import { eq, desc, sql } from 'drizzle-orm';
import WebsiteCard from '@/components/WebsiteCard';
import CategoryGrid from '@/components/CategoryGrid';
import SearchBar from '@/components/SearchBar';

export const dynamic = 'force-dynamic';

async function getFeaturedWebsites() {
  return db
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
    .where(eq(websites.isFeatured, true))
    .orderBy(desc(websites.qualityScore))
    .limit(6);
}

async function getRecentWebsites() {
  return db
    .select({
      id: websites.id,
      title: websites.title,
      url: websites.url,
      description: websites.description,
      thumbnailUrl: websites.thumbnailUrl,
      faviconUrl: websites.faviconUrl,
      qualityScore: websites.qualityScore,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        icon: categories.icon,
      },
    })
    .from(websites)
    .leftJoin(categories, eq(websites.categoryId, categories.id))
    .where(eq(websites.isActive, true))
    .orderBy(desc(websites.createdAt))
    .limit(12);
}

async function getCategoriesWithCounts() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      icon: categories.icon,
      websiteCount: sql<number>`cast(count(${websites.id}) as int)`,
    })
    .from(categories)
    .leftJoin(websites, eq(categories.id, websites.categoryId))
    .where(eq(categories.isActive, true))
    .groupBy(categories.id)
    .orderBy(categories.order);
}

async function getStats() {
  const [stats] = await db.select({
    totalWebsites: sql<number>`cast(count(*) as int)`,
  }).from(websites).where(eq(websites.isActive, true));

  const [categoryCount] = await db.select({
    count: sql<number>`cast(count(*) as int)`,
  }).from(categories).where(eq(categories.isActive, true));

  return {
    websites: stats.totalWebsites,
    categories: categoryCount.count,
  };
}

export default async function HomePage() {
  const [featuredWebsites, recentWebsites, categoriesData, stats] = await Promise.all([
    getFeaturedWebsites(),
    getRecentWebsites(),
    getCategoriesWithCounts(),
    getStats(),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AllWebList
              </Link>
              <span className="hidden sm:inline-block text-sm text-gray-500 dark:text-gray-400">
                {stats.websites.toLocaleString()}+ websites
              </span>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/browse" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                Browse
              </Link>
              <Link href="/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition font-medium">
                Submit Website
              </Link>
              <Link href="/admin" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 text-sm transition">
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Discover the Best Websites on the Internet
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Explore our comprehensive, automatically-curated directory of quality websites across {stats.categories} categories
            </p>
            <SearchBar />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {stats.websites.toLocaleString()}+
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Websites Listed</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                {stats.categories}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Categories</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg">
              <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 mb-2">
                100%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Quality Checked</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg">
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">
                24/7
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Auto-Updated</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Websites */}
      {featuredWebsites.length > 0 && (
        <section className="py-16 bg-white dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                ⭐ Featured Websites
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredWebsites.map((website) => (
                <WebsiteCard key={website.id} website={website} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Browse by Category
            </h2>
            <Link href="/browse" className="text-blue-600 dark:text-blue-400 hover:underline">
              View all →
            </Link>
          </div>
          <CategoryGrid categories={categoriesData} />
        </div>
      </section>

      {/* Recent Websites */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Recently Added
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentWebsites.map((website) => (
              <WebsiteCard key={website.id} website={website} />
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/browse"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition font-medium"
            >
              Explore All Websites
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">AllWebList</h3>
              <p className="text-gray-400 text-sm">
                The most comprehensive, automated web directory. Discover quality websites across all categories.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Explore</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/browse" className="text-gray-400 hover:text-white transition">Browse All</Link></li>
                <li><Link href="/browse?featured=true" className="text-gray-400 hover:text-white transition">Featured</Link></li>
                <li><Link href="/browse?sort=popular" className="text-gray-400 hover:text-white transition">Popular</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Submit</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/submit" className="text-gray-400 hover:text-white transition">Submit Website</Link></li>
                <li><Link href="/submit?premium=true" className="text-gray-400 hover:text-white transition">Premium Listing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <p className="text-gray-400 text-sm">
                © {new Date().getFullYear()} AllWebList.org<br/>
                All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
