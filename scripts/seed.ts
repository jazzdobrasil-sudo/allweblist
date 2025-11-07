/**
 * Database Seed Script
 * Seeds the database with initial categories, admin user, and sample websites
 * 
 * Usage: npx tsx scripts/seed.ts
 */

import { runSeeds } from '../lib/db/seed';

console.log('🌱 Starting database seeding...\n');

runSeeds()
  .then(() => {
    console.log('\n✅ Database seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  });
