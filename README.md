# AllWebList - Automated Web Directory

A fully automated, self-filling web directory built with Next.js 14, TypeScript, and PostgreSQL. Features automated web discovery, manual paid submissions, and a comprehensive admin dashboard.

## 🌟 Features

### Core Features
- ✅ **Automated Web Discovery** - Self-filling directory that discovers and adds quality websites automatically
- 💳 **Paid Submissions** - Stripe integration for premium listings with featured placement
- 📊 **Admin Dashboard** - Comprehensive management interface with authentication
- 🔍 **Advanced Search** - Filter and search websites by category, quality, popularity
- 📱 **Responsive Design** - Modern, mobile-friendly UI with dark mode support
- 🚀 **SEO Optimized** - Dynamic sitemap, RSS feed, and meta tags
- 📈 **Analytics** - Track views, clicks, and engagement metrics

### Automation Features
- Scheduled web discovery (every 6 hours via Vercel Cron)
- Automatic metadata extraction (title, description, screenshots)
- Quality scoring system
- Duplicate detection
- Automatic categorization
- Broken link checking

### Manual Submission System
- Free standard listings
- Premium listings ($4.99) with featured placement via PayPal
- Stripe payment integration
- Email notifications
- Admin review and approval workflow

## 🏗️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL (Vercel Postgres)
- **ORM:** Drizzle ORM
- **Payment:** Stripe
- **Styling:** Tailwind CSS
- **Deployment:** Vercel
- **Authentication:** JWT with bcryptjs

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18.17.0 or higher
- A Vercel account
- A GitHub account
- A Stripe account (for payment features)
- PostgreSQL database (Vercel Postgres recommended)

## 🚀 Deployment Instructions

### Step 1: Clone and Setup Repository

1. **Create a new GitHub repository** for your project
2. **Push this code to your repository:**

```bash
git init
git add .
git commit -m "Initial commit: AllWebList automated directory"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 2: Setup Vercel Project

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Configure project settings:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./
   - **Build Command:** `npm run build`
   - **Output Directory:** .next

### Step 3: Setup Vercel Postgres Database

1. In your Vercel project dashboard, go to **Storage** tab
2. Click **"Create Database"**
3. Select **"Postgres"**
4. Choose a database name (e.g., `allweblist-db`)
5. Select region closest to your users
6. Click **"Create"**
7. Vercel will automatically add database environment variables to your project

### Step 4: Setup Stripe

1. Go to [stripe.com](https://stripe.com) and create an account
2. Get your API keys from Dashboard → Developers → API keys
3. Create a webhook endpoint:
   - URL: `https://YOUR_DOMAIN/api/payment/webhook`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the webhook secret

### Step 5: Configure Environment Variables

In your Vercel project dashboard, go to **Settings → Environment Variables** and add:

```env
# Database (Auto-added by Vercel Postgres)
POSTGRES_URL=postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb
POSTGRES_PRISMA_URL=postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb?pgbouncer=true&connect_timeout=15
POSTGRES_URL_NO_SSL=postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb
POSTGRES_URL_NON_POOLING=postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb
POSTGRES_USER=default
POSTGRES_HOST=xxxxx.postgres.vercel-storage.com
POSTGRES_PASSWORD=xxxxx
POSTGRES_DATABASE=verceldb

# Stripe
STRIPE_SECRET_KEY=sk_live_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Admin Authentication
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password-here
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# Application
NEXT_PUBLIC_SITE_URL=https://allweblist.org
NEXT_PUBLIC_SITE_NAME=AllWebList
NEXT_PUBLIC_SITE_DESCRIPTION=Comprehensive directory of quality websites

# Automation
AUTO_DISCOVERY_ENABLED=true
DISCOVERY_INTERVAL_HOURS=6
MAX_SITES_PER_DISCOVERY=50
```

### Step 6: Initialize Database

1. **Install Vercel CLI** (if not already installed):
```bash
npm i -g vercel
```

2. **Link your project:**
```bash
vercel link
```

3. **Pull environment variables:**
```bash
vercel env pull .env.local
```

4. **Install dependencies:**
```bash
npm install
```

5. **Create database tables:**
```bash
npx tsx scripts/setup-db.ts
```

6. **Seed initial data:**
```bash
npx tsx scripts/seed.ts
```

### Step 7: Deploy

1. **Push to GitHub** (triggers automatic deployment):
```bash
git add .
git commit -m "Configure environment and database"
git push
```

