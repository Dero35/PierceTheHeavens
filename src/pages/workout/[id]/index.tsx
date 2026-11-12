import Head from "next/head";
import { useRouter } from "next/router";
import { useAppData } from "../../../lib/data";
import RequireAuth from "../../../components/layout/RequireAuth";
import TaskScreen, { useCloseTask } from "../../../components/layout/TaskScreen";
import { ScreenLoader } from "../../../components/layout/Loaders";
import LiveWorkout from "../../../components/workout/LiveWorkout";
import WorkoutMissing from "../../../components/workout/WorkoutMissing";

/** Live workout: tick sets, rest timer, finish. Also the detail view of past workouts. */
export default function WorkoutPage() {
  const router = useRouter();
  const close = useCloseTask();
  const { loaded, workouts } = useAppData();
  const workoutId = typeof router.query.id === "string" ? router.query.id : null;
  const workout = workoutId ? workouts.find((item) => item.id === workoutId) ?? null : null;

  return (
    <>
      <Head>
        <title>{workout ? `${workout.name} · Pierce The Heavens` : "Workout · Pierce The Heavens"}</title>
      </Head>
      {workout ? (
        <RequireAuth>
          <LiveWorkout key={workout.id} workout={workout} />
        </RequireAuth>
      ) : !loaded || !router.isReady ? (
        <RequireAuth>
          <ScreenLoader />
        </RequireAuth>
      ) : (
        <TaskScreen title="Workout" onClose={close}>
          <WorkoutMissing onBack={() => router.replace("/calendar")} />
        </TaskScreen>
      )}
    </>
  );
}
