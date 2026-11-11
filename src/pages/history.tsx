import Head from "next/head";
import { useRouter } from "next/router";
import { useAppData } from "../lib/data";
import TabScreen from "../components/layout/TabScreen";
import { InlineLoader } from "../components/layout/Loaders";
import WorkoutList from "../components/WorkoutList";
import { useToast } from "../components/ui/Toast";

// Step 2 of the redesign: new shell around the existing history list (redesigned in a later step).
export default function HistoryPage() {
  const router = useRouter();
  const toast = useToast();
  const { loaded, workouts, deleteWorkout } = useAppData();

  const handleDelete = async (workoutId: string) => {
    const success = await deleteWorkout(workoutId);
    if (success) toast.success("Workout deleted");
    else toast.error("Couldn't delete the workout. Please try again.");
  };

  return (
    <>
      <Head>
        <title>History · Pierce The Heavens</title>
      </Head>
      <TabScreen active="history">
        {loaded ? (
          <WorkoutList
            workouts={workouts}
            onEdit={(workout) => router.push(`/workout/${workout.id}/edit`)}
            onDelete={handleDelete}
          />
        ) : (
          <InlineLoader />
        )}
      </TabScreen>
    </>
  );
}
