# Pierce the Heavens - Developer Notes

This document contains technical notes, development guidelines, and implementation details for the Pierce the Heavens fitness tracking application.

## 🏗️ Architecture Overview

### Application Structure
```
Frontend (Next.js) → Database Layer (Supabase) → PostgreSQL Database
```

### Key Design Decisions
- **Static Site Generation**: Using Next.js static export for better performance and CDN compatibility
- **Component-Based Architecture**: Modular React components for maintainability
- **Database-First Approach**: Supabase handles authentication, real-time updates, and data persistence
- **Mobile-First Design**: Responsive design with mobile optimization as primary concern

## 📚 Technology Stack Deep Dive

### Frontend Technologies
- **Next.js 15.3.5**: Latest stable version with React 19 support
- **React 19**: Latest React with enhanced hooks and concurrent features
- **TypeScript**: Full type safety across the application
- **Tailwind CSS 4**: Utility-first CSS framework for rapid development
- **@dnd-kit**: Modern drag-and-drop library for exercise reordering

### Backend & Database
- **Supabase**: Backend-as-a-Service providing auth, database, and real-time features
- **PostgreSQL**: Robust relational database with JSON support
- **Row Level Security (RLS)**: Database-level security for user data isolation
- **Real-time subscriptions**: Live updates for collaborative features

### Development Tools
- **ESLint**: Code linting with Next.js configuration
- **PostCSS**: CSS processing for Tailwind CSS
- **TypeScript Compiler**: Type checking and compilation
- **Supabase CLI**: Database migrations and local development

## 🔧 Development Environment Setup

### Prerequisites
```bash
# Node.js (Latest LTS)
node --version  # Should be 18+

# Package manager
npm --version   # or yarn

# Git
git --version
```

### Local Development
```bash
# Install dependencies
npm install

# Environment setup
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Start development server
npm run dev

# Run linting
npm run lint

# Build for production
npm run build
```

### Database Development
```bash
# Start local Supabase (if using locally)
supabase start

# Run migrations
supabase db push

# Reset database
supabase db reset

# Generate types
supabase gen types typescript --local > src/types/supabase.ts
```

## 🏛️ Database Schema Design

### Core Tables Architecture

#### Users Table (Managed by Supabase Auth)
- Automatic user management
- UUID primary keys
- Email verification
- Password hashing

#### Workouts Table
```sql
workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  duration INTEGER, -- in minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

#### Exercises Table
```sql
exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID REFERENCES workouts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sets INTEGER NOT NULL,
  reps INTEGER NOT NULL,
  weight DECIMAL(5,2),
  rest_period INTEGER, -- in seconds
  notes TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

#### Nutrition Tables
```sql
nutrition_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  daily_calories INTEGER NOT NULL,
  daily_protein INTEGER NOT NULL,
  daily_fats INTEGER NOT NULL,
  daily_carbs INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)

nutrition_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  date DATE NOT NULL,
  meal_name TEXT NOT NULL,
  calories INTEGER NOT NULL,
  protein INTEGER NOT NULL,
  fats INTEGER NOT NULL,
  carbs INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

#### Vault Entries Table
```sql
vault_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

### Database Security
- **Row Level Security (RLS)**: Enabled on all user-data tables
- **User isolation**: All queries automatically filtered by user_id
- **Audit trails**: Created/updated timestamps on all records
- **Cascade deletes**: Proper foreign key relationships

## 🎨 Component Architecture

### Component Hierarchy
```
Dashboard (Main Layout)
├── Calendar (Workout Calendar)
├── WorkoutForm (Create/Edit Workouts)
├── WorkoutList (Workout History)
├── WorkoutView (Individual Workout Detail)
├── Nutrition (Nutrition Tracking)
│   ├── NutritionForm (Meal Entry)
│   └── NutritionProfileForm (Goal Setting)
├── Vault (Knowledge Base)
└── VaultView (Content Viewer)
```

### Component Design Principles
- **Single Responsibility**: Each component has one clear purpose
- **Prop Drilling Minimization**: Use context for deeply nested data
- **Reusability**: Components designed for reuse across features
- **Type Safety**: Full TypeScript interfaces for all props

### State Management
```typescript
// Global state (React Context)
- User authentication state
- Global loading states
- Error boundaries

// Component state (useState)
- Form inputs
- Local UI state
- Component-specific data

// Server state (Supabase)
- Workout data
- Nutrition data
- Vault content
```

## 🔐 Security Implementation

### Authentication Flow
1. User signs up/in via Supabase Auth
2. JWT token stored in localStorage
3. Token included in all API requests
4. Server validates token before data access

### Data Protection
```typescript
// Input sanitization
import DOMPurify from 'dompurify';

const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input);
};

// SQL injection prevention
// Supabase automatically handles parameterized queries
```

### Security Best Practices
- **Environment Variables**: All secrets in environment variables
- **HTTPS Only**: All communications encrypted
- **Input Validation**: Client and server-side validation
- **XSS Prevention**: DOMPurify for all user-generated content