2. **Or deploy manually:**
```bash
vercel --prod
```

3. **Wait for deployment** to complete (usually 2-3 minutes)

### Step 8: Setup Custom Domain

1. In Vercel dashboard, go to **Settings → Domains**
2. Add your domain: `allweblist.org`
3. Follow DNS configuration instructions
4. Add these DNS records at your domain registrar:
   - Type: `A`, Name: `@`, Value: `76.76.21.21`
   - Type: `CNAME`, Name: `www`, Value: `cname.vercel-dns.com`
5. Wait for DNS propagation (can take up to 48 hours)

### Step 9: Configure GitHub Actions (Optional)

1. In your GitHub repository, go to **Settings → Secrets and variables → Actions**
2. Add these secrets:
   - `VERCEL_TOKEN` - Get from Vercel → Account Settings → Tokens
   - `VERCEL_ORG_ID` - Get from Vercel project settings
   - `VERCEL_PROJECT_ID` - Get from Vercel project settings

### Step 10: Initial Setup

1. **Access admin panel:** `https://allweblist.org/admin`
2. **Login with credentials:**
   - Username: `admin` (or what you set in env)
   - Password: Your `ADMIN_PASSWORD`
3. **Seed discovery queue:** Click "🌱 Seed Discovery Queue"
4. **Run initial discovery:** Click "🤖 Run Auto-Discovery"
5. **Review and approve** submissions in the dashboard

## 🎯 Post-Deployment Configuration

### Enable Automated Discovery

The system will automatically run discovery every 6 hours via Vercel Cron Jobs. To manually trigger:

1. Go to admin dashboard
2. Click "🤖 Run Auto-Discovery"
3. System will process pending URLs and add high-quality sites

### Create Admin Password Hash

To create a secure password hash for `ADMIN_PASSWORD_HASH`:

```bash
node -e "console.log(require('bcryptjs').hashSync('your-password', 10))"
```

### Test Stripe Integration

1. Use Stripe test mode keys initially
2. Test submission with test card: `4242 4242 4242 4242`
3. Verify webhook receives events
4. Switch to live keys when ready

## 📖 Usage Guide

### Admin Dashboard Features

- **Websites Management** - View, edit, delete websites
- **Submissions Review** - Approve/reject manual submissions
- **Automated Discovery** - Run and monitor web discovery
- **Categories Management** - Add/edit categories
- **Analytics** - View site statistics

### API Endpoints

#### Public Endpoints
- `GET /api/categories` - List all categories
- `GET /api/websites` - List websites (with filtering)
- `GET /api/websites/:id` - Get website details
- `POST /api/submissions` - Submit website
- `POST /api/websites/:id/click` - Track click

#### Admin Endpoints (Require Authentication)
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify token
- `GET /api/submissions` - List submissions
- `PUT /api/submissions/:id` - Update submission
- `POST /api/discovery/run` - Run discovery
- `POST /api/discovery/seed` - Seed queue

### Automated Discovery System

The discovery system:
1. Processes URLs from discovery queue
2. Scrapes website metadata
3. Calculates quality score
4. Auto-categorizes based on content
5. Adds high-quality sites (score > 60)
6. Checks for duplicates
7. Updates every 6 hours

### Quality Scoring

Websites are scored 0-100 based on:
- HTTPS enabled (+10 points)
- Descriptive content (+10 points)
- Thumbnail image (+10 points)
- Favicon present (+5 points)
- Meta keywords (+5 points)
- Quality title (+10 points)
- Base score: 50 points

## 🛠️ Development

### Local Development

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Run development server
npm run dev

# Open http://localhost:3000
```

### Database Management

```bash
# Push schema changes
npm run db:push

# Open Drizzle Studio
npm run db:studio

# Create migration
npx drizzle-kit generate:pg

# Run custom seed
npx tsx scripts/seed.ts
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## 📁 Project Structure

