import Link from 'next/link';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  websiteCount: number;
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/category/${category.slug}`}
          className="group bg-white dark:bg-gray-800 rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400"
        >
          <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
            {category.icon || '📁'}
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
            {category.name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {category.websiteCount} {category.websiteCount === 1 ? 'site' : 'sites'}
          </p>
        </Link>
      ))}
    </div>
  );
}
