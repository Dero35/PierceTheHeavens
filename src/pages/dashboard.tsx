import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Geist } from "next/font/google";
import { Workout, User, VaultEntry } from "../types";
import { dbService } from "../lib/database";
import { authService } from "../lib/auth";
import Calendar from "../components/Calendar";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";
import WorkoutView from "../components/WorkoutView";
import ClipboardStatus from "../components/ClipboardStatus";
import Vault from "../components/Vault";
import VaultView from "../components/VaultView";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'workout' | 'history' | 'vault'>('calendar');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [viewingWorkout, setViewingWorkout] = useState<Workout | null>(null);
  const [viewingVaultEntry, setViewingVaultEntry] = useState<VaultEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // Check authentication and load user data
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        } else {
          router.push('/');
        }
      } catch (error) {
        console.error('Authentication check failed:', error);
        router.push('/');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Load workouts when user is set
  useEffect(() => {
    const loadWorkouts = async () => {
      if (user) {
        setIsLoading(true);
        try {
          const workoutsData = await dbService.getWorkouts();
          setWorkouts(workoutsData);
        } catch (error) {
          console.error('Failed to load workouts:', error);
          setWorkouts([]);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadWorkouts();
  }, [user]);

  // Load vault entries when user is set
  useEffect(() => {
    const loadVaultEntries = async () => {
      if (user) {
        try {
          const vaultData = await dbService.getVaultEntries();
          setVaultEntries(vaultData);
        } catch (error) {
          console.error('Failed to load vault entries:', error);
          setVaultEntries([]);
        }
      }
    };

    loadVaultEntries();
  }, [user]);

  const loadWorkouts = async () => {
    setIsLoading(true);
    try {
      const workoutsData = await dbService.getWorkouts();
      setWorkouts(workoutsData);
    } catch (error) {
      console.error('Failed to load workouts:', error);
      setWorkouts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWorkout = async (workout: Workout) => {
    try {
      const success = await dbService.saveWorkout(workout);
      if (success) {
        await loadWorkouts(); // Refresh workouts from database
        setEditingWorkout(null);
      } else {
        alert('Failed to save workout. Please try again.');
      }
    } catch (error) {
      console.error('Error saving workout:', error);
      alert('Failed to save workout. Please try again.');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    try {
      const success = await dbService.deleteWorkout(id);
      if (success) {
        await loadWorkouts(); // Refresh workouts from database
      } else {
        alert('Failed to delete workout. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting workout:', error);
      alert('Failed to delete workout. Please try again.');
    }
  };

  const handleEditWorkout = (workout: Workout) => {
    setEditingWorkout(workout);
    setSelectedDate(workout.date); // Set the selected date to the workout's date
    setActiveTab('workout');
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setActiveTab('workout');
  };

  const handleWorkoutView = (workout: Workout) => {
    setViewingWorkout(workout);
  };

  const handleWorkoutUpdate = async (updatedWorkout: Workout) => {
    try {
      const success = await dbService.updateWorkoutProgress(updatedWorkout.id, updatedWorkout.exercises);
      if (success) {
        await loadWorkouts(); // Refresh workouts from database
        setViewingWorkout(updatedWorkout);
      } else {
        alert('Failed to update workout progress. Please try again.');
      }
    } catch (error) {
      console.error('Error updating workout:', error);
      alert('Failed to update workout progress. Please try again.');
    }
  };

  const handleWorkoutEdit = (workout: Workout) => {
    setEditingWorkout(workout);
    setViewingWorkout(null);
    setActiveTab('workout');
  };

  const handlePasteWorkouts = async (pastedWorkouts: Workout[]) => {
    try {
      // Verify user authentication
      if (!user) {
        console.error('No user context for pasting workouts');
        alert('Authentication error. Please refresh the page and try again.');
        return;
      }
      
      // Save each pasted workout to the database
      for (const workout of pastedWorkouts) {
        console.log('Saving pasted workout:', workout.name, 'with ID:', workout.id);
        const success = await dbService.saveWorkout(workout);
        if (!success) {
          console.error('Failed to save pasted workout:', workout.name);
          alert(`Failed to save workout "${workout.name}". Please try again.`);
          return;
        }
      }
      
      // Refresh workouts from database
      await loadWorkouts();
      
      // Success feedback
      alert(`Successfully pasted ${pastedWorkouts.length} workout(s)!`);
      console.log(`Successfully pasted ${pastedWorkouts.length} workout(s)`);
    } catch (error) {
      console.error('Error pasting workouts:', error);
      alert('Failed to paste workouts. Please try again.');
    }
  };

  const handleVaultEntryView = (entry: VaultEntry) => {
    setViewingVaultEntry(entry);
  };

  // Helper function to clean up workout form state
  const cleanupWorkoutForm = () => {
    setEditingWorkout(null);
    setSelectedDate(null);
  };

  // Enhanced tab switching that cleans up workout form if needed
  const handleTabSwitch = (tab: 'calendar' | 'workout' | 'history' | 'vault') => {
    // If switching away from workout tab, clean up
    if (activeTab === 'workout' && tab !== 'workout') {
      cleanupWorkoutForm();
    }
    
    // If switching to workout tab from another tab, clean up for fresh start
    if (activeTab !== 'workout' && tab === 'workout') {
      cleanupWorkoutForm();
    }
    
    setActiveTab(tab);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
      router.push('/');
    }
  };

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        <title>Dashboard - Pierce The Heavens</title>
      </Head>
      <div 
        className={`${geistSans.className} min-h-screen bg-slate-900 text-white`}
        style={{
          minHeight: '100vh'
        }}
      >
      {/* Header */}
      <header 
        className="bg-gray-800 shadow-lg"
        style={{
          paddingTop: `max(1rem, env(safe-area-inset-top))`,
          paddingLeft: `max(1rem, env(safe-area-inset-left))`,
          paddingRight: `max(1rem, env(safe-area-inset-right))`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <img 
                src="/logo.png" 
                alt="Pierce The Heavens Logo" 
                className="w-8 h-8 mr-2"
              />
              <h1 className="text-2xl font-bold">Pierce The Heavens</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-gray-400 text-sm sm:text-base hidden sm:block">Welcome, {user.name}</span>
              )}
              
              {/* Clipboard Status & Paste Button */}
              <ClipboardStatus onPaste={handlePasteWorkouts} />
              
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
        </div>
      </header>

      {/* Navigation */}
      <nav 
        className="bg-gray-800 border-t border-gray-700"
        style={{
          paddingLeft: `max(1rem, env(safe-area-inset-left))`,
          paddingRight: `max(1rem, env(safe-area-inset-right))`,
          paddingBottom: `max(0.5rem, env(safe-area-inset-bottom))`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-0 sm:space-x-8">
            <button
              onClick={() => handleTabSwitch('calendar')}
              className={`flex-1 sm:flex-none py-4 px-2 sm:px-1 border-b-2 font-medium text-sm ${
                activeTab === 'calendar'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => handleTabSwitch('workout')}
              className={`flex-1 sm:flex-none py-4 px-2 sm:px-1 border-b-2 font-medium text-sm ${
                activeTab === 'workout'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              Workout
            </button>
            <button
              onClick={() => handleTabSwitch('history')}
              className={`flex-1 sm:flex-none py-4 px-2 sm:px-1 border-b-2 font-medium text-sm ${
                activeTab === 'history'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              History
            </button>
            <button
              onClick={() => handleTabSwitch('vault')}
              className={`flex-1 sm:flex-none py-4 px-2 sm:px-1 border-b-2 font-medium text-sm ${
                activeTab === 'vault'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
              }`}
            >
              Vault
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-400">Loading workouts...</span>
          </div>
        ) : (
          <>
            {activeTab === 'calendar' && (
              <Calendar
                workouts={workouts}
                onDateSelect={handleDateSelect}
                onWorkoutView={handleWorkoutView}
                onWorkoutSelect={handleEditWorkout}
                onPasteWorkouts={handlePasteWorkouts}
              />
            )}
            
            {activeTab === 'workout' && (
              <WorkoutForm
                selectedDate={selectedDate}
                editingWorkout={editingWorkout}
                onSave={handleSaveWorkout}
                onCancel={() => {
                  cleanupWorkoutForm();
                  handleTabSwitch('calendar'); // Switch back to calendar tab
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
            
            {activeTab === 'vault' && (
              <Vault
                vaultEntries={vaultEntries}
                onEntryView={handleVaultEntryView}
              />
            )}
          </>
        )}
        
        {viewingWorkout && (
          <WorkoutView
            workout={viewingWorkout}
            onUpdate={handleWorkoutUpdate}
            onEdit={handleWorkoutEdit}
            onClose={() => setViewingWorkout(null)}
          />
        )}
        
        {viewingVaultEntry && (
          <VaultView
            entry={viewingVaultEntry}
            onClose={() => setViewingVaultEntry(null)}
          />
        )}
      </main>
    </div>
    </>
  );
}
