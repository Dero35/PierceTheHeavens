import { useState } from 'react';
import { NutritionEntry } from '../types';

interface NutritionFormProps {
  entry: NutritionEntry | null;
  selectedDate: string;
  onSave: (entry: NutritionEntry) => void;
  onCancel: () => void;
}

export default function NutritionForm({ entry, selectedDate, onSave, onCancel }: NutritionFormProps) {
  const [mealName, setMealName] = useState(entry?.mealName || '');
  const [calories, setCalories] = useState(entry?.calories || 0);
  const [protein, setProtein] = useState(entry?.protein || 0);
  const [fats, setFats] = useState(entry?.fats || 0);
  const [carbs, setCarbs] = useState(entry?.carbs || 0);

  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mealName.trim()) {
      alert('Please enter a meal name');
      return;
    }

    // Convert NaN to 0 only at submission time, not during input
    const finalCalories = isNaN(calories) ? 0 : calories;
    const finalProtein = isNaN(protein) ? 0 : protein;
    const finalFats = isNaN(fats) ? 0 : fats;
    const finalCarbs = isNaN(carbs) ? 0 : carbs;

    if (finalCalories < 0 || finalProtein < 0 || finalFats < 0 || finalCarbs < 0) {
      alert('All values must be 0 or greater');
      return;
    }

    const nutritionEntry: NutritionEntry = {
      id: entry?.id || generateUUID(),
      userId: entry?.userId || '',
      date: selectedDate,
      mealName: mealName.trim(),
      calories: finalCalories,
      protein: finalProtein,
      fats: finalFats,
      carbs: finalCarbs,
      createdAt: entry?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(nutritionEntry);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-4">
          {entry ? 'Edit' : 'Add'} Meal
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Meal Name
            </label>
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Breakfast - Oatmeal"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Calories
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                //min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Protein (g)
              </label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Fats (g)
              </label>
              <input
                type="number"
                value={fats}
                onChange={(e) => setFats(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Carbs (g)
              </label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              {entry ? 'Update' : 'Add'} Meal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
