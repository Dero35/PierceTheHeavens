import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import type { Workout } from "../types";
import { useAppData } from "../lib/data";
import TabScreen from "../components/layout/TabScreen";
import PageHeader from "../components/layout/PageHeader";
import { InlineLoader } from "../components/layout/Loaders";
import Calendar from "../components/Calendar";
import WorkoutView from "../components/WorkoutView";
import ClipboardStatus from "../components/ClipboardStatus";
import { useToast } from "../components/ui/Toast";

// Step 2 of the redesign: new shell around the existing calendar. The new "Today" screen replaces it next.
export default function CalendarPage() {
  const router = useRouter();
  const toast = useToast();
  const { loaded, workouts, saveWorkouts, updateProgress, updateExercise } = useAppData();
  const [viewingWorkout, setViewingWorkout] = useState<Workout | null>(null);

  const pasteWorkouts = async (pasted: Workout[]) => {
    const success = await saveWorkouts(pasted);
    if (success) {
      toast.success(pasted.length === 1 ? `Pasted "${pasted[0].name}"` : `Pasted ${pasted.length} workouts`);
    } else {
      toast.error("Couldn't paste the workout. Please try again.");
    }
  };

  const handleProgress = async (updated: Workout) => {
    const success = await updateProgress(updated);
    if (!success) toast.error("Couldn't save your progress. Please try again.");
  };

  return (
    <>
      <Head>
        <title>Calendar · Pierce The Heavens</title>
      </Head>
      <TabScreen active="calendar" wide>
        <PageHeader title="Calendar" actions={<ClipboardStatus onPaste={pasteWorkouts} />} />
        {loaded ? (
          <Calendar
            workouts={workouts}
            onDateSelect={(date) => router.push(`/workout/new?date=${date}`)}
            onWorkoutView={setViewingWorkout}
            onWorkoutSelect={(workout) => router.push(`/workout/${workout.id}/edit`)}
            onPasteWorkouts={pasteWorkouts}
          />
        ) : (
          <InlineLoader />
        )}
      </TabScreen>

      {viewingWorkout && (
        <WorkoutView
          workout={viewingWorkout}
          onUpdate={handleProgress}
          onEdit={(workout) => {
            setViewingWorkout(null);
            router.push(`/workout/${workout.id}/edit`);
          }}
          onClose={() => setViewingWorkout(null)}
          onQuickEditExercise={updateExercise}
        />
      )}
    </>
  );
}
