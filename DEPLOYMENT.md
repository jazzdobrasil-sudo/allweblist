# Quick Deployment Guide for AllWebList

## 🚀 5-Minute Setup

### 1. Prerequisites
- GitHub account
- Vercel account
- Stripe account (for payments)

### 2. Deploy to Vercel

**Option A: One-Click Deploy (Recommended)**
1. Click: [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
2. Import your GitHub repository
3. Vercel will auto-detect Next.js

**Option B: Vercel CLI**
```bash
npm i -g vercel
vercel
```

### 3. Setup Database (2 minutes)

In Vercel Dashboard:
1. Go to **Storage** tab
2. Click **Create Database** → **Postgres**
3. Name it `allweblist-db`
4. Click **Create**
5. ✅ Database URLs auto-added to environment variables

### 4. Configure Environment Variables (3 minutes)

Go to **Settings → Environment Variables** and add:

**Required:**
```env
# Stripe (Get from stripe.com/dashboard)
STRIPE_SECRET_KEY=sk_test_... or sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=YourSecurePassword123!
JWT_SECRET=your-32-character-minimum-secret-key-here

# Site Info
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
NEXT_PUBLIC_SITE_NAME=AllWebList
```

**Optional:**
```env
AUTO_DISCOVERY_ENABLED=true
MAX_SITES_PER_DISCOVERY=50
```

### 5. Initialize Database (1 minute)

**Local Terminal:**
```bash
# Install Vercel CLI
npm i -g vercel

# Link project
vercel link

# Pull environment variables
vercel env pull .env.local

# Install dependencies
npm install

# Setup database
npx tsx scripts/setup-db.ts

# Seed initial data
npx tsx scripts/seed.ts
```

**Or use Vercel Dashboard:**
1. Go to project → Settings → Functions
2. Add a new serverless function trigger
3. Run setup script once

### 6. Setup Stripe Webhooks (2 minutes)

1. Go to [stripe.com/dashboard/webhooks](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. URL: `https://YOUR-DOMAIN/api/payment/webhook`
4. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy webhook secret to environment variables

### 7. Custom Domain (Optional)

In Vercel:
1. Settings → Domains
2. Add `allweblist.org`
3. Update DNS at your registrar:
   ```
   Type: A     Name: @    Value: 76.76.21.21
   Type: CNAME Name: www  Value: cname.vercel-dns.com
   ```

### 8. Test Your Deployment ✅

1. Visit `https://your-domain.vercel.app`
2. Login to admin: `https://your-domain.vercel.app/admin`
3. Click "Seed Discovery Queue"
4. Click "Run Auto-Discovery"
5. Submit a test website
6. ✅ Done!

## 🎯 Post-Deployment Checklist

- [ ] Site loads successfully
- [ ] Admin login works
- [ ] Database has categories
- [ ] Discovery system running
- [ ] Stripe test payment works
- [ ] Custom domain configured (if using)
- [ ] Webhooks receiving events
- [ ] Cron job scheduled (check Vercel logs)

## 🔧 Common Issues

### "Database connection failed"
- Check Vercel Postgres is created
- Verify environment variables are set
- Re-deploy after adding variables

### "Admin login not working"
- Verify `JWT_SECRET` is set (min 32 chars)
- Check `ADMIN_PASSWORD` is correct
- Clear browser localStorage

### "Stripe webhook errors"
- Verify webhook URL matches deployment
- Check `STRIPE_WEBHOOK_SECRET` is correct
- Test with Stripe CLI locally

### "Cron jobs not running"
- Check Vercel Pro plan (Cron requires Pro)
- Manually trigger from admin panel
- Check Vercel logs for errors

## 📞 Need Help?

1. Check main README.md for detailed docs
2. Review Vercel deployment logs
3. Check database connection in Vercel
4. Verify all environment variables

## 🎉 You're Live!

Your automated web directory is now running at:
- **Site:** https://your-domain.vercel.app
- **Admin:** https://your-domain.vercel.app/admin
- **API:** https://your-domain.vercel.app/api

**Default Login:**
- Username: `admin`
- Password: Your `ADMIN_PASSWORD`

**Next Steps:**
1. Customize branding and colors
2. Add more categories
3. Run automated discovery
4. Review and approve submissions
5. Start marketing your directory!
