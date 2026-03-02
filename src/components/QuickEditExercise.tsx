import { useState, useEffect } from "react";
import { Exercise } from "../types";

interface QuickEditExerciseProps {
  exercise: Exercise;
  onSave: (exercise: Exercise) => void;
  onCancel: () => void;
}

export default function QuickEditExercise({ exercise, onSave, onCancel }: QuickEditExerciseProps) {
  const [name, setName] = useState(exercise.name);
  const [sets, setSets] = useState(exercise.sets.toString());
  const [reps, setReps] = useState(exercise.reps);
  const [weight, setWeight] = useState(exercise.weight || '');
  const [notes, setNotes] = useState(exercise.notes || '');
  const [useVariableReps, setUseVariableReps] = useState<boolean>(
    !!(exercise.repsPerSet && exercise.repsPerSet.length > 0)
  );
  const [repsPerSet, setRepsPerSet] = useState<string[]>(
    exercise.repsPerSet || Array(exercise.sets).fill(exercise.reps)
  );

  // Update repsPerSet array when sets count changes
  useEffect(() => {
    const setsNum = parseInt(sets) || 1;
    setRepsPerSet(prev => {
      if (setsNum > prev.length) {
        // Add more sets with default reps
        return [...prev, ...Array(setsNum - prev.length).fill(reps)];
      } else {
        // Remove extra sets
        return prev.slice(0, setsNum);
      }
    });
  }, [sets, reps]);

  const handleRepsPerSetChange = (index: number, value: string) => {
    setRepsPerSet(prev => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleSave = () => {
    const setsNum = parseInt(sets) || 1;
    
    // Adjust completedSets array to match new sets count
    let completedSets = exercise.completedSets || Array(exercise.sets).fill(false);
    if (setsNum > completedSets.length) {
      completedSets = [...completedSets, ...Array(setsNum - completedSets.length).fill(false)];
    } else if (setsNum < completedSets.length) {
      completedSets = completedSets.slice(0, setsNum);
    }

    const updatedExercise: Exercise = {
      ...exercise,
      name,
      sets: setsNum,
      reps: useVariableReps ? repsPerSet[0] || '1' : reps,
      repsPerSet: useVariableReps ? repsPerSet : undefined,
      weight: weight || undefined,
      notes: notes || undefined,
      completedSets
    };

    onSave(updatedExercise);
  };

  const setsNum = parseInt(sets) || 1;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
      <div className="bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Quick Edit</h2>
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-white rounded-md transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* Exercise Name */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">Exercise Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Exercise name"
              />
            </div>

            {/* Sets and Reps Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Sets</label>
                <input
                  type="number"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  min="1"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {!useVariableReps && (
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Reps</label>
                  <input
                    type="text"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 10 or 8-12"
                  />
                </div>
              )}
            </div>

            {/* Variable Reps Toggle */}
            <div 
              className="flex items-center cursor-pointer"
              onClick={() => setUseVariableReps(!useVariableReps)}
            >
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                useVariableReps 
                  ? 'bg-blue-500 border-blue-500' 
                  : 'bg-gray-700 border-gray-500'
              }`}>
                {useVariableReps && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <span className="ml-2 text-sm text-gray-300">
                Different reps per set
              </span>
            </div>

            {/* Variable Reps Per Set */}
            {useVariableReps && (
              <div className="space-y-2">
                <label className="block text-sm text-gray-300">Reps per Set</label>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: setsNum }, (_, index) => (
                    <div key={index}>
                      <label className="block text-xs text-gray-400 mb-1">Set {index + 1}</label>
                      <input
                        type="text"
                        value={repsPerSet[index] || ''}
                        onChange={(e) => handleRepsPerSetChange(index, e.target.value)}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Reps"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weight */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">Weight (optional)</label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 50kg, bodyweight"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Add notes, links, etc."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 mt-6">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors text-sm font-medium"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
