# Pierce the Heavens - Fitness Tracking Application

A comprehensive fitness tracking application built with Next.js, TypeScript, and Supabase. Pierce the Heavens helps users track workouts, manage exercise routines, maintain nutrition goals, and access a comprehensive fitness knowledge vault.

## 🚀 Features

### Core Features
- **Workout Tracking**: Create, edit, and track workouts with detailed exercise information
- **Exercise Management**: Organize exercises with sets, reps, and weight tracking
- **Nutrition Tracking**: Monitor daily nutrition intake with macro tracking and weekly summaries
- **Fitness Vault**: Access a comprehensive collection of fitness knowledge and exercise guides
- **Calendar Integration**: View workout history and schedule future training sessions
- **Mobile Responsive**: Optimized for both desktop and mobile devices with PWA capabilities

### Technical Features
- **Progressive Web App (PWA)**: Installable on mobile devices with offline capabilities
- **Real-time Database**: Supabase integration for real-time data synchronization
- **Drag & Drop**: Reorder exercises within workouts using intuitive drag-and-drop interface
- **Clipboard Integration**: Copy and paste workout data between sessions
- **Secure Authentication**: User authentication and data protection
- **Export Functionality**: Export workout data and statistics

## 🛠️ Tech Stack

- **Frontend**: Next.js 15.3.5, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel (Static Export)
- **PWA**: Next.js PWA with service worker
- **Drag & Drop**: @dnd-kit/core
- **Security**: DOMPurify for XSS protection

## 📁 Project Structure

```
pierce_the_heavens/
├── src/
│   ├── components/          # React components
│   │   ├── Calendar.tsx     # Calendar view for workouts
│   │   ├── WorkoutForm.tsx  # Workout creation/editing
│   │   ├── WorkoutList.tsx  # Workout history display
│   │   ├── WorkoutView.tsx  # Individual workout viewer
│   │   ├── Nutrition.tsx    # Nutrition tracking interface
│   │   ├── NutritionForm.tsx # Meal entry form
│   │   ├── Vault.tsx        # Fitness knowledge vault
│   │   └── VaultView.tsx    # Vault content viewer
│   ├── lib/                 # Utility libraries
│   │   ├── database.ts      # Database service layer
│   │   ├── auth.ts          # Authentication service
│   │   ├── security.ts      # Security utilities
│   │   └── supabase.ts      # Supabase client
│   ├── pages/               # Next.js pages
│   │   ├── dashboard.tsx    # Main application dashboard
│   │   ├── index.tsx        # Landing page
│   │   └── api/             # API routes
│   ├── types/               # TypeScript type definitions
│   └── styles/              # Global styles
├── public/                  # Static assets
├── migrations/              # Database migrations
└── docs/                    # Documentation
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Dero35/PierceTheHeavens.git
cd PierceTheHeavens/pierce_the_heavens
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Run database migrations**
```bash
# Apply migrations in order
psql -h your_host -U your_user -d your_db -f migrations/create_vault_entries.sql
psql -h your_host -U your_user -d your_db -f migrations/create_nutrition_tables.sql
```

5. **Start the development server**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📱 Mobile Experience

Pierce the Heavens is optimized for mobile devices with:
- **Touch-friendly interface**: Large buttons and intuitive gestures
- **iOS Safari optimization**: Proper safe area handling and scroll behavior
- **PWA capabilities**: Install as a native app on mobile devices
- **Offline functionality**: Basic functionality available without internet connection
- **Responsive design**: Adapts to all screen sizes

## 🏗️ Database Schema

### Core Tables
- `workouts`: Stores workout sessions with metadata
- `exercises`: Individual exercises within workouts
- `vault_entries`: Fitness knowledge and exercise guides
- `nutrition_profiles`: User nutrition goals and preferences
- `nutrition_entries`: Daily nutrition intake tracking

### Key Features
- **UUID primary keys**: Ensures unique identification across distributed systems
- **User-based data isolation**: All data is tied to authenticated users
- **Audit trails**: Created/updated timestamps on all records
- **Indexed queries**: Optimized for common query patterns

## 🔐 Security

- **Authentication**: Secure user authentication via Supabase
- **Row Level Security (RLS)**: Database-level access controls
- **Input sanitization**: XSS protection using DOMPurify
- **HTTPS enforcement**: All communications encrypted
- **Environment variables**: Sensitive data properly managed

## 🚀 Deployment

### Vercel Deployment
```bash
npm run build
npm run export
```

### Environment Setup
Ensure production environment variables are configured:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 📊 Features Deep Dive

### Workout Management
- Create custom workouts with multiple exercises
- Track sets, reps, weight, and rest periods
- Drag-and-drop exercise reordering
- Workout history and statistics
- Template system for recurring workouts

### Nutrition Tracking
- Daily macro tracking (calories, protein, fats, carbs)
- Meal-by-meal logging
- Weekly nutrition summaries
- Goal setting and progress monitoring
- Visual progress indicators

### Fitness Vault
- Comprehensive exercise database
- Detailed exercise instructions
- Muscle group categorization
- Exercise variations and progressions
- Searchable content library

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Bug Reports

If you encounter any issues, please create an issue on GitHub with:
- Description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Browser/device information
- Screenshots (if applicable)

## 📧 Support

For questions or support, please contact:
- GitHub Issues: [Create an issue](https://github.com/Dero35/PierceTheHeavens/issues)
- Email: [Your email address]

## 🎯 Roadmap

- [ ] Advanced workout analytics
- [ ] Social features and sharing
- [ ] Wearable device integration
- [ ] Meal planning automation
- [ ] AI-powered workout recommendations
- [ ] Multi-language support

---

**Built with ❤️ by the Pierce the Heavens team**
