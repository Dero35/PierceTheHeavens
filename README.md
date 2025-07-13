# 💪 Pierce The Heavens - Workout Tracker

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15.3.5-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

**A modern, responsive workout tracking web application with multi-user support, flexible database options, and comprehensive fitness education**

[🚀 Live Demo](#) • [📖 Documentation](#-features) • [📊 Project Status](PROJECT_STATUS.md) • [🧪 Local Testing](LOCAL_TESTING_GUIDE.md) • [🚀 Deployment Guide](DEPLOYMENT_GUIDE.md)

</div>

---

## ✨ Features

### 🏋️ **Workout Management**
- **Calendar Integration** - Visual workout planning with mobile-responsive design
- **Exercise Tracking** - Detailed sets, reps, and weight tracking with flexible text input
- **Drag & Drop Exercises** - Reorder exercises within workouts with intuitive interface
- **Individual Set Tracking** - Mark each set as completed with visual feedback
- **Progress Monitoring** - Real-time completion tracking with visual feedback
- **Workout History** - Complete workout log with notes and duration
- **Custom Workouts** - Create personalized workout routines
- **Exercise Clipboard** - Copy exercises between workouts for efficiency

### 📚 **Knowledge Vault System**
- **Fitness Mastery Guide** - Comprehensive educational content covering:
  - Goal Setting with SMART framework
  - Discipline Building through Structure
  - Sustainable Training and Nutrition Routines
  - Nutrition and Calorie Management
  - Calisthenics Mastery (Muscle-Up Journey)
- **Content Management** - Organized vault entries with rich text display
- **Educational Resources** - Step-by-step guides for fitness success

### 👥 **Multi-User Support**
- **Secure Authentication** - Password-based login system
- **User Isolation** - Each user has completely separate workout data
- **Session Management** - Persistent login with automatic session handling
- **User Management** - Create, login, logout, and delete user accounts

### 🛠️ **Flexible Database Architecture**
- **Local Testing Mode** - localStorage simulation for offline development
- **Production Mode** - Supabase PostgreSQL integration
- **Easy Switching** - Toggle between local/remote with environment variables
- **Comprehensive Testing** - Built-in testing interface for all features

### 📱 **Modern UI/UX**
- **Responsive Design** - Optimized for mobile, tablet, and desktop
- **Beautiful Interface** - Clean, modern design with Tailwind CSS
- **Intuitive Navigation** - Easy-to-use calendar and workout interfaces
- **Real-time Feedback** - Loading states and error handling

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- (Optional) Supabase account for production database

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/pierce-the-heavens.git
cd pierce-the-heavens
npm install
```

### 2. Environment Setup
```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local with your settings
NEXT_PUBLIC_USE_LOCAL_DB=true  # Set to false for Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Access the Application
- **Main App**: http://localhost:3001
- **Testing Interface**: http://localhost:3001/test-database
- **Mobile Testing**: Replace `localhost` with your PC's IP address (see [Local Testing Guide](LOCAL_TESTING_GUIDE.md) for details)

---

## 🧪 Testing

### Default Test Users
| Email | Password | Workouts |
|-------|----------|----------|
| `john@example.com` | `password123` | Push Day, Pull Day |
| `jane@example.com` | `password456` | Leg Day |

### Testing Features
- ✅ User authentication and management
- ✅ Workout CRUD operations (per user)
- ✅ Calendar integration
- ✅ Exercise and set tracking
- ✅ Session persistence
- ✅ Mobile responsiveness

For detailed testing instructions, see [Local Testing Guide](LOCAL_TESTING_GUIDE.md).

---

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL) / localStorage simulation
- **Authentication**: Custom auth service with session management
- **State Management**: React hooks and context

### Project Structure
```
src/
├── components/          # React components
│   ├── Calendar.tsx     # Calendar widget
│   ├── WorkoutForm.tsx  # Workout creation/editing
│   ├── WorkoutList.tsx  # Workout display
│   └── WorkoutView.tsx  # Individual workout view
├── lib/                 # Core utilities
│   ├── auth.ts          # Authentication service
│   ├── database.ts      # Database abstraction layer
│   ├── localDatabase.ts # Local storage simulation
│   └── supabase.ts      # Supabase client
├── pages/               # Next.js pages
│   ├── index.tsx        # Login page
│   ├── dashboard.tsx    # Main application
│   └── test-database.tsx # Testing interface
└── types/               # TypeScript definitions
    └── index.ts         # Core type definitions
```

