# 🧪 Local Database Testing Guide

## 🚀 Quick Start

### 1. Enable Local Database Mode
In your `.env.local` file, set:
```env
NEXT_PUBLIC_USE_LOCAL_DB=true
```

### 2. Start the Development Server
```bash
npm run dev
```

### 3. Access the Testing Interface
Go to: `http://localhost:3001/test-database`

## 🔧 Testing Options

### Option 1: Local Database Simulation (Current Setup)
- **What it does**: Uses localStorage with async operations to simulate a real database
- **Benefits**: No external dependencies, works offline, fast testing
- **Location**: `src/lib/localDatabase.ts`

### Option 2: Real Supabase Database
- **What it does**: Uses your actual Supabase database for testing
- **Benefits**: Tests real database operations, identical to production
- **Setup**: Set `NEXT_PUBLIC_USE_LOCAL_DB=false` in `.env.local`

### Option 3: Supabase Local Stack (Advanced)
- **What it does**: Runs a local Supabase instance with Docker
- **Benefits**: Full Supabase environment locally
- **Setup**: Requires Docker installation

## 📝 Testing Workflow

### 1. **Basic Testing**
```bash
# Enable local mode
NEXT_PUBLIC_USE_LOCAL_DB=true

# Start app
npm run dev

# Visit testing page
http://localhost:3001/test-database
```

### 2. **Test Operations**
- **Load Workouts**: Tests database connection and data retrieval
- **Create Test Workout**: Tests workout creation with exercises
- **Update Progress**: Tests set completion tracking
- **Delete Workout**: Tests workout deletion

### 3. **Development Tools**
- **Seed Mock Data**: Adds sample workouts for testing
- **Clear All Data**: Resets the database to empty state

## 🎯 What Each Test Does

### Create Test Workout
```typescript
// Creates a workout with:
- Unique ID
- Today's date
- Test exercise with 3 sets
- Progress tracking arrays
- Notes and duration
```

### Update Progress
```typescript
// Updates the first workout to:
- Mark all sets as completed
- Update completion status
- Sync with database
```

### Delete Workout
```typescript
// Deletes the first workout:
- Removes from database
- Refreshes the list
- Shows updated count
```

## 🔄 Switching Between Modes

### Local Mode (Testing)
```env
NEXT_PUBLIC_USE_LOCAL_DB=true
```
- Uses localStorage simulation
- No external dependencies
- Perfect for development

### Supabase Mode (Production)
```env
NEXT_PUBLIC_USE_LOCAL_DB=false
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```
- Uses real Supabase database
- Requires internet connection
- Production-ready

## 📊 Database Structure Testing

### Workouts Table
```sql
- id: UUID (primary key)
- date: Date
- name: String
- exercises: Related exercises
- duration: Number (minutes)
- notes: String
- isCompleted: Boolean
```

### Exercises Table
```sql
- id: UUID (primary key)
- workout_id: UUID (foreign key)
- name: String
- sets: Number
- reps: Number
- weight: Number (kg)
- completedSets: Boolean array
- notes: String
```

## 🚨 Common Issues & Solutions

### Issue: "Database connection failed"
**Solution**: Check environment variables or switch to local mode

### Issue: "No workouts found"
**Solution**: Use "Seed Mock Data" to add test workouts

### Issue: "Tests failing"
**Solution**: Clear all data and start fresh

### Issue: "Slow responses"
**Solution**: This is normal - local database simulates network delay

## 📱 Testing Mobile Features

### 1. **Responsive Design**
```bash
# Test on mobile viewport
Developer Tools → Device Mode → iPhone 15 Pro
```

### 2. **Touch Interactions**
- Test calendar week view on mobile
- Check workout progress tracking
- Verify form inputs work on touch

### 3. **Performance**
- Test loading states
- Check smooth animations
- Verify responsive layout

## 🔗 Testing URLs

- **Main App**: `http://localhost:3001`
- **Database Test**: `http://localhost:3001/test-database`
- **Login**: `http://localhost:3001/` (index page)

## 📈 Next Steps

1. **Test all CRUD operations**
2. **Verify mobile responsiveness**
3. **Test error handling**
4. **Switch to Supabase for production testing**
5. **Deploy and test in production**

Your local database testing setup is ready! 🎉
