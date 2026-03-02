import { useState, useEffect, type ReactElement } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Workout, User, VaultEntry, NutritionProfile, NutritionEntry, WeeklyNutritionSummary, Exercise } from "../types";
import { dbService } from "../lib/database";
import { authService } from "../lib/auth";
import Calendar from "../components/Calendar";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";
import WorkoutView from "../components/WorkoutView";
import ClipboardStatus from "../components/ClipboardStatus";
import Vault from "../components/Vault";
import VaultView from "../components/VaultView";
import Nutrition from "../components/Nutrition";

type DashboardTab = 'calendar' | 'workout' | 'history' | 'vault' | 'nutrition';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('calendar');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>([]);
  const [nutritionProfile, setNutritionProfile] = useState<NutritionProfile | null>(null);
  const [nutritionEntries, setNutritionEntries] = useState<NutritionEntry[]>([]);
  const [nutritionDate, setNutritionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [weeklyNutritionStats, setWeeklyNutritionStats] = useState<WeeklyNutritionSummary>({
    averageCalories: 0,
    averageProtein: 0,
    averageFats: 0,
    averageCarbs: 0,
    totalEntries: 0,
    daysWithEntries: 0
  });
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

  // Load nutrition profile when user is set
  useEffect(() => {
    const loadNutritionProfile = async () => {
      if (user) {
        try {
          const profileData = await dbService.getNutritionProfile();
          setNutritionProfile(profileData);
        } catch (error) {
          console.error('Failed to load nutrition profile:', error);
          setNutritionProfile(null);
        }
      }
    };

    loadNutritionProfile();
  }, [user]);

  // Load nutrition entries when user or date changes
  useEffect(() => {
    const loadNutritionEntries = async () => {
      if (user && nutritionDate) {
        try {
          const entriesData = await dbService.getNutritionEntries(nutritionDate);
          setNutritionEntries(entriesData);
        } catch (error) {
          console.error('Failed to load nutrition entries:', error);
          setNutritionEntries([]);
        }
      }
    };

    loadNutritionEntries();
  }, [user, nutritionDate]);

  // Load weekly nutrition stats when user or date changes
  useEffect(() => {
    const loadWeeklyNutritionStats = async () => {
      if (user && nutritionDate) {
        try {
          const date = new Date(nutritionDate);
          const startOfWeek = new Date(date);
          startOfWeek.setDate(date.getDate() - date.getDay());
          
          const endOfWeek = new Date(startOfWeek);
          endOfWeek.setDate(startOfWeek.getDate() + 6);
          
          const weeklyData = await dbService.getWeeklyNutritionSummary(
            startOfWeek.toISOString().split('T')[0],
            endOfWeek.toISOString().split('T')[0]
          );
          setWeeklyNutritionStats(weeklyData);
        } catch (error) {
          console.error('Failed to load weekly nutrition stats:', error);
          setWeeklyNutritionStats({
            averageCalories: 0,
            averageProtein: 0,
            averageFats: 0,
            averageCarbs: 0,
            totalEntries: 0,
            daysWithEntries: 0
          });
        }
      }
    };

    loadWeeklyNutritionStats();
  }, [user, nutritionDate]);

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

  const handleQuickEditExercise = async (workoutId: string, exercise: Exercise): Promise<boolean> => {
    try {
      const success = await dbService.updateSingleExercise(workoutId, exercise);
      if (success) {
        await loadWorkouts(); // Refresh workouts from database
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error quick editing exercise:', error);
      return false;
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

  // Nutrition handlers
  const handleNutritionProfileUpdate = async (profile: NutritionProfile) => {
    try {
      const success = await dbService.updateNutritionProfile(profile);
      if (success) {
        setNutritionProfile(profile);
      } else {
        alert('Failed to update nutrition profile. Please try again.');
      }
    } catch (error) {
      console.error('Error updating nutrition profile:', error);
      alert('Failed to update nutrition profile. Please try again.');
    }
  };

  const handleNutritionEntryUpdate = async (entries: NutritionEntry[]) => {
    try {
      // Save or update each entry
      for (const entry of entries) {
        const success = await dbService.saveNutritionEntry(entry);
        if (!success) {
          console.error('Failed to save nutrition entry:', entry);
          alert('Failed to save nutrition entry. Please try again.');
          return;
        }
      }

      // Delete removed entries
      const currentEntryIds = entries.map(e => e.id);
      const entriesToDelete = nutritionEntries.filter(e => !currentEntryIds.includes(e.id));
      
      for (const entry of entriesToDelete) {
        const success = await dbService.deleteNutritionEntry(entry.id);
        if (!success) {
          console.error('Failed to delete nutrition entry:', entry);
        }
      }

      setNutritionEntries(entries);
      
      // Refresh weekly stats
      const date = new Date(nutritionDate);
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      const weeklyData = await dbService.getWeeklyNutritionSummary(
        startOfWeek.toISOString().split('T')[0],
        endOfWeek.toISOString().split('T')[0]
      );
      setWeeklyNutritionStats(weeklyData);
    } catch (error) {
      console.error('Error updating nutrition entries:', error);
      alert('Failed to update nutrition entries. Please try again.');
    }
  };

  const handleNutritionDateChange = (date: string) => {
    setNutritionDate(date);
  };

  // Helper function to clean up workout form state
  const cleanupWorkoutForm = () => {
    setEditingWorkout(null);
    setSelectedDate(null);
  };

  // Enhanced tab switching that cleans up workout form if needed
  const handleTabSwitch = (tab: DashboardTab) => {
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

  const mobileNavItems: Array<{ id: DashboardTab; label: string; icon: ReactElement }> = [
    {
      id: 'calendar',
      label: 'Calendar',
      icon: (
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x={3.75} y={5.25} width={16.5} height={15} rx={2} ry={2} />
          <path d="M3.75 9.75h16.5" />
          <path d="M8.25 2.25v3" />
          <path d="M15.75 2.25v3" />
        </svg>
      )
    },
    {
      id: 'history',
      label: 'History',
      icon: (
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx={12} cy={12} r={7.5} />
          <path d="M12 8.25v4.5l2.25 1.35" />
        </svg>
      )
    },
    {
      id: 'vault',
      label: 'Vault',
      icon: (
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx={11} cy={11} r={5.25} />
          <path d="m15 15 3 3" />
        </svg>
      )
    },
    {
      id: 'nutrition',
      label: 'Nutrition',
      icon: (
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4.318 6.318a4.5 4.5 0 0 1 6.364 0L12 7.636l1.318-1.318a4.5 4.5 0 1 1 6.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 0 1 0-6.364z" />
        </svg>
      )
    }
  ];

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        <title>Dashboard - Pierce The Heavens</title>
      </Head>
      <div 
        className="bg-app text-white flex flex-col overflow-hidden"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          height: '100%'
        }}
      >
      {/* Combined Header & Navigation */}
      <header 
        className="bg-surface shadow-lg border-b border-subtle w-full flex-shrink-0"
        style={{
          paddingTop: `env(safe-area-inset-top, 0px)`,
          paddingLeft: `env(safe-area-inset-left, 0px)`,
          paddingRight: `env(safe-area-inset-right, 0px)`
        }}
      >
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          {/* Desktop layout */}
          <div className="hidden sm:flex items-center justify-between py-4">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <img 
                  src="/logo.png" 
                  alt="Pierce The Heavens Logo" 
                  className="w-8 h-8"
                />
                <span className="text-2xl font-bold text-white">Pierce The Heavens</span>
              </div>
              <div className="flex space-x-6">
                <button
                  onClick={() => handleTabSwitch('calendar')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'calendar'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-muted hover:text-white hover:border-accent'
                  }`}
                >
                  Calendar
                </button>
                <button
                  onClick={() => handleTabSwitch('workout')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'workout'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-muted hover:text-white hover:border-accent'
                  }`}
                >
                  Workout
                </button>
                <button
                  onClick={() => handleTabSwitch('history')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'history'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-muted hover:text-white hover:border-accent'
                  }`}
                >
                  History
                </button>
                <button
                  onClick={() => handleTabSwitch('vault')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'vault'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-muted hover:text-white hover:border-accent'
                  }`}
                >
                  Vault
                </button>
                <button
                  onClick={() => handleTabSwitch('nutrition')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'nutrition'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-muted hover:text-white hover:border-accent'
                  }`}
                >
                  Nutrition
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                {user && (
                  <span className="text-muted text-sm sm:text-base">Welcome, {user.name}</span>
                )}
                <ClipboardStatus onPaste={handlePasteWorkouts} />
                <button 
                  onClick={handleLogout}
                  className="text-muted hover:text-accent transition-colors"
                  title="Logout"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile layout retains stacked presentation */}
          <div className="sm:hidden">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center">
                <img 
                  src="/logo.png" 
                  alt="Pierce The Heavens Logo" 
                  className="w-8 h-8 mr-2"
                />
                <h1 className="text-xl font-bold text-white">Pierce The Heavens</h1>
              </div>
              <div className="flex items-center space-x-3">
                <ClipboardStatus onPaste={handlePasteWorkouts} />
                <button 
                  onClick={handleLogout}
                  className="text-muted hover:text-accent transition-colors"
                  title="Logout"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="px-4 pb-2">
              <div className="flex justify-between space-x-2">
                {mobileNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSwitch(item.id)}
                    aria-label={item.label}
                    className={`w-16 py-3 border-b-2 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      activeTab === item.id
                        ? 'border-accent text-accent'
                        : 'border-transparent text-muted hover:text-white hover:border-accent'
                    }`}
                  >
                    <div className="flex items-center justify-center">
                      {item.icon}
                    </div>
                    <span className="sr-only">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-white h-full flex flex-col overflow-hidden">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
              <span className="ml-3 text-muted">Loading workouts...</span>
            </div>
          ) : (
            <div className="flex-1 h-full overflow-hidden">
              {activeTab === 'calendar' && (
                <div className="h-full overflow-hidden md:overflow-auto">
                  <Calendar
                    workouts={workouts}
                    onDateSelect={handleDateSelect}
                    onWorkoutView={handleWorkoutView}
                    onWorkoutSelect={handleEditWorkout}
                    onPasteWorkouts={handlePasteWorkouts}
                  />
                </div>
              )}
              
              {activeTab === 'workout' && (
                <div className="h-full overflow-y-auto">
                  <WorkoutForm
                    selectedDate={selectedDate}
                    editingWorkout={editingWorkout}
                    onSave={handleSaveWorkout}
                    onCancel={() => {
                      cleanupWorkoutForm();
                      handleTabSwitch('calendar');
                    }}
                  />
                </div>
              )}
              
              {activeTab === 'history' && (
                <div className="h-full overflow-y-auto">
                  <WorkoutList
                    workouts={workouts}
                    onEdit={handleEditWorkout}
                    onDelete={handleDeleteWorkout}
                  />
                </div>
              )}
              
              {activeTab === 'vault' && (
                <div className="h-full overflow-y-auto">
                  <Vault
                    vaultEntries={vaultEntries}
                    onEntryView={handleVaultEntryView}
                  />
                </div>
              )}
              
              {activeTab === 'nutrition' && (
                <div className="h-full overflow-y-auto">
                  <Nutrition
                    profile={nutritionProfile}
                    entries={nutritionEntries}
                    selectedDate={nutritionDate}
                    onProfileUpdate={handleNutritionProfileUpdate}
                    onEntryUpdate={handleNutritionEntryUpdate}
                    onDateChange={handleNutritionDateChange}
                    weeklyStats={weeklyNutritionStats}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {viewingWorkout && (
          <WorkoutView
            workout={viewingWorkout}
            onUpdate={handleWorkoutUpdate}
            onEdit={handleWorkoutEdit}
            onClose={() => setViewingWorkout(null)}
            onQuickEditExercise={handleQuickEditExercise}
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