```
allweblist/
├── app/                      # Next.js App Router
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication
│   │   ├── categories/     # Categories CRUD
│   │   ├── websites/       # Websites CRUD
│   │   ├── submissions/    # Submissions management
│   │   ├── discovery/      # Auto-discovery
│   │   └── payment/        # Stripe integration
│   ├── admin/              # Admin dashboard
│   ├── browse/             # Browse websites
│   ├── category/           # Category pages
│   ├── submit/             # Submission form
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Homepage
│   ├── sitemap.ts          # Dynamic sitemap
│   ├── robots.ts           # Robots.txt
│   └── rss.xml/            # RSS feed
├── components/             # React components
│   ├── WebsiteCard.tsx
│   ├── CategoryGrid.tsx
│   ├── SearchBar.tsx
│   └── SubmitForm.tsx
├── lib/                    # Utility libraries
│   ├── db/                # Database
│   │   ├── schema.ts     # Drizzle schema
│   │   ├── index.ts      # DB instance
│   │   └── seed.ts       # Seed data
│   ├── auth.ts           # Authentication
│   ├── scraper.ts        # Web scraping
│   ├── stripe.ts         # Payment
│   └── utils.ts          # Utilities
├── scripts/               # Setup scripts
│   ├── setup-db.ts       # DB initialization
│   └── seed.ts           # Data seeding
├── .github/workflows/     # GitHub Actions
│   └── deploy.yml        # Auto-deployment
├── public/               # Static files
├── drizzle.config.ts     # Drizzle configuration
├── next.config.js        # Next.js config
├── tailwind.config.js    # Tailwind config
├── tsconfig.json         # TypeScript config
├── package.json          # Dependencies
├── vercel.json           # Vercel config
└── README.md            # This file
```

## 🔒 Security Considerations

- JWT tokens expire after 7 days
- Passwords hashed with bcrypt (10 rounds)
- Admin routes protected with authentication
- Stripe webhooks verified with signature
- Environment variables secured in Vercel
- SQL injection prevented with parameterized queries
- XSS protection with React's built-in escaping

## 🚨 Troubleshooting

### Database Connection Issues
- Verify `POSTGRES_URL` is correct
- Check Vercel Postgres is active
- Ensure tables are created (`setup-db.ts`)

### Stripe Webhook Failures
- Verify webhook URL is correct
- Check `STRIPE_WEBHOOK_SECRET` matches
- Test with Stripe CLI locally

### Discovery Not Running
- Check Vercel Cron Jobs are enabled
- Verify `AUTO_DISCOVERY_ENABLED=true`
- Run manually from admin dashboard

### Admin Login Issues
- Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Check `JWT_SECRET` is set (min 32 chars)
- Clear browser localStorage

## 📈 Performance Optimization

- Static generation for homepage
- Dynamic rendering for filtered pages
- Image optimization with Next.js Image
- Database query optimization with indexes
- API route caching where appropriate
- Lazy loading for images
- Code splitting with Next.js

## 🔄 Maintenance

### Regular Tasks
- Review pending submissions weekly
- Run manual discovery as needed
- Monitor database size
- Check for broken links monthly
- Update categories when needed
- Review quality scores

### Database Cleanup
```sql
-- Remove old failed discovery attempts
DELETE FROM discovery_queue WHERE status = 'failed' AND created_at < NOW() - INTERVAL '30 days';

-- Archive old activity logs
DELETE FROM activity_log WHERE created_at < NOW() - INTERVAL '90 days';
```

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Vercel deployment logs
3. Check database connection in Vercel dashboard
4. Verify all environment variables are set

## 📄 License

This project is private and proprietary. All rights reserved.

## 🎉 Success Checklist

- [ ] Repository created and code pushed to GitHub
- [ ] Vercel project created and linked
- [ ] Vercel Postgres database created
- [ ] All environment variables configured
- [ ] Database tables created
- [ ] Initial data seeded
- [ ] Custom domain configured
- [ ] Stripe webhooks setup
- [ ] Admin account created
- [ ] Discovery queue seeded
- [ ] First discovery run successful
- [ ] Test submission completed
- [ ] Payment flow tested

## 🚀 Next Steps After Deployment

1. **Brand Customization**
   - Update logo and colors
   - Customize homepage content
   - Add your brand identity

2. **Content Strategy**
   - Seed more discovery URLs
   - Manually add high-quality sites
   - Create category descriptions

3. **Marketing**
   - Submit to search engines
   - Create social media presence
   - Start content marketing

4. **Monitoring**
   - Setup error tracking (e.g., Sentry)
   - Add analytics (e.g., Google Analytics)
   - Monitor server metrics

5. **Features**
   - Add user accounts
   - Implement ratings/reviews
   - Add advanced filters
   - Create mobile app

---

**Congratulations! 🎉** Your automated web directory is now live at `https://allweblist.org`

Default admin credentials:
- Username: `admin`
- Password: Check your `ADMIN_PASSWORD` environment variable
