export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: number; // Default reps per set (for backward compatibility)
  repsPerSet?: number[]; // Individual reps for each set
  weight?: number;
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
