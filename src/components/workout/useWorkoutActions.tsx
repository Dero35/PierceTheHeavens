import { useState } from "react";
import { useRouter } from "next/router";
import type { Workout } from "../../types";
import { useAppData } from "../../lib/data";
import { addDays, formatShortDay, todayISO } from "../../lib/dates";
import { duplicateWorkout } from "../../lib/workouts";
import { useDialogs } from "../ui/Dialogs";
import { useToast } from "../ui/Toast";
import Sheet, { useSheet } from "../ui/Sheet";
import Button from "../ui/Button";
import { TextField } from "../ui/TextField";

type MenuAction = "repeat" | "copy" | "edit" | "delete";

/**
 * Actions shared by the calendar and history: repeat, copy to another day, edit, delete.
 * Render the returned `copySheet` somewhere on the page.
 */
export function useWorkoutActions() {
  const router = useRouter();
  const toast = useToast();
  const { choose, confirm } = useDialogs();
  const { saveWorkout, deleteWorkout } = useAppData();
  const [copySource, setCopySource] = useState<Workout | null>(null);

  /** The same workout on `date` (sets and weights carry over). Opens the live view when it's today. */
  const repeat = (source: Workout, date = todayISO()) => {
    const copy = duplicateWorkout(source, date);
    saveWorkout(copy).then((success) => {
      if (!success) toast.error("Couldn't save the workout. Please try again.");
    });
    if (date === todayISO()) {
      router.push(`/workout/${copy.id}`);
    } else {
      toast.success(`${copy.name} planned for ${formatShortDay(date)}`);
    }
    return copy;
  };

  const remove = async (workout: Workout) => {
    const confirmed = await confirm({
      title: `Delete ${workout.name}?`,
      message: `${formatShortDay(workout.date)}. This can't be undone.`,
      confirmLabel: "Delete workout",
      destructive: true,
    });
    if (!confirmed) return false;
    const success = await deleteWorkout(workout.id);
    if (success) toast.success("Workout deleted");
    else toast.error("Couldn't delete the workout. Please try again.");
    return success;
  };

  const openMenu = async (workout: Workout) => {
    const action = await choose<MenuAction>({
      title: workout.name,
      message: formatShortDay(workout.date),
      actions: [
        { label: "Repeat today", value: "repeat", variant: "secondary" },
        { label: "Copy to another day", value: "copy", variant: "secondary" },
        { label: "Edit", value: "edit", variant: "secondary" },
        { label: "Delete…", value: "delete", variant: "danger" },
      ],
    });
    if (action === "repeat") repeat(workout);
    else if (action === "copy") setCopySource(workout);
    else if (action === "edit") router.push(`/workout/${workout.id}/edit`);
    else if (action === "delete") await remove(workout);
  };

  const copySheet = (
    <Sheet
      open={copySource !== null}
      onClose={() => setCopySource(null)}
      title="Copy to another day"
      description={copySource?.name}
    >
      {copySource && <CopyToDayForm key={copySource.id} onCopy={(date) => repeat(copySource, date)} />}
    </Sheet>
  );

  return { repeat, remove, openMenu, copySheet };
}

function CopyToDayForm({ onCopy }: { onCopy: (date: string) => void }) {
  const { close } = useSheet();
  const [date, setDate] = useState(() => addDays(todayISO(), 1));
  return (
    <div className="flex flex-col gap-5">
      <TextField label="Date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      <Button
        size="lg"
        block
        disabled={!date}
        onClick={() => {
          onCopy(date);
          close();
        }}
      >
        Copy to {date ? formatShortDay(date) : "…"}
      </Button>
    </div>
  );
}
