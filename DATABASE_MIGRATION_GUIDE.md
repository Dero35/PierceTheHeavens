# Database Migration Guide

## Adding Individual Reps Per Set Support

This guide helps you migrate your existing Pierce The Heavens database to support the new individual reps per set feature.

### If you're using Local Database Mode
No action needed! The feature will work automatically since local storage is schema-less.

### If you're using Supabase

#### Option 1: Run Migration in Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to "SQL Editor"
3. Run the migration script from `migration_add_reps_per_set.sql`

#### Option 2: Create New Database (Recommended for small datasets)
1. Back up your existing data
2. Delete and recreate the tables using `production_database_schema.sql`
3. Re-import your data

### Migration Script
The migration adds a new column `reps_per_set` to the `exercises` table:

```sql
ALTER TABLE exercises 
ADD COLUMN reps_per_set INTEGER[] DEFAULT NULL;
```

### What This Enables
- **Backward Compatibility**: Existing workouts continue to work
- **Individual Reps**: New workouts can have different reps per set
- **Fallback**: If `reps_per_set` is null, uses the original `reps` value

### Example Usage
- **Old format**: "3 sets × 8 reps" (all sets have 8 reps)
- **New format**: "3 sets: 8, 6, 4 reps" (pyramid set)

### Troubleshooting
- If you see database errors, ensure the migration completed successfully
- Check that your Supabase user has table modification permissions
- Contact support if you need help with the migration
