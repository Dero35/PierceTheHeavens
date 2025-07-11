import { Workout, Exercise, User } from '../types';

// Mock users for testing
const mockUsers: User[] = [
  {
    id: 'user_1',
    email: 'john@example.com',
    name: 'John Doe',
    password: 'password123',
    createdAt: '2025-01-01T00:00:00.000Z'
  },
  {
    id: 'user_2',
    email: 'jane@example.com',
    name: 'Jane Smith',
    password: 'password456',
    createdAt: '2025-01-02T00:00:00.000Z'
  }
];

// Mock workouts with user associations
const mockWorkoutsData: { [userId: string]: Workout[] } = {
  user_1: [
    {
      id: '1',
      date: '2025-01-15',
      name: 'Push Day',
      exercises: [
      {
        id: '1-1',
        name: 'Bench Press',
        sets: 3,
        reps: '8',
        weight: '80',
        completedSets: [false, false, false],
        notes: 'Focus on form'
      },
      {
        id: '1-2',
        name: 'Overhead Press',
        sets: 3,
        reps: '10',
        weight: '50',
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
        reps: '6',
        weight: '0', // Bodyweight exercise
        completedSets: [true, true, false, false],
        notes: 'Bodyweight only'
      },
      {
        id: '2-2',
        name: 'Bent-over Row',
        sets: 3,
        reps: '12',
        weight: '60',
        completedSets: [false, false, false],
        notes: ''
      }
    ],
    duration: 45,
    notes: 'Struggled with pull-ups',
    isCompleted: false
  }
  ],
  user_2: [
    {
      id: '3',
      date: '2025-01-16',
      name: 'Leg Day',
      exercises: [
        {
          id: '3-1',
          name: 'Squats',
          sets: 4,
          reps: '10',
          weight: '80',
          completedSets: [true, true, true, false],
          notes: 'Good form'
        },
        {
          id: '3-2',
          name: 'Lunges',
          sets: 3,
          reps: '12',
          weight: '25',
          completedSets: [true, false, false],
          notes: 'Each leg'
        }
      ],
      duration: 60,
      notes: 'Leg day complete',
      isCompleted: false
    }
  ]
};

class LocalDatabaseService {
  private workouts: { [userId: string]: Workout[] } = {};
  private users: User[] = [];
  private currentUserId: string | null = null;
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
      this.workouts = mockWorkoutsData;
      this.users = mockUsers;
      return;
    }

    // Load users
    const savedUsers = localStorage.getItem('test_users');
    if (savedUsers) {
      this.users = JSON.parse(savedUsers);
    } else {
      this.users = mockUsers;
      localStorage.setItem('test_users', JSON.stringify(this.users));
    }

    // Load workouts
    const savedWorkouts = localStorage.getItem('test_workouts');
    if (savedWorkouts) {
      this.workouts = JSON.parse(savedWorkouts);
    } else {
      this.workouts = mockWorkoutsData;
      localStorage.setItem('test_workouts', JSON.stringify(this.workouts));
    }

    // Load current user
    const savedUserId = localStorage.getItem('current_user_id');
    if (savedUserId) {
      this.currentUserId = savedUserId;
    }
  }

  private saveToLocalStorage() {
    if (!this.isClientSide()) {
      return; // Skip saving on server side
    }
    localStorage.setItem('test_workouts', JSON.stringify(this.workouts));
    localStorage.setItem('test_users', JSON.stringify(this.users));
    if (this.currentUserId) {
      localStorage.setItem('current_user_id', this.currentUserId);
    }
  }

  // Authentication methods
  async createUser(email: string, name: string, password: string): Promise<User> {
    this.initialize();
    const newUser: User = {
      id: `user_${Date.now()}`,
      email,
      name,
      password,
      createdAt: new Date().toISOString()
    };
    
    this.users.push(newUser);
    this.workouts[newUser.id] = []; // Initialize empty workouts for new user
    this.saveToLocalStorage();
    return newUser;
  }

  async loginUser(email: string, password: string): Promise<User | null> {
    this.initialize();
    const user = this.users.find(u => u.email === email && u.password === password);
    if (user) {
      this.currentUserId = user.id;
      this.saveToLocalStorage();
      return user;
    }
    return null;
  }

  async getCurrentUser(): Promise<User | null> {
    this.initialize();
    if (this.currentUserId) {
      return this.users.find(u => u.id === this.currentUserId) || null;
    }
    return null;
  }

  async logout(): Promise<void> {
    this.initialize();
    this.currentUserId = null;
    if (this.isClientSide()) {
      localStorage.removeItem('current_user_id');
    }
  }

  async getAllUsers(): Promise<User[]> {
    this.initialize();
    return [...this.users];
  }

  async deleteUser(userId: string): Promise<boolean> {
    this.initialize();
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex >= 0) {
      this.users.splice(userIndex, 1);
      delete this.workouts[userId];
      if (this.currentUserId === userId) {
        this.currentUserId = null;
      }
      this.saveToLocalStorage();
      return true;
    }
    return false;
  }

  // Workout methods (updated to use current user)
  async getWorkouts(): Promise<Workout[]> {
    this.initialize();
    if (!this.currentUserId) {
      return [];
    }
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...(this.workouts[this.currentUserId] || [])];
  }

  async saveWorkout(workout: Workout): Promise<boolean> {
    this.initialize();
    if (!this.currentUserId) {
      return false;
    }
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (!this.workouts[this.currentUserId]) {
        this.workouts[this.currentUserId] = [];
      }
      
      const userWorkouts = this.workouts[this.currentUserId];
      const existingIndex = userWorkouts.findIndex(w => w.id === workout.id);
      if (existingIndex >= 0) {
        userWorkouts[existingIndex] = workout;
      } else {
        userWorkouts.push(workout);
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
    if (!this.currentUserId) {
      return false;
    }
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (this.workouts[this.currentUserId]) {
        this.workouts[this.currentUserId] = this.workouts[this.currentUserId].filter(w => w.id !== workoutId);
      }
      this.saveToLocalStorage();
      return true;
    } catch (error) {
      console.error('Error deleting workout:', error);
      return false;
    }
  }

  async updateWorkoutProgress(workoutId: string, exercises: Exercise[]): Promise<boolean> {
    this.initialize();
    if (!this.currentUserId) {
      return false;
    }
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      if (this.workouts[this.currentUserId]) {
        const workout = this.workouts[this.currentUserId].find(w => w.id === workoutId);
        if (workout) {
          workout.exercises = exercises;
          
          // Check if all exercises are completed
          workout.isCompleted = exercises.every(exercise => 
            exercise.completedSets?.every(Boolean) || false
          );
          
          this.saveToLocalStorage();
        }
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
    this.workouts = {};
    this.users = [];
    this.currentUserId = null;
    this.saveToLocalStorage();
  }

  async seedMockData(): Promise<void> {
    this.initialize();
    this.workouts = mockWorkoutsData;
    this.users = mockUsers;
    this.saveToLocalStorage();
  }

  async getWorkoutCount(): Promise<number> {
    this.initialize();
    if (!this.currentUserId) {
      return 0;
    }
    return this.workouts[this.currentUserId]?.length || 0;
  }

  async getTotalWorkoutCount(): Promise<number> {
    this.initialize();
    let total = 0;
    for (const userId in this.workouts) {
      total += this.workouts[userId].length;
    }
    return total;
  }
}

export const localDbService = new LocalDatabaseService();
