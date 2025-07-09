import { useState, useEffect } from "react";
import { Geist } from "next/font/google";
import { Exercise, Workout } from "../types";
import Calendar from "../components/Calendar";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";
import WorkoutView from "../components/WorkoutView";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'workout' | 'history'>('calendar');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [viewingWorkout, setViewingWorkout] = useState<Workout | null>(null);

  // Load workouts from localStorage on component mount
  useEffect(() => {
    const savedWorkouts = localStorage.getItem('workouts');
    if (savedWorkouts) {
      setWorkouts(JSON.parse(savedWorkouts));
    }
  }, []);

  // Save workouts to localStorage whenever workouts change
  useEffect(() => {
    localStorage.setItem('workouts', JSON.stringify(workouts));
  }, [workouts]);

  const handleSaveWorkout = (workout: Workout) => {
    setWorkouts(prev => {
      const existingIndex = prev.findIndex(w => w.id === workout.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = workout;
        return updated;
      }
      return [...prev, workout];
    });
    setEditingWorkout(null);
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkouts(prev => prev.filter(w => w.id !== id));
  };

  const handleEditWorkout = (workout: Workout) => {
    setEditingWorkout(workout);
    setActiveTab('workout');
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setActiveTab('workout');
  };

  const handleWorkoutView = (workout: Workout) => {
    setViewingWorkout(workout);
  };

  const handleWorkoutUpdate = (updatedWorkout: Workout) => {
    setWorkouts(prev => prev.map(w => w.id === updatedWorkout.id ? updatedWorkout : w));
    setViewingWorkout(updatedWorkout);
  };

  const handleWorkoutEdit = (workout: Workout) => {
    setEditingWorkout(workout);
    setViewingWorkout(null);
    setActiveTab('workout');
  };

  const getWorkoutForDate = (date: string) => {
    return workouts.find(w => w.date === date);
  };

  const handleLogout = () => {
    // Clear any user session data if needed
    window.location.href = '/';
  };

  return (
    <div className={`${geistSans.className} min-h-screen bg-gray-900 text-white`}>
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold">Pierce The Heavens</h1>
            <button 
              onClick={handleLogout}
              className="text-gray-400 hover:text-white transition-colors"
              title="Logout"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-gray-800 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'calendar'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setActiveTab('workout')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'workout'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              Workout
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'history'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              History
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'calendar' && (
          <Calendar
            workouts={workouts}
            onDateSelect={handleDateSelect}
            onWorkoutView={handleWorkoutView}
            onWorkoutSelect={handleEditWorkout}
          />
        )}
        
        {activeTab === 'workout' && (
          <WorkoutForm
            selectedDate={selectedDate}
            editingWorkout={editingWorkout}
            onSave={handleSaveWorkout}
            onCancel={() => {
              setEditingWorkout(null);
              setSelectedDate(null);
            }}
          />
        )}
        
        {activeTab === 'history' && (
          <WorkoutList
            workouts={workouts}
            onEdit={handleEditWorkout}
            onDelete={handleDeleteWorkout}
          />
        )}
        
        {viewingWorkout && (
          <WorkoutView
            workout={viewingWorkout}
            onUpdate={handleWorkoutUpdate}
            onEdit={handleWorkoutEdit}
            onClose={() => setViewingWorkout(null)}
          />
        )}
      </main>
    </div>
  );
}
