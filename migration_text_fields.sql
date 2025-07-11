-- Migration to change reps and weight from INTEGER/DECIMAL to TEXT
-- This allows more flexibility for users (ranges, bodyweight, complex setups, etc.)
-- Sets remains as INTEGER since it's always a simple count

-- Change reps from INTEGER to TEXT  
ALTER TABLE exercises 
ALTER COLUMN reps TYPE TEXT USING reps::TEXT;

-- Change weight from DECIMAL(5,2) to TEXT
ALTER TABLE exercises 
ALTER COLUMN weight TYPE TEXT USING weight::TEXT;

-- Add comments to explain the flexibility
COMMENT ON COLUMN exercises.reps IS 'Reps per set (flexible text: allows ranges like "8-12", notes, etc.)';
COMMENT ON COLUMN exercises.weight IS 'Weight used (flexible text: allows "bodyweight", "20kg + chains", ranges, etc.)';

-- Note: This migration is safe and non-destructive
-- Existing numeric data will be preserved as text equivalents
