import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Exercise, VaultEntry, Workout } from "../types";
import { dbService, type DatabaseService } from "./database";
import { DEMO_MODE, demoSource } from "./demo";

type DataSource = Pick<
  DatabaseService,
  "getWorkouts" | "getVaultEntries" | "saveWorkout" | "deleteWorkout" | "updateWorkoutProgress" | "updateSingleExercise"
>;

const source: DataSource = DEMO_MODE ? demoSource : dbService;

interface AppData {
  /** False until the first load has finished. */
  loaded: boolean;
  workouts: Workout[];
  vaultEntries: VaultEntry[];
  refresh: () => Promise<void>;
  saveWorkout: (workout: Workout) => Promise<boolean>;
  /** Saves several workouts one after another (paste). */
  saveWorkouts: (workouts: Workout[]) => Promise<boolean>;
  deleteWorkout: (workoutId: string) => Promise<boolean>;
  /** Ticked sets. Optimistic: the UI updates first, the database catches up. */
  updateProgress: (workout: Workout) => Promise<boolean>;
  /** Quick edit of one exercise. Optimistic too. */
  updateExercise: (workoutId: string, exercise: Exercise) => Promise<boolean>;
}

const DataContext = createContext<AppData | null>(null);

interface DataState {
  loaded: boolean;
  workouts: Workout[];
  vaultEntries: VaultEntry[];
}

const allSetsDone = (exercises: Exercise[]) => exercises.every((item) => item.completedSets?.every(Boolean) ?? false);

/**
 * Workouts and vault entries, loaded once and shared by all pages.
 * Mount it with key={userId}: a different user gets a fresh, empty store.
 */
export function DataProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [state, setState] = useState<DataState>({ loaded: false, workouts: [], vaultEntries: [] });

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([source.getWorkouts(), source.getVaultEntries()]).then(([workouts, vaultEntries]) => {
      if (!cancelled) setState({ loaded: true, workouts, vaultEntries });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const refresh = useCallback(async () => {
    const workouts = await source.getWorkouts();
    setState((current) => ({ ...current, workouts }));
  }, []);

  const saveWorkout = useCallback(
    async (workout: Workout) => {
      const success = await source.saveWorkout(workout);
      if (success) await refresh();
      return success;
    },
    [refresh],
  );

  const saveWorkouts = useCallback(
    async (workouts: Workout[]) => {
      for (const workout of workouts) {
        if (!(await source.saveWorkout(workout))) {
          await refresh();
          return false;
        }
      }
      await refresh();
      return true;
    },
    [refresh],
  );

  const deleteWorkout = useCallback(async (workoutId: string) => {
    const success = await source.deleteWorkout(workoutId);
    if (success) {
      setState((current) => ({ ...current, workouts: current.workouts.filter((item) => item.id !== workoutId) }));
    }
    return success;
  }, []);

  const updateProgress = useCallback(
    async (updated: Workout) => {
      const next = { ...updated, isCompleted: allSetsDone(updated.exercises) };
      setState((current) => ({
        ...current,
        workouts: current.workouts.map((item) => (item.id === next.id ? next : item)),
      }));
      const success = await source.updateWorkoutProgress(updated.id, updated.exercises);
      if (!success) await refresh();
      return success;
    },
    [refresh],
  );

  const updateExercise = useCallback(
    async (workoutId: string, exercise: Exercise) => {
      setState((current) => ({
        ...current,
        workouts: current.workouts.map((item) =>
          item.id === workoutId
            ? { ...item, exercises: item.exercises.map((existing) => (existing.id === exercise.id ? exercise : existing)) }
            : item,
        ),
      }));
      const success = await source.updateSingleExercise(workoutId, exercise);
      if (!success) await refresh();
      return success;
    },
    [refresh],
  );

  const value = useMemo<AppData>(
    () => ({ ...state, refresh, saveWorkout, saveWorkouts, deleteWorkout, updateProgress, updateExercise }),
    [state, refresh, saveWorkout, saveWorkouts, deleteWorkout, updateProgress, updateExercise],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData(): AppData {
  const context = useContext(DataContext);
  if (!context) throw new Error("useAppData must be used inside <DataProvider>");
  return context;
}
