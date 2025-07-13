-- Migration to add reps_per_set column to exercises table
-- Run this on existing databases to support individual reps per set

-- Add the new column
ALTER TABLE exercises 
ADD COLUMN reps_per_set INTEGER[] DEFAULT NULL;

-- Add a comment to explain the column
COMMENT ON COLUMN exercises.reps_per_set IS 'Individual reps for each set (optional, falls back to reps column)';

-- Example: If you want to migrate existing data to use individual reps:
-- UPDATE exercises 
-- SET reps_per_set = ARRAY_FILL(reps, ARRAY[sets])
-- WHERE reps_per_set IS NULL;

-- Note: The above UPDATE is commented out because it's optional.
-- Existing exercises will continue to work with the fallback reps column.
