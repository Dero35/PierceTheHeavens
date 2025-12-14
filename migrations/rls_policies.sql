-- =============================================
-- RLS POLICIES FOR PIERCE THE HEAVENS
-- Run this in Supabase SQL Editor AFTER enabling RLS
-- =============================================

-- Note: With Supabase Auth, the old 'users' table is no longer needed.
-- Supabase Auth manages users in auth.users automatically.
-- The user_id in your tables should now reference auth.uid()

-- =============================================
-- WORKOUTS TABLE
-- =============================================

-- Users can only see their own workouts
CREATE POLICY "Users can view own workouts"
ON public.workouts FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own workouts
CREATE POLICY "Users can create own workouts"
ON public.workouts FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own workouts
CREATE POLICY "Users can update own workouts"
ON public.workouts FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own workouts
CREATE POLICY "Users can delete own workouts"
ON public.workouts FOR DELETE
USING (auth.uid() = user_id);

-- =============================================
-- EXERCISES TABLE
-- =============================================

-- Users can view exercises for their own workouts
CREATE POLICY "Users can view own exercises"
ON public.exercises FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.workouts
    WHERE workouts.id = exercises.workout_id
    AND workouts.user_id = auth.uid()
  )
);

-- Users can create exercises for their own workouts
CREATE POLICY "Users can create exercises for own workouts"
ON public.exercises FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workouts
    WHERE workouts.id = workout_id
    AND workouts.user_id = auth.uid()
  )
);

-- Users can update exercises for their own workouts
CREATE POLICY "Users can update own exercises"
ON public.exercises FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.workouts
    WHERE workouts.id = exercises.workout_id
    AND workouts.user_id = auth.uid()
  )
);

-- Users can delete exercises for their own workouts
CREATE POLICY "Users can delete own exercises"
ON public.exercises FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.workouts
    WHERE workouts.id = exercises.workout_id
    AND workouts.user_id = auth.uid()
  )
);

-- =============================================
-- VAULT_ENTRIES TABLE (Public content)
-- =============================================

-- Anyone authenticated can view public vault entries
CREATE POLICY "Anyone can view public vault entries"
ON public.vault_entries FOR SELECT
USING (is_public = true);

-- Authenticated users can create vault entries
CREATE POLICY "Authenticated users can create vault entries"
ON public.vault_entries FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Authenticated users can update vault entries
CREATE POLICY "Authenticated users can update vault entries"
ON public.vault_entries FOR UPDATE
USING (auth.role() = 'authenticated');

-- Authenticated users can delete vault entries
CREATE POLICY "Authenticated users can delete vault entries"
ON public.vault_entries FOR DELETE
USING (auth.role() = 'authenticated');

-- =============================================
-- NUTRITION_PROFILES TABLE
-- =============================================

-- Users can view their own nutrition profile
CREATE POLICY "Users can view own nutrition profile"
ON public.nutrition_profiles FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own nutrition profile
CREATE POLICY "Users can create own nutrition profile"
ON public.nutrition_profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own nutrition profile
CREATE POLICY "Users can update own nutrition profile"
ON public.nutrition_profiles FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own nutrition profile
CREATE POLICY "Users can delete own nutrition profile"
ON public.nutrition_profiles FOR DELETE
USING (auth.uid() = user_id);

-- =============================================
-- NUTRITION_ENTRIES TABLE
-- =============================================

-- Users can view their own nutrition entries
CREATE POLICY "Users can view own nutrition entries"
ON public.nutrition_entries FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own nutrition entries
CREATE POLICY "Users can create own nutrition entries"
ON public.nutrition_entries FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own nutrition entries
CREATE POLICY "Users can update own nutrition entries"
ON public.nutrition_entries FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own nutrition entries
CREATE POLICY "Users can delete own nutrition entries"
ON public.nutrition_entries FOR DELETE
USING (auth.uid() = user_id);

-- =============================================
-- OLD USERS TABLE (Optional - can disable RLS or drop)
-- =============================================
-- Since we're now using Supabase Auth, you have two options:
-- 
-- Option A: Disable RLS on the users table (if you need it for legacy data)
-- ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
--
-- Option B: Drop the users table entirely (recommended if no longer needed)
-- DROP TABLE public.users CASCADE;
--
-- Option C: Keep it with permissive policies for migration
CREATE POLICY "Allow all access to legacy users table"
ON public.users FOR ALL
USING (true)
WITH CHECK (true);
