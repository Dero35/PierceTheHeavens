import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Exercise, VaultEntry, Workout } from "../types";
import { dbService, type DatabaseService } from "./database";
import { DEMO_MODE, demoSource } from "./demo";

type DataSource = Pick<
  DatabaseService,
  "getWorkouts" | "getVaultEntries" | "saveWorkout" | "deleteWorkout" | "updateSingleExercise" | "updateWorkoutStatus"
>;

const source: DataSource = DEMO_MODE ? demoSource : dbService;

export interface WorkoutStatus {
  isCompleted?: boolean;
  /** Minutes; null clears it. */
  duration?: number | null;
}

interface AppData {
  /** False until the first load has finished. */
  loaded: boolean;
  /** The first load failed (offline, server down). `retry` loads again. */
  loadError: boolean;
  retry: () => void;
  /** Newest first. */
  workouts: Workout[];
  vaultEntries: VaultEntry[];
  refresh: () => Promise<void>;
  /** Create or replace a whole workout (with its exercises). */
  saveWorkout: (workout: Workout) => Promise<boolean>;
  deleteWorkout: (workoutId: string) => Promise<boolean>;
  /** One exercise (ticked sets, weight, reps…). */
  updateExercise: (workoutId: string, exercise: Exercise) => Promise<boolean>;
  setWorkoutStatus: (workoutId: string, status: WorkoutStatus) => Promise<boolean>;
}

const DataContext = createContext<AppData | null>(null);

interface DataState {
  loaded: boolean;
  loadError: boolean;
  workouts: Workout[];
  vaultEntries: VaultEntry[];
}

const sortNewestFirst = (workouts: Workout[]) => [...workouts].sort((a, b) => b.date.localeCompare(a.date));

/**
 * Workouts and vault entries, loaded once and shared by all pages.
 *
 * Every change is optimistic: the screen updates at once and the database
 * catches up in the background (gyms have bad signal). Writes to one workout
 * run strictly one after another, so quick taps can't overwrite each other.
 * If a write fails, the data is reloaded from the server and `false` is returned.
 *
 * Mount it with key={userId}: a different user gets a fresh, empty store.
 */
export function DataProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [state, setState] = useState<DataState>({ loaded: false, loadError: false, workouts: [], vaultEntries: [] });
  const [attempt, setAttempt] = useState(0);
  const queues = useRef(new Map<string, Promise<unknown>>());

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([source.getWorkouts(), source.getVaultEntries()])
      .then(([workouts, vaultEntries]) => {
        if (!cancelled) setState({ loaded: true, loadError: false, workouts: sortNewestFirst(workouts), vaultEntries });
      })
      .catch(() => {
        if (!cancelled) setState((current) => ({ ...current, loaded: true, loadError: true }));
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const retry = useCallback(() => {
    setState((current) => ({ ...current, loaded: false, loadError: false }));
    setAttempt((value) => value + 1);
  }, []);

  /** Reload workouts from the server. On a network error the current data stays on screen. */
  const refresh = useCallback(async () => {
    try {
      const workouts = await source.getWorkouts();
      setState((current) => ({ ...current, workouts: sortNewestFirst(workouts) }));
    } catch {
      // offline: keep what we have rather than showing an empty calendar
    }
  }, []);

  /** Run `task` after every earlier write to the same workout. */
  const enqueue = useCallback(
    (workoutId: string, task: () => Promise<boolean>) => {
      const previous = queues.current.get(workoutId) ?? Promise.resolve();
      const next = previous
        .catch(() => undefined)
        .then(task)
        .then(async (success) => {
          if (!success) await refresh();
          return success;
        });
      queues.current.set(workoutId, next);
      return next;
    },
    [refresh],
  );

  const patchWorkout = useCallback((workoutId: string, patch: (workout: Workout) => Workout) => {
    setState((current) => ({
      ...current,
      workouts: current.workouts.map((item) => (item.id === workoutId ? patch(item) : item)),
    }));
  }, []);

  const saveWorkout = useCallback(
    (workout: Workout) => {
      setState((current) => ({
        ...current,
        workouts: sortNewestFirst([...current.workouts.filter((item) => item.id !== workout.id), workout]),
      }));
      return enqueue(workout.id, () => source.saveWorkout(workout));
    },
    [enqueue],
  );

  const deleteWorkout = useCallback(
    (workoutId: string) => {
      setState((current) => ({ ...current, workouts: current.workouts.filter((item) => item.id !== workoutId) }));
      return enqueue(workoutId, () => source.deleteWorkout(workoutId));
    },
    [enqueue],
  );

  const updateExercise = useCallback(
    (workoutId: string, exercise: Exercise) => {
      patchWorkout(workoutId, (workout) => ({
        ...workout,
        exercises: workout.exercises.map((item) => (item.id === exercise.id ? exercise : item)),
      }));
      return enqueue(workoutId, () => source.updateSingleExercise(workoutId, exercise));
    },
    [enqueue, patchWorkout],
  );

  const setWorkoutStatus = useCallback(
    (workoutId: string, status: WorkoutStatus) => {
      patchWorkout(workoutId, (workout) => ({
        ...workout,
        isCompleted: status.isCompleted ?? workout.isCompleted,
        duration: status.duration === undefined ? workout.duration : status.duration ?? undefined,
      }));
      return enqueue(workoutId, () => source.updateWorkoutStatus(workoutId, status));
    },
    [enqueue, patchWorkout],
  );

  const value = useMemo<AppData>(
    () => ({ ...state, retry, refresh, saveWorkout, deleteWorkout, updateExercise, setWorkoutStatus }),
    [state, retry, refresh, saveWorkout, deleteWorkout, updateExercise, setWorkoutStatus],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData(): AppData {
  const context = useContext(DataContext);
  if (!context) throw new Error("useAppData must be used inside <DataProvider>");
  return context;
}
