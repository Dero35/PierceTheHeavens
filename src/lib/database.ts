import { getSupabaseClient } from './supabase';
import { Workout, Exercise, VaultEntry, NutritionProfile, NutritionEntry, WeeklyNutritionSummary } from '../types';
import { authService } from './auth';
import { RateLimiter } from './security';

export class DatabaseService {
  private rateLimiter = new RateLimiter(60 * 1000, 50); // 50 requests per minute

  // Get the current user ID from the auth service
  private async getCurrentUserId(): Promise<string | null> {
    const user = await authService.getCurrentUser();
    return user?.id || null;
  }

  // Rate limiting check
  private checkRateLimit(userId: string): void {
    if (!this.rateLimiter.isAllowed(userId)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
  }

  // Get the Supabase client only when needed
  private get supabase() {
    return getSupabaseClient();
  }

  // Workout operations
  async getWorkouts(): Promise<Workout[]> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return [];
      }

      const { data: workouts, error } = await this.supabase
        .from('workouts')
        .select(`
          *,
          exercises (*)
        `)
        .eq('user_id', currentUserId)
        .order('date', { ascending: false });

      if (error) {
        console.error('Error fetching workouts from Supabase:', error);
        throw error;
      }

      const mappedWorkouts = workouts.map((workout: Record<string, unknown>) => ({
        id: workout.id as string,
        date: workout.date as string,
        name: workout.name as string,
        duration: workout.duration as number | undefined,
        notes: workout.notes as string | undefined,
        isCompleted: workout.is_completed as boolean,
        exercises: (workout.exercises as Record<string, unknown>[])
          .map((exercise: Record<string, unknown>) => ({
            id: exercise.id as string,
            name: exercise.name as string,
            sets: exercise.sets as number,
            reps: exercise.reps as string,
            repsPerSet: (exercise.reps_per_set as string[]) || undefined,
            weight: exercise.weight as string | undefined,
            notes: exercise.notes as string | undefined,
            completedSets: (exercise.completed_sets as boolean[]) || Array(exercise.sets as number).fill(false),
            orderIndex: (exercise.order_index as number) || 0
          }))
          .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0)) // Sort by order_index
      }));

      return mappedWorkouts;
    } catch (error) {
      console.error('Error fetching workouts:', error);
      return [];
    }
  }

  async saveWorkout(workout: Workout): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      // First, save or update the workout
      const workoutData = {
        id: workout.id,
        user_id: currentUserId,
        date: workout.date,
        name: workout.name,
        duration: workout.duration,
        notes: workout.notes,
        is_completed: workout.isCompleted || false,
        updated_at: new Date().toISOString()
      };

      const { error: workoutError } = await this.supabase
        .from('workouts')
        .upsert(workoutData)
        .select()
        .single();

      if (workoutError) {
        console.error('Workout save error:', workoutError);
        throw workoutError;
      }

      // Delete existing exercises for this workout
      const { error: deleteError } = await this.supabase
        .from('exercises')
        .delete()
        .eq('workout_id', workout.id);

      if (deleteError) {
        console.error('Exercise delete error:', deleteError);
        throw deleteError;
      }

      // Insert new exercises
      if (workout.exercises.length > 0) {
        const exerciseData = workout.exercises.map((exercise, index) => ({
          id: exercise.id,
          workout_id: workout.id,
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          reps_per_set: exercise.repsPerSet || null,
          weight: exercise.weight,
          notes: exercise.notes,
          completed_sets: exercise.completedSets || Array(exercise.sets).fill(false),
          order_index: exercise.orderIndex !== undefined ? exercise.orderIndex : index
        }));

        const { error: exerciseError } = await this.supabase
          .from('exercises')
          .insert(exerciseData)
          .select();

        if (exerciseError) {
          console.error('Exercise save error:', exerciseError);
          throw exerciseError;
        }
      }

      return true;
    } catch (error) {
      console.error('Error saving workout:', error);
      return false;
    }
  }

  async deleteWorkout(workoutId: string): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      // Delete exercises first (foreign key constraint)
      const { error: exerciseError } = await this.supabase
        .from('exercises')
        .delete()
        .eq('workout_id', workoutId);

      if (exerciseError) throw exerciseError;

      // Delete workout
      const { error: workoutError } = await this.supabase
        .from('workouts')
        .delete()
        .eq('id', workoutId)
        .eq('user_id', currentUserId);

      if (workoutError) throw workoutError;

      return true;
    } catch (error) {
      console.error('Error deleting workout:', error);
      return false;
    }
  }

  async updateWorkoutProgress(workoutId: string, exercises: Exercise[]): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      // Update exercises with progress
      for (const exercise of exercises) {
        const { error } = await this.supabase
          .from('exercises')
          .update({
            completed_sets: exercise.completedSets || Array(exercise.sets).fill(false)
          })
          .eq('id', exercise.id)
          .eq('workout_id', workoutId);

        if (error) throw error;
      }

      // Check if all exercises are completed
      const allCompleted = exercises.every(exercise => 
        exercise.completedSets?.every(Boolean) || false
      );

      // Update workout completion status
      const { error: workoutError } = await this.supabase
        .from('workouts')
        .update({
          is_completed: allCompleted,
          updated_at: new Date().toISOString()
        })
        .eq('id', workoutId)
        .eq('user_id', currentUserId);

      if (workoutError) throw workoutError;

      return true;
    } catch (error) {
      console.error('Error updating workout progress:', error);
      return false;
    }
  }

  async updateSingleExercise(workoutId: string, exercise: Exercise): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      // Verify the workout belongs to the current user
      const { data: workout, error: workoutCheckError } = await this.supabase
        .from('workouts')
        .select('id')
        .eq('id', workoutId)
        .eq('user_id', currentUserId)
        .single();

      if (workoutCheckError || !workout) {
        console.error('Workout not found or access denied');
        return false;
      }

      // Update the single exercise
      const { error } = await this.supabase
        .from('exercises')
        .update({
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          reps_per_set: exercise.repsPerSet || null,
          weight: exercise.weight || null,
          notes: exercise.notes || null,
          completed_sets: exercise.completedSets || Array(exercise.sets).fill(false)
        })
        .eq('id', exercise.id)
        .eq('workout_id', workoutId);

      if (error) throw error;

      // Update workout's updated_at timestamp
      const { error: timestampError } = await this.supabase
        .from('workouts')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', workoutId)
        .eq('user_id', currentUserId);

      if (timestampError) throw timestampError;

      return true;
    } catch (error) {
      console.error('Error updating single exercise:', error);
      return false;
    }
  }

  // User operations
  async createUser(email: string): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      const { error } = await this.supabase
        .from('users')
        .insert({
          id: currentUserId,
          email: email
        });

      if (error && error.code !== '23505') { // Ignore duplicate key error
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error creating user:', error);
      return false;
    }
  }

  // Vault operations
  async getVaultEntries(): Promise<VaultEntry[]> {
    try {
      // Basic rate limiting for anonymous requests
      this.checkRateLimit('anonymous_vault_read');

      const { data: entries, error } = await this.supabase
        .from('vault_entries')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching vault entries from Supabase:', error);
        return [];
      }

      return entries?.map(entry => ({
        id: entry.id,
        title: entry.title,
        creator: entry.creator,
        content: entry.content,
        category: entry.category,
        tags: entry.tags || [],
        createdAt: entry.created_at,
        updatedAt: entry.updated_at,
        isPublic: entry.is_public
      })) || [];
    } catch (error) {
      console.error('Unexpected error fetching vault entries:', error);
      return [];
    }
  }

  async getVaultEntryById(id: string): Promise<VaultEntry | null> {
    try {
      // Basic rate limiting
      this.checkRateLimit('anonymous_vault_read');

      // Validate ID format (should be UUID)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        throw new Error('Invalid entry ID format');
      }

      const { data: entry, error } = await this.supabase
        .from('vault_entries')
        .select('*')
        .eq('id', id)
        .eq('is_public', true)
        .single();

      if (error) {
        console.error('Error fetching vault entry from Supabase:', error);
        return null;
      }

      return entry ? {
        id: entry.id,
        title: entry.title,
        creator: entry.creator,
        content: entry.content,
        category: entry.category,
        tags: entry.tags || [],
        createdAt: entry.created_at,
        updatedAt: entry.updated_at,
        isPublic: entry.is_public
      } : null;
    } catch (error) {
      console.error('Unexpected error fetching vault entry:', error);
      return null;
    }
  }

  // Nutrition operations
  async getNutritionProfile(): Promise<NutritionProfile | null> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return null;
      }

      const { data: profile, error } = await this.supabase
        .from('nutrition_profiles')
        .select('*')
        .eq('user_id', currentUserId)
        .single();

      if (error) {
        // If no profile exists, create a default one
        if (error.code === 'PGRST116') {
          return await this.createDefaultNutritionProfile();
        }
        throw error;
      }

      return {
        id: profile.id,
        userId: profile.user_id,
        dailyCaloriesGoal: profile.daily_calories_goal,
        dailyProteinGoal: profile.daily_protein_goal,
        dailyFatsGoal: profile.daily_fats_goal,
        dailyCarbsGoal: profile.daily_carbs_goal,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at
      };
    } catch (error) {
      console.error('Error fetching nutrition profile:', error);
      return null;
    }
  }

  async createDefaultNutritionProfile(): Promise<NutritionProfile | null> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return null;
      }

      const { data: profile, error } = await this.supabase
        .from('nutrition_profiles')
        .insert({
          user_id: currentUserId,
          daily_calories_goal: 2000,
          daily_protein_goal: 150,
          daily_fats_goal: 70,
          daily_carbs_goal: 250
        })
        .select()
        .single();

      if (error) throw error;

      return {
        id: profile.id,
        userId: profile.user_id,
        dailyCaloriesGoal: profile.daily_calories_goal,
        dailyProteinGoal: profile.daily_protein_goal,
        dailyFatsGoal: profile.daily_fats_goal,
        dailyCarbsGoal: profile.daily_carbs_goal,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at
      };
    } catch (error) {
      console.error('Error creating default nutrition profile:', error);
      return null;
    }
  }

  async updateNutritionProfile(profile: Partial<NutritionProfile>): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      const { error } = await this.supabase
        .from('nutrition_profiles')
        .update({
          daily_calories_goal: profile.dailyCaloriesGoal,
          daily_protein_goal: profile.dailyProteinGoal,
          daily_fats_goal: profile.dailyFatsGoal,
          daily_carbs_goal: profile.dailyCarbsGoal,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', currentUserId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating nutrition profile:', error);
      return false;
    }
  }

  async getNutritionEntries(date: string): Promise<NutritionEntry[]> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return [];
      }

      const { data: entries, error } = await this.supabase
        .from('nutrition_entries')
        .select('*')
        .eq('user_id', currentUserId)
        .eq('date', date)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return entries.map(entry => ({
        id: entry.id,
        userId: entry.user_id,
        date: entry.date,
        mealName: entry.meal_name,
        calories: entry.calories,
        protein: entry.protein,
        fats: entry.fats,
        carbs: entry.carbs,
        createdAt: entry.created_at,
        updatedAt: entry.updated_at
      }));
    } catch (error) {
      console.error('Error fetching nutrition entries:', error);
      return [];
    }
  }

  async saveNutritionEntry(entry: NutritionEntry): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      const entryData = {
        id: entry.id,
        user_id: currentUserId,
        date: entry.date,
        meal_name: entry.mealName,
        calories: entry.calories,
        protein: entry.protein,
        fats: entry.fats,
        carbs: entry.carbs,
        updated_at: new Date().toISOString()
      };

      const { error } = await this.supabase
        .from('nutrition_entries')
        .upsert(entryData)
        .select()
        .single();

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error saving nutrition entry:', error);
      return false;
    }
  }

  async deleteNutritionEntry(entryId: string): Promise<boolean> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return false;
      }

      const { error } = await this.supabase
        .from('nutrition_entries')
        .delete()
        .eq('id', entryId)
        .eq('user_id', currentUserId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting nutrition entry:', error);
      return false;
    }
  }

  async getWeeklyNutritionSummary(startDate: string, endDate: string): Promise<WeeklyNutritionSummary> {
    try {
      const currentUserId = await this.getCurrentUserId();
      if (!currentUserId) {
        console.error('No authenticated user found');
        return {
          averageCalories: 0,
          averageProtein: 0,
          averageFats: 0,
          averageCarbs: 0,
          totalEntries: 0,
          daysWithEntries: 0
        };
      }

      const { data: entries, error } = await this.supabase
        .from('nutrition_entries')
        .select('*')
        .eq('user_id', currentUserId)
        .gte('date', startDate)
        .lte('date', endDate);

      if (error) throw error;

      if (!entries || entries.length === 0) {
        return {
          averageCalories: 0,
          averageProtein: 0,
          averageFats: 0,
          averageCarbs: 0,
          totalEntries: 0,
          daysWithEntries: 0
        };
      }

      // Group entries by date to calculate daily totals
      const dailyTotals = entries.reduce((acc, entry) => {
        if (!acc[entry.date]) {
          acc[entry.date] = {
            calories: 0,
            protein: 0,
            fats: 0,
            carbs: 0
          };
        }
        acc[entry.date].calories += entry.calories;
        acc[entry.date].protein += entry.protein;
        acc[entry.date].fats += entry.fats;
        acc[entry.date].carbs += entry.carbs;
        return acc;
      }, {} as Record<string, { calories: number; protein: number; fats: number; carbs: number }>);

      const daysWithEntries = Object.keys(dailyTotals).length;
      
      let totalCalories = 0;
      let totalProtein = 0;
      let totalFats = 0;
      let totalCarbs = 0;
      
      for (const date in dailyTotals) {
        const day = dailyTotals[date];
        totalCalories += day.calories;
        totalProtein += day.protein;
        totalFats += day.fats;
        totalCarbs += day.carbs;
      }

      return {
        averageCalories: Math.round(totalCalories / 7), // Always divide by 7 for weekly average
        averageProtein: Math.round(totalProtein / 7),
        averageFats: Math.round(totalFats / 7),
        averageCarbs: Math.round(totalCarbs / 7),
        totalEntries: entries.length,
        daysWithEntries
      };
    } catch (error) {
      console.error('Error fetching weekly nutrition summary:', error);
      return {
        averageCalories: 0,
        averageProtein: 0,
        averageFats: 0,
        averageCarbs: 0,
        totalEntries: 0,
        daysWithEntries: 0
      };
    }
  }
}

export const dbService = new DatabaseService();
