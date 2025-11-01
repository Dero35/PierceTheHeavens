import { Workout } from "../types";
import { workoutClipboard } from "../lib/workoutClipboard";

interface WorkoutListProps {
  workouts: Workout[];
  onEdit: (workout: Workout) => void;
  onDelete: (id: string) => void;
}

export default function WorkoutList({ workouts, onEdit, onDelete }: WorkoutListProps) {
  const sortedWorkouts = [...workouts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDelete = (id: string, workoutName: string) => {
    if (confirm(`Are you sure you want to delete the workout "${workoutName}"?`)) {
      onDelete(id);
    }
  };

  const handleCopyWorkout = (workout: Workout) => {
    workoutClipboard.copyWorkout(workout);
    // TODO: Replace with proper toast notification
    alert(`Copied "${workout.name}" to clipboard!`);
  };

  if (workouts.length === 0) {
    return (
      <div className="bg-panel border border-subtle rounded-lg p-8 text-center shadow-lg">
        <svg className="w-16 h-16 mx-auto mb-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 className="text-xl font-semibold text-heading mb-2">No Workouts Yet</h3>
        <p className="text-muted mb-4">Start tracking your workouts to see them here.</p>
        <p className="text-sm text-muted">Use the Calendar or Workout tabs to add your first workout.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-heading">Workout History</h2>
        <div className="text-muted text-sm">
          {workouts.length} workout{workouts.length !== 1 ? 's' : ''} recorded
        </div>
      </div>

      <div className="space-y-4">
        {sortedWorkouts.map((workout) => (
          <div key={workout.id} className="bg-panel border border-subtle rounded-lg p-6 shadow-lg">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-heading mb-1">{workout.name}</h3>
                <p className="text-muted text-sm">{formatDate(workout.date)}</p>
                {workout.duration && (
                  <p className="text-muted text-sm">{workout.duration} minutes</p>
                )}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => onEdit(workout)}
                  className="p-2 text-accent hover:text-accent hover:bg-surface rounded-md transition-colors"
                  title="Edit workout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={() => handleCopyWorkout(workout)}
                  className="p-2 text-emerald-400 hover:text-emerald-300 hover:bg-surface rounded-md transition-colors"
                  title="Copy workout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
                <button
                  onClick={() => handleDelete(workout.id, workout.name)}
                  className="p-2 text-accent hover:text-accent hover:bg-surface rounded-md transition-colors"
                  title="Delete workout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted">Exercises ({workout.exercises.length})</h4>
              <div className="grid gap-3">
                {workout.exercises.map((exercise) => (
                  <div key={exercise.id} className="bg-input border border-subtle rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-heading">{exercise.name}</h5>
                      <div className="text-sm text-muted">
                        {exercise.repsPerSet && exercise.repsPerSet.length > 0 ? (
                          <>
                            {exercise.sets} sets: {exercise.repsPerSet.join(', ')} reps
                            {exercise.weight && ` @ ${exercise.weight}`}
                          </>
                        ) : (
                          <>
                            {exercise.sets} × {exercise.reps}
                            {exercise.weight && ` @ ${exercise.weight}`}
                          </>
                        )}
                      </div>
                    </div>
                    {exercise.notes && (
                      <p className="text-sm text-muted italic">{exercise.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {workout.notes && (
              <div className="mt-4 pt-4 border-t border-subtle">
                <h4 className="text-sm font-medium text-muted mb-2">Workout Notes</h4>
                <p className="text-sm text-muted italic">{workout.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