### Database Schema
```sql
-- Users table
users (
  id: UUID PRIMARY KEY,
  email: VARCHAR UNIQUE,
  name: VARCHAR,
  password: VARCHAR,
  created_at: TIMESTAMP
)

-- Workouts table
workouts (
  id: UUID PRIMARY KEY,
  user_id: UUID REFERENCES users(id),
  date: DATE,
  name: VARCHAR,
  duration: INTEGER,
  notes: TEXT,
  is_completed: BOOLEAN
)

-- Exercises table
exercises (
  id: UUID PRIMARY KEY,
  workout_id: UUID REFERENCES workouts(id),
  name: VARCHAR,
  sets: INTEGER,
  reps: INTEGER,
  weight: DECIMAL,
  completed_sets: BOOLEAN[],
  notes: TEXT
)
```

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
NEXT_PUBLIC_USE_LOCAL_DB=false
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### Other Platforms
- **Netlify**: Works with build command `npm run build`
- **Railway**: Supports Next.js out of the box
- **Docker**: Dockerfile included for containerized deployment

For detailed deployment instructions, see [Deployment Guide](DEPLOYMENT_GUIDE.md).

---

## 🔧 Configuration

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_USE_LOCAL_DB` | Use local storage vs Supabase | `true` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | - |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | - |

### Local vs Production Mode
```javascript
// Local Mode (Development)
- Uses localStorage simulation
- No external dependencies
- Perfect for testing and development
- Multi-user support with mock data

// Production Mode (Supabase)
- Real PostgreSQL database
- Scalable and secure
- Production-ready authentication
- Real-time data synchronization
```

---

## 🧪 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Check TypeScript types
```

### Testing Workflow
1. **Set up local environment** with `NEXT_PUBLIC_USE_LOCAL_DB=true`
2. **Use testing interface** at `/test-database`
3. **Test user management** (create, login, logout, delete)
4. **Test workout operations** (CRUD operations per user)
5. **Verify mobile responsiveness**
6. **Switch to Supabase** for production testing

### Development Features
- 🔄 **Hot reload** for instant feedback
- 🧪 **Comprehensive testing interface** 
- 🎯 **TypeScript** for type safety
- 📱 **Responsive design** testing tools
- 🔍 **Error handling** and validation

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Use TypeScript for all new code
- Follow existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure mobile responsiveness

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🎯 Roadmap

### Completed ✅
- Multi-user authentication system
- Workout tracking with exercises and sets
- Calendar integration with mobile responsiveness
- Local and remote database support
- Drag & drop exercise reordering
- Individual set completion tracking
- Exercise clipboard for copying between workouts
- Comprehensive fitness mastery guide in vault system
- Flexible exercise tracking (sets, reps, weight with text input)
- Comprehensive testing interface

### In Progress 🚧
- Progress analytics dashboard
- Workout templates system
- Enhanced documentation and guides

### Planned 🔮
- [ ] **Progress Analytics** - Visual charts for workout frequency and strength progression
- [ ] **Workout Templates** - Pre-built programs based on vault content
- [ ] **Achievement System** - Gamification with badges and milestones
- [ ] **Enhanced Exercise Library** - Detailed exercise database with instructions
- [ ] **Social Features** - Workout sharing and community challenges
- [ ] **Nutrition Tracking** - Integration with vault nutrition content
- [ ] **Mobile PWA** - Offline support and push notifications
- [ ] **Advanced Analytics** - Body measurements and progress photos

---

## 🙏 Acknowledgments

- **Next.js** for the amazing React framework
- **Supabase** for the backend-as-a-service platform
- **Tailwind CSS** for the utility-first CSS framework
- **TypeScript** for type safety and developer experience

---

## 📞 Support

- 📧 **Email**: your-email@example.com
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/pierce-the-heavens/issues)
- 📖 **Documentation**: [Local Testing Guide](LOCAL_TESTING_GUIDE.md) | [Deployment Guide](DEPLOYMENT_GUIDE.md)

---

<div align="center">

**Built with ❤️ for fitness enthusiasts**

⭐ Star this repo if you find it helpful!

</div>
