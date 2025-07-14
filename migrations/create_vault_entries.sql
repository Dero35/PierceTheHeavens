-- Migration: Create vault_entries table
-- Description: Add table for storing knowledge vault entries

CREATE TABLE vault_entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    creator TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    tags TEXT[], -- Array of strings for tags
    is_public BOOLEAN DEFAULT true, -- For future use if you want user-specific vs shared content
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX idx_vault_entries_category ON vault_entries(category);
CREATE INDEX idx_vault_entries_created_at ON vault_entries(created_at DESC);
CREATE INDEX idx_vault_entries_is_public ON vault_entries(is_public);

-- Add trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_vault_entries_updated_at
    BEFORE UPDATE ON vault_entries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data (optional)
INSERT INTO vault_entries (title, creator, content, category, tags) VALUES
(
    'Universal Warm-Up Routine',
    'Pierce The Heavens Team',
    'A comprehensive warm-up routine suitable for any workout.

**Duration:** 10-15 minutes

**Steps:**
1. **Light Cardio (3-5 minutes)**
   - Marching in place
   - Arm circles
   - Gentle jumping jacks

2. **Dynamic Stretching (5-7 minutes)**
   - Leg swings (forward/back, side to side)
   - Arm swings
   - Torso twists
   - Hip circles

3. **Activation Exercises (3-5 minutes)**
   - Bodyweight squats
   - Push-ups (knee or full)
   - Lunges
   - Plank hold (30 seconds)

**Tips:**
- Start slowly and gradually increase intensity
- Focus on controlled movements
- Never skip the warm-up!',
    'warm-up',
    ARRAY['warm-up', 'preparation', 'mobility', 'injury-prevention']
),
(
    'Post-Workout Cool Down',
    'Pierce The Heavens Team',
    'Essential cool-down routine to help recovery and prevent soreness.

**Duration:** 10-15 minutes

**Phase 1: Gradual Cool Down (3-5 minutes)**
- Walk in place or slow walking
- Deep breathing exercises
- Gentle arm and leg movements

**Phase 2: Static Stretching (7-10 minutes)**
Hold each stretch for 30-60 seconds:

*Upper Body:*
- Chest stretch (doorway or wall)
- Shoulder cross-body stretch
- Tricep overhead stretch
- Neck gentle side bends

*Lower Body:*
- Hamstring stretch (sitting or standing)
- Quad stretch (standing or lying)
- Calf stretch against wall
- Hip flexor lunge stretch
- Pigeon pose (if comfortable)

**Phase 3: Relaxation (2-3 minutes)**
- Child''s pose or lying relaxation
- Deep breathing
- Progressive muscle relaxation

**Benefits:**
- Reduces muscle soreness
- Improves flexibility
- Helps heart rate return to normal
- Promotes recovery',
    'cool-down',
    ARRAY['cool-down', 'recovery', 'flexibility', 'stretching', 'injury-prevention']
),
(
    'Progressive Overload Principles',
    'Pierce The Heavens Team',
    'Understanding progressive overload - the key to continuous improvement.

**What is Progressive Overload?**
Progressive overload is gradually increasing the demands on your muscles to force adaptation and growth.

**Methods of Progressive Overload:**

1. **Increase Weight**
   - Add 2.5-5 lbs when you can complete all sets with good form
   - Most common and effective method

2. **Increase Repetitions**
   - Add 1-2 reps per set when weight increase isn''t possible
   - Great for building endurance

3. **Increase Sets**
   - Add an extra set to your exercise
   - Increases total training volume

4. **Increase Frequency**
   - Train the muscle group more often per week
   - Allow adequate recovery time

5. **Improve Range of Motion**
   - Focus on full range of motion
   - Increases muscle activation

6. **Decrease Rest Time**
   - Reduce rest between sets (with caution)
   - Increases workout intensity

**Implementation Tips:**
- Progress gradually - small consistent improvements
- Track your workouts to monitor progress
- Listen to your body and allow recovery
- Focus on form over ego lifting
- Be patient - results take time

**Common Mistakes:**
- Progressing too quickly
- Ignoring proper form
- Not allowing adequate recovery
- Inconsistent training',
    'training-principles',
    ARRAY['progression', 'strength', 'muscle-building', 'principles', 'advanced']
);

-- Add comments to the table
COMMENT ON TABLE vault_entries IS 'Storage for knowledge vault entries including workout tips, routines, and fitness information';
COMMENT ON COLUMN vault_entries.tags IS 'Array of tags for categorizing and searching entries';
COMMENT ON COLUMN vault_entries.is_public IS 'Whether the entry is visible to all users (future feature for user-specific content)';
