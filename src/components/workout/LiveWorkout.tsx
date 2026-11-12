import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import type { Exercise, Workout } from "../../types";
import { useAppData } from "../../lib/data";
import { formatClock, formatRelativeDay } from "../../lib/dates";
import {
  allSetsDone,
  doneSetCount,
  exerciseDone,
  exerciseSummary,
  formatReps,
  normalizeExercise,
  pluralize,
  previousExercise,
  previousSetLabel,
  repsForSet,
  setCount,
  weightShort,
} from "../../lib/workouts";
import { useCloseTask } from "../layout/TaskScreen";
import Sheet, { useSheet } from "../ui/Sheet";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import { TextField } from "../ui/TextField";
import { useDialogs } from "../ui/Dialogs";
import { useToast } from "../ui/Toast";
import { CheckIcon, ChevronDownIcon, MoreIcon, PlusIcon } from "../ui/icons";
import LinkifyText from "../LinkifyText";
import ExerciseFields from "./ExerciseFields";
import AddExerciseSheet from "./AddExerciseSheet";

const REST_SECONDS = 90;

/** Live-session data kept on the device: when the workout started and the running rest timer. */
interface LiveSession {
  startedAt?: number;
  restEndsAt?: number;
  restTotal?: number;
}

function useLiveSession(workoutId: string) {
  const storageKey = `pth:live:${workoutId}`;
  const [session, setSession] = useState<LiveSession>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "{}") as LiveSession;
    } catch {
      return {};
    }
  });

  const update = useCallback(
    (patch: LiveSession | null) => {
      const next = patch === null ? {} : { ...session, ...patch };
      setSession(next);
      try {
        if (patch === null) localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // private mode / storage full: the timer just won't survive a reload
      }
    },
    [session, storageKey],
  );

  return [session, update] as const;
}

/** Current time, ticking every second while `active`. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}

/** Keep the screen on during a workout (Screen Wake Lock, iOS 18.4+). */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let stopped = false;
    const acquire = async () => {
      try {
        sentinel = await navigator.wakeLock.request("screen");
      } catch {
        // not allowed (low battery mode, background tab…)
      }
    };
    acquire();
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !stopped) acquire();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisibility);
      sentinel?.release().catch(() => undefined);
    };
  }, [active]);
}

/** Clock read for event handlers (kept out of render so the React compiler can tell). */
const currentTime = () => Date.now();

const firstIncomplete = (exercises: Exercise[]) => exercises.find((exercise) => !exerciseDone(exercise)) ?? null;

/** A bare number gets "kg" (the column header says KG); anything else is kept as typed. */
const toStoredWeight = (value: string) => (/^\d+([.,]\d+)?$/.test(value) ? `${value} kg` : value);

