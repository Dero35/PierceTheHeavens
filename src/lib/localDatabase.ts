import { dbService } from '../lib/database';
import { Workout, Exercise } from '../types';

// Mock data for testing
const mockWorkouts: Workout[] = [
  {
    id: '1',
    date: '2025-01-15',
    name: 'Push Day',
    exercises: [
      {
        id: '1-1',
        name: 'Bench Press',
        sets: 3,
        reps: 8,
        weight: 80,
        completedSets: [false, false, false],
        notes: 'Focus on form'
      },
      {
        id: '1-2',
        name: 'Overhead Press',
        sets: 3,
        reps: 10,
        weight: 50,
        completedSets: [false, false, false],
        notes: ''
      }
    ],
    duration: 60,
    notes: 'Good workout today',
    isCompleted: false
  },
  {
    id: '2',
    date: '2025-01-17',
    name: 'Pull Day',
    exercises: [
      {
        id: '2-1',
        name: 'Pull-ups',
        sets: 4,
        reps: 6,
        weight: 0,
        completedSets: [true, true, false, false],
        notes: 'Bodyweight only'
      },
      {
        id: '2-2',
        name: 'Bent-over Row',
        sets: 3,
        reps: 12,
        weight: 60,
        completedSets: [false, false, false],
        notes: ''
      }
    ],
    duration: 45,
    notes: 'Struggled with pull-ups',
    isCompleted: false
  }
];

class LocalDatabaseService {
  private workouts: Workout[] = [];
  private initialized = false;

  constructor() {
    // Don't initialize immediately - wait for first method call
  }

  private isClientSide(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  private initialize() {
    if (!this.initialized) {
      this.loadFromLocalStorage();
      this.initialized = true;
    }
  }

  private loadFromLocalStorage() {
    if (!this.isClientSide()) {
      // On server side, just use mock data
      this.workouts = mockWorkouts;
      return;
    }

    const saved = localStorage.getItem('test_workouts');
    if (saved) {
      this.workouts = JSON.parse(saved);
    } else {
      // Load mock data if no saved data exists
      this.workouts = mockWorkouts;
      this.saveToLocalStorage();
    }
  }

  private saveToLocalStorage() {
    if (!this.isClientSide()) {
      return; // Skip saving on server side
    }
    localStorage.setItem('test_workouts', JSON.stringify(this.workouts));
  }

  async getWorkouts(): Promise<Workout[]> {
    this.initialize();
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...this.workouts];
  }

  async saveWorkout(workout: Workout): Promise<boolean> {
    this.initialize();
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const existingIndex = this.workouts.findIndex(w => w.id === workout.id);
      if (existingIndex >= 0) {
        this.workouts[existingIndex] = workout;
      } else {
        this.workouts.push(workout);
      }
      
      this.saveToLocalStorage();
      return true;
    } catch (error) {
      console.error('Error saving workout:', error);
      return false;
    }
  }

  async deleteWorkout(workoutId: string): Promise<boolean> {
    this.initialize();
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      this.workouts = this.workouts.filter(w => w.id !== workoutId);
      this.saveToLocalStorage();
      return true;
    } catch (error) {
      console.error('Error deleting workout:', error);
      return false;
    }
  }

  async updateWorkoutProgress(workoutId: string, exercises: Exercise[]): Promise<boolean> {
    this.initialize();
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const workout = this.workouts.find(w => w.id === workoutId);
      if (workout) {
        workout.exercises = exercises;
        
        // Check if all exercises are completed
        workout.isCompleted = exercises.every(exercise => 
          exercise.completedSets?.every(Boolean) || false
        );
        
        this.saveToLocalStorage();
      }
      
      return true;
    } catch (error) {
      console.error('Error updating workout progress:', error);
      return false;
    }
  }

  // Testing utilities
  async clearAllData(): Promise<void> {
    this.initialize();
    this.workouts = [];
    this.saveToLocalStorage();
  }

  async seedMockData(): Promise<void> {
    this.initialize();
    this.workouts = mockWorkouts;
    this.saveToLocalStorage();
  }

  async getWorkoutCount(): Promise<number> {
    this.initialize();
    return this.workouts.length;
  }
}

export const localDbService = new LocalDatabaseService();