## 📱 Mobile Optimization

### iOS Safari Specific
```css
/* Safe area handling */
.ios-safe-area {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}

/* Scroll behavior */
.ios-scroll {
  -webkit-overflow-scrolling: touch;
  overflow-y: auto;
}
```

### PWA Configuration
```javascript
// manifest.json
{
  "name": "Pierce the Heavens",
  "short_name": "PTH",
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#000000",
  "background_color": "#ffffff"
}
```

### Touch Interactions
- **Large touch targets**: Minimum 44px touch areas
- **Drag and drop**: Touch-friendly drag handles
- **Swipe gestures**: Natural mobile navigation patterns

## 🚀 Performance Optimizations

### Code Splitting
```typescript
// Dynamic imports for large components
const VaultView = dynamic(() => import('./VaultView'), {
  loading: () => <div>Loading...</div>
});
```

### Database Optimization
- **Indexed queries**: Proper indexes on frequently queried columns
- **Batch operations**: Minimize database round trips
- **Pagination**: Limit result sets for large datasets

### Caching Strategy
- **Static assets**: CDN caching for images and fonts
- **API responses**: Client-side caching for frequently accessed data
- **Service worker**: Offline capability for critical features

## 🧪 Testing Strategy

### Unit Testing
```typescript
// Component testing with React Testing Library
import { render, screen } from '@testing-library/react';
import WorkoutForm from './WorkoutForm';

test('renders workout form', () => {
  render(<WorkoutForm />);
  expect(screen.getByText('Create Workout')).toBeInTheDocument();
});
```

### Integration Testing
- **Database operations**: Test CRUD operations
- **Authentication flow**: Test login/logout scenarios
- **Component interactions**: Test parent-child communication

### E2E Testing
- **User workflows**: Complete user journeys
- **Mobile testing**: Touch interactions and responsive design
- **Cross-browser compatibility**: Multiple browser testing

## 🔄 Development Workflow

### Git Flow
```bash
# Feature development
git checkout -b feature/new-feature
git add .
git commit -m "feat: add new feature"
git push origin feature/new-feature

# Create pull request
# Code review
# Merge to main
```

### Code Review Checklist
- [ ] TypeScript types are properly defined
- [ ] Components are properly tested
- [ ] Security best practices followed
- [ ] Performance optimizations considered
- [ ] Mobile responsiveness verified
- [ ] Accessibility standards met

### Deployment Process
1. **Development**: Local development with hot reload
2. **Staging**: Deploy to staging environment for testing
3. **Production**: Deploy to production with monitoring
4. **Monitoring**: Track performance and errors

## 🐛 Common Issues & Solutions

### Database Connection Issues
```typescript
// Retry logic for database operations
const retryOperation = async (operation: () => Promise<any>, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

### Mobile Scroll Issues
```css
/* Fix for iOS scroll bounce */
body {
  overscroll-behavior: none;
}

/* Smooth scrolling */
html {
  scroll-behavior: smooth;
}
```

### Form Validation
```typescript
// Comprehensive form validation
const validateWorkoutForm = (workout: Workout): ValidationErrors => {
  const errors: ValidationErrors = {};
  
  if (!workout.name.trim()) {
    errors.name = 'Workout name is required';
  }
  
  if (workout.exercises.length === 0) {
    errors.exercises = 'At least one exercise is required';
  }
  
  return errors;
};
```

## 📊 Performance Monitoring

### Key Metrics
- **Page Load Time**: < 2 seconds on 3G
- **First Contentful Paint**: < 1 second
- **Time to Interactive**: < 3 seconds
- **Bundle Size**: < 1MB gzipped

### Monitoring Tools
- **Vercel Analytics**: Built-in performance monitoring
- **Lighthouse**: Regular performance audits
- **Real User Monitoring**: Track actual user performance

## 🔮 Future Enhancements

### Technical Improvements
- **GraphQL API**: More efficient data fetching
- **State Management**: Consider Redux for complex state
- **Micro-frontends**: Split into smaller, manageable apps
- **WebAssembly**: Performance-critical calculations

### Feature Additions
- **Offline Mode**: Full offline capability
- **Push Notifications**: Workout reminders
- **Data Export**: CSV/JSON export functionality
- **Analytics Dashboard**: Advanced workout analytics

## 📝 Development Notes

### Code Style
- **Consistent formatting**: Prettier configuration
- **Naming conventions**: camelCase for variables, PascalCase for components
- **File organization**: Feature-based folder structure
- **Import ordering**: Third-party, local, relative imports

### Documentation
- **Code comments**: JSDoc for complex functions
- **README updates**: Keep documentation current
- **API documentation**: Document all endpoints
- **Component documentation**: Storybook for UI components

---

**Last Updated**: January 2025
**Version**: 1.0.0
**Contributors**: Development Team
