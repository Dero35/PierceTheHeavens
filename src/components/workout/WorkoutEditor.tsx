import { useMemo, useState } from "react";
import type { Exercise, Workout } from "../../types";
import { useAppData } from "../../lib/data";
import { formatShortDay } from "../../lib/dates";
import {
  copyExercise,
  exerciseCatalog,
  exerciseSummary,
  formatReps,
  normalizeExercise,
  previousExercise,
  repsSummary,
  weightLabel,
} from "../../lib/workouts";
import TaskScreen, { useCloseTask } from "../layout/TaskScreen";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import { TextArea, TextField } from "../ui/TextField";
import { useDialogs } from "../ui/Dialogs";
import { useToast } from "../ui/Toast";
import { ArrowDownIcon, ArrowUpIcon, CalendarIcon, ChevronDownIcon, ChevronUpIcon, MoreIcon, PlusIcon } from "../ui/icons";
import ExerciseFields from "./ExerciseFields";
import AddExerciseSheet from "./AddExerciseSheet";

interface WorkoutEditorProps {
  mode: "new" | "edit";
  initial: Workout;
  onSubmit: (workout: Workout) => Promise<boolean>;
}

const formSnapshot = (form: { name: string; date: string; exercises: Exercise[]; duration: string; notes: string }) =>
  JSON.stringify(form);

