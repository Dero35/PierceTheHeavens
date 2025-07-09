# 🚀 Deployment Guide for Pierce The Heavens

## 📋 Prerequisites
- Node.js 18+ installed
- Git repository
- Supabase account
- Vercel account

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

## 🇵🇱 Hosting Setup (Vercel - Poland Optimized)

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Login to Vercel
```bash
vercel login
```

### 3. Deploy
```bash
vercel --prod
```

### 4. Configure Environment Variables
In Vercel Dashboard:
1. Go to your project
2. Settings → Environment Variables
3. Add:
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key

### 5. Set Up Custom Domain (Optional)
- Add your custom domain in Vercel Dashboard
- Update DNS records as instructed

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
