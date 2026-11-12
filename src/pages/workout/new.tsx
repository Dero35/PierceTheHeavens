import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useAppData } from "../../lib/data";
import { todayISO } from "../../lib/dates";
import { newId } from "../../lib/workouts";
import RequireAuth from "../../components/layout/RequireAuth";
import { ScreenLoader } from "../../components/layout/Loaders";
import WorkoutEditor from "../../components/workout/WorkoutEditor";

export default function NewWorkoutPage() {
  const router = useRouter();
  const { saveWorkout } = useAppData();
  const [workoutId] = useState(newId);

  const date = typeof router.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(router.query.date) ? router.query.date : null;

  return (
    <>
      <Head>
        <title>New workout · Pierce The Heavens</title>
      </Head>
      {router.isReady ? (
        <WorkoutEditor
          key={date ?? "today"}
          mode="new"
          initial={{ id: workoutId, date: date ?? todayISO(), name: "", exercises: [], isCompleted: false }}
          onSubmit={saveWorkout}
        />
      ) : (
        <RequireAuth>
          <ScreenLoader />
        </RequireAuth>
      )}
    </>
  );
}
