import Head from "next/head";
import { useRouter } from "next/router";
import type { Workout } from "../../../types";
import { useAppData } from "../../../lib/data";
import TaskScreen, { useCloseTask } from "../../../components/layout/TaskScreen";
import { InlineLoader } from "../../../components/layout/Loaders";
import WorkoutForm from "../../../components/WorkoutForm";
import Button from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";

// Step 2 of the redesign: full-screen page around the existing form. The new editor replaces it later.
export default function EditWorkoutPage() {
  const router = useRouter();
  const toast = useToast();
  const close = useCloseTask();
  const { loaded, workouts, saveWorkout } = useAppData();
  const workoutId = typeof router.query.id === "string" ? router.query.id : null;
  const workout = workoutId ? workouts.find((item) => item.id === workoutId) ?? null : null;

  const handleSave = async (updated: Workout) => {
    const success = await saveWorkout(updated);
    if (!success) {
      toast.error("Couldn't save the workout. Please try again.");
      return;
    }
    toast.success("Workout updated");
    close();
  };

  return (
    <>
      <Head>
        <title>Edit workout · Pierce The Heavens</title>
      </Head>
      <TaskScreen title="Edit workout" onClose={close} closeLabel="Close without saving">
        {!loaded || !router.isReady ? (
          <InlineLoader label="Loading workout…" />
        ) : workout ? (
          <WorkoutForm selectedDate={workout.date} editingWorkout={workout} onSave={handleSave} onCancel={close} />
        ) : (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p className="type-section">Workout not found</p>
            <p className="type-meta text-fg-3">It may have been deleted on another device.</p>
            <Button variant="secondary" onClick={() => router.replace("/calendar")}>
              Back to calendar
            </Button>
          </div>
        )}
      </TaskScreen>
    </>
  );
}
