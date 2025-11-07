import { db, categories, websites, adminUsers } from './index';
import bcrypt from 'bcryptjs';

// Seed initial categories
export async function seedCategories() {
  const defaultCategories = [
    { name: 'Technology', slug: 'technology', description: 'Tech news, software, and digital innovations', icon: '💻', order: 1 },
    { name: 'Business', slug: 'business', description: 'Business resources, startups, and entrepreneurship', icon: '💼', order: 2 },
    { name: 'Education', slug: 'education', description: 'Learning resources, courses, and educational content', icon: '📚', order: 3 },
    { name: 'Entertainment', slug: 'entertainment', description: 'Movies, music, games, and entertainment', icon: '🎮', order: 4 },
    { name: 'Health', slug: 'health', description: 'Health, fitness, and wellness resources', icon: '🏥', order: 5 },
    { name: 'Finance', slug: 'finance', description: 'Personal finance, investing, and money management', icon: '💰', order: 6 },
    { name: 'Travel', slug: 'travel', description: 'Travel guides, destinations, and tourism', icon: '✈️', order: 7 },
    { name: 'Food', slug: 'food', description: 'Recipes, restaurants, and culinary content', icon: '🍔', order: 8 },
    { name: 'Shopping', slug: 'shopping', description: 'E-commerce, deals, and online stores', icon: '🛍️', order: 9 },
    { name: 'News', slug: 'news', description: 'Current events and news sources', icon: '📰', order: 10 },
    { name: 'Social Media', slug: 'social-media', description: 'Social networks and community platforms', icon: '📱', order: 11 },
    { name: 'Tools', slug: 'tools', description: 'Productivity tools and utilities', icon: '🔧', order: 12 },
    { name: 'Design', slug: 'design', description: 'Design resources, inspiration, and tools', icon: '🎨', order: 13 },
    { name: 'Sports', slug: 'sports', description: 'Sports news, scores, and athletic content', icon: '⚽', order: 14 },
    { name: 'Science', slug: 'science', description: 'Scientific research and discoveries', icon: '🔬', order: 15 },
  ];

  try {
    for (const category of defaultCategories) {
      await db.insert(categories).values(category).onConflictDoNothing();
    }
    console.log('✅ Categories seeded successfully');
  } catch (error) {
    console.error('Error seeding categories:', error);
  }
}

// Seed initial admin user
export async function seedAdminUser() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await db.insert(adminUsers).values({
      username,
      passwordHash,
      email: 'admin@allweblist.org',
      role: 'admin',
      isActive: true,
    }).onConflictDoNothing();
    console.log('✅ Admin user seeded successfully');
    console.log(`   Username: ${username}`);
    console.log(`   Password: ${password}`);
  } catch (error) {
    console.error('Error seeding admin user:', error);
  }
}

// Seed sample websites
export async function seedSampleWebsites() {
  const sampleWebsites = [
    {
      title: 'GitHub',
      url: 'https://github.com',
      description: 'Where the world builds software. Millions of developers collaborate to discover, share, and build better software.',
      categoryId: 1, // Technology
      thumbnailUrl: 'https://github.githubassets.com/images/modules/site/social-cards/github-social.png',
      hasHttps: true,
      qualityScore: 95,
      isPremium: false,
      isFeatured: true,
      isAutoDiscovered: false,
    },
    {
      title: 'Stack Overflow',
      url: 'https://stackoverflow.com',
      description: 'Stack Overflow is the largest, most trusted online community for developers to learn and share their knowledge.',
      categoryId: 1, // Technology
      thumbnailUrl: 'https://cdn.sstatic.net/Sites/stackoverflow/Img/apple-touch-icon@2.png',
      hasHttps: true,
      qualityScore: 92,
      isPremium: false,
      isFeatured: true,
      isAutoDiscovered: false,
    },
    {
      title: 'Medium',
      url: 'https://medium.com',
      description: 'Medium is an open platform where readers find dynamic thinking, and where expert and undiscovered voices can share their writing.',
      categoryId: 10, // News
      thumbnailUrl: 'https://miro.medium.com/max/1200/1*F0LADxTtsKOgmPa-_7iUEQ.jpeg',
      hasHttps: true,
      qualityScore: 88,
      isPremium: false,
      isFeatured: false,
      isAutoDiscovered: false,
    },
  ];

  try {
    for (const website of sampleWebsites) {
      await db.insert(websites).values(website).onConflictDoNothing();
    }
    console.log('✅ Sample websites seeded successfully');
  } catch (error) {
    console.error('Error seeding websites:', error);
  }
}

// Run all seeds
export async function runSeeds() {
  console.log('🌱 Starting database seeding...');
  await seedCategories();
  await seedAdminUser();
  await seedSampleWebsites();
  console.log('🌱 Database seeding completed!');
}
