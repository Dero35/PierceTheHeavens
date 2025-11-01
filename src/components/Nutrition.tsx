import { useState } from 'react';
import { NutritionProfile, NutritionEntry, NutritionSummary, WeeklyNutritionSummary } from '../types';
import NutritionProfileForm from './NutritionProfileForm';
import NutritionForm from './NutritionForm';

interface NutritionProps {
  profile: NutritionProfile | null;
  onProfileUpdate: (profile: NutritionProfile) => void;
  onEntryUpdate: (entries: NutritionEntry[]) => void | Promise<void>;
  entries: NutritionEntry[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  weeklyStats: WeeklyNutritionSummary;
}

export default function Nutrition({ 
  profile, 
  onProfileUpdate, 
  onEntryUpdate, 
  entries, 
  selectedDate, 
  onDateChange, 
  weeklyStats 
}: NutritionProps) {
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<NutritionEntry | null>(null);
  const [showWeeklyStats, setShowWeeklyStats] = useState(false);

  // Calculate daily summary
  const dailySummary: NutritionSummary = {
    calories: {
      current: entries.reduce((sum, entry) => sum + entry.calories, 0),
      goal: profile?.dailyCaloriesGoal || 2000,
      percentage: 0
    },
    protein: {
      current: entries.reduce((sum, entry) => sum + entry.protein, 0),
      goal: profile?.dailyProteinGoal || 150,
      percentage: 0
    },
    fats: {
      current: entries.reduce((sum, entry) => sum + entry.fats, 0),
      goal: profile?.dailyFatsGoal || 70,
      percentage: 0
    },
    carbs: {
      current: entries.reduce((sum, entry) => sum + entry.carbs, 0),
      goal: profile?.dailyCarbsGoal || 250,
      percentage: 0
    }
  };

  // Calculate percentages
  dailySummary.calories.percentage = Math.round((dailySummary.calories.current / dailySummary.calories.goal) * 100);
  dailySummary.protein.percentage = Math.round((dailySummary.protein.current / dailySummary.protein.goal) * 100);
  dailySummary.fats.percentage = Math.round((dailySummary.fats.current / dailySummary.fats.goal) * 100);
  dailySummary.carbs.percentage = Math.round((dailySummary.carbs.current / dailySummary.carbs.goal) * 100);

  const handleProfileSave = (updatedProfile: NutritionProfile) => {
    onProfileUpdate(updatedProfile);
    setShowProfileForm(false);
  };

  const handleEntryAdd = () => {
    setEditingEntry(null);
    setShowEntryForm(true);
  };

  const handleEntryEdit = (entry: NutritionEntry) => {
    setEditingEntry(entry);
    setShowEntryForm(true);
  };

  const handleEntryDelete = (entryId: string) => {
    if (confirm('Are you sure you want to delete this meal?')) {
      const updatedEntries = entries.filter(entry => entry.id !== entryId);
      onEntryUpdate(updatedEntries);
    }
  };

  const handleEntrySave = (entry: NutritionEntry) => {
    let updatedEntries;
    if (editingEntry) {
      updatedEntries = entries.map(e => e.id === entry.id ? entry : e);
    } else {
      updatedEntries = [...entries, entry];
    }
    onEntryUpdate(updatedEntries);
    setShowEntryForm(false);
    setEditingEntry(null);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-yellow-500';
    if (percentage >= 50) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="flex h-full flex-col gap-4 sm:gap-6 overflow-hidden">
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Nutrition Tracking</h2>
          <div className="flex items-center space-x-3 sm:space-x-4">
            <button
              onClick={() => setShowWeeklyStats(!showWeeklyStats)}
              className="text-blue-400 hover:text-blue-300 transition-colors"
              title="Toggle weekly stats"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
            <button
              onClick={() => setShowProfileForm(true)}
              className="text-gray-400 hover:text-white transition-colors"
              title="Edit nutrition goals"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Date Selector */}
        <div className="bg-gray-800 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:block">
              <h3 className="text-lg font-semibold text-white">Date</h3>
              <p className="text-gray-400">{formatDate(selectedDate)}</p>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Weekly Stats */}
        {showWeeklyStats && (
          <div className="bg-gray-800 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Average</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{weeklyStats.averageCalories}</div>
              <div className="text-sm text-gray-400">Calories/day</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{weeklyStats.averageProtein}g</div>
              <div className="text-sm text-gray-400">Protein/day</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{weeklyStats.averageFats}g</div>
              <div className="text-sm text-gray-400">Fats/day</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">{weeklyStats.averageCarbs}g</div>
              <div className="text-sm text-gray-400">Carbs/day</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400 text-center">
            {weeklyStats.daysWithEntries} days with entries • {weeklyStats.totalEntries} total meals
          </div>
        </div>
        )}

