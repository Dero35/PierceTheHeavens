import { useRef } from "react";
import type { Workout } from "../../types";
import { dayOfMonth, formatLongDay, monthGrid, WEEKDAY_INITIALS, weekdayShort } from "../../lib/dates";
import { pluralize, workoutType } from "../../lib/workouts";

type WorkoutsByDate = Map<string, Workout[]>;

interface DayState {
  selected: boolean;
  today: boolean;
  workouts: Workout[];
}

function dayClasses({ selected, today, workouts }: DayState) {
  if (selected) return "bg-accent text-on-accent shadow-[0_6px_20px_rgb(34_197_94/0.22)]";
  if (today) return "border-[1.5px] border-accent text-accent";
  if (workouts.length > 0) return "bg-surface";
  return "";
}

function Dot({ selected, workouts }: Pick<DayState, "selected" | "workouts">) {
  const first = workouts[0];
  const color = !first ? "bg-transparent" : selected ? "bg-on-accent" : workoutType(first) === "cardio" ? "bg-cardio" : "bg-accent";
  return <span aria-hidden="true" className={`h-[5px] w-[5px] rounded-full ${color}`} />;
}

const dayLabel = (iso: string, state: DayState) =>
  [formatLongDay(iso), state.workouts.length ? pluralize(state.workouts.length, "workout") : "", state.today ? "today" : ""]
    .filter(Boolean)
    .join(", ");

interface WeekStripProps {
  days: string[];
  selected: string;
  today: string;
  workoutsByDate: WorkoutsByDate;
  onSelect: (iso: string) => void;
  /** -1 previous week, 1 next week (horizontal swipe). */
  onSwipe: (direction: -1 | 1) => void;
}

export function WeekStrip({ days, selected, today, workoutsByDate, onSelect, onSwipe }: WeekStripProps) {
  const touch = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className="grid grid-cols-7 gap-1.5"
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = { x: point.clientX, y: point.clientY };
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - start.x;
        const dy = point.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1);
      }}
    >
      {days.map((iso) => {
        const state = { selected: iso === selected, today: iso === today, workouts: workoutsByDate.get(iso) ?? [] };
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onSelect(iso)}
            aria-pressed={state.selected}
            aria-label={dayLabel(iso, state)}
            className={`flex h-[72px] flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 ${dayClasses(state)}`}
          >
            <span className={`text-[11px] ${state.selected ? "font-bold" : "font-semibold"} ${state.selected || state.today ? "" : "text-fg-3"}`}>
              {weekdayShort(iso)}
            </span>
            <span className={`font-display text-[17px] ${state.selected ? "font-extrabold" : "font-bold"}`}>{dayOfMonth(iso)}</span>
            <Dot selected={state.selected} workouts={state.workouts} />
          </button>
        );
      })}
    </div>
  );
}

interface MonthGridProps {
  year: number;
  month: number;
  selected: string;
  today: string;
  workoutsByDate: WorkoutsByDate;
  onSelect: (iso: string) => void;
}

export function MonthGrid({ year, month, selected, today, workoutsByDate, onSelect }: MonthGridProps) {
  const cells = monthGrid(year, month);
  return (
    <div className="flex flex-col gap-2.5">
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-fg-3">
        {WEEKDAY_INITIALS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`blank-${index}`} />;
          const state = { selected: iso === selected, today: iso === today, workouts: workoutsByDate.get(iso) ?? [] };
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-pressed={state.selected}
              aria-label={dayLabel(iso, state)}
              className={`flex h-[52px] flex-col items-center justify-center gap-1 rounded-[14px] transition active:scale-95 ${dayClasses(state)}`}
            >
              <span className={`text-[15px] ${state.selected ? "font-extrabold" : "font-semibold"}`}>{dayOfMonth(iso)}</span>
              <Dot selected={state.selected} workouts={state.workouts} />
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-4 pt-1 text-xs text-fg-2">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          Strength
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cardio" aria-hidden="true" />
          Cardio
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[4px] border-[1.5px] border-accent" aria-hidden="true" />
          Today
        </span>
      </div>
    </div>
  );
}
