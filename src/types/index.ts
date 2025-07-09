export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  notes?: string;
  completedSets?: boolean[]; // Track which sets are completed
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
