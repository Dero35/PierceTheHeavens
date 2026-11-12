import type { Exercise, Workout } from "../types";
import { todayISO } from "./dates";

/** UUID v4 (crypto.randomUUID is missing outside HTTPS, e.g. a phone on the LAN dev server). */
export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    return (char === "x" ? random : (random & 0x3) | 0x8).toString(16);
  });
}

// Workout type is guessed from the name (no type column in the database).
const CARDIO =
  /\b(cardio|run|runs|running|jog|jogging|cycling|cycle|bike|biking|swim|swimming|hiit|aerobic|endurance|marathon|sprint|sprints|treadmill|elliptical|rowing|walk|walking|hike|hiking|dance|zumba|spin|crossfit|conditioning)\b/i;

export type WorkoutType = "strength" | "cardio";
export const workoutType = (workout: Pick<Workout, "name">): WorkoutType => (CARDIO.test(workout.name) ? "cardio" : "strength");

export const setCount = (workout: Workout) => workout.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
export const doneSetCount = (workout: Workout) =>
  workout.exercises.reduce((sum, exercise) => sum + (exercise.completedSets?.filter(Boolean).length ?? 0), 0);
export const exerciseDone = (exercise: Exercise) => (exercise.completedSets?.filter(Boolean).length ?? 0) >= exercise.sets;
export const allSetsDone = (exercises: Exercise[]) => exercises.length > 0 && exercises.every(exerciseDone);

export const pluralize = (count: number, word: string, plural = `${word}s`) => `${count} ${count === 1 ? word : plural}`;

/** "3-5" → "3–5" */
export const formatReps = (reps: string) => reps.trim().replace(/(\d)\s*-\s*(\d)/g, "$1–$2");

export const repsForSet = (exercise: Exercise, index: number) =>
  exercise.repsPerSet?.[index] || exercise.reps || "";

/** Weight as written ("45 kg", "BW"); a bare number gets "kg". */
export function weightLabel(weight?: string): string {
  const value = weight?.trim() ?? "";
  if (!value) return "";
  if (/^\d+([.,]\d+)?$/.test(value)) return `${value} kg`;
  if (/^bw$/i.test(value)) return "BW";
  return value;
}

/** Weight for a narrow KG cell: "45 kg" → "45". */
export const weightShort = (weight?: string) => (weight ?? "").trim().replace(/\s*kg$/i, "");

/** Reps of all sets, e.g. "3–5" or "8/8/6" when they differ. */
export function repsSummary(exercise: Exercise): string {
  const perSet = exercise.repsPerSet?.slice(0, exercise.sets).filter(Boolean);
  if (perSet && perSet.length > 0 && new Set(perSet).size > 1) return perSet.map(formatReps).join("/");
  return formatReps(perSet?.[0] || exercise.reps || "");
}

/** "3 × 3–5 · 45 kg" */
export function exerciseSummary(exercise: Exercise): string {
  const reps = repsSummary(exercise);
  const weight = weightLabel(exercise.weight);
  return [`${exercise.sets} × ${reps || "–"}`, weight].filter(Boolean).join(" · ");
}

/** Keeps completedSets / repsPerSet as long as the number of sets. */
export function normalizeExercise(exercise: Exercise): Exercise {
  const sets = Math.max(1, exercise.sets || 1);
  const completed = Array.from({ length: sets }, (_, index) => exercise.completedSets?.[index] ?? false);
  const repsPerSet = exercise.repsPerSet
    ? Array.from({ length: sets }, (_, index) => exercise.repsPerSet?.[index] ?? exercise.repsPerSet?.[index - 1] ?? exercise.reps)
    : undefined;
  return { ...exercise, sets, completedSets: completed, repsPerSet };
}

/** A fresh copy of an exercise (new id, nothing ticked). */
export function copyExercise(exercise: Exercise, orderIndex?: number): Exercise {
  return normalizeExercise({
    id: newId(),
    name: exercise.name,
    sets: exercise.sets,
    reps: exercise.reps,
    repsPerSet: exercise.repsPerSet ? [...exercise.repsPerSet] : undefined,
    weight: exercise.weight,
    notes: exercise.notes,
    completedSets: [],
    orderIndex: orderIndex ?? exercise.orderIndex,
  });
}

export function blankExercise(name = "", orderIndex = 0): Exercise {
  return { id: newId(), name, sets: 3, reps: "", weight: undefined, notes: undefined, completedSets: [false, false, false], orderIndex };
}

/** Repeat a workout on another day: same exercises, sets and weights, nothing ticked. */
export function duplicateWorkout(source: Workout, date: string): Workout {
  return {
    id: newId(),
    date,
    name: source.name,
    exercises: source.exercises.map((exercise, index) => copyExercise(exercise, index)),
    isCompleted: false,
  };
}

const byDateDesc = (a: Workout, b: Workout) => b.date.localeCompare(a.date);
const nameKey = (name: string) => name.trim().toLowerCase();

/** Quick start: the latest done/past workout of each name, most recent first. */
export function templatesFromHistory(workouts: Workout[], limit = 4): Workout[] {
  const today = todayISO();
  const seen = new Set<string>();
  const templates: Workout[] = [];
  for (const workout of [...workouts].sort(byDateDesc)) {
    const key = nameKey(workout.name);
    if (workout.date > today || workout.exercises.length === 0 || seen.has(key)) continue;
    seen.add(key);
    templates.push(workout);
    if (templates.length >= limit) break;
  }
  return templates;
}

export interface CatalogEntry {
  key: string;
  name: string;
  /** The last time this exercise was planned / done. */
  last: Exercise;
  lastDate: string;
  /** Lower-case names of workouts that contained it. */
  workoutNames: Set<string>;
}

/** Every exercise ever used, most recently done first (planned future workouts last). */
export function exerciseCatalog(workouts: Workout[]): CatalogEntry[] {
  const today = todayISO();
  const ordered = [...workouts].sort(byDateDesc);
  const pastFirst = [...ordered.filter((workout) => workout.date <= today), ...ordered.filter((workout) => workout.date > today)];
  const entries = new Map<string, CatalogEntry>();
  for (const workout of pastFirst) {
    for (const exercise of workout.exercises) {
      const key = nameKey(exercise.name);
      if (!key) continue;
      const entry = entries.get(key);
      if (entry) {
        entry.workoutNames.add(nameKey(workout.name));
      } else {
        entries.set(key, { key, name: exercise.name.trim(), last: exercise, lastDate: workout.date, workoutNames: new Set([nameKey(workout.name)]) });
      }
    }
  }
  return [...entries.values()];
}

/** The same exercise in an earlier workout ("Previous" column, "Last time" hints). */
export function previousExercise(workouts: Workout[], current: Workout, exerciseName: string): Exercise | null {
  const key = nameKey(exerciseName);
  if (!key) return null;
  const earlier = workouts
    .filter((workout) => workout.id !== current.id && workout.date <= current.date)
    .sort(byDateDesc);
  for (const workout of earlier) {
    const match = workout.exercises.find((exercise) => nameKey(exercise.name) === key);
    if (match) return match;
  }
  return null;
}

/** "45 × 3" for one set of an earlier exercise. */
export function previousSetLabel(previous: Exercise | null, index: number): string {
  if (!previous) return "–";
  const setIndex = Math.min(index, previous.sets - 1);
  const reps = formatReps(repsForSet(previous, setIndex));
  const weight = weightShort(previous.weight);
  if (weight && reps) return `${weight} × ${reps}`;
  return reps ? `${reps} reps` : weight || "–";
}