export default function LiveWorkout({ workout }: { workout: Workout }) {
  const router = useRouter();
  const minimize = useCloseTask();
  const toast = useToast();
  const { confirm, choose } = useDialogs();
  const { workouts, updateExercise, saveWorkout, setWorkoutStatus } = useAppData();
  const [session, updateSession] = useLiveSession(workout.id);
  const exercises = workout.exercises;

  const [openId, setOpenId] = useState<string | null>(() => (firstIncomplete(exercises) ?? exercises[0])?.id ?? null);
  const [editing, setEditing] = useState<Exercise | null>(null);
  const [adding, setAdding] = useState(false);

  // Reviewing a finished workout vs. doing it now
  const reviewMode = Boolean(workout.isCompleted) && !session.startedAt;
  const now = useNow(!reviewMode);
  useWakeLock(!reviewMode);

  const restRemaining = session.restEndsAt ? Math.ceil((session.restEndsAt - now) / 1000) : 0;
  const resting = !reviewMode && restRemaining > 0;

  // Rest is over: a short note (and a buzz where the phone supports it)
  useEffect(() => {
    if (!session.restEndsAt) return;
    const delay = session.restEndsAt - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => {
      toast.info("Rest's over. Next set!", { duration: 2500 });
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(200);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [session.restEndsAt, toast]);

  const previousByName = useMemo(() => {
    const map = new Map<string, Exercise | null>();
    for (const exercise of exercises) map.set(exercise.id, previousExercise(workouts, workout, exercise.name));
    return map;
  }, [exercises, workouts, workout]);

  const total = setCount(workout);
  const done = doneSetCount(workout);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const elapsed = session.startedAt ? (now - session.startedAt) / 1000 : null;

  const persistExercise = (updated: Exercise) => {
    updateExercise(workout.id, updated).then((success) => {
      if (!success) toast.error("Couldn't save. Check your connection.");
    });
  };

  const persistWorkout = (next: Exercise[]) => {
    saveWorkout({ ...workout, exercises: next.map((exercise, index) => ({ ...exercise, orderIndex: index })) }).then((success) => {
      if (!success) toast.error("Couldn't save. Check your connection.");
    });
  };

  const toggleSet = (exercise: Exercise, index: number) => {
    const completed = Array.from({ length: exercise.sets }, (_, i) => exercise.completedSets?.[i] ?? false);
    const nowDone = !completed[index];
    completed[index] = nowDone;
    const updated = { ...exercise, completedSets: completed };
    persistExercise(updated);

    const nextExercises = exercises.map((item) => (item.id === exercise.id ? updated : item));
    const everythingDone = allSetsDone(nextExercises);
    if (everythingDone !== Boolean(workout.isCompleted)) setWorkoutStatus(workout.id, { isCompleted: everythingDone });

    if (nowDone) {
      updateSession({
        startedAt: session.startedAt ?? currentTime(),
        restEndsAt: everythingDone ? undefined : currentTime() + REST_SECONDS * 1000,
        restTotal: REST_SECONDS,
      });
      if (exerciseDone(updated)) {
        const next = firstIncomplete(nextExercises);
        if (next) setOpenId(next.id);
      }
    }
  };

  const commitWeight = (exercise: Exercise, raw: string) => {
    const value = raw.trim();
    if (value === weightShort(exercise.weight)) return;
    persistExercise({ ...exercise, weight: value ? toStoredWeight(value) : undefined });
  };

  const commitReps = (exercise: Exercise, index: number, raw: string) => {
    const value = raw.trim();
    if (value === repsForSet(exercise, index)) return;
    const repsPerSet = Array.from({ length: exercise.sets }, (_, i) => repsForSet(exercise, i));
    repsPerSet[index] = value;
    persistExercise({ ...exercise, repsPerSet });
  };

  const addSet = (exercise: Exercise) => persistExercise(normalizeExercise({ ...exercise, sets: exercise.sets + 1 }));

  const openOptions = async (exercise: Exercise) => {
    const index = exercises.findIndex((item) => item.id === exercise.id);
    const action = await choose<"edit" | "up" | "down" | "remove">({
      title: exercise.name,
      actions: [
        { label: "Edit exercise", value: "edit", variant: "secondary" },
        ...(index > 0 ? [{ label: "Move up", value: "up" as const, variant: "secondary" as const }] : []),
        ...(index < exercises.length - 1 ? [{ label: "Move down", value: "down" as const, variant: "secondary" as const }] : []),
        { label: "Remove from workout", value: "remove", variant: "danger" },
      ],
    });
    if (action === "edit") setEditing(exercise);
    if (action === "up" || action === "down") {
      const target = index + (action === "up" ? -1 : 1);
      const next = [...exercises];
      [next[index], next[target]] = [next[target], next[index]];
      persistWorkout(next);
    }
    if (action === "remove") {
      const before = exercises;
      persistWorkout(exercises.filter((item) => item.id !== exercise.id));
      toast.show({ kind: "info", message: `Removed ${exercise.name}`, action: { label: "Undo", onClick: () => persistWorkout(before) } });
    }
  };

  const addExercises = (added: Exercise[]) => {
    persistWorkout([...exercises, ...added]);
    if (added[0]) setOpenId(added[0].id);
  };

  const adjustRest = (seconds: number) => {
    const current = Date.now();
    updateSession({
      restEndsAt: Math.max(current + 5000, (session.restEndsAt ?? current) + seconds * 1000),
      restTotal: Math.max(5, (session.restTotal ?? REST_SECONDS) + Math.max(seconds, 0)),
    });
  };

  const finish = async () => {
    const remaining = total - done;
    if (remaining > 0) {
      const confirmed = await confirm({
        title: "Finish workout?",
        message: `${pluralize(remaining, "set")} not ticked. You can still change it later.`,
        confirmLabel: "Finish workout",
      });
      if (!confirmed) return;
    }
    const minutes = session.startedAt ? Math.max(1, Math.round((Date.now() - session.startedAt) / 60000)) : undefined;
    setWorkoutStatus(workout.id, minutes ? { isCompleted: true, duration: minutes } : { isCompleted: true }).then((success) => {
      if (!success) toast.error("Couldn't save. Check your connection.");
    });
    updateSession(null);
    toast.success(minutes ? `Workout finished · ${minutes} min` : "Workout finished");
    router.replace("/calendar");
  };

  const nextUp = (() => {
    const open = exercises.find((exercise) => exercise.id === openId && !exerciseDone(exercise));
    const target = open ?? firstIncomplete(exercises);
    if (!target) return "all sets done";
    const setIndex = Array.from({ length: target.sets }, (_, i) => target.completedSets?.[i] ?? false).indexOf(false);
    return `${target.name} — set ${setIndex + 1}`;
  })();

  const subtitle = reviewMode
    ? `Completed${workout.duration ? ` · ${workout.duration} min` : ""}`
    : elapsed !== null
      ? formatClock(elapsed)
      : formatRelativeDay(workout.date);

  return (
    <div className="app-frame flex flex-col bg-bg text-fg">
      <header className="z-10 shrink-0 border-b border-line bg-bar pt-safe pl-safe pr-safe backdrop-blur-xl">
        <div className="mx-auto grid h-[58px] max-w-2xl grid-cols-[88px_minmax(0,1fr)_88px] items-center gap-1 px-3">
          <IconButton label="Minimize workout" icon={<ChevronDownIcon className="h-[22px] w-[22px]" />} onClick={minimize} />
          <div className="flex min-w-0 flex-col items-center gap-0.5">
            <h1 className="max-w-full truncate font-display text-[17px] font-bold">{workout.name}</h1>
            <span
              className={`flex items-center gap-1.5 text-[13px] font-semibold tabular-nums ${
                elapsed !== null && !reviewMode ? "text-accent" : "text-fg-3"
              }`}
            >
              {elapsed !== null && !reviewMode && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />}
              {subtitle}
            </span>
          </div>
          {reviewMode ? (
            <Button variant="secondary" className="justify-self-end" onClick={() => router.push(`/workout/${workout.id}/edit`)}>
              Edit
            </Button>
          ) : (
            <Button className="justify-self-end" onClick={finish}>
              Finish
            </Button>
          )}
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex max-w-2xl flex-col gap-2.5 px-5 pb-44 pt-4">
          <div className="flex flex-col gap-2 px-0.5 pb-2.5 pt-1.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-fg-2">
                {done} of {pluralize(total, "set")}
              </span>
              <span className="font-semibold tabular-nums">{percent}%</span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Workout progress"
            >
              <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${percent}%` }} />
            </div>
          </div>

          {exercises.map((exercise, index) => (
            <ExerciseBlock
              key={exercise.id}
              exercise={exercise}
              number={index + 1}
              open={exercise.id === openId}
              previous={previousByName.get(exercise.id) ?? null}
              onOpen={() => setOpenId(exercise.id)}
              onToggleSet={(setIndex) => toggleSet(exercise, setIndex)}
              onCommitWeight={(value) => commitWeight(exercise, value)}
              onCommitReps={(setIndex, value) => commitReps(exercise, setIndex, value)}
              onAddSet={() => addSet(exercise)}
              onOptions={() => openOptions(exercise)}
            />
          ))}

          <button
            type="button"
            onClick={() => setAdding(true)}
            className="mt-1 flex h-[52px] items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[15px] font-semibold transition active:scale-[0.99]"
          >
            <PlusIcon className="h-[18px] w-[18px] text-accent" strokeWidth={2.2} />
            Add exercise
          </button>
        </div>
      </main>

      {resting && session.restEndsAt && (
        <RestTimer
          remaining={restRemaining}
          total={session.restTotal ?? REST_SECONDS}
          nextUp={nextUp}
          onAdjust={adjustRest}
          onSkip={() => updateSession({ restEndsAt: undefined })}
        />
      )}

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title="Edit exercise">
        {editing && <EditExerciseForm key={editing.id} exercise={editing} onSave={persistExercise} />}
      </Sheet>

      <AddExerciseSheet open={adding} onClose={() => setAdding(false)} onAdd={addExercises} existing={exercises} />
    </div>
  );
}

interface ExerciseBlockProps {
  exercise: Exercise;
  number: number;
  open: boolean;
  previous: Exercise | null;
  onOpen: () => void;
  onToggleSet: (index: number) => void;
  onCommitWeight: (value: string) => void;
  onCommitReps: (index: number, value: string) => void;
  onAddSet: () => void;
  onOptions: () => void;
}

const ROW_GRID = "grid grid-cols-[28px_minmax(0,1fr)_64px_56px_44px] items-center gap-2";

function ExerciseBlock({ exercise, number, open, previous, onOpen, onToggleSet, onCommitWeight, onCommitReps, onAddSet, onOptions }: ExerciseBlockProps) {
  const completed = Array.from({ length: exercise.sets }, (_, i) => exercise.completedSets?.[i] ?? false);
  const doneCount = completed.filter(Boolean).length;
  const complete = doneCount >= exercise.sets;
  const currentIndex = completed.indexOf(false);
  const summary = exerciseSummary(exercise);

  if (!open) {
    return (
      <section className="overflow-hidden rounded-card border border-line bg-surface">
        <button type="button" onClick={onOpen} aria-expanded={false} className="flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left">
          {complete ? (
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
              <CheckIcon className="h-4 w-4" strokeWidth={3} />
            </span>
          ) : (
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-dashed text-xs font-bold text-fg-2">
              {number}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={`truncate text-[15px] font-semibold ${complete ? "text-fg-2" : ""}`}>{exercise.name}</span>
            <span className="truncate text-[13px] tabular-nums text-fg-3">{summary}</span>
          </span>
          <span
            className={`text-[13px] font-semibold tabular-nums ${complete ? "text-accent-text" : doneCount > 0 ? "text-fg" : "text-fg-3"}`}
          >
            {doneCount}/{exercise.sets}
          </span>
          <ChevronDownIcon className="h-[18px] w-[18px] text-fg-3" />
        </button>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-card border border-line-strong bg-surface">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="font-display text-[19px] font-bold leading-tight">{exercise.name}</h2>
            <span className="text-[13px] tabular-nums text-fg-2">Target {summary}</span>
            {exercise.notes && (
              <p className="text-[13px] leading-[19px] text-fg-3">
                <LinkifyText text={exercise.notes} />
              </p>
            )}
          </div>
          <IconButton label={`${exercise.name} options`} icon={<MoreIcon />} onClick={onOptions} className="-mr-2.5 -mt-2.5" />
        </div>

        <div aria-hidden="true" className={`${ROW_GRID} px-[9px] text-[11px] font-semibold tracking-[0.06em] text-fg-3`}>
          <span>SET</span>
          <span>PREVIOUS</span>
          <span className="text-center">KG</span>
          <span className="text-center">REPS</span>
          <span />
        </div>

        <div className="flex flex-col gap-1.5">
          {completed.map((isDone, index) => {
            const isCurrent = index === currentIndex;
            const weight = weightShort(exercise.weight);
            const reps = repsForSet(exercise, index);
            const cell = `h-11 w-full min-w-0 rounded-[10px] text-center text-[15px] font-semibold tabular-nums outline-none focus:ring-2 focus:ring-accent ${
              isDone ? "bg-transparent text-accent-text" : "bg-surface-3 text-fg"
            }`;
            return (
              <div
                key={index}
                className={`${ROW_GRID} rounded-[14px] border px-2 py-1.5 ${
                  isDone ? "border-transparent bg-accent/10" : isCurrent ? "border-accent/50 bg-surface-2" : "border-transparent"
                }`}
              >
                <span className={`text-sm font-bold tabular-nums ${isDone ? "text-accent-text" : isCurrent ? "text-fg" : "text-fg-3"}`}>
                  {index + 1}
                </span>
                <span className="truncate text-[13px] tabular-nums text-fg-3">{previousSetLabel(previous, index)}</span>
                <input
                  key={`kg-${weight}`}
                  defaultValue={weight}
                  onBlur={(event) => onCommitWeight(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
                  inputMode="decimal"
                  enterKeyHint="done"
                  aria-label={`Weight, set ${index + 1}`}
                  placeholder="–"
                  className={cell}
                />
                <input
                  key={`reps-${reps}`}
                  defaultValue={formatReps(reps)}
                  onBlur={(event) => onCommitReps(index, event.target.value.replace("–", "-"))}
                  onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
                  inputMode="numeric"
                  enterKeyHint="done"
                  aria-label={`Reps, set ${index + 1}`}
                  placeholder="–"
                  className={cell}
                />
                <button
                  type="button"
                  onClick={() => onToggleSet(index)}
                  aria-pressed={isDone}
                  aria-label={`${isDone ? "Undo" : "Complete"} set ${index + 1}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-field border transition active:scale-95 ${
                    isDone ? "border-accent bg-accent text-on-accent" : "border-line-dashed text-fg-3"
                  }`}
                >
                  <CheckIcon className="h-5 w-5" strokeWidth={2.8} />
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onAddSet}
          className="flex h-11 items-center justify-center gap-1.5 rounded-field border border-dashed border-line-dashed text-sm font-semibold text-fg-2"
        >
          <PlusIcon className="h-4 w-4" strokeWidth={2.2} />
          Add set
        </button>
      </div>
    </section>
  );
}

interface RestTimerProps {
  remaining: number;
  total: number;
  nextUp: string;
  onAdjust: (seconds: number) => void;
  onSkip: () => void;
}

function RestTimer({ remaining, total, nextUp, onAdjust, onSkip }: RestTimerProps) {
  const percent = Math.min(100, Math.round((remaining / Math.max(total, 1)) * 100));
  const adjust = "h-11 w-[52px] rounded-field border border-line-dashed bg-surface-3 text-[13px] font-semibold transition active:scale-95";
  return (
    <div
      role="status"
      className="fixed inset-x-3 z-30 mx-auto max-w-2xl overflow-hidden rounded-[22px] border border-line-strong bg-surface-2 shadow-[0_16px_40px_rgb(0_0_0/0.6)]"
      style={{ bottom: "calc(100% - var(--app-height) + env(safe-area-inset-bottom, 0px) + 12px)" }}
    >
      <div className="h-[3px] bg-segment">
        <div className="h-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${percent}%` }} />
      </div>
      <div className="flex flex-col gap-1 pb-3 pl-4 pr-3 pt-2.5">
        <span className="truncate text-xs font-medium text-fg-2">Up next: {nextUp}</span>
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-baseline gap-2">
            <span className="text-[13px] font-semibold text-accent">Rest</span>
            <span className="font-display text-[28px] font-extrabold tabular-nums tracking-[-0.01em]">{formatClock(remaining)}</span>
          </div>
          <button type="button" onClick={() => onAdjust(-15)} aria-label="15 seconds less" className={adjust}>
            −15
          </button>
          <button type="button" onClick={() => onAdjust(15)} aria-label="15 seconds more" className={adjust}>
            +15
          </button>
          <button type="button" onClick={onSkip} className="h-11 rounded-field bg-fg px-4 text-sm font-bold text-bg transition active:scale-95">
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}

function EditExerciseForm({ exercise, onSave }: { exercise: Exercise; onSave: (exercise: Exercise) => void }) {
  const { close } = useSheet();
  const [draft, setDraft] = useState(exercise);
  return (
    <div className="flex flex-col gap-4">
      <TextField label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
      <ExerciseFields exercise={draft} onChange={setDraft} />
      <Button
        size="lg"
        block
        disabled={!draft.name.trim()}
        onClick={() => {
          onSave(normalizeExercise({ ...draft, name: draft.name.trim() }));
          close();
        }}
      >
        Save exercise
      </Button>
    </div>
  );
}