/** New / edit workout: collapsible exercise cards instead of one long form. */
export default function WorkoutEditor({ mode, initial, onSubmit }: WorkoutEditorProps) {
  const close = useCloseTask();
  const toast = useToast();
  const { confirm, choose } = useDialogs();
  const { workouts } = useAppData();

  const [name, setName] = useState(initial.name);
  const [date, setDate] = useState(initial.date);
  const [exercises, setExercises] = useState<Exercise[]>(() => initial.exercises.map(normalizeExercise));
  const [duration, setDuration] = useState(initial.duration ? String(initial.duration) : "");
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [initialSnapshot] = useState(() =>
    formSnapshot({
      name: initial.name,
      date: initial.date,
      exercises: initial.exercises.map(normalizeExercise),
      duration: initial.duration ? String(initial.duration) : "",
      notes: initial.notes ?? "",
    }),
  );
  const dirty = formSnapshot({ name, date, exercises, duration, notes }) !== initialSnapshot;

  const catalogNames = useMemo(() => exerciseCatalog(workouts).map((entry) => entry.name), [workouts]);

  const lastTimeFor = (exerciseName: string) => {
    const previous = previousExercise(workouts, { ...initial, date }, exerciseName);
    if (!previous) return undefined;
    return weightLabel(previous.weight) || exerciseSummary(previous);
  };

  const updateExercise = (updated: Exercise) =>
    setExercises((current) => current.map((exercise) => (exercise.id === updated.id ? updated : exercise)));

  const move = (index: number, direction: -1 | 1) =>
    setExercises((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const remove = (exercise: Exercise) => {
    const index = exercises.findIndex((item) => item.id === exercise.id);
    setExercises((current) => current.filter((item) => item.id !== exercise.id));
    toast.show({
      kind: "info",
      message: `Removed ${exercise.name || "exercise"}`,
      action: {
        label: "Undo",
        onClick: () =>
          setExercises((current) => {
            if (current.some((item) => item.id === exercise.id)) return current;
            const next = [...current];
            next.splice(Math.min(index, next.length), 0, exercise);
            return next;
          }),
      },
    });
  };

  const openOptions = async (exercise: Exercise) => {
    const action = await choose<"duplicate" | "remove">({
      title: exercise.name || "Exercise",
      actions: [
        { label: "Duplicate", value: "duplicate", variant: "secondary" },
        { label: "Remove", value: "remove", variant: "danger" },
      ],
    });
    if (action === "duplicate") {
      const copy = copyExercise(exercise);
      setExercises((current) => {
        const index = current.findIndex((item) => item.id === exercise.id);
        const next = [...current];
        next.splice(index + 1, 0, copy);
        return next;
      });
      setExpandedId(copy.id);
    } else if (action === "remove") {
      remove(exercise);
    }
  };

  const addExercises = (added: Exercise[]) => {
    setExercises((current) => [...current, ...added]);
    if (added.length === 1) setExpandedId(added[0].id);
  };

  const handleClose = async () => {
    if (dirty) {
      const discard = await confirm({
        title: "Discard changes?",
        message: "Your changes to this workout won't be saved.",
        confirmLabel: "Discard",
        cancelLabel: "Keep editing",
        destructive: true,
      });
      if (!discard) return;
    }
    close();
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const named = exercises.filter((exercise) => exercise.name.trim() !== "");
    if (!trimmedName) {
      toast.error("Give the workout a name.");
      return;
    }
    if (named.length === 0) {
      toast.error("Add at least one exercise.");
      return;
    }
    const minutes = parseInt(duration, 10);
    const workout: Workout = {
      ...initial,
      name: trimmedName,
      date,
      exercises: named.map((exercise, index) =>
        normalizeExercise({ ...exercise, name: exercise.name.trim(), orderIndex: index }),
      ),
      duration: Number.isFinite(minutes) && minutes > 0 ? minutes : undefined,
      notes: notes.trim() || undefined,
      isCompleted: initial.isCompleted ?? false,
    };
    setSaving(true);
    const success = await onSubmit(workout);
    setSaving(false);
    if (!success) {
      toast.error("Couldn't save the workout. Please try again.");
      return;
    }
    toast.success(mode === "new" ? "Workout saved" : "Workout updated");
    close();
  };

  return (
    <TaskScreen
      title={mode === "new" ? "New workout" : "Edit workout"}
      onClose={handleClose}
      closeLabel="Close without saving"
      headerRight={<DateChip date={date} onChange={setDate} />}
      footer={
        <Button size="xl" block loading={saving} onClick={handleSave}>
          Save workout
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <TextField
          label="Workout name"
          size="lg"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Push, Pull, Legs"
          autoCapitalize="words"
        />

        <section aria-labelledby="exercises-heading" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 id="exercises-heading" className="type-section">
                Exercises
              </h2>
              <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface-2 px-[7px] text-xs font-bold text-fg-2">
                {exercises.length}
              </span>
            </div>
            {exercises.length > 1 && (
              <button
                type="button"
                onClick={() => setReordering((value) => !value)}
                className="h-11 px-1 text-sm font-semibold text-accent"
              >
                {reordering ? "Done" : "Reorder"}
              </button>
            )}
          </div>

          {exercises.map((exercise, index) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              expanded={!reordering && expandedId === exercise.id}
              reordering={reordering}
              isFirst={index === 0}
              isLast={index === exercises.length - 1}
              lastTime={lastTimeFor(exercise.name)}
              onToggle={() => setExpandedId((current) => (current === exercise.id ? null : exercise.id))}
              onChange={updateExercise}
              onMove={(direction) => move(index, direction)}
              onOptions={() => openOptions(exercise)}
            />
          ))}

          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex h-14 items-center justify-center gap-2 rounded-tile border border-dashed border-line-dashed text-[15px] font-semibold transition active:scale-[0.99]"
          >
            <PlusIcon className="h-[18px] w-[18px] text-accent" strokeWidth={2.2} />
            Add exercise
          </button>
        </section>

        <section aria-labelledby="details-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2">
            <h2 id="details-heading" className="type-section">
              Details
            </h2>
            <span className="text-[13px] text-fg-3">optional</span>
          </div>
          <TextField
            label="Duration"
            inputMode="numeric"
            suffix="min"
            value={duration}
            onChange={(event) => setDuration(event.target.value.replace(/[^\d]/g, ""))}
            placeholder="—"
          />
          <TextArea
            label="Workout notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="How did it feel? Any observations?"
          />
        </section>
      </div>

      <datalist id="exercise-names">
        {catalogNames.map((exerciseName) => (
          <option key={exerciseName} value={exerciseName} />
        ))}
      </datalist>

      <AddExerciseSheet open={adding} onClose={() => setAdding(false)} onAdd={addExercises} existing={exercises} />
    </TaskScreen>
  );
}

interface ExerciseCardProps {
  exercise: Exercise;
  expanded: boolean;
  reordering: boolean;
  isFirst: boolean;
  isLast: boolean;
  lastTime?: string;
  onToggle: () => void;
  onChange: (exercise: Exercise) => void;
  onMove: (direction: -1 | 1) => void;
  onOptions: () => void;
}

function ExerciseCard({ exercise, expanded, reordering, isFirst, isLast, lastTime, onToggle, onChange, onMove, onOptions }: ExerciseCardProps) {
  const title = exercise.name || "Untitled exercise";
  const reps = repsSummary(exercise);
  const summary = [
    `${exercise.sets} ${exercise.sets === 1 ? "set" : "sets"}`,
    reps ? `${formatReps(reps)} reps` : "",
    weightLabel(exercise.weight),
  ]
    .filter(Boolean)
    .join(" · ");

  if (!expanded) {
    return (
      <div className="flex min-h-[68px] items-center rounded-tile border border-line bg-surface py-2 pl-4 pr-1">
        <button
          type="button"
          onClick={reordering ? undefined : onToggle}
          aria-expanded={false}
          disabled={reordering}
          className="flex min-w-0 flex-1 flex-col gap-0.5 py-1 text-left"
        >
          <span className={`truncate text-[15px] font-semibold ${exercise.name ? "" : "text-fg-3"}`}>{title}</span>
          <span className="truncate text-[13px] tabular-nums text-fg-3">{summary}</span>
        </button>
        {reordering ? (
          <>
            <IconButton label={`Move ${title} up`} icon={<ArrowUpIcon className="h-5 w-5" />} disabled={isFirst} onClick={() => onMove(-1)} />
            <IconButton label={`Move ${title} down`} icon={<ArrowDownIcon className="h-5 w-5" />} disabled={isLast} onClick={() => onMove(1)} />
          </>
        ) : (
          <IconButton label={`Expand ${title}`} icon={<ChevronDownIcon className="h-5 w-5" />} onClick={onToggle} />
        )}
      </div>
    );
  }

  return (
    <div className="rounded-tile border border-line-strong bg-surface">
      <div className="flex min-h-[60px] items-center gap-1 py-2 pl-4 pr-1">
        <input
          aria-label="Exercise name"
          value={exercise.name}
          onChange={(event) => onChange({ ...exercise, name: event.target.value })}
          placeholder="Exercise name"
          list="exercise-names"
          autoCapitalize="words"
          autoFocus={!exercise.name}
          className="min-w-0 flex-1 bg-transparent text-base font-bold outline-none placeholder:text-fg-3"
        />
        <IconButton label={`${title} options`} icon={<MoreIcon />} onClick={onOptions} />
        <IconButton label={`Collapse ${title}`} icon={<ChevronUpIcon className="h-5 w-5" />} onClick={onToggle} />
      </div>
      <div className="px-4 pb-4">
        <ExerciseFields exercise={exercise} onChange={onChange} lastTime={lastTime} />
      </div>
    </div>
  );
}

/** Date pill in the header; the native date picker opens on tap. */
function DateChip({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  return (
    <label className="relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 text-[13px] font-semibold">
      <CalendarIcon className="h-[15px] w-[15px] text-accent" />
      {formatShortDay(date)}
      <input
        type="date"
        aria-label="Workout date"
        value={date}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        onClick={(event) => {
          try {
            event.currentTarget.showPicker?.();
          } catch {
            // showPicker is not allowed everywhere; the input still opens on tap
          }
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
