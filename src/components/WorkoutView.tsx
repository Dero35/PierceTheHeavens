import { useState } from "react";
import { Workout, Exercise } from "../types";
import LinkifyText from "./LinkifyText";
import QuickEditExercise from "./QuickEditExercise";
import { useToast } from "./ui/Toast";

interface WorkoutViewProps {
  workout: Workout;
  onUpdate: (workout: Workout) => void;
  onEdit: (workout: Workout) => void;
  onClose: () => void;
  onQuickEditExercise?: (workoutId: string, exercise: Exercise) => Promise<boolean>;
}

export default function WorkoutView({ workout, onUpdate, onEdit, onClose, onQuickEditExercise }: WorkoutViewProps) {
  // Edit mode state for potential future inline editing features
  // const [isEditMode, setIsEditMode] = useState(false);
  const [localWorkout, setLocalWorkout] = useState<Workout>(workout);
  const [quickEditingExercise, setQuickEditingExercise] = useState<Exercise | null>(null);
  const toast = useToast();

  const toggleSetCompletion = (exerciseId: string, setIndex: number) => {
    const updatedWorkout = {
      ...localWorkout,
      exercises: localWorkout.exercises.map(exercise => {
        if (exercise.id === exerciseId) {
          const completedSets = exercise.completedSets || Array(exercise.sets).fill(false);
          completedSets[setIndex] = !completedSets[setIndex];
          return { ...exercise, completedSets };
        }
        return exercise;
      })
    };
    
    setLocalWorkout(updatedWorkout);
    onUpdate(updatedWorkout);
  };

  const getCompletionPercentage = () => {
    let totalSets = 0;
    let completedSets = 0;
    
    localWorkout.exercises.forEach(exercise => {
      totalSets += exercise.sets;
      if (exercise.completedSets) {
        completedSets += exercise.completedSets.filter(Boolean).length;
      }
    });
    
    return totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;
  };

  const markWorkoutComplete = () => {
    const updatedWorkout = {
      ...localWorkout,
      isCompleted: true,
      exercises: localWorkout.exercises.map(exercise => ({
        ...exercise,
        completedSets: Array(exercise.sets).fill(true)
      }))
    };
    
    setLocalWorkout(updatedWorkout);
    onUpdate(updatedWorkout);
  };

  const resetWorkout = () => {
    const updatedWorkout = {
      ...localWorkout,
      isCompleted: false,
      exercises: localWorkout.exercises.map(exercise => ({
        ...exercise,
        completedSets: Array(exercise.sets).fill(false)
      }))
    };
    
    setLocalWorkout(updatedWorkout);
    onUpdate(updatedWorkout);
  };

  const handleQuickEditSave = async (updatedExercise: Exercise) => {
    if (onQuickEditExercise) {
      const success = await onQuickEditExercise(localWorkout.id, updatedExercise);
      if (success) {
        // Update local state
        const updatedWorkout = {
          ...localWorkout,
          exercises: localWorkout.exercises.map(ex =>
            ex.id === updatedExercise.id ? updatedExercise : ex
          )
        };
        setLocalWorkout(updatedWorkout);
        setQuickEditingExercise(null);
      } else {
        toast.error("Couldn't save the exercise. Please try again.");
      }
    } else {
      // Fallback: just update locally without persisting
      const updatedWorkout = {
        ...localWorkout,
        exercises: localWorkout.exercises.map(ex =>
          ex.id === updatedExercise.id ? updatedExercise : ex
        )
      };
      setLocalWorkout(updatedWorkout);
      onUpdate(updatedWorkout);
      setQuickEditingExercise(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const completionPercentage = getCompletionPercentage();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">{localWorkout.name}</h2>
              <p className="text-gray-400">{formatDate(localWorkout.date)}</p>
              {localWorkout.duration && (
                <p className="text-gray-400 text-sm">{localWorkout.duration} minutes</p>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onEdit(localWorkout)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
              >
                Edit Workout
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white rounded-md transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Progress</span>
              <span className="text-sm text-gray-300">{completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-2 mb-6">
            <button
              onClick={markWorkoutComplete}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors text-sm"
            >
              Mark All Complete
            </button>
            <button
              onClick={resetWorkout}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors text-sm"
            >
              Reset All
            </button>
          </div>

          {/* Exercises */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Exercises ({localWorkout.exercises.length})</h3>
            
            {localWorkout.exercises.map((exercise) => {
              const completedSets = exercise.completedSets || Array(exercise.sets).fill(false);
              const completedCount = completedSets.filter(Boolean).length;
              
              return (
                <div key={exercise.id} className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-white text-lg">{exercise.name}</h4>
                      <p className="text-gray-400 text-sm">
                        {exercise.repsPerSet && exercise.repsPerSet.length > 0 ? (
                          <>
                            {exercise.sets} sets: {exercise.repsPerSet.join(', ')} reps
                            {exercise.weight && ` @ ${exercise.weight}`}
                          </>
                        ) : (
                          <>
                            {exercise.sets} sets × {exercise.reps} reps
                            {exercise.weight && ` @ ${exercise.weight}`}
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      {/* Quick Edit Button */}
                      <button
                        onClick={() => setQuickEditingExercise(exercise)}
                        className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-600 rounded-md transition-colors"
                        title="Quick Edit"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <div className="text-right">
                        <div className="text-sm text-gray-300">
                          {completedCount} / {exercise.sets} sets
                        </div>
                        <div className="text-xs text-gray-400">
                          {Math.round((completedCount / exercise.sets) * 100)}% complete
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Set Checkboxes */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 mb-3">
                    {Array.from({ length: exercise.sets }, (_, setIndex) => (
                      <button
                        key={setIndex}
                        onClick={() => toggleSetCompletion(exercise.id, setIndex)}
                        className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                          completedSets[setIndex]
                            ? 'bg-green-600 border-green-500 text-white'
                            : 'bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500'
                        }`}
                      >
                        <div className="text-center">
                          <div className="text-xs mb-1">Set {setIndex + 1}</div>
                          <div className="text-sm font-medium">
                            {exercise.repsPerSet && exercise.repsPerSet[setIndex] 
                              ? exercise.repsPerSet[setIndex] 
                              : exercise.reps} reps
                          </div>
                          {exercise.weight && (
                            <div className="text-xs text-gray-300">{exercise.weight}</div>
                          )}
                        </div>
                        {completedSets[setIndex] && (
                          <svg className="w-4 h-4 mx-auto mt-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Exercise Notes */}
                  {exercise.notes && (
                    <div className="mt-3 p-3 bg-gray-600 rounded-lg">
                      <p className="text-sm text-gray-300 italic"><LinkifyText text={exercise.notes} /></p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Workout Notes */}
          {localWorkout.notes && (
            <div className="mt-6 p-4 bg-gray-700 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Workout Notes</h4>
              <p className="text-sm text-gray-400 italic"><LinkifyText text={localWorkout.notes} /></p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Edit Modal */}
      {quickEditingExercise && (
        <QuickEditExercise
          exercise={quickEditingExercise}
          onSave={handleQuickEditSave}
          onCancel={() => setQuickEditingExercise(null)}
        />
      )}
    </div>
  );
}
