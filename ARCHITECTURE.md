# AllWebList - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER LAYER                          │
│  (Browser / Mobile / API Clients)                           │
└─────────────────────────────────────────────────────────────┘
                           ↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                    VERCEL EDGE NETWORK                      │
│  (CDN, SSL, DDoS Protection, Global Distribution)           │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                   NEXT.JS 14 APP ROUTER                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  PUBLIC PAGES         │    ADMIN DASHBOARD          │   │
│  │  - Homepage           │    - Login                  │   │
│  │  - Browse/Search      │    - Submissions Review     │   │
│  │  - Categories         │    - Discovery Management   │   │
│  │  - Submit Form        │    - Website Management     │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  API ROUTES                                         │   │
│  │  - /api/websites/*    (Public)                      │   │
│  │  - /api/categories/*  (Public)                      │   │
│  │  - /api/submissions/* (Public + Protected)          │   │
│  │  - /api/auth/*        (Protected)                   │   │
│  │  - /api/discovery/*   (Protected)                   │   │
│  │  - /api/payment/*     (Stripe Integration)          │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                     ↓              ↓              ↓
        ┌────────────────┐  ┌──────────────┐  ┌──────────────┐
        │  PostgreSQL    │  │   Stripe     │  │  Vercel Cron │
        │  (Vercel)      │  │   API        │  │  Jobs        │
        │  - Websites    │  │  - Payments  │  │  - Discovery │
        │  - Categories  │  │  - Webhooks  │  │    (6 hours) │
        │  - Submissions │  └──────────────┘  └──────────────┘
        │  - Users       │
        │  - Queue       │
        └────────────────┘
```

## 📦 Component Architecture

### Frontend (React/Next.js)

```
components/
├── WebsiteCard.tsx       - Display website info
├── CategoryGrid.tsx      - Category grid layout
├── SearchBar.tsx         - Search functionality
└── SubmitForm.tsx        - Submission form with payment

app/
├── page.tsx             - Homepage (SSR)
├── browse/page.tsx      - Browse listings (Dynamic)
├── category/[slug]/     - Category pages (Dynamic)
├── submit/page.tsx      - Submit form (SSR)
└── admin/
    ├── page.tsx         - Login (Client)
    └── dashboard/       - Admin panel (Client)
```

### Backend (API Routes)

```
app/api/
├── auth/
│   ├── login/route.ts   - JWT authentication
│   └── verify/route.ts  - Token verification
├── websites/
│   ├── route.ts         - List/create websites
│   └── [id]/
│       ├── route.ts     - Get/update/delete
│       └── click/       - Track clicks
├── categories/
│   └── route.ts         - List/create categories
├── submissions/
│   ├── route.ts         - List/create submissions
│   └── [id]/route.ts    - Update/delete
├── discovery/
│   ├── run/route.ts     - Execute discovery
│   └── seed/route.ts    - Seed queue
└── payment/
    ├── create-intent/   - Create payment
    └── webhook/         - Stripe webhooks
```

### Database (PostgreSQL/Drizzle)

```
lib/db/
├── schema.ts            - Drizzle schema definitions
├── index.ts             - DB instance
└── seed.ts              - Seed data

Tables:
├── categories           - Website categories
├── websites             - Main listings
├── submissions          - Manual submissions
├── discovery_queue      - Auto-discovery URLs
├── admin_users          - Admin accounts
└── activity_log         - System activity
```

## 🔄 Data Flow

### 1. Website Discovery Flow

```
Vercel Cron (6 hours)
    ↓
POST /api/discovery/run
    ↓
Fetch pending URLs from discovery_queue
    ↓
For each URL:
    - Scrape metadata
    - Calculate quality score
    - Check duplicates
    - Auto-categorize
    - Add to websites (if quality > 60)
    ↓
Update queue status
```

### 2. Manual Submission Flow

```
User → Submit Form
    ↓
POST /api/submissions
    ↓
Validate data
    ↓
Check duplicates
    ↓
If Premium:
    - Create Stripe payment
    - Redirect to payment
    - Handle webhook
    ↓
Store submission (status: pending)
    ↓
Admin reviews → Approve/Reject
    ↓
If approved:
    - Scrape metadata
    - Create website entry
    - Mark submission complete
```

### 3. Authentication Flow

```
Admin → Login Form
    ↓
POST /api/auth/login
    ↓
Verify credentials (bcrypt)
    ↓
Generate JWT token
    ↓
Return token to client
    ↓
Store in localStorage
    ↓
Include in Authorization header
    ↓
Server verifies JWT on protected routes
```

## 🔐 Security Architecture

### Authentication
- JWT tokens (7-day expiry)
- bcrypt password hashing (10 rounds)
- HTTP-only cookies option
- Token verification middleware

### Authorization
- Role-based access (admin role)
- Protected API routes
- Admin-only operations
- Public read access

### Data Protection
- Parameterized queries (SQL injection prevention)
- Input validation (Zod schemas)
- Output sanitization
- CORS configuration
- Rate limiting ready

### Payment Security
- Stripe SDK
- Webhook signature verification
- Secure environment variables
- No sensitive data stored

## 📊 Database Schema

### Relationships

```
categories (1) ──→ (N) websites
categories (1) ──→ (N) submissions

submissions (1) ──→ (0-1) websites
    (after approval)

admin_users (independent)
discovery_queue (independent)
activity_log (independent)
```

### Indexes

```sql
-- Performance indexes
CREATE INDEX idx_category_slug ON categories(slug);
CREATE INDEX idx_website_url ON websites(url);
CREATE INDEX idx_website_category ON websites(category_id);
CREATE INDEX idx_website_featured ON websites(is_featured);
CREATE INDEX idx_website_quality ON websites(quality_score);
CREATE INDEX idx_submission_status ON submissions(status);
CREATE INDEX idx_discovery_status ON discovery_queue(status);
```

## 🚀 Deployment Architecture

### Vercel Platform

```
GitHub Repository
    ↓ (Push to main)
Vercel Automatic Build
    ↓
Build Next.js App
    ↓
Deploy to Edge Network
    ↓
Update Environment
    ↓
Run Cron Jobs
```

### Environment Layers

1. **Development** (`localhost:3000`)
   - Local PostgreSQL or Vercel Postgres
   - Stripe test mode
   - Hot reload

2. **Preview** (PR deployments)
   - Separate database
   - Stripe test mode
   - Full feature testing

3. **Production** (`allweblist.org`)
   - Production database
   - Stripe live mode
   - Cron jobs active

## 🔧 Technology Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** React Hooks
- **Forms:** react-hook-form + Zod

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Next.js API Routes
- **Authentication:** JWT + bcryptjs
- **Validation:** Zod schemas

### Database
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Migrations:** Drizzle Kit
- **Hosting:** Vercel Postgres

### External Services
- **Payment:** Stripe
- **Hosting:** Vercel
- **CDN:** Vercel Edge Network
- **Cron:** Vercel Cron Jobs

### Development Tools
- **Type Checking:** TypeScript
- **Linting:** ESLint
- **Formatting:** Prettier (optional)
- **Version Control:** Git
- **CI/CD:** GitHub Actions + Vercel

## 📈 Scalability Considerations

### Horizontal Scaling
- Serverless functions (auto-scale)
- Database connection pooling
- Stateless API design
- CDN for static assets

### Performance Optimization
- Database indexes
- Query optimization
- Image optimization (Next.js)
- Code splitting
- Lazy loading
- Edge caching

### Monitoring
- Vercel Analytics
- Database metrics
- Error tracking ready
- Custom logging

## 🔄 Cron Jobs

```javascript
// vercel.json
{
  "crons": [
    {
      "path": "/api/discovery/run",
      "schedule": "0 */6 * * *"  // Every 6 hours
    }
  ]
}
```

## 🎯 API Design Principles

1. **RESTful** - Standard HTTP methods
2. **Consistent** - Uniform response format
3. **Validated** - Input validation on all endpoints
4. **Documented** - Clear error messages
5. **Secure** - Authentication where needed
6. **Efficient** - Optimized queries

## 📝 Response Format

```typescript
// Success
{
  success: true,
  data: { ... },
  pagination: { ... }  // if applicable
}

// Error
{
  success: false,
  error: "Error message"
}
```

## 🏁 Summary

This architecture provides:
- ✅ Scalable serverless infrastructure
- ✅ Automated content discovery
- ✅ Secure payment processing
- ✅ Fast global delivery
- ✅ Easy maintenance
- ✅ Cost-effective operation
- ✅ Production-ready deployment
