import { createClient } from '@supabase/supabase-js';

// Only create Supabase client if we're not in local DB mode
const createSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables');
  }
  
  return createClient(supabaseUrl, supabaseKey);
};

// Export a function that creates the client only when needed
export const getSupabaseClient = () => {
  const isLocalDb = process.env.NEXT_PUBLIC_USE_LOCAL_DB === 'true';
  
  if (isLocalDb) {
    throw new Error('Supabase client should not be used in local DB mode');
  }
  
  return createSupabaseClient();
};

// Database types
export interface Database {
  public: {
    Tables: {
      workouts: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          name: string;
          duration: number | null;
          notes: string | null;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          name: string;
          duration?: number | null;
          notes?: string | null;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          name?: string;
          duration?: number | null;
          notes?: string | null;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      exercises: {
        Row: {
          id: string;
          workout_id: string;
          name: string;
          sets: number;
          reps: number;
          weight: number | null;
          notes: string | null;
          completed_sets: boolean[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_id: string;
          name: string;
          sets: number;
          reps: number;
          weight?: number | null;
          notes?: string | null;
          completed_sets?: boolean[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          workout_id?: string;
          name?: string;
          sets?: number;
          reps?: number;
          weight?: number | null;
          notes?: string | null;
          completed_sets?: boolean[] | null;
          created_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
