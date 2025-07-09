import { useState, useEffect } from 'react';
import { Geist } from 'next/font/google';
import { dbService } from '../lib/database';
import { localDbService } from '../lib/localDatabase';
import { Workout } from '../types';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function DatabaseTest() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLocalMode, setIsLocalMode] = useState(false);

  useEffect(() => {
    setIsLocalMode(process.env.NEXT_PUBLIC_USE_LOCAL_DB === 'true');
    loadWorkouts();
  }, []);

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const loadWorkouts = async () => {
    setIsLoading(true);
    try {
      const data = await dbService.getWorkouts();
      setWorkouts(data);
      addTestResult(`✅ Loaded ${data.length} workouts`);
    } catch (error) {
      addTestResult(`❌ Error loading workouts: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCreateWorkout = async () => {
    const testWorkout: Workout = {
      id: `test-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      name: 'Test Workout',
      exercises: [
        {
          id: `ex-${Date.now()}`,
          name: 'Test Exercise',
          sets: 3,
          reps: 10,
          weight: 50,
          completedSets: [false, false, false],
          notes: 'Test exercise notes'
        }
      ],
      duration: 30,
      notes: 'Test workout notes',
      isCompleted: false
    };

    try {
      const success = await dbService.saveWorkout(testWorkout);
      if (success) {
        addTestResult('✅ Test workout created successfully');
        await loadWorkouts();
      } else {
        addTestResult('❌ Failed to create test workout');
      }
    } catch (error) {
      addTestResult(`❌ Error creating workout: ${error}`);
    }
  };

  const testUpdateProgress = async () => {
    if (workouts.length === 0) {
      addTestResult('❌ No workouts to update');
      return;
    }

    const workout = workouts[0];
    const updatedExercises = workout.exercises.map(ex => ({
      ...ex,
      completedSets: ex.completedSets?.map(() => true) || []
    }));

    try {
      const success = await dbService.updateWorkoutProgress(workout.id, updatedExercises);
      if (success) {
        addTestResult('✅ Workout progress updated successfully');
        await loadWorkouts();
      } else {
        addTestResult('❌ Failed to update workout progress');
      }
    } catch (error) {
      addTestResult(`❌ Error updating progress: ${error}`);
    }
  };

  const testDeleteWorkout = async () => {
    if (workouts.length === 0) {
      addTestResult('❌ No workouts to delete');
      return;
    }

    const workout = workouts[0];
    try {
      const success = await dbService.deleteWorkout(workout.id);
      if (success) {
        addTestResult('✅ Workout deleted successfully');
        await loadWorkouts();
      } else {
        addTestResult('❌ Failed to delete workout');
      }
    } catch (error) {
      addTestResult(`❌ Error deleting workout: ${error}`);
    }
  };

  const seedMockData = async () => {
    try {
      await dbService.seedMockData();
      addTestResult('✅ Mock data seeded successfully');
      await loadWorkouts();
    } catch (error) {
      addTestResult(`❌ Error seeding mock data: ${error}`);
    }
  };

  const clearAllData = async () => {
    try {
      await dbService.clearAllData();
      addTestResult('✅ All data cleared successfully');
      await loadWorkouts();
    } catch (error) {
      addTestResult(`❌ Error clearing data: ${error}`);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className={`${geistSans.className} min-h-screen bg-gray-900 text-white p-8`}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Database Testing Interface</h1>
          <div className="flex items-center space-x-4">
            <div className={`px-3 py-1 rounded-full text-sm ${
              isLocalMode ? 'bg-blue-600' : 'bg-green-600'
            }`}>
              {isLocalMode ? '🏠 Local Mode' : '☁️ Supabase Mode'}
            </div>
            <div className="text-gray-400">
              Workouts: {workouts.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Test Controls */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
            <div className="space-y-4">
              <button
                onClick={loadWorkouts}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 px-4 rounded-md transition-colors"
              >
                {isLoading ? 'Loading...' : 'Load Workouts'}
              </button>
              
              <button
                onClick={testCreateWorkout}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md transition-colors"
              >
                Create Test Workout
              </button>
              
              <button
                onClick={testUpdateProgress}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-md transition-colors"
              >
                Update Progress (First Workout)
              </button>
              
              <button
                onClick={testDeleteWorkout}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-md transition-colors"
              >
                Delete First Workout
              </button>
              
              <div className="border-t border-gray-700 pt-4">
                <h3 className="text-lg font-medium mb-2">Development Tools</h3>
                <button
                  onClick={seedMockData}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-md transition-colors mb-2"
                >
                  Seed Mock Data
                </button>
                
                <button
                  onClick={clearAllData}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md transition-colors"
                >
                  Clear All Data
                </button>
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Test Results</h2>
              <button
                onClick={clearResults}
                className="text-sm text-gray-400 hover:text-white"
              >
                Clear
              </button>
            </div>
            <div className="h-64 overflow-y-auto bg-gray-900 rounded-lg p-4">
              {testResults.length === 0 ? (
                <div className="text-gray-400 text-center py-8">
                  No test results yet. Run some tests!
                </div>
              ) : (
                <div className="space-y-2">
                  {testResults.map((result, index) => (
                    <div key={index} className="text-sm font-mono">
                      {result}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Current Workouts */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Current Workouts</h2>
          {workouts.length === 0 ? (
            <div className="text-gray-400 text-center py-8">
              No workouts found. Create some test workouts!
            </div>
          ) : (
            <div className="space-y-4">
              {workouts.map((workout) => (
                <div key={workout.id} className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{workout.name}</h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-400">{workout.date}</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        workout.isCompleted ? 'bg-green-600' : 'bg-orange-600'
                      }`}>
                        {workout.isCompleted ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {workout.exercises.length} exercises
                    {workout.duration && ` • ${workout.duration} minutes`}
                  </div>
                  {workout.notes && (
                    <div className="text-sm text-gray-400 mt-2 italic">
                      "{workout.notes}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
