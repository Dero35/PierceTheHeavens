import { Workout, ClipboardData } from '../types';

const CLIPBOARD_KEY = 'pierce_workouts_clipboard';

/** Fired on window whenever the workout clipboard changes (copy / clear). */
export const CLIPBOARD_EVENT = 'pth:clipboard-change';

const notifyChange = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CLIPBOARD_EVENT));
};

/** Raw stored value, for useSyncExternalStore (strings compare by value). */
export const getClipboardSnapshot = (): string | null =>
  typeof window === 'undefined' ? null : localStorage.getItem(CLIPBOARD_KEY);

export class WorkoutClipboardService {
  // Generate new UUID for copied workouts (PostgreSQL compatible)
  private generateUUID(): string {
    // Generate a proper UUID v4 format
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Copy a single workout to clipboard
  copyWorkout(workout: Workout): void {
    const clipboardData: ClipboardData = {
      type: 'single',
      workouts: [workout],
      copiedAt: new Date().toISOString()
    };
    
    localStorage.setItem(CLIPBOARD_KEY, JSON.stringify(clipboardData));
    notifyChange();
  }

  // Copy multiple workouts to clipboard
  copyMultipleWorkouts(workouts: Workout[]): void {
    const clipboardData: ClipboardData = {
      type: 'multiple',
      workouts: workouts,
      copiedAt: new Date().toISOString()
    };
    
    localStorage.setItem(CLIPBOARD_KEY, JSON.stringify(clipboardData));
    notifyChange();
  }

  // Get clipboard data
  getClipboardData(): ClipboardData | null {
    try {
      const data = localStorage.getItem(CLIPBOARD_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading clipboard data:', error);
      return null;
    }
  }

  // Check if clipboard has data
  hasClipboardData(): boolean {
    return this.getClipboardData() !== null;
  }

  // Paste workout(s) to specified date(s)
  pasteWorkouts(targetDate: string, preserveOriginalDates: boolean = false): Workout[] {
    const clipboardData = this.getClipboardData();
    if (!clipboardData) return [];

    const pastedWorkouts: Workout[] = [];

    clipboardData.workouts.forEach((originalWorkout, index) => {
      // Calculate date for each workout
      let workoutDate = targetDate;
      if (clipboardData.type === 'multiple' && !preserveOriginalDates) {
        // For multiple workouts, space them out by days
        const date = new Date(targetDate);
        date.setDate(date.getDate() + index);
        workoutDate = date.toISOString().split('T')[0];
      } else if (preserveOriginalDates) {
        workoutDate = originalWorkout.date;
      }

      // Create new workout with new IDs and clean data
      const pastedWorkout: Workout = {
        id: this.generateUUID(),
        date: workoutDate,
        name: `${originalWorkout.name} (Copy)`,
        exercises: originalWorkout.exercises.map((exercise, exerciseIndex) => ({
          id: this.generateUUID(),
          name: exercise.name || '',
          sets: Math.max(1, exercise.sets || 1),
          reps: exercise.reps || '1',
          repsPerSet: exercise.repsPerSet ? [...exercise.repsPerSet] : undefined,
          weight: exercise.weight || undefined,
          notes: exercise.notes || undefined,
          // Reset completion status for copied workouts
          completedSets: Array(Math.max(1, exercise.sets || 1)).fill(false),
          orderIndex: exercise.orderIndex !== undefined ? exercise.orderIndex : exerciseIndex
        })),
        duration: originalWorkout.duration || undefined,
        notes: originalWorkout.notes || undefined,
        // Reset completion status
        isCompleted: false
      };

      pastedWorkouts.push(pastedWorkout);
      console.log('Generated workout for paste:', {
        id: pastedWorkout.id,
        name: pastedWorkout.name,
        exerciseCount: pastedWorkout.exercises.length,
        exerciseIds: pastedWorkout.exercises.map(e => e.id)
      });
    });

    return pastedWorkouts;
  }

  // Clear clipboard
  clearClipboard(): void {
    localStorage.removeItem(CLIPBOARD_KEY);
    notifyChange();
  }

  // Get clipboard summary for UI display
  getClipboardSummary(): string | null {
    const data = this.getClipboardData();
    if (!data) return null;

    if (data.type === 'single') {
      return `${data.workouts[0].name}`;
    } else {
      return `${data.workouts.length} workouts`;
    }
  }
}

// Create singleton instance
export const workoutClipboard = new WorkoutClipboardService();
