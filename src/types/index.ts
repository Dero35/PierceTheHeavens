export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string; // Changed to string for flexibility (ranges, notes, etc.)
  repsPerSet?: string[]; // Individual reps for each set (flexible text)
  weight?: string; // Changed to string for flexibility (bodyweight, ranges, etc.)
  notes?: string;
  completedSets?: boolean[]; // Track which sets are completed
  orderIndex?: number; // Order within workout for drag and drop
};

export type Workout = {
  id: string;
  date: string;
  name: string;
  exercises: Exercise[];
  duration?: number;
  notes?: string;
  isCompleted?: boolean; // Overall workout completion status
};

export type User = {
  id: string;
  email: string;
  name: string;
  password: string;
  createdAt: string;
};

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
};

// New types for workout copying
export type ClipboardData = {
  type: 'single' | 'multiple';
  workouts: Workout[];
  copiedAt: string;
};

// Vault types for knowledge storage
export type VaultEntry = {
  id: string;
  title: string;
  creator: string;
  content: string;
  category?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  isPublic?: boolean; // For future use if you want user-specific vs shared content
};
