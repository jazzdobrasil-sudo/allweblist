import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, index } from 'drizzle-orm/pg-core';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

// Categories table
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  description: text('description'),
  icon: varchar('icon', { length: 50 }),
  parentId: integer('parent_id'),
  order: integer('order').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  slugIdx: index('category_slug_idx').on(table.slug),
}));

// Websites table
export const websites = pgTable('websites', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  url: text('url').notNull().unique(),
  description: text('description'),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  thumbnailUrl: text('thumbnail_url'),
  faviconUrl: text('favicon_url'),
  tags: jsonb('tags').$type<string[]>().default([]),
  
  // Quality metrics
  qualityScore: integer('quality_score').default(50),
  pageSpeed: integer('page_speed'),
  hasHttps: boolean('has_https').default(false),
  mobileResponsive: boolean('mobile_responsive'),
  
  // Engagement metrics
  viewCount: integer('view_count').default(0),
  clickCount: integer('click_count').default(0),
  lastChecked: timestamp('last_checked'),
  isActive: boolean('is_active').default(true),
  isBroken: boolean('is_broken').default(false),
  
  // Premium features
  isPremium: boolean('is_premium').default(false),
  isFeatured: boolean('is_featured').default(false),
  premiumUntil: timestamp('premium_until'),
  
  // Auto-discovery or manual
  isAutoDiscovered: boolean('is_auto_discovered').default(false),
  submittedBy: varchar('submitted_by', { length: 255 }),
  
  // Metadata
  metadata: jsonb('metadata').$type<{
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    keywords?: string[];
    language?: string;
    author?: string;
  }>(),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  approvedAt: timestamp('approved_at'),
}, (table) => ({
  urlIdx: index('website_url_idx').on(table.url),
  categoryIdx: index('website_category_idx').on(table.categoryId),
  featuredIdx: index('website_featured_idx').on(table.isFeatured),
  qualityIdx: index('website_quality_idx').on(table.qualityScore),
}));

// Submissions table (for manual paid submissions)
export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  websiteUrl: text('website_url').notNull(),
  websiteTitle: varchar('website_title', { length: 200 }).notNull(),
  websiteDescription: text('website_description'),
  categoryId: integer('category_id').notNull(),
  
  // Submitter information
  submitterName: varchar('submitter_name', { length: 100 }),
  submitterEmail: varchar('submitter_email', { length: 255 }).notNull(),
  
  // Payment information
  isPaid: boolean('is_paid').default(false),
  paymentIntentId: varchar('payment_intent_id', { length: 255 }),
  paymentAmount: integer('payment_amount'),
  paymentStatus: varchar('payment_status', { length: 50 }),
  
  // Review status
  status: varchar('status', { length: 50 }).default('pending'), // pending, approved, rejected
  reviewedBy: varchar('reviewed_by', { length: 100 }),
  reviewNotes: text('review_notes'),
  reviewedAt: timestamp('reviewed_at'),
  
  // Link to created website if approved
  websiteId: integer('website_id'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  statusIdx: index('submission_status_idx').on(table.status),
  emailIdx: index('submission_email_idx').on(table.submitterEmail),
}));

// Discovery queue (for automated web discovery)
export const discoveryQueue = pgTable('discovery_queue', {
  id: serial('id').primaryKey(),
  sourceUrl: text('source_url').notNull(),
  foundUrl: text('found_url').notNull().unique(),
  status: varchar('status', { length: 50 }).default('pending'), // pending, processing, completed, failed, duplicate
  priority: integer('priority').default(5),
  attempts: integer('attempts').default(0),
  lastAttempt: timestamp('last_attempt'),
  errorMessage: text('error_message'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
  processedAt: timestamp('processed_at'),
}, (table) => ({
  statusIdx: index('discovery_status_idx').on(table.status),
  urlIdx: index('discovery_url_idx').on(table.foundUrl),
}));

// Admin users
export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  email: varchar('email', { length: 255 }),
  role: varchar('role', { length: 50 }).default('admin'),
  isActive: boolean('is_active').default(true),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Analytics/Activity log
export const activityLog = pgTable('activity_log', {
  id: serial('id').primaryKey(),
  eventType: varchar('event_type', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }),
  entityId: integer('entity_id'),
  details: jsonb('details'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  typeIdx: index('activity_type_idx').on(table.eventType),
  entityIdx: index('activity_entity_idx').on(table.entityType, table.entityId),
}));

// Type exports
export type Category = InferSelectModel<typeof categories>;
export type NewCategory = InferInsertModel<typeof categories>;

export type Website = InferSelectModel<typeof websites>;
export type NewWebsite = InferInsertModel<typeof websites>;

export type Submission = InferSelectModel<typeof submissions>;
export type NewSubmission = InferInsertModel<typeof submissions>;

export type DiscoveryQueueItem = InferSelectModel<typeof discoveryQueue>;
export type NewDiscoveryQueueItem = InferInsertModel<typeof discoveryQueue>;

export type AdminUser = InferSelectModel<typeof adminUsers>;
export type NewAdminUser = InferInsertModel<typeof adminUsers>;

export type ActivityLogEntry = InferSelectModel<typeof activityLog>;
export type NewActivityLogEntry = InferInsertModel<typeof activityLog>;
