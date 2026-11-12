import { useMemo, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import type { Workout } from "../types";
import { useAppData } from "../lib/data";
import { useSession } from "../lib/session";
import {
  addDays,
  formatLongDay,
  formatMonthYear,
  formatRelativeDay,
  formatWeekRange,
  parseISODate,
  todayISO,
  weekDays,
} from "../lib/dates";
import { pluralize, templatesFromHistory } from "../lib/workouts";
import TabScreen from "../components/layout/TabScreen";
import { InlineLoader } from "../components/layout/Loaders";
import { MonthGrid, WeekStrip } from "../components/calendar/DayPickers";
import { QuickStart, RecentList, WorkoutCard } from "../components/calendar/DayContent";
import { useWorkoutActions } from "../components/workout/useWorkoutActions";
import SegmentedControl from "../components/ui/SegmentedControl";
import IconButton from "../components/ui/IconButton";
import { useToast } from "../components/ui/Toast";
import { ChevronLeftIcon, ChevronRightIcon } from "../components/ui/icons";

type ViewMode = "week" | "month";

// Remembered while the app is open, so coming back from a workout keeps the same day and view.
let remembered: { selected: string; mode: ViewMode } | null = null;

const monthOf = (iso: string) => {
  const date = parseISODate(iso);
  return { year: date.getFullYear(), month: date.getMonth() };
};

export default function CalendarPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useSession();
  const { loaded, workouts, saveWorkout } = useAppData();
  const { repeat, openMenu, copySheet } = useWorkoutActions();

  const [today] = useState(todayISO);
  const [selected, setSelected] = useState(() => remembered?.selected ?? today);
  const [mode, setMode] = useState<ViewMode>(() => remembered?.mode ?? "week");
  const [viewMonth, setViewMonth] = useState(() => monthOf(remembered?.selected ?? today));

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, Workout[]>();
    for (const workout of [...workouts].reverse()) map.set(workout.date, [...(map.get(workout.date) ?? []), workout]);
    return map;
  }, [workouts]);
  const templates = useMemo(() => templatesFromHistory(workouts, 4), [workouts]);
  const recent = useMemo(() => workouts.filter((workout) => workout.date <= today).slice(0, 3), [workouts, today]);
  const pastCount = useMemo(() => workouts.filter((workout) => workout.date <= today).length, [workouts, today]);

  const select = (iso: string, nextMode: ViewMode = mode) => {
    setSelected(iso);
    remembered = { selected: iso, mode: nextMode };
  };

  const changeMode = (nextMode: ViewMode) => {
    setMode(nextMode);
    if (nextMode === "month") setViewMonth(monthOf(selected));
    remembered = { selected, mode: nextMode };
  };

  const goToday = () => {
    select(today);
    setViewMonth(monthOf(today));
  };

  const shiftMonth = (direction: -1 | 1) =>
    setViewMonth(({ year, month }) => {
      const next = new Date(year, month + direction, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });

  const dayWorkouts = workoutsByDate.get(selected) ?? [];
  const isToday = selected === today;
  const firstName = user?.name?.split(" ")[0];
  const showTodayChip = selected !== today || (mode === "month" && (viewMonth.year !== monthOf(today).year || viewMonth.month !== monthOf(today).month));

  const startWorkout = (workout: Workout) => {
    if (workout.isCompleted) {
      repeat(workout);
      return;
    }
    if (workout.date > today) {
      // Planned for later but done today: move it to today
      saveWorkout({ ...workout, date: today }).then((success) => {
        if (!success) toast.error("Couldn't save the workout. Please try again.");
      });
    }
    router.push(`/workout/${workout.id}`);
  };

  return (
    <>
      <Head>
        <title>Calendar · Pierce The Heavens</title>
      </Head>
      <TabScreen active="calendar">
        {!loaded ? (
          <InlineLoader />
        ) : (
          <div className="flex flex-col gap-7">
            <header className="flex items-end justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-2.5">
                {mode === "week" && (
                  <div className="flex items-center gap-2">
                    <Image src="/logo.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                    <span className="font-display text-[11px] font-bold tracking-[0.14em] text-fg-2">PIERCE THE HEAVENS</span>
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-medium text-fg-2">
                    {mode === "week" ? (firstName ? `Hi, ${firstName}` : "Hi") : "Calendar"}
                  </span>
                  <h1 className="type-display truncate">
                    {mode === "week" ? formatLongDay(today) : formatMonthYear(viewMonth.year, viewMonth.month)}
                  </h1>
                </div>
              </div>
              {showTodayChip && (
                <button
                  type="button"
                  onClick={goToday}
                  className="mb-0.5 flex h-9 shrink-0 items-center rounded-full border border-line-strong bg-surface px-3.5 text-[13px] font-semibold text-accent"
                >
                  Today
                </button>
              )}
            </header>

            <section aria-label={mode === "week" ? "Week" : "Month"} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="-ml-3 flex items-center">
                  <IconButton
                    label={mode === "week" ? "Previous week" : "Previous month"}
                    icon={<ChevronLeftIcon className="h-5 w-5" />}
                    onClick={() => (mode === "week" ? select(addDays(selected, -7)) : shiftMonth(-1))}
                  />
                  {mode === "week" && <span className="text-[15px] font-semibold tabular-nums">{formatWeekRange(selected)}</span>}
                  <IconButton
                    label={mode === "week" ? "Next week" : "Next month"}
                    icon={<ChevronRightIcon className="h-5 w-5" />}
                    onClick={() => (mode === "week" ? select(addDays(selected, 7)) : shiftMonth(1))}
                  />
                </div>
                <SegmentedControl<ViewMode>
                  label="Calendar view"
                  value={mode}
                  onChange={changeMode}
                  options={[
                    { value: "week", label: "Week" },
                    { value: "month", label: "Month" },
                  ]}
                />
              </div>

              {mode === "week" ? (
                <WeekStrip
                  days={weekDays(selected)}
                  selected={selected}
                  today={today}
                  workoutsByDate={workoutsByDate}
                  onSelect={select}
                  onSwipe={(direction) => select(addDays(selected, 7 * direction))}
                />
              ) : (
                <MonthGrid
                  year={viewMonth.year}
                  month={viewMonth.month}
                  selected={selected}
                  today={today}
                  workoutsByDate={workoutsByDate}
                  onSelect={select}
                />
              )}
            </section>

            <section aria-labelledby="day-heading" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="day-heading" className="type-section">
                  {formatRelativeDay(selected)}
                </h2>
                <span className="shrink-0 text-[13px] text-fg-3">
                  {dayWorkouts.length > 0 ? pluralize(dayWorkouts.length, "workout") : isToday ? "Nothing logged yet" : "Nothing planned"}
                </span>
              </div>

              {dayWorkouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  onPrimary={() => startWorkout(workout)}
                  onEdit={() => router.push(`/workout/${workout.id}/edit`)}
                  onOptions={() => openMenu(workout)}
                />
              ))}

              {dayWorkouts.length === 0 && (
                <QuickStart
                  templates={templates}
                  isToday={isToday}
                  emptyHref={`/workout/new?date=${selected}`}
                  onStart={(template) => repeat(template, selected)}
                />
              )}
            </section>

            {mode === "week" && recent.length > 0 && (
              <section aria-labelledby="recent-heading" className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 id="recent-heading" className="type-section">
                    Recent
                  </h2>
                  <Link href="/history" className="flex min-h-11 items-center text-sm font-semibold text-accent">
                    All {pastCount}
                  </Link>
                </div>
                <RecentList workouts={recent} />
              </section>
            )}
          </div>
        )}
        {copySheet}
      </TabScreen>
    </>
  );
}
