import Link from 'next/link';
import { db, websites, categories } from '@/lib/db';
import { eq, desc, sql } from 'drizzle-orm';
import WebsiteCard from '@/components/WebsiteCard';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getCategoryBySlug(slug: string) {
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  
  return category;
}

async function getWebsitesByCategory(categoryId: number) {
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
    .where(eq(websites.categoryId, categoryId))
    .orderBy(desc(websites.qualityScore));
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await getCategoryBySlug(params.slug);
  
  if (!category) {
    notFound();
  }

  const websitesList = await getWebsitesByCategory(category.id);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AllWebList
            </Link>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition">
                Home
              </Link>
              <Link href="/browse" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition">
                Browse
              </Link>
              <Link href="/submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                Submit Website
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Header */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">{category.icon || '📁'}</div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              {category.description}
            </p>
          )}
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {websitesList.length} {websitesList.length === 1 ? 'website' : 'websites'}
          </p>
        </div>

        {/* Websites Grid */}
        {websitesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {websitesList.map((website) => (
              <WebsiteCard key={website.id} website={website} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No websites yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Be the first to submit a website in this category
            </p>
            <Link
              href="/submit"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition font-medium"
            >
              Submit Website
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
