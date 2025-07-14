-- Pierce The Heavens - Production Database Schema
-- This schema supports custom password-based authentication

-- Create users table with password support
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password TEXT NOT NULL, -- Store hashed passwords
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workouts table
CREATE TABLE workouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    name TEXT NOT NULL,
    duration INTEGER, -- in minutes
    notes TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create exercises table
CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sets INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    reps_per_set INTEGER[] DEFAULT NULL, -- Individual reps for each set
    weight DECIMAL(5,2), -- in kg
    notes TEXT,
    completed_sets BOOLEAN[] DEFAULT ARRAY[]::BOOLEAN[],
    order_index INTEGER DEFAULT 0, -- Order within workout for drag and drop
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_workouts_user_id ON workouts(user_id);
CREATE INDEX idx_workouts_date ON workouts(date);
CREATE INDEX idx_exercises_workout_id ON exercises(workout_id);
CREATE INDEX idx_exercises_workout_order ON exercises(workout_id, order_index);
CREATE INDEX idx_users_email ON users(email);

-- Insert sample users for testing (passwords are "password123" and "password456")
INSERT INTO users (email, name, password) VALUES 
    ('john@example.com', 'John Doe', 'password123'),
    ('jane@example.com', 'Jane Smith', 'password456');

-- Insert sample workouts
INSERT INTO workouts (user_id, date, name, duration, notes, is_completed) 
SELECT 
    u.id,
    CURRENT_DATE,
    'Push Day',
    45,
    'Upper body strength training',
    true
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO workouts (user_id, date, name, duration, notes, is_completed) 
SELECT 
    u.id,
    CURRENT_DATE - INTERVAL '1 day',
    'Pull Day', 
    40,
    'Back and biceps workout',
    false
FROM users u WHERE u.email = 'john@example.com';

INSERT INTO workouts (user_id, date, name, duration, notes, is_completed)
SELECT 
    u.id,
    CURRENT_DATE,
    'Leg Day',
    60,
    'Lower body strength training',
    true  
FROM users u WHERE u.email = 'jane@example.com';

-- Insert sample exercises
INSERT INTO exercises (workout_id, name, sets, reps, weight, completed_sets, notes)
SELECT 
    w.id,
    'Bench Press',
    3,
    10,
    80.0,
    ARRAY[true, true, true],
    'Focus on form'
FROM workouts w 
JOIN users u ON w.user_id = u.id 
WHERE u.email = 'john@example.com' AND w.name = 'Push Day';

INSERT INTO exercises (workout_id, name, sets, reps, weight, completed_sets, notes)
SELECT 
    w.id,
    'Incline Dumbbell Press',
    3,
    12,
    30.0,
    ARRAY[true, true, false],
    'Control the weight'
FROM workouts w 
JOIN users u ON w.user_id = u.id 
WHERE u.email = 'john@example.com' AND w.name = 'Push Day';

INSERT INTO exercises (workout_id, name, sets, reps, weight, completed_sets, notes)
SELECT 
    w.id,
    'Pull-ups',
    3,
    8,
    0.0,
    ARRAY[true, false, false],
    'Bodyweight exercise'
FROM workouts w 
JOIN users u ON w.user_id = u.id 
WHERE u.email = 'john@example.com' AND w.name = 'Pull Day';

INSERT INTO exercises (workout_id, name, sets, reps, weight, completed_sets, notes)
SELECT 
    w.id,
    'Squats',
    4,
    15,
    100.0,
    ARRAY[true, true, true, true],
    'Deep squats'
FROM workouts w 
JOIN users u ON w.user_id = u.id 
WHERE u.email = 'jane@example.com' AND w.name = 'Leg Day';

INSERT INTO exercises (workout_id, name, sets, reps, weight, completed_sets, notes)
SELECT 
    w.id,
    'Romanian Deadlifts',
    3,
    12,
    60.0,
    ARRAY[true, true, false],
    'Focus on hamstrings'
FROM workouts w 
JOIN users u ON w.user_id = u.id 
WHERE u.email = 'jane@example.com' AND w.name = 'Leg Day';

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_workouts_updated_at BEFORE UPDATE ON workouts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
