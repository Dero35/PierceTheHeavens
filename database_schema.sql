-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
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

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;

-- Create policies for Row Level Security
-- Users can only see their own data
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (id = auth.uid()::uuid);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (id = auth.uid()::uuid);

CREATE POLICY "Users can view their own workouts" ON workouts
    FOR SELECT USING (user_id = auth.uid()::uuid);

CREATE POLICY "Users can insert their own workouts" ON workouts
    FOR INSERT WITH CHECK (user_id = auth.uid()::uuid);

CREATE POLICY "Users can update their own workouts" ON workouts
    FOR UPDATE USING (user_id = auth.uid()::uuid);

CREATE POLICY "Users can delete their own workouts" ON workouts
    FOR DELETE USING (user_id = auth.uid()::uuid);

CREATE POLICY "Users can view exercises for their workouts" ON exercises
    FOR SELECT USING (workout_id IN (
        SELECT id FROM workouts WHERE user_id = auth.uid()::uuid
    ));

CREATE POLICY "Users can insert exercises for their workouts" ON exercises
    FOR INSERT WITH CHECK (workout_id IN (
        SELECT id FROM workouts WHERE user_id = auth.uid()::uuid
    ));

CREATE POLICY "Users can update exercises for their workouts" ON exercises
    FOR UPDATE USING (workout_id IN (
        SELECT id FROM workouts WHERE user_id = auth.uid()::uuid
    ));

CREATE POLICY "Users can delete exercises for their workouts" ON exercises
    FOR DELETE USING (workout_id IN (
        SELECT id FROM workouts WHERE user_id = auth.uid()::uuid
    ));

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
