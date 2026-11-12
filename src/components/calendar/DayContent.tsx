import Link from "next/link";
import type { Workout } from "../../types";
import { dayOfMonth, formatShortDay, monthShort, todayISO, weekdayLong } from "../../lib/dates";
import { doneSetCount, exerciseSummary, pluralize, setCount, weightLabel } from "../../lib/workouts";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import { ChevronRightIcon, MoreIcon, PlayIcon, PlusIcon } from "../ui/icons";

interface WorkoutCardProps {
  workout: Workout;
  onPrimary: () => void;
  onEdit: () => void;
  onOptions: () => void;
}

/** A workout of the selected day: exercises plus the main action. */
export function WorkoutCard({ workout, onPrimary, onEdit, onOptions }: WorkoutCardProps) {
  const today = todayISO();
  const done = doneSetCount(workout);
  const total = setCount(workout);
  const status = workout.isCompleted
    ? "completed"
    : done > 0
      ? `${done} of ${pluralize(total, "set")}`
      : workout.date > today
        ? "planned"
        : "";
  const primaryLabel = workout.isCompleted
    ? "Repeat today"
    : workout.date > today
      ? "Start today"
      : done > 0
        ? "Continue"
        : "Start workout";

  return (
    <article className="flex flex-col gap-3.5 rounded-sheet border border-line bg-surface p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/workout/${workout.id}`} className="flex min-w-0 flex-col gap-0.5">
          <h3 className="type-title truncate">{workout.name}</h3>
          <span className="type-meta text-fg-3">
            {[pluralize(workout.exercises.length, "exercise"), status].filter(Boolean).join(" · ")}
          </span>
        </Link>
        <IconButton label={`${workout.name} options`} icon={<MoreIcon />} onClick={onOptions} className="-mr-2.5 -mt-2" />
      </div>

      {workout.exercises.length > 0 && (
        <Link href={`/workout/${workout.id}`} className="flex flex-col" aria-label={`Open ${workout.name}`}>
          {workout.exercises.map((exercise) => {
            const weight = weightLabel(exercise.weight);
            const summary = exerciseSummary({ ...exercise, weight: undefined });
            return (
              <span key={exercise.id} className="flex items-center justify-between gap-3 border-t border-line py-[9px]">
                <span className="truncate text-sm font-medium">{exercise.name}</span>
                <span className="shrink-0 whitespace-nowrap text-[13px] tabular-nums text-fg-2">
                  {summary}
                  {weight && (
                    <>
                      {" · "}
                      <strong className="font-semibold text-fg">{weight}</strong>
                    </>
                  )}
                </span>
              </span>
            );
          })}
        </Link>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
        <Button size="lg" variant={workout.isCompleted ? "tonal" : "primary"} onClick={onPrimary} className="h-12">
          <PlayIcon className="h-3.5 w-3.5" />
          {primaryLabel}
        </Button>
        <Button size="lg" variant="secondary" onClick={onEdit} className="h-12 px-[18px]">
          Edit
        </Button>
      </div>
    </article>
  );
}

interface QuickStartProps {
  templates: Workout[];
  onStart: (template: Workout) => void;
  emptyHref: string;
  /** Today = start now; another day = plan it. */
  isToday: boolean;
}

/** Repeat a past workout (sets and weights carry over) or start from scratch. */
export function QuickStart({ templates, onStart, emptyHref, isToday }: QuickStartProps) {
  return (
    <div className="flex flex-col gap-3.5 rounded-sheet border border-line bg-surface p-[18px]">
      {templates.length > 0 && (
        <>
          <div className="flex flex-col gap-1">
            <p className="text-base font-semibold">{isToday ? "Quick start" : "Plan this day"}</p>
            <p className="text-[13px] leading-[18px] text-fg-2">Repeat a past workout. Sets and weights carry over.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => onStart(template)}
                className="flex flex-col gap-3.5 rounded-tile border border-line-input bg-surface-2 p-3.5 text-left transition active:scale-[0.98]"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-[17px] font-bold">{template.name}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
                    {isToday ? <PlayIcon className="h-3.5 w-3.5" /> : <PlusIcon className="h-4 w-4" strokeWidth={2.4} />}
                  </span>
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-medium">{pluralize(template.exercises.length, "exercise")}</span>
                  <span className="text-xs text-fg-3">Last: {formatShortDay(template.date)}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      <Link
        href={emptyHref}
        className="flex h-[52px] items-center justify-center gap-2 rounded-[14px] border border-dashed border-line-dashed text-[15px] font-semibold"
      >
        <PlusIcon className="h-[18px] w-[18px] text-accent" strokeWidth={2.2} />
        Empty workout
      </Link>
    </div>
  );
}

/** Latest workouts as a list; links to the workout. */
export function RecentList({ workouts }: { workouts: Workout[] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
      {workouts.map((workout, index) => (
        <div key={workout.id}>
          {index > 0 && <div className="ml-[74px] h-px bg-line" aria-hidden="true" />}
          <Link href={`/workout/${workout.id}`} className="flex min-h-[68px] items-center gap-3.5 px-4 py-3">
            <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-field bg-surface-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-fg-3">{monthShort(workout.date)}</span>
              <span className="font-display text-base font-bold leading-[18px]">{dayOfMonth(workout.date)}</span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-semibold">{workout.name}</span>
              <span className="truncate text-[13px] text-fg-3">
                {weekdayLong(workout.date)} · {pluralize(workout.exercises.length, "exercise")}
              </span>
            </span>
            <ChevronRightIcon className="h-[18px] w-[18px] shrink-0 text-fg-3" />
          </Link>
        </div>
      ))}
    </div>
  );
}
