import { useMemo, useState } from "react";
import { Workout } from "../types";
import { workoutClipboard } from "../lib/workoutClipboard";
import LinkifyText from "./LinkifyText";
import { useDialogs } from "./ui/Dialogs";
import { useToast } from "./ui/Toast";

interface WorkoutListProps {
  workouts: Workout[];
  onEdit: (workout: Workout) => void;
  onDelete: (id: string) => void;
}

export default function WorkoutList({ workouts, onEdit, onDelete }: WorkoutListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { confirm } = useDialogs();
  const toast = useToast();

  const filteredWorkouts = useMemo(() => {
    const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
    const end = endDate ? new Date(`${endDate}T23:59:59`) : null;

    return [...workouts]
      .filter((workout) => {
        const matchesName = searchTerm.trim().length === 0
          ? true
          : workout.name.toLowerCase().includes(searchTerm.toLowerCase());

        if (!matchesName) {
          return false;
        }

        const workoutDate = new Date(workout.date);
        if (start && workoutDate < start) {
          return false;
        }
        if (end && workoutDate > end) {
          return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [workouts, searchTerm, startDate, endDate]);

  const hasActiveFilters = Boolean(searchTerm.trim() || startDate || endDate);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDelete = async (id: string, workoutName: string) => {
    const confirmed = await confirm({
      title: "Delete workout?",
      message: `"${workoutName}" will be permanently deleted.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (confirmed) {
      onDelete(id);
    }
  };

  const handleCopyWorkout = (workout: Workout) => {
    workoutClipboard.copyWorkout(workout);
    toast.success(`Copied "${workout.name}". Tap a free day in the calendar to paste it.`);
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
      <div
        className="sticky top-0 z-10 space-y-3 border-b border-subtle pb-4"
        style={{ background: "var(--color-bg)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-heading">Workout History</h2>
          <div className="flex items-center gap-2">
            <div className="text-muted text-sm">
              {hasActiveFilters ? filteredWorkouts.length : workouts.length} workout{(hasActiveFilters ? filteredWorkouts.length : workouts.length) !== 1 ? 's' : ''}
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`flex h-9 w-9 items-center justify-center rounded-md border border-subtle bg-input transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filtersOpen ? "text-accent" : "text-muted hover:text-muted-strong"}`}
              aria-expanded={filtersOpen}
              aria-label="Toggle workout filters"
              title="Toggle workout filters"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx={11} cy={11} r={7} />
                <path d="m20 20-3-3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div className="bg-panel border border-subtle rounded-lg p-4 sm:p-5 flex flex-col gap-3 sm:gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="flex flex-col">
                <label htmlFor="workout-search" className="text-xs uppercase tracking-wide text-muted mb-1">Search</label>
                <input
                  id="workout-search"
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Workout name"
                  className="w-full rounded-md border border-subtle bg-input px-3 py-2 text-sm text-heading placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="workout-start-date" className="text-xs uppercase tracking-wide text-muted mb-1">From</label>
                <input
                  id="workout-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full rounded-md border border-subtle bg-input px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="workout-end-date" className="text-xs uppercase tracking-wide text-muted mb-1">To</label>
                <input
                  id="workout-end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full rounded-md border border-subtle bg-input px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStartDate("");
                  setEndDate("");
                }}
                className="self-start text-xs text-accent hover:text-accent-hover transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {filteredWorkouts.length === 0 ? (
          <div className="bg-panel border border-subtle rounded-lg p-6 text-center text-muted shadow-lg">
            <p className="text-sm">No workouts match the current filters.</p>
          </div>
        ) : (
          filteredWorkouts.map((workout) => (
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
                        <p className="text-sm text-muted italic"><LinkifyText text={exercise.notes} /></p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {workout.notes && (
                <div className="mt-4 pt-4 border-t border-subtle">
                  <h4 className="text-sm font-medium text-muted mb-2">Workout Notes</h4>
                  <p className="text-sm text-muted italic"><LinkifyText text={workout.notes} /></p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
