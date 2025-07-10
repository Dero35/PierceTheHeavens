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

### Issue: "Cancel button not working in workout form"
**Solution**: Fixed - Cancel button now properly returns to calendar view

### Issue: "Mobile device stuck loading page"
**Common causes and solutions**:

#### **1. Firewall Blocking Connection**
**Exact Windows Firewall Steps:**

**Method A: Allow Node.js Through Firewall (Recommended)**
1. **Windows Settings** → **Privacy & Security** → **Windows Security**
2. **Firewall & network protection** → **Allow an app through firewall**
3. **Click "Change Settings"** (requires admin)
4. **Click "Allow another app..."**
5. **Browse** → Navigate to: `C:\Program Files\nodejs\node.exe`
6. **Add** → Check both **Private** and **Public** boxes
7. **OK** to save

**Method B: Allow Specific Port 3001**
1. **Windows Settings** → **Privacy & Security** → **Windows Security**
2. **Firewall & network protection** → **Advanced settings**
3. **Inbound Rules** → **New Rule...**
4. **Rule Type**: **Port** → **Next**
5. **Protocol**: **TCP** → **Specific local ports**: **3001** → **Next**
6. **Action**: **Allow the connection** → **Next**
7. **Profile**: Check **Domain, Private, Public** → **Next**
8. **Name**: `Next.js Dev Server` → **Finish**

**Method C: Quick Test - Temporarily Disable (NOT RECOMMENDED for daily use)**
1. **Windows Settings** → **Privacy & Security** → **Windows Security**
2. **Firewall & network protection**
3. **Turn off** Windows Defender Firewall for **Private network**
4. **Test your iPhone connection**
5. **IMPORTANT: Turn firewall back ON after testing**

**Method D: PowerShell Command (Advanced)**
```powershell
# Run PowerShell as Administrator
New-NetFirewallRule -DisplayName "Next.js Dev Server" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow
```

#### **2. Network Discovery Issues**
```bash
# Enable network discovery on Windows
1. Control Panel → Network and Sharing Center
2. Change advanced sharing settings
3. Turn on network discovery
4. Turn on file and printer sharing
```

#### **3. Alternative IP Address**
```bash
# Try finding your IP differently:
ipconfig /all
# Look for "Wireless LAN adapter Wi-Fi" IPv4 Address
# Example: 192.168.1.100, 10.0.0.50, etc.
```

#### **4. Try Different Ports**
```bash
# Start server on different port
npx next dev -H 0.0.0.0 -p 3002
# Then try: http://YOUR_IP_ADDRESS:3002
```

#### **5. Use PC's Computer Name**
```bash
# Find computer name
hostname
# Try: http://YOUR-PC-NAME:3001
# Try: http://YOUR-PC-NAME.local:3001
```

#### **6. Disable Windows Firewall (Temporarily)**
```bash
# ONLY for testing - re-enable after!
Windows Settings → Privacy & Security → Windows Security
→ Firewall & network protection → Turn off (temporarily)
```

#### **7. Check if Server is Actually Running**
```bash
# In browser on PC, verify these work:
http://localhost:3001          ✓ Should work
http://YOUR_IP_ADDRESS:3001    ✓ Should work from PC too
```

#### **8. Alternative Testing Method - ngrok**
```bash
# Install ngrok (creates public tunnel)
npm install -g ngrok

# In another terminal, after starting your app:
ngrok http 3001

# Use the ngrok URL on your phone (works from anywhere)
```

## 📱 Testing Mobile Features

### **iPhone 15 Pro Chrome Testing Setup**

> **Note**: Replace `YOUR_IP_ADDRESS` in all examples below with your actual PC's IP address from the `ipconfig` command.

#### **Step 1: Start Server for Mobile Access**
```bash
# Use the correct Next.js command for external access
npx next dev -H 0.0.0.0 -p 3001
```

#### **Step 2: Find Your PC's IP Address**
```bash
# Windows Command
ipconfig
# Look for: IPv4 Address under "Wireless LAN adapter Wi-Fi"
# Example IP: 192.168.1.100 (yours will be different)
```

#### **Step 3: Test Connection from PC First**
```bash
# Verify these URLs work in your PC browser:
http://localhost:3001                ✓ Local access
http://YOUR_IP_ADDRESS:3001          ✓ Network access (replace with your IP)
```

#### **Step 4: iPhone Chrome Access**
```
URL to try on iPhone Chrome:
http://YOUR_IP_ADDRESS:3001

Testing Interface:
http://YOUR_IP_ADDRESS:3001/test-database
```

### **Troubleshooting iPhone Loading Issues**

#### **Quick Fixes to Try:**
1. **Check WiFi**: Both devices on same network
2. **Clear Chrome cache**: Settings → Privacy → Clear browsing data
3. **Try Safari**: Sometimes Chrome has issues, Safari might work
4. **Restart Chrome**: Close and reopen the app
5. **Check Firewall**: Windows might be blocking the connection

#### **Alternative URLs to Try:**
```bash
# Get computer name
hostname

# Try these formats:
http://YOUR-COMPUTER-NAME:3001
http://YOUR-COMPUTER-NAME.local:3001
```

#### **If Still Not Working - Use ngrok (Recommended)**
```bash
# Install ngrok for public tunnel
npm install -g ngrok

# Start your app normally
npx next dev -H 0.0.0.0 -p 3001

# In new terminal, create tunnel
ngrok http 3001

# Use the ngrok URL on iPhone (works from anywhere)
# Example: https://abc123.ngrok.io
```

### **Mobile Testing Checklist for iPhone 15 Pro**
- ✅ **Login form** - Test email/password with iOS keyboard
- ✅ **Calendar navigation** - Swipe gestures and touch controls
- ✅ **Workout creation** - Form inputs and mobile-friendly dropdowns
- ✅ **Exercise tracking** - Touch targets for set completion
- ✅ **User management** - Create/login/logout on mobile
- ✅ **Responsive layout** - Check all screens adapt to iPhone screen
- ✅ **Touch targets** - Ensure buttons are large enough for fingers
- ✅ **Performance** - Smooth animations and quick responses

### **Responsive Design Testing**
```bash
# Also test on desktop with mobile viewport
Developer Tools → Device Mode → iPhone 15 Pro
```

## 🔗 Testing URLs

### **PC Testing (Local)**
- **Main App**: `http://localhost:3001`
- **Database Test**: `http://localhost:3001/test-database`
- **Login**: `http://localhost:3001/` (index page)

### **Mobile Testing (Same WiFi Network)**
- **Main App**: `http://YOUR_IP_ADDRESS:3001`
- **Database Test**: `http://YOUR_IP_ADDRESS:3001/test-database`
- **Login**: `http://YOUR_IP_ADDRESS:3001/`

### **Current Server Status**
```bash
# Server should show:
✓ Ready in XXXms
- Local:        http://localhost:3001
- Network:      http://0.0.0.0:3001
```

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
