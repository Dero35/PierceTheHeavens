import Head from "next/head";
import { useRouter } from "next/router";
import { useAppData } from "../../../lib/data";
import TaskScreen, { useCloseTask } from "../../../components/layout/TaskScreen";
import { InlineLoader } from "../../../components/layout/Loaders";
import WorkoutEditor from "../../../components/workout/WorkoutEditor";
import WorkoutMissing from "../../../components/workout/WorkoutMissing";

export default function EditWorkoutPage() {
  const router = useRouter();
  const close = useCloseTask();
  const { loaded, workouts, saveWorkout } = useAppData();
  const workoutId = typeof router.query.id === "string" ? router.query.id : null;
  const workout = workoutId ? workouts.find((item) => item.id === workoutId) ?? null : null;

  return (
    <>
      <Head>
        <title>Edit workout · Pierce The Heavens</title>
      </Head>
      {workout ? (
        <WorkoutEditor key={workout.id} mode="edit" initial={workout} onSubmit={saveWorkout} />
      ) : (
        <TaskScreen title="Edit workout" onClose={close}>
          {!loaded || !router.isReady ? (
            <InlineLoader label="Loading workout…" />
          ) : (
            <WorkoutMissing onBack={() => router.replace("/calendar")} />
          )}
        </TaskScreen>
      )}
    </>
  );
}
