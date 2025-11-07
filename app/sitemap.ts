import { MetadataRoute } from 'next';
import { db, websites, categories } from '@/lib/db';
import { eq } from 'drizzle-orm';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://allweblist.org';

  // Get all active websites
  const allWebsites = await db
    .select({ id: websites.id, updatedAt: websites.updatedAt })
    .from(websites)
    .where(eq(websites.isActive, true));

  // Get all active categories
  const allCategories = await db
    .select({ slug: categories.slug, updatedAt: categories.updatedAt })
    .from(categories)
    .where(eq(categories.isActive, true));

  const websiteUrls = allWebsites.map((website) => ({
    url: `${baseUrl}/website/${website.id}`,
    lastModified: website.updatedAt || new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const categoryUrls = allCategories.map((category) => ({
    url: `${baseUrl}/category/${category.slug}`,
    lastModified: category.updatedAt || new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/browse`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/submit`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...categoryUrls,
    ...websiteUrls,
  ];
}
