import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Workout, Exercise } from "../types";
import DraggableExercise from "./DraggableExercise";

interface WorkoutFormProps {
  selectedDate: string | null;
  editingWorkout: Workout | null;
  onSave: (workout: Workout) => void;
  onCancel: () => void;
}

export default function WorkoutForm({ selectedDate, editingWorkout, onSave, onCancel }: WorkoutFormProps) {
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [notes, setNotes] = useState('');
  const [duration, setDuration] = useState('');

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (editingWorkout) {
      setWorkoutName(editingWorkout.name);
      setExercises(editingWorkout.exercises);
      setNotes(editingWorkout.notes || '');
      setDuration(editingWorkout.duration?.toString() || '');
    } else {
      setWorkoutName('');
      setExercises([]);
      setNotes('');
      setDuration('');
    }
  }, [editingWorkout]);

  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  // Helper function to parse and validate numeric input
  const parseNumericInput = (value: string, defaultValue: number | undefined = 1, allowFloat: boolean = false): number | undefined => {
    if (value === '') return defaultValue;
    const parsed = allowFloat ? parseFloat(value) : parseInt(value);
    return isNaN(parsed) || parsed <= 0 ? defaultValue : parsed;
  };

  const addExercise = () => {
    const newExercise: Exercise = {
      id: generateUUID(),
      name: '',
      sets: 1,
      reps: 1,
      weight: undefined,
      notes: '',
      completedSets: [false], // Initialize with one uncompleted set
      orderIndex: exercises.length // Set order index based on current position
    };
    setExercises([...exercises, newExercise]);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setExercises((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over?.id);

        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update orderIndex for all items
        return newItems.map((item, index) => ({
          ...item,
          orderIndex: index
        }));
      });
    }
  };

  const updateExercise = (id: string, updates: Partial<Exercise>) => {
    setExercises(exercises.map(exercise => {
      if (exercise.id === id) {
        const updatedExercise = { ...exercise, ...updates };
        
        // If sets number changed, update completedSets array and repsPerSet array
        if (updates.sets !== undefined && updates.sets !== exercise.sets) {
          updatedExercise.completedSets = Array(updates.sets).fill(false);
          // Initialize repsPerSet with default reps if it doesn't exist
          if (updatedExercise.repsPerSet) {
            // Adjust existing repsPerSet array
            if (updates.sets > exercise.sets) {
              // Add new sets with default reps
              updatedExercise.repsPerSet = [
                ...updatedExercise.repsPerSet,
                ...Array(updates.sets - exercise.sets).fill(updatedExercise.reps)
              ];
            } else {
              // Remove excess sets
              updatedExercise.repsPerSet = updatedExercise.repsPerSet.slice(0, updates.sets);
            }
          }
        }
        
        return updatedExercise;
      }
      return exercise;
    }));
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(exercise => exercise.id !== id));
  };

  const enableIndividualReps = (exerciseId: string) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise) {
      const repsPerSet = Array(exercise.sets).fill(exercise.reps);
      updateExercise(exerciseId, { repsPerSet });
    }
  };

  const disableIndividualReps = (exerciseId: string) => {
    updateExercise(exerciseId, { repsPerSet: undefined });
  };

  const updateIndividualReps = (exerciseId: string, setIndex: number, reps: number) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise && exercise.repsPerSet) {
      const newRepsPerSet = [...exercise.repsPerSet];
      newRepsPerSet[setIndex] = reps;
      updateExercise(exerciseId, { repsPerSet: newRepsPerSet });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workoutName || exercises.length === 0) {
      alert('Please add a workout name and at least one exercise');
      return;
    }

    const workout: Workout = {
      id: editingWorkout?.id || generateUUID(),
      date: editingWorkout?.date || selectedDate || new Date().toISOString().split('T')[0],
      name: workoutName,
      exercises: exercises.filter(ex => ex.name.trim() !== '').map(ex => ({
        ...ex,
        completedSets: ex.completedSets || Array(ex.sets).fill(false)
      })),
      duration: duration ? parseNumericInput(duration, undefined) : undefined,
      notes: notes || undefined,
      isCompleted: false
    };

    onSave(workout);
    
    // Reset form
    setWorkoutName('');
    setExercises([]);
    setNotes('');
    setDuration('');
  };

  const currentDate = editingWorkout?.date || selectedDate || new Date().toISOString().split('T')[0];

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">
          {editingWorkout ? 'Edit Workout' : 'New Workout'}
        </h2>
        <div className="text-gray-400">
          {new Date(currentDate).toLocaleDateString()}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Workout Name
          </label>
          <input
            type="text"
            value={workoutName}
            onChange={(e) => setWorkoutName(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Push Day, Leg Day, Upper Body"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-gray-300">
              Exercises
            </label>
            <button
              type="button"
              onClick={addExercise}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm transition-colors"
            >
              Add Exercise
            </button>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="space-y-4">
              <SortableContext
                items={exercises.map(ex => ex.id)}
                strategy={verticalListSortingStrategy}
              >
                {exercises.map((exercise, index) => (
                  <DraggableExercise
                    key={exercise.id}
                    exercise={exercise}
                    index={index}
                  >
                    <div className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-white font-medium">Exercise {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeExercise(exercise.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Exercise Name</label>
                    <input
                      type="text"
                      value={exercise.name}
                      onChange={(e) => updateExercise(exercise.id, { name: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Bench Press"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Sets</label>
                    <input
                      type="text"
                      value={exercise.sets}
                      onChange={(e) => updateExercise(exercise.id, { sets: parseNumericInput(e.target.value, 1) || 1 })}
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs text-gray-400">Reps</label>
                      <button
                        type="button"
                        onClick={() => exercise.repsPerSet ? disableIndividualReps(exercise.id) : enableIndividualReps(exercise.id)}
                        className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        {exercise.repsPerSet ? 'Use same reps' : 'Individual sets'}
                      </button>
                    </div>
                    
                    {exercise.repsPerSet ? (
                      <div className="space-y-1">
                        {exercise.repsPerSet.map((reps, setIndex) => (
                          <div key={setIndex} className="flex items-center space-x-2">
                            <span className="text-xs text-gray-400 w-8">Set {setIndex + 1}:</span>
                            <input
                              type="text"
                              value={reps}
                              onChange={(e) => updateIndividualReps(exercise.id, setIndex, parseNumericInput(e.target.value, 1) || 1)}
                              className="flex-1 px-2 py-1 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                              placeholder="1"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={exercise.reps}
                        onChange={(e) => updateExercise(exercise.id, { reps: parseNumericInput(e.target.value, 1) || 1 })}
                        className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
                    <input
                      type="text"
                      value={exercise.weight || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '') {
                          updateExercise(exercise.id, { weight: undefined });
                        } else {
                          const parsed = parseFloat(value);
                          if (!isNaN(parsed) && parsed > 0) {
                            updateExercise(exercise.id, { weight: parsed });
                          }
                        }
                      }}
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs text-gray-400 mb-1">Notes</label>
                  <input
                    type="text"
                    value={exercise.notes || ''}
                    onChange={(e) => updateExercise(exercise.id, { notes: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Felt heavy, good form"
                  />
                </div>
                    </div>
                  </DraggableExercise>
            ))}
              </SortableContext>

            {exercises.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                <p>No exercises added yet. Click &quot;Add Exercise&quot; to get started.</p>
              </div>
            )}
            </div>
          </DndContext>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Duration (minutes)
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Workout Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="How did it feel? Any observations?"
            />
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition-colors font-medium"
          >
            {editingWorkout ? 'Update Workout' : 'Save Workout'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
