import { useState } from 'react';
import { NutritionProfile } from '../types';

interface NutritionProfileFormProps {
  profile: NutritionProfile | null;
  onSave: (profile: NutritionProfile) => void;
  onCancel: () => void;
}

export default function NutritionProfileForm({ profile, onSave, onCancel }: NutritionProfileFormProps) {
  const [calories, setCalories] = useState(profile?.dailyCaloriesGoal || 2000);
  const [protein, setProtein] = useState(profile?.dailyProteinGoal || 150);
  const [fats, setFats] = useState(profile?.dailyFatsGoal || 70);
  const [carbs, setCarbs] = useState(profile?.dailyCarbsGoal || 250);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert NaN to default values only at submission time
    const finalCalories = isNaN(calories) ? 2000 : calories;
    const finalProtein = isNaN(protein) ? 150 : protein;
    const finalFats = isNaN(fats) ? 70 : fats;
    const finalCarbs = isNaN(carbs) ? 250 : carbs;
    
    if (finalCalories <= 0 || finalProtein <= 0 || finalFats <= 0 || finalCarbs <= 0) {
      alert('All values must be greater than 0');
      return;
    }

    const updatedProfile: NutritionProfile = {
      id: profile?.id || '',
      userId: profile?.userId || '',
      dailyCaloriesGoal: finalCalories,
      dailyProteinGoal: finalProtein,
      dailyFatsGoal: finalFats,
      dailyCarbsGoal: finalCarbs,
      createdAt: profile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(updatedProfile);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-4">
          {profile ? 'Edit' : 'Set'} Daily Nutrition Goals
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Daily Calories Goal
            </label>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Daily Protein Goal (g)
            </label>
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Daily Fats Goal (g)
            </label>
            <input
              type="number"
              value={fats}
              onChange={(e) => setFats(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Daily Carbs Goal (g)
            </label>
            <input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              required
            />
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
              Save Goals
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
