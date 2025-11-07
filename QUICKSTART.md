# 🚀 Quick Start Guide - AllWebList

Get your automated web directory live in **15 minutes**!

## ⚡ Super Fast Setup

### Step 1: Deploy to Vercel (2 min)

```bash
# Option A: Use Vercel Dashboard
1. Go to vercel.com
2. Click "New Project"
3. Import your GitHub repo
4. Click "Deploy"

# Option B: Use CLI
npm i -g vercel
vercel
```

### Step 2: Create Database (2 min)

In Vercel Dashboard:
1. Storage → Create Database → Postgres
2. Name: `allweblist-db`
3. Click Create
4. ✅ Done! (URLs auto-added)

### Step 3: Add Environment Variables (3 min)

In Vercel: **Settings → Environment Variables**

```env
# Stripe (from stripe.com/dashboard)
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ChangeThisPassword123!
JWT_SECRET=your-32-char-secret-key-min-length

# Site
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
NEXT_PUBLIC_SITE_NAME=AllWebList
```

**Click "Save"** and **re-deploy** your app!

### Step 4: Setup Database Tables (3 min)

```bash
# Install Vercel CLI
npm i -g vercel

# Link project
vercel link

# Pull env vars
vercel env pull .env.local

# Install deps
npm install

# Create tables
npx tsx scripts/setup-db.ts

# Add initial data
npx tsx scripts/seed.ts
```

### Step 5: Configure Stripe Webhook (2 min)

1. Go to [stripe.com/dashboard/webhooks](https://dashboard.stripe.com/webhooks)
2. Add endpoint: `https://YOUR-APP.vercel.app/api/payment/webhook`
3. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Copy webhook secret → Add to Vercel env vars
5. Re-deploy

### Step 6: Test Your Site (3 min)

1. Visit: `https://your-app.vercel.app`
2. Login to admin: `https://your-app.vercel.app/admin`
   - Username: `admin`
   - Password: Your `ADMIN_PASSWORD`
3. Click "🌱 Seed Discovery Queue"
4. Click "🤖 Run Auto-Discovery"
5. ✅ **Done!**

## 🎯 Verification Checklist

- [ ] Site loads successfully
- [ ] Homepage displays categories
- [ ] Admin login works
- [ ] Dashboard shows stats
- [ ] Discovery runs successfully
- [ ] Submission form works
- [ ] Payment flow works (test mode)

## 🔧 Quick Commands

```bash
# Development
npm run dev                 # Start dev server
npm run build              # Build for production
npm run type-check         # Check TypeScript

# Database
npm run db:setup           # Create tables
npm run db:seed            # Seed data
npm run db:studio          # Open Drizzle Studio

# Deployment
npm run deploy             # Deploy to Vercel
vercel env pull            # Pull env variables
```

## 📝 Default Credentials

**Admin Panel:** `https://your-app.vercel.app/admin`
- Username: `admin` (or your `ADMIN_USERNAME`)
- Password: Check your `ADMIN_PASSWORD` env var

**Test Payment:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date
- CVC: Any 3 digits

## 🎨 Next Steps

### 1. Customize Your Site (10 min)
- Edit colors in `tailwind.config.js`
- Update site name in environment variables
- Add your logo
- Customize homepage content

### 2. Add Content (15 min)
- Seed discovery queue with quality URLs
- Run automated discovery
- Add categories if needed
- Submit test websites

### 3. Setup Domain (10 min)
- Vercel → Settings → Domains
- Add `allweblist.org`
- Update DNS records
- Wait for propagation

### 4. Go Live! (5 min)
- Switch Stripe to live mode
- Update environment variables
- Final test
- Share with the world! 🎉

## 🆘 Common Issues

**"Database connection failed"**
```bash
# Solution: Re-create database in Vercel
1. Delete existing database
2. Create new one
3. Pull env vars again
4. Run setup script
```

**"Admin login not working"**
```bash
# Solution: Check JWT secret length
1. Must be minimum 32 characters
2. Generate new one: openssl rand -base64 32
3. Update in Vercel env vars
4. Re-deploy
```

**"Stripe webhook failing"**
```bash
# Solution: Verify webhook URL
1. Must match deployment URL exactly
2. Check webhook secret matches
3. Re-deploy after adding secret
4. Test with Stripe CLI locally
```

## 📞 Need Help?

1. **Check logs:** Vercel Dashboard → Deployments → Function Logs
2. **Verify env vars:** Settings → Environment Variables
3. **Test locally:** `npm run dev` and check console
4. **Read docs:** Check README.md for detailed info

## 🎉 Congratulations!

Your automated web directory is now live! 🚀

**Your URLs:**
- 🏠 Homepage: `https://your-app.vercel.app`
- 👤 Admin: `https://your-app.vercel.app/admin`
- 📝 Submit: `https://your-app.vercel.app/submit`
- 🔍 Browse: `https://your-app.vercel.app/browse`

**What's Happening Automatically:**
- ✅ Discovery runs every 6 hours
- ✅ New quality sites added automatically
- ✅ Metadata extracted and stored
- ✅ Quality scores calculated
- ✅ Categories auto-assigned
- ✅ Duplicates prevented

**Your Next Actions:**
1. Review pending submissions
2. Approve quality websites
3. Monitor discovery results
4. Customize branding
5. Market your directory

---

**Time to Live:** ~15 minutes ⏱️
**Difficulty:** Easy 🟢
**Maintenance:** Low 📉

Happy directory building! 🎯
