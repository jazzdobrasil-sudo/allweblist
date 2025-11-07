/**
 * Database Setup Script
 * Run this after deploying to create tables and seed initial data
 * 
 * Usage: npx tsx scripts/setup-db.ts
 */

import { sql } from '@vercel/postgres';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function setupDatabase() {
  console.log('🗄️  Setting up database...\n');

  try {
    // Create tables
    console.log('Creating categories table...');
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        icon VARCHAR(50),
        parent_id INTEGER,
        "order" INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;

    console.log('Creating websites table...');
    await sql`
      CREATE TABLE IF NOT EXISTS websites (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        url TEXT NOT NULL UNIQUE,
        description TEXT,
        category_id INTEGER NOT NULL REFERENCES categories(id),
        thumbnail_url TEXT,
        favicon_url TEXT,
        tags JSONB DEFAULT '[]',
        quality_score INTEGER DEFAULT 50,
        page_speed INTEGER,
        has_https BOOLEAN DEFAULT false,
        mobile_responsive BOOLEAN,
        view_count INTEGER DEFAULT 0,
        click_count INTEGER DEFAULT 0,
        last_checked TIMESTAMP,
        is_active BOOLEAN DEFAULT true,
        is_broken BOOLEAN DEFAULT false,
        is_premium BOOLEAN DEFAULT false,
        is_featured BOOLEAN DEFAULT false,
        premium_until TIMESTAMP,
        is_auto_discovered BOOLEAN DEFAULT false,
        submitted_by VARCHAR(255),
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        approved_at TIMESTAMP
      );
    `;

    console.log('Creating submissions table...');
    await sql`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        website_url TEXT NOT NULL,
        website_title VARCHAR(200) NOT NULL,
        website_description TEXT,
        category_id INTEGER NOT NULL,
        submitter_name VARCHAR(100),
        submitter_email VARCHAR(255) NOT NULL,
        is_paid BOOLEAN DEFAULT false,
        payment_intent_id VARCHAR(255),
        payment_amount INTEGER,
        payment_status VARCHAR(50),
        status VARCHAR(50) DEFAULT 'pending',
        reviewed_by VARCHAR(100),
        review_notes TEXT,
        reviewed_at TIMESTAMP,
        website_id INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;

    console.log('Creating discovery_queue table...');
    await sql`
      CREATE TABLE IF NOT EXISTS discovery_queue (
        id SERIAL PRIMARY KEY,
        source_url TEXT NOT NULL,
        found_url TEXT NOT NULL UNIQUE,
        status VARCHAR(50) DEFAULT 'pending',
        priority INTEGER DEFAULT 5,
        attempts INTEGER DEFAULT 0,
        last_attempt TIMESTAMP,
        error_message TEXT,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        processed_at TIMESTAMP
      );
    `;

    console.log('Creating admin_users table...');
    await sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        email VARCHAR(255),
        role VARCHAR(50) DEFAULT 'admin',
        is_active BOOLEAN DEFAULT true,
        last_login TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;

    console.log('Creating activity_log table...');
    await sql`
      CREATE TABLE IF NOT EXISTS activity_log (
        id SERIAL PRIMARY KEY,
        event_type VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id INTEGER,
        details JSONB,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;

    // Create indexes
    console.log('Creating indexes...');
    await sql`CREATE INDEX IF NOT EXISTS idx_category_slug ON categories(slug);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_website_url ON websites(url);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_website_category ON websites(category_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_website_featured ON websites(is_featured);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_website_quality ON websites(quality_score);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_submission_status ON submissions(status);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_submission_email ON submissions(submitter_email);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_discovery_status ON discovery_queue(status);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_discovery_url ON discovery_queue(found_url);`;

    console.log('\n✅ Database tables created successfully!\n');
    console.log('📝 Next steps:');
    console.log('   1. Run: npm run db:seed (to seed initial data)');
    console.log('   2. Or use the admin panel to add categories and websites manually\n');

  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

setupDatabase();
