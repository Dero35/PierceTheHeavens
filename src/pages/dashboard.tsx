import { useState, useEffect, type ReactNode } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Workout, User, VaultEntry, Exercise } from "../types";
import { dbService } from "../lib/database";
import { authService } from "../lib/auth";
import Calendar from "../components/Calendar";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";
import WorkoutView from "../components/WorkoutView";
import ClipboardStatus from "../components/ClipboardStatus";
import Vault from "../components/Vault";
import VaultView from "../components/VaultView";
import AppShell, { type NavItem } from "../components/ui/AppShell";
import { CalendarIcon, HistoryIcon, LogoutIcon, VaultIcon } from "../components/ui/icons";
import { useToast } from "../components/ui/Toast";
import { useDialogs } from "../components/ui/Dialogs";

type MainTab = "calendar" | "history" | "vault";
/** "workout" is the create/edit form. It has no tab of its own: it opens from the calendar (or History → edit). */
type DashboardView = MainTab | "workout";

const NAV_ITEMS: NavItem<MainTab>[] = [
  { id: "calendar", label: "Calendar", icon: <CalendarIcon /> },
  { id: "history", label: "History", icon: <HistoryIcon /> },
  { id: "vault", label: "Vault", icon: <VaultIcon /> },
];

/** Full-height scroll container with the standard page padding. */
function ScrollArea({ children }: { children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-6">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const [view, setView] = useState<DashboardView>("calendar");
  const [formReturnView, setFormReturnView] = useState<MainTab>("calendar");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [viewingWorkout, setViewingWorkout] = useState<Workout | null>(null);
  const [viewingVaultEntry, setViewingVaultEntry] = useState<VaultEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const toast = useToast();
  const { confirm } = useDialogs();

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        } else {
          router.push("/");
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        router.push("/");
      }
    };

    checkAuth();
  }, [router]);

  // Load workouts and vault once the user is known (spinner stays until then)
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadData = async () => {
      const [workoutsData, vaultData] = await Promise.all([dbService.getWorkouts(), dbService.getVaultEntries()]);
      if (cancelled) return;
      setWorkouts(workoutsData);
      setVaultEntries(vaultData);
      setIsLoading(false);
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Silent refresh: no full-screen spinner, so the screen doesn't flash after every change
  const refreshWorkouts = async () => {
    setWorkouts(await dbService.getWorkouts());
  };

  // --- Workout form (create / edit) ---

  const openWorkoutForm = ({ date = null, workout = null }: { date?: string | null; workout?: Workout | null }) => {
    if (view !== "workout") setFormReturnView(view);
    setEditingWorkout(workout);
    setSelectedDate(workout?.date ?? date);
    setView("workout");
  };

  const closeWorkoutForm = () => {
    setEditingWorkout(null);
    setSelectedDate(null);
    setView(formReturnView);
  };

  const handleSaveWorkout = async (workout: Workout) => {
    const isEdit = editingWorkout !== null;
    const success = await dbService.saveWorkout(workout);
    if (!success) {
      toast.error("Couldn't save the workout. Please try again.");
      return;
    }
    await refreshWorkouts();
    closeWorkoutForm();
    toast.success(isEdit ? "Workout updated" : "Workout saved");
  };

  const handleDeleteWorkout = async (id: string) => {
    const success = await dbService.deleteWorkout(id);
    if (!success) {
      toast.error("Couldn't delete the workout. Please try again.");
      return;
    }
    await refreshWorkouts();
    toast.success("Workout deleted");
  };

  // --- Workout view (modal) ---

  const handleWorkoutUpdate = async (updatedWorkout: Workout) => {
    const success = await dbService.updateWorkoutProgress(updatedWorkout.id, updatedWorkout.exercises);
    if (!success) {
      toast.error("Couldn't save your progress. Please try again.");
      return;
    }
    await refreshWorkouts();
    setViewingWorkout(updatedWorkout);
  };

  const handleQuickEditExercise = async (workoutId: string, exercise: Exercise): Promise<boolean> => {
    const success = await dbService.updateSingleExercise(workoutId, exercise);
    if (success) await refreshWorkouts();
    return success;
  };

  const handleWorkoutEdit = (workout: Workout) => {
    setViewingWorkout(null);
    openWorkoutForm({ workout });
  };

  // --- Clipboard ---

  const handlePasteWorkouts = async (pastedWorkouts: Workout[]) => {
    if (!user) {
      toast.error("Your session has expired. Please refresh the page.");
      return;
    }

    for (const workout of pastedWorkouts) {
      const success = await dbService.saveWorkout(workout);
      if (!success) {
        toast.error(`Couldn't paste "${workout.name}". Please try again.`);
        await refreshWorkouts();
        return;
      }
    }

    await refreshWorkouts();
    toast.success(
      pastedWorkouts.length === 1 ? `Pasted "${pastedWorkouts[0].name}"` : `Pasted ${pastedWorkouts.length} workouts`,
    );
  };

  // --- Navigation & session ---

  const handleNavigate = (tab: MainTab) => {
    if (view === "workout") {
      setEditingWorkout(null);
      setSelectedDate(null);
    }
    setView(tab);
  };

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Log out?",
      message: "You'll need to sign in again to see your workouts.",
      confirmLabel: "Log out",
      destructive: true,
    });
    if (!confirmed) return;
    await authService.logout();
    router.push("/");
  };

  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
        />
        <title>Pierce The Heavens</title>
      </Head>

      <AppShell
        nav={NAV_ITEMS}
        active={view === "workout" ? formReturnView : view}
        onNavigate={handleNavigate}
        actions={
          <>
            <ClipboardStatus onPaste={handlePasteWorkouts} />
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:text-accent"
              aria-label="Log out"
              title="Log out"
            >
              <LogoutIcon strokeWidth={2} />
            </button>
          </>
        }
      >
        {isLoading ? (
          <div className="flex h-full items-center justify-center gap-3 text-muted">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-accent" />
            <span>Loading workouts…</span>
          </div>
        ) : (
          <>
            {view === "calendar" && (
              <div className="h-full overflow-hidden md:overflow-y-auto">
                {/* Phone: week list scrolls inside the calendar. md+: month grid at full height, page scrolls. */}
                <div className="mx-auto h-full max-w-5xl px-4 py-4 sm:px-6 sm:py-6 md:h-auto">
                  <Calendar
                    workouts={workouts}
                    onDateSelect={(date) => openWorkoutForm({ date })}
                    onWorkoutView={setViewingWorkout}
                    onWorkoutSelect={(workout) => openWorkoutForm({ workout })}
                    onPasteWorkouts={handlePasteWorkouts}
                  />
                </div>
              </div>
            )}

            {view === "workout" && (
              <ScrollArea>
                <WorkoutForm
                  selectedDate={selectedDate}
                  editingWorkout={editingWorkout}
                  onSave={handleSaveWorkout}
                  onCancel={closeWorkoutForm}
                />
              </ScrollArea>
            )}

            {view === "history" && (
              <ScrollArea>
                <WorkoutList
                  workouts={workouts}
                  onEdit={(workout) => openWorkoutForm({ workout })}
                  onDelete={handleDeleteWorkout}
                />
              </ScrollArea>
            )}

            {view === "vault" && (
              <ScrollArea>
                <Vault vaultEntries={vaultEntries} onEntryView={setViewingVaultEntry} />
              </ScrollArea>
            )}
          </>
        )}

        {viewingWorkout && (
          <WorkoutView
            workout={viewingWorkout}
            onUpdate={handleWorkoutUpdate}
            onEdit={handleWorkoutEdit}
            onClose={() => setViewingWorkout(null)}
            onQuickEditExercise={handleQuickEditExercise}
          />
        )}

        {viewingVaultEntry && <VaultView entry={viewingVaultEntry} onClose={() => setViewingVaultEntry(null)} />}
      </AppShell>
    </>
  );
}
