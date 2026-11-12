import type { Exercise, User, VaultEntry, Workout } from "../types";

/**
 * Local preview without Supabase: `NEXT_PUBLIC_DEMO_MODE=1 npm run dev`.
 * Signed in as a demo user, sample data kept in memory (lost on reload).
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export const DEMO_USER: User = {
  id: "demo-user",
  email: "demo@pierce.local",
  name: "Antek",
  createdAt: "2026-01-01T00:00:00.000Z",
};

/** YYYY-MM-DD in local time, `offset` days from today. */
const day = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${dayOfMonth}`;
};

let exerciseCounter = 0;
/** `done` = how many sets are already ticked. */
const exercise = (name: string, sets: number, reps: string, weight?: string, done = 0, notes?: string): Exercise => {
  exerciseCounter += 1;
  return {
    id: `demo-ex-${exerciseCounter}`,
    name,
    sets,
    reps,
    weight,
    notes,
    completedSets: Array.from({ length: sets }, (_, index) => index < done),
    orderIndex: 0,
  };
};

const push = (finished: boolean) => [
  exercise("Weighted dips", 3, "3-5", "45 kg", finished ? 3 : 0),
  exercise("Incline bench press", 2, "6-8", "32.5 kg", finished ? 2 : 0, "Dumbbells, weight per hand"),
  exercise("Overhead press", 3, "3-5", "50 kg", finished ? 3 : 0),
  exercise("Lateral raises", 2, "6-8", "14 kg", finished ? 2 : 0),
  exercise("Narrow dips", 2, "max", "BW", finished ? 2 : 0),
];

const pull = (doneSets: number[]) => [
  exercise("Weighted pull ups", 3, "3-5", "20 kg", doneSets[0] ?? 0),
  exercise("Pull ups", 2, "6-8", "BW", doneSets[1] ?? 0),
  exercise("Preacher curls", 3, "3-5", "30 kg", doneSets[2] ?? 0),
  exercise("Back extensions", 2, "10-12", "20 kg", doneSets[3] ?? 0),
];

const withOrder = (exercises: Exercise[]) => exercises.map((item, index) => ({ ...item, orderIndex: index }));

const SEED_WORKOUTS: Workout[] = [
  { id: "demo-w1", date: day(-9), name: "Push", isCompleted: true, duration: 64, exercises: withOrder(push(true)) },
  { id: "demo-w2", date: day(-8), name: "Pull", isCompleted: true, duration: 55, exercises: withOrder(pull([3, 2, 3, 2])) },
  {
    id: "demo-w3",
    date: day(-5),
    name: "Legs",
    isCompleted: true,
    duration: 48,
    exercises: withOrder([
      exercise("Back squat", 4, "5", "90 kg", 4),
      exercise("Romanian deadlift", 3, "8", "70 kg", 3),
      exercise("Walking lunges", 2, "12", "2×16 kg", 2),
    ]),
  },
  {
    id: "demo-w4",
    date: day(-2),
    name: "Push",
    isCompleted: true,
    duration: 58,
    notes: "Felt strong today.",
    exercises: withOrder(push(true)),
  },
  { id: "demo-w5", date: day(0), name: "Pull", isCompleted: false, exercises: withOrder(pull([3, 1])) },
  {
    id: "demo-w6",
    date: day(2),
    name: "Easy run",
    isCompleted: false,
    exercises: withOrder([exercise("Easy run", 1, "5 km")]),
  },
];

const SEED_VAULT: VaultEntry[] = [
  {
    id: "demo-v1",
    title: "Universal Warm-Up Routine",
    creator: "Pierce The Heavens Team",
    content:
      "A comprehensive warm-up routine suitable for any workout.\n\n**Duration:** 10-15 minutes\n\n1. Light cardio (3-5 minutes)\n2. Dynamic stretching (5-7 minutes)\n3. Activation exercises (3-5 minutes)",
    category: "warm-up",
    tags: ["warm-up", "mobility"],
    createdAt: "2025-07-13T10:00:00.000Z",
    updatedAt: "2025-07-13T10:00:00.000Z",
    isPublic: true,
  },
  {
    id: "demo-v2",
    title: "Post-Workout Cool Down",
    creator: "Pierce The Heavens Team",
    content: "Essential cool-down routine to help recovery and prevent soreness.\n\n**Duration:** 10-15 minutes",
    category: "cool-down",
    tags: ["cool-down", "recovery"],
    createdAt: "2025-07-13T10:00:00.000Z",
    updatedAt: "2025-07-13T10:00:00.000Z",
    isPublic: true,
  },
  {
    id: "demo-v3",
    title: "Applying Progressive Overload in Calisthenics",
    creator: "Pierce The Heavens Team",
    content:
      "Calisthenics, which primarily uses body weight for resistance, can effectively incorporate progressive overload through various methods.",
    category: "calisthenics",
    tags: ["calisthenics", "progressive-overload"],
    createdAt: "2025-07-13T10:00:00.000Z",
    updatedAt: "2025-07-13T10:00:00.000Z",
    isPublic: true,
  },
];

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
const allSetsDone = (exercises: Exercise[]) => exercises.every((item) => item.completedSets?.every(Boolean) ?? false);

let demoWorkouts: Workout[] = clone(SEED_WORKOUTS);

/** In-memory stand-in for the Supabase data service (same method names). */
export const demoSource = {
  async getWorkouts(): Promise<Workout[]> {
    return clone(demoWorkouts).sort((a, b) => b.date.localeCompare(a.date));
  },
  async getVaultEntries(): Promise<VaultEntry[]> {
    return clone(SEED_VAULT);
  },
  async saveWorkout(workout: Workout): Promise<boolean> {
    demoWorkouts = [...demoWorkouts.filter((item) => item.id !== workout.id), clone(workout)];
    return true;
  },
  async deleteWorkout(workoutId: string): Promise<boolean> {
    demoWorkouts = demoWorkouts.filter((item) => item.id !== workoutId);
    return true;
  },
  async updateWorkoutProgress(workoutId: string, exercises: Exercise[]): Promise<boolean> {
    demoWorkouts = demoWorkouts.map((item) =>
      item.id === workoutId ? { ...item, exercises: clone(exercises), isCompleted: allSetsDone(exercises) } : item,
    );
    return true;
  },
  async updateWorkoutStatus(workoutId: string, status: { isCompleted?: boolean; duration?: number | null }): Promise<boolean> {
    demoWorkouts = demoWorkouts.map((item) =>
      item.id === workoutId
        ? {
            ...item,
            isCompleted: status.isCompleted ?? item.isCompleted,
            duration: status.duration === undefined ? item.duration : status.duration ?? undefined,
          }
        : item,
    );
    return true;
  },
  async updateSingleExercise(workoutId: string, updated: Exercise): Promise<boolean> {
    demoWorkouts = demoWorkouts.map((item) =>
      item.id === workoutId
        ? { ...item, exercises: item.exercises.map((current) => (current.id === updated.id ? clone(updated) : current)) }
        : item,
    );
    return true;
  },
};