        {/* Daily Progress */}
        <div className="bg-gray-800 rounded-lg p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">Daily Progress</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
            {/* Calories */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Calories</span>
                <span className="text-white text-xs sm:text-sm">{dailySummary.calories.current}/{dailySummary.calories.goal}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 sm:h-2">
                <div 
                  className={`rounded-full ${getProgressColor(dailySummary.calories.percentage)} h-full`}
                  style={{ width: `${Math.min(dailySummary.calories.percentage, 100)}%` }}
                />
              </div>
              <div className="text-[0.65rem] sm:text-xs text-gray-400">{dailySummary.calories.percentage}%</div>
            </div>

            {/* Protein */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Protein</span>
                <span className="text-white text-xs sm:text-sm">{dailySummary.protein.current}g/{dailySummary.protein.goal}g</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 sm:h-2">
                <div 
                  className={`rounded-full ${getProgressColor(dailySummary.protein.percentage)} h-full`}
                  style={{ width: `${Math.min(dailySummary.protein.percentage, 100)}%` }}
                />
              </div>
              <div className="text-[0.65rem] sm:text-xs text-gray-400">{dailySummary.protein.percentage}%</div>
            </div>

            {/* Fats */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Fats</span>
                <span className="text-white text-xs sm:text-sm">{dailySummary.fats.current}g/{dailySummary.fats.goal}g</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 sm:h-2">
                <div 
                  className={`rounded-full ${getProgressColor(dailySummary.fats.percentage)} h-full`}
                  style={{ width: `${Math.min(dailySummary.fats.percentage, 100)}%` }}
                />
              </div>
              <div className="text-[0.65rem] sm:text-xs text-gray-400">{dailySummary.fats.percentage}%</div>
            </div>

            {/* Carbs */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Carbs</span>
                <span className="text-white text-xs sm:text-sm">{dailySummary.carbs.current}g/{dailySummary.carbs.goal}g</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 sm:h-2">
                <div 
                  className={`rounded-full ${getProgressColor(dailySummary.carbs.percentage)} h-full`}
                  style={{ width: `${Math.min(dailySummary.carbs.percentage, 100)}%` }}
                />
              </div>
              <div className="text-[0.65rem] sm:text-xs text-gray-400">{dailySummary.carbs.percentage}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Meals */}
      <div className="flex-1 overflow-hidden">
        <div className="bg-gray-800 rounded-lg p-4 sm:p-6 flex h-full flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-lg font-semibold text-white">Meals</h3>
            <button
              onClick={handleEntryAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 sm:px-4 rounded-md transition-colors text-sm sm:text-base"
            >
              Add Meal
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 sm:pr-0">
            {entries.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-gray-400 space-y-2">
                <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <p>No meals logged for this date.</p>
                <p className="text-xs sm:text-sm">Tap &quot;Add Meal&quot; to get started.</p>
              </div>
            ) : (
              <div className="space-y-3 pb-2">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white truncate">{entry.mealName}</h4>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEntryEdit(entry)}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                          title="Edit meal"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEntryDelete(entry.id)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                          title="Delete meal"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3 text-xs sm:text-sm">
                      <div className="text-center">
                        <div className="font-medium text-blue-400">{entry.calories}</div>
                        <div className="text-gray-400">cal</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-green-400">{entry.protein}g</div>
                        <div className="text-gray-400">protein</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-yellow-400">{entry.fats}g</div>
                        <div className="text-gray-400">fats</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-purple-400">{entry.carbs}g</div>
                        <div className="text-gray-400">carbs</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showProfileForm && (
        <NutritionProfileForm
          profile={profile}
          onSave={handleProfileSave}
          onCancel={() => setShowProfileForm(false)}
        />
      )}

      {showEntryForm && (
        <NutritionForm
          entry={editingEntry}
          selectedDate={selectedDate}
          onSave={handleEntrySave}
          onCancel={() => {
            setShowEntryForm(false);
            setEditingEntry(null);
          }}
        />
      )}
    </div>
  );
}
