# 🧪 Local Database Testing Guide
## 👤 User Authentication System

### Features
- **Multi-user support**: Each user has their own workouts
- **Password-based authentication**: Secure login with email and password
- **User management**: Create, login, logout, and delete users
- **Session persistence**: Stays logged in between page refreshes

### Default Test Users
- **john@example.com** / **password123** - John Doe (has Push Day and Pull Day workouts)
- **jane@example.com** / **password456** - Jane Smith (has Leg Day workout)k Start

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
- **Features**: Multi-user support, authentication, workout isolation per user

### Option 2: Real Supabase Database
- **What it does**: Uses your actual Supabase database for testing
- **Benefits**: Tests real database operations, identical to production
- **Setup**: Set `NEXT_PUBLIC_USE_LOCAL_DB=false` in `.env.local`

### Option 3: Supabase Local Stack (Advanced)
- **What it does**: Runs a local Supabase instance with Docker
- **Benefits**: Full Supabase environment locally
- **Setup**: Requires Docker installation

## � User Authentication System

### Features
- **Multi-user support**: Each user has their own workouts
- **Simple email-based login**: No passwords required for testing
- **User management**: Create, login, logout, and delete users
- **Session persistence**: Stays logged in between page refreshes

### Default Test Users
- **john@example.com** - John Doe (has Push Day and Pull Day workouts)
- **jane@example.com** - Jane Smith (has Leg Day workout)

## �📝 Testing Workflow

### 1. **User Authentication Testing**
```bash
# Enable local mode
NEXT_PUBLIC_USE_LOCAL_DB=true

# Start app
npm run dev

# Visit testing page
http://localhost:3001/test-database
```

### 2. **User Management Operations**
- **Create New User**: Enter email, name, and password, click "Create User"
- **Login**: Enter existing user email and password, click "Login"
- **Logout**: Click "Logout" to clear session
- **Delete User**: Click "Delete" next to any user (removes all their workouts)

### 3. **Workout Testing (Per User)**
- **Load Workouts**: Tests database connection and data retrieval for current user
- **Create Test Workout**: Tests workout creation with exercises for current user
- **Update Progress**: Tests set completion tracking for current user's workouts
- **Delete Workout**: Tests workout deletion for current user

### 4. **Development Tools**
- **Seed Mock Data**: Adds sample users and workouts for testing
- **Clear All Data**: Resets the database to empty state (removes all users and workouts)

## 🎯 What Each Test Does

### User Management Tests
```typescript
// Create User:
- Generates unique user ID
- Stores user with encrypted password in localStorage
- Initializes empty workout array for user
- Updates user list

// Login:
- Finds user by email and verifies password
- Sets current user session
- Loads user's workouts
- Updates UI state

// Logout:
- Clears current user session
- Redirects to login if on dashboard
- Maintains user data in storage
```

### Workout Tests (User-Specific)
```typescript
// Create Test Workout:
- Creates workout with current user association
- Unique ID and today's date
- Test exercise with 3 sets
- Progress tracking arrays
- Notes and duration

// Update Progress:
- Updates first workout for current user
- Marks all sets as completed
- Updates completion status
- Syncs with user's workout data

// Delete Workout:
- Deletes workout from current user's data
- Refreshes user's workout list
- Shows updated count for user
```

## 🔄 Authentication Flow

### Application Flow
1. **Login Page** (`/`) - User enters email and password to login
2. **Dashboard** (`/dashboard`) - Protected route, redirects to login if not authenticated
3. **Auto-logout** - Redirects to login if no valid session

### Testing Interface Flow
1. **User Management Panel** - Create users, login/logout, manage users
2. **Workout Testing** - Test CRUD operations for the currently logged-in user
3. **Results Panel** - Shows test results and user actions

## 🔄 Switching Between Modes

### Local Mode (Testing)
```env
NEXT_PUBLIC_USE_LOCAL_DB=true
```
- Uses localStorage simulation
- Multi-user support with authentication
- No external dependencies
- Perfect for development and testing

### Supabase Mode (Production)
```env
NEXT_PUBLIC_USE_LOCAL_DB=false
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```
- Uses real Supabase database
- Requires internet connection
- Production-ready authentication
- Real user management

## 📊 Database Structure Testing

### Users Table
```sql
- id: UUID (primary key)
- email: String (unique)
- name: String
- password: String
- createdAt: ISO Date string
```

### Workouts Table (Per User)
```sql
- id: UUID (primary key)
- userId: UUID (foreign key to users)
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

### Issue: "Invalid email or password"
**Solution**: Check credentials or use existing test users (john@example.com/password123, jane@example.com/password456)

### Issue: "No workouts found"
**Solution**: Make sure you're logged in and use "Seed Mock Data" to add test workouts

### Issue: "Authentication failed"
**Solution**: Clear browser storage or use "Clear All Data" to reset

### Issue: "Tests failing"
**Solution**: Make sure a user is logged in with correct credentials before running workout tests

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
- Test user management interface

### 3. **Performance**
- Test loading states
- Check smooth animations
- Verify responsive layout
- Test user switching

## 🔗 Testing URLs

- **Main App**: `http://localhost:3001`
- **Database Test**: `http://localhost:3001/test-database`
- **Login**: `http://localhost:3001/` (index page)

## 📈 Authentication Testing Scenarios

### 1. **User Registration Flow**
1. Create new user in test interface with email, name, and password
2. Login with new user credentials
3. Verify empty workout list
4. Create test workout
5. Verify workout is isolated to user

### 2. **User Switching**
1. Login as john@example.com with password123
2. Note available workouts
3. Logout and login as jane@example.com with password456
4. Verify different workout set
5. Test workout operations don't interfere

### 3. **Session Persistence**
1. Login as any user with correct credentials
2. Navigate to dashboard
3. Refresh page
4. Verify user remains logged in
5. Test logout functionality

### 4. **Dashboard Protection**
1. Try accessing `/dashboard` without login
2. Verify redirect to login page
3. Login with valid credentials and verify dashboard access
4. Test logout from dashboard

### 5. **Password Security**
1. Try logging in with wrong password
2. Verify authentication fails
3. Try logging in with correct credentials
4. Verify successful authentication

## 📈 Next Steps

1. **Test user authentication flow**
2. **Create multiple users and test workout isolation**
3. **Test all CRUD operations per user**
4. **Verify mobile responsiveness**
5. **Test error handling**
6. **Switch to Supabase for production testing**
7. **Deploy and test in production**

Your local database testing setup with user authentication is ready! 🎉

## 🎯 Key Features Added

### ✅ User Authentication
- Password-based login system
- User creation and management
- Session persistence
- Protected dashboard route

### ✅ Multi-User Support
- Each user has isolated workouts
- Password-protected user accounts
- User-specific workout operations
- User management interface
- Test user switching

### ✅ Enhanced Testing Interface
- User management panel with password fields
- Current user status display
- User list with password display (for testing)
- User-specific workout testing
- Comprehensive test results

### ✅ Improved Development Experience
- Better error handling with password validation
- Clearer user feedback
- Secure authentication flow
- Enhanced local testing capabilities
