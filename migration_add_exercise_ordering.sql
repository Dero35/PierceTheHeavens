-- Migration to add order_index column for exercise ordering
-- Run this after the reps_per_set migration

-- Add the order_index column
ALTER TABLE exercises 
ADD COLUMN order_index INTEGER DEFAULT 0;

-- Update existing exercises to have sequential order based on creation time
-- Using a CTE (Common Table Expression) to work around PostgreSQL window function limitation
WITH ordered_exercises AS (
  SELECT 
    id,
    row_number() OVER (PARTITION BY workout_id ORDER BY created_at) - 1 AS new_order_index
  FROM exercises
  WHERE order_index = 0
)
UPDATE exercises 
SET order_index = ordered_exercises.new_order_index
FROM ordered_exercises
WHERE exercises.id = ordered_exercises.id;

-- Add index for better query performance
CREATE INDEX idx_exercises_workout_order ON exercises(workout_id, order_index);

-- Add comment to explain the column
COMMENT ON COLUMN exercises.order_index IS 'Order of exercise within the workout (0-based index for drag and drop reordering)';
