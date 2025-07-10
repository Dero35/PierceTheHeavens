# 🚀 Deployment Guide for Pierce The Heavens

## � **SECURITY FIRST: Test Interface Protection**

**IMPORTANT**: Before deploying, ensure the test database interface is secured!

### Production Environment Setup
Create `.env.production` or configure environment variables:
```env
# Database Configuration
NEXT_PUBLIC_USE_LOCAL_DB=false
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key

# Security: NEVER set this to true in production
NEXT_PUBLIC_ENABLE_TESTING=false
```

**Note**: The `/test-database` page is automatically disabled in production builds unless explicitly enabled.

## �📋 Prerequisites
- Node.js 18+ installed
- Git repository (GitHub recommended)
- Supabase account
- Vercel account (free tier perfect for 3-5 users)

## 🇵🇱 **Recommended Hosting for Poland**

For 3-5 users in Poland, **Vercel** is the optimal choice:
- ✅ **FREE** for your usage level
- ✅ **European CDN** with Poland-optimized performance  
- ✅ **Zero configuration** for Next.js
- ✅ **Automatic deployments** from GitHub
- ✅ **Built-in SSL** and domain management

## 🗄️ Database Setup (Supabase)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Choose region closest to Poland (Frankfurt/EU-Central)
4. Wait for project setup to complete

### 2. Set Up Database Schema
1. Go to SQL Editor in Supabase Dashboard
2. Copy and paste the contents of `database_schema.sql`
3. Run the script to create tables and policies

### 3. Get Database Credentials
1. Go to Settings → API
2. Copy your `Project URL` and `anon/public key`
3. Update `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Test Database Connection
```bash
npm run dev
```
- Check if app loads without errors
- Try creating a workout to test database connection

## 🇵🇱 **STEP-BY-STEP: Deploy to Netlify (Best for Poland) 🏆**

### **Why Netlify for Poland:**
- ✅ **FREE** with no region restrictions
- ✅ **European CDN** with excellent Poland performance
- ✅ **Static site generation** perfect for Next.js
- ✅ **No serverless function limits** on free plan

#### Step 1: Build for Static Export
Add to your `next.config.js`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;
```

#### Step 2: Build Static Version
```bash
npm run build
```

#### Step 3: Deploy to Netlify
**Method A: Drag & Drop (Easiest)**
1. Go to [netlify.com](https://netlify.com)
2. Drag your `out` folder to deploy area
3. Your site is live instantly!

**Method B: GitHub Integration**
1. Push to GitHub first
2. Connect Netlify to your repo
3. Set build command: `npm run build`
4. Set publish directory: `out`

#### Step 4: Environment Variables
In Netlify Dashboard → Site Settings → Environment Variables:
```env
NEXT_PUBLIC_USE_LOCAL_DB=false
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
NEXT_PUBLIC_ENABLE_TESTING=false
```

## 🚀 **Alternative: Railway (EU Servers) 🥈**

### **Perfect for Poland with Database Included:**

#### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
```

#### Step 2: Login and Deploy
```bash
railway login
railway init
railway up
```

#### Step 3: Set Environment Variables
```bash
railway variables set NEXT_PUBLIC_USE_LOCAL_DB=false
railway variables set NEXT_PUBLIC_SUPABASE_URL=your_url
railway variables set NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
railway variables set NEXT_PUBLIC_ENABLE_TESTING=false
```

#### Step 4: Choose EU Region
- Railway will ask for region preference
- Choose **Europe** for best Poland performance

## 🔧 **Fix Vercel (If You Prefer) 💸**

If you really want Vercel, here are the options:

### **Option 1: Single Region Deployment**
Deploy only to US region (free but slower for Poland):
```bash
vercel --prod --regions iad1
```

### **Option 2: Upgrade to Pro** 
- Cost: $20/month per team member
- Benefit: Multiple regions including EU
- Probably overkill for 3-5 users

## 🔧 Alternative Polish Hosting Options

### Option 1: home.pl
- Traditional Polish hosting
- Supports Node.js apps
- Good for EU/Polish users

### Option 2: OVH Poland
- European data centers
- Good performance in Poland
- Supports static site hosting

### Option 3: Cyber_Folks
- Polish hosting provider
- Local support
- Good for Polish businesses

## 📊 Performance Optimization for Poland

### 1. Vercel Edge Locations
- Automatically uses Frankfurt edge
- 20-30ms latency to Poland
- Best performance option

### 2. Supabase Region
- Choose EU-Central (Frankfurt)
- Closest to Poland
- Better database performance

### 3. CDN Configuration
- Vercel automatically handles CDN
- Static assets cached globally
- Fast loading in Poland

## 🔐 Security Setup

### 1. Environment Variables
- Never commit `.env.local` to git
- Use Vercel environment variables for production
- Keep database credentials secure

### 2. Database Security
- RLS (Row Level Security) enabled
- Users can only access their own data
- Secure API endpoints

### 3. Authentication (Future Enhancement)
- Add Supabase Auth for user management
- Implement proper login/logout
- Secure user sessions

## 🚀 Deployment Commands

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Deploy to Vercel
vercel --prod

# Or deploy with custom settings
vercel --prod --regions fra1,cdg1
```

## 📝 Post-Deployment Checklist

- [ ] Database connection working
- [ ] Workout creation/editing works
- [ ] Calendar displays correctly
- [ ] Mobile responsiveness tested
- [ ] Performance tested from Poland
- [ ] Environment variables set correctly
- [ ] Domain configured (if using custom domain)
- [ ] SSL certificate active
- [ ] Error monitoring set up

## 🔗 Useful Links

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Regions](https://vercel.com/docs/concepts/edge-network/regions)

## 📞 Support

If you encounter any issues:
1. Check Vercel deployment logs
2. Check Supabase logs
3. Verify environment variables
4. Test database connection
5. Check network connectivity from Poland

Your workout tracker will be live and accessible from Poland with optimal performance! 🏋️‍♂️🇵🇱
