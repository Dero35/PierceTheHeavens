-- Migration: Create nutrition tracking tables
-- Description: Add tables for nutrition goals and daily meal tracking

-- Create nutrition_profiles table for user daily goals
CREATE TABLE nutrition_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    daily_calories_goal INTEGER NOT NULL DEFAULT 2000,
    daily_protein_goal INTEGER NOT NULL DEFAULT 150, -- in grams
    daily_fats_goal INTEGER NOT NULL DEFAULT 70, -- in grams
    daily_carbs_goal INTEGER NOT NULL DEFAULT 250, -- in grams
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id) -- Each user can have only one nutrition profile
);

-- Create nutrition_entries table for daily meal tracking
CREATE TABLE nutrition_entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    meal_name TEXT NOT NULL,
    calories INTEGER NOT NULL DEFAULT 0,
    protein INTEGER NOT NULL DEFAULT 0, -- in grams
    fats INTEGER NOT NULL DEFAULT 0, -- in grams
    carbs INTEGER NOT NULL DEFAULT 0, -- in grams
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX idx_nutrition_profiles_user_id ON nutrition_profiles(user_id);
CREATE INDEX idx_nutrition_entries_user_id ON nutrition_entries(user_id);
CREATE INDEX idx_nutrition_entries_date ON nutrition_entries(date);
CREATE INDEX idx_nutrition_entries_user_date ON nutrition_entries(user_id, date);

-- Add trigger to automatically update updated_at for nutrition_profiles
CREATE TRIGGER update_nutrition_profiles_updated_at
    BEFORE UPDATE ON nutrition_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add trigger to automatically update updated_at for nutrition_entries
CREATE TRIGGER update_nutrition_entries_updated_at
    BEFORE UPDATE ON nutrition_entries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample nutrition profiles for test users
INSERT INTO nutrition_profiles (user_id, daily_calories_goal, daily_protein_goal, daily_fats_goal, daily_carbs_goal)
SELECT 
    u.id,
    2200,
    160,
    75,
    275
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO nutrition_profiles (user_id, daily_calories_goal, daily_protein_goal, daily_fats_goal, daily_carbs_goal)
SELECT 
    u.id,
    1800,
    120,
    60,
    200
FROM users u WHERE u.email = 'jane@example.com';

-- Insert sample nutrition entries for testing
INSERT INTO nutrition_entries (user_id, date, meal_name, calories, protein, fats, carbs)
SELECT 
    u.id,
    CURRENT_DATE,
    'Breakfast - Oatmeal with berries',
    350,
    12,
    8,
    65
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO nutrition_entries (user_id, date, meal_name, calories, protein, fats, carbs)
SELECT 
    u.id,
    CURRENT_DATE,
    'Lunch - Chicken salad',
    450,
    35,
    15,
    25
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO nutrition_entries (user_id, date, meal_name, calories, protein, fats, carbs)
SELECT 
    u.id,
    CURRENT_DATE,
    'Dinner - Salmon with vegetables',
    520,
    40,
    22,
    30
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO nutrition_entries (user_id, date, meal_name, calories, protein, fats, carbs)
SELECT 
    u.id,
    CURRENT_DATE,
    'Breakfast - Greek yogurt',
    200,
    20,
    5,
    15
FROM users u WHERE u.email = 'jane@example.com';

INSERT INTO nutrition_entries (user_id, date, meal_name, calories, protein, fats, carbs)
SELECT 
    u.id,
    CURRENT_DATE,
    'Lunch - Quinoa bowl',
    380,
    15,
    12,
    55
FROM users u WHERE u.email = 'jane@example.com';

-- Add comments to explain the tables
COMMENT ON TABLE nutrition_profiles IS 'User nutrition goals and daily targets';
COMMENT ON TABLE nutrition_entries IS 'Daily meal entries with macronutrient tracking';
COMMENT ON COLUMN nutrition_profiles.daily_calories_goal IS 'Daily calorie target';
COMMENT ON COLUMN nutrition_profiles.daily_protein_goal IS 'Daily protein target in grams';
COMMENT ON COLUMN nutrition_profiles.daily_fats_goal IS 'Daily fats target in grams';
COMMENT ON COLUMN nutrition_profiles.daily_carbs_goal IS 'Daily carbs target in grams';
COMMENT ON COLUMN nutrition_entries.calories IS 'Calories for this meal';
COMMENT ON COLUMN nutrition_entries.protein IS 'Protein in grams for this meal';
COMMENT ON COLUMN nutrition_entries.fats IS 'Fats in grams for this meal';
COMMENT ON COLUMN nutrition_entries.carbs IS 'Carbs in grams for this meal';
