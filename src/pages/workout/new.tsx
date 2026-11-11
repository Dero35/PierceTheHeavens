import Head from "next/head";
import { useRouter } from "next/router";
import type { Workout } from "../../types";
import { useAppData } from "../../lib/data";
import TaskScreen, { useCloseTask } from "../../components/layout/TaskScreen";
import WorkoutForm from "../../components/WorkoutForm";
import { useToast } from "../../components/ui/Toast";

// Step 2 of the redesign: full-screen page around the existing form. The new editor replaces it later.
export default function NewWorkoutPage() {
  const router = useRouter();
  const toast = useToast();
  const close = useCloseTask();
  const { saveWorkout } = useAppData();
  const date = typeof router.query.date === "string" ? router.query.date : null;

  const handleSave = async (workout: Workout) => {
    const success = await saveWorkout(workout);
    if (!success) {
      toast.error("Couldn't save the workout. Please try again.");
      return;
    }
    toast.success("Workout saved");
    close();
  };

  return (
    <>
      <Head>
        <title>New workout · Pierce The Heavens</title>
      </Head>
      <TaskScreen title="New workout" onClose={close} closeLabel="Close without saving">
        <WorkoutForm selectedDate={date} editingWorkout={null} onSave={handleSave} onCancel={close} />
      </TaskScreen>
    </>
  );
}
