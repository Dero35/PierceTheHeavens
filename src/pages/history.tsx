import { useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import type { Workout } from "../types";
import { useAppData } from "../lib/data";
import { dayOfMonth, formatMonthLabel, formatShortDay, todayISO, weekdayShort } from "../lib/dates";
import { doneSetCount, formatReps, pluralize, repsSummary, setCount, weightLabel } from "../lib/workouts";
import TabScreen from "../components/layout/TabScreen";
import { InlineLoader } from "../components/layout/Loaders";
import { useWorkoutActions } from "../components/workout/useWorkoutActions";
import LinkifyText from "../components/LinkifyText";
import Button from "../components/ui/Button";
import IconButton from "../components/ui/IconButton";
import { Chip } from "../components/ui/Chip";
import { SearchField } from "../components/ui/TextField";
import { MoreIcon, PencilIcon, RepeatIcon } from "../components/ui/icons";

const nameKey = (name: string) => name.trim().toLowerCase();

export default function HistoryPage() {
  const router = useRouter();
  const { loaded, workouts } = useAppData();
  const { repeat, openMenu, copySheet } = useWorkoutActions();
  const [today] = useState(todayISO);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  // null = automatic (the newest card is open); "" = all closed
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const past = useMemo(() => workouts.filter((workout) => workout.date <= today), [workouts, today]);

  // Filter chips: the most frequent workout names
  const chips = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const workout of past) {
      const key = nameKey(workout.name);
      const entry = counts.get(key);
      if (entry) entry.count += 1;
      else counts.set(key, { name: workout.name.trim(), count: 1 });
    }
    return [...counts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 4);
  }, [past]);

  const search = query.trim().toLowerCase();
  const filtered = past.filter(
    (workout) =>
      (!filter || nameKey(workout.name) === filter) &&
      (!search ||
        workout.name.toLowerCase().includes(search) ||
        workout.exercises.some((exercise) => exercise.name.toLowerCase().includes(search))),
  );

  const groups: { label: string; workouts: Workout[] }[] = [];
  for (const workout of filtered) {
    const label = formatMonthLabel(workout.date.slice(0, 7));
    const last = groups[groups.length - 1];
    if (last?.label === label) last.workouts.push(workout);
    else groups.push({ label, workouts: [workout] });
  }

  const openId = expandedId ?? filtered[0]?.id ?? null;

  return (
    <>
      <Head>
        <title>History · Pierce The Heavens</title>
      </Head>
      <TabScreen active="history">
        <div className="flex flex-col gap-4">
          <header className="flex items-baseline justify-between gap-3">
            <h1 className="type-display">History</h1>
            {loaded && <span className="text-[13px] font-medium text-fg-3">{pluralize(filtered.length, "workout")}</span>}
          </header>

          {!loaded ? (
            <InlineLoader />
          ) : past.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-6 py-12 text-center">
              <p className="type-section">No workouts yet</p>
              <p className="text-sm text-fg-2">Finished and past workouts show up here.</p>
              <Button variant="secondary" onClick={() => router.push("/calendar")}>
                Go to calendar
              </Button>
            </div>
          ) : (
            <>
              <SearchField
                label="Search workouts or exercises"
                placeholder="Search workouts or exercises"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {chips.length > 1 && (
                <div className="-mx-5 flex gap-2 overflow-x-auto px-5">
                  <Chip selected={filter === null} onClick={() => setFilter(null)}>
                    All
                  </Chip>
                  {chips.map(([key, { name }]) => (
                    <Chip key={key} selected={filter === key} onClick={() => setFilter(filter === key ? null : key)}>
                      {name}
                    </Chip>
                  ))}
                </div>
              )}

              {groups.map((group) => (
                <section key={group.label} aria-label={group.label} className="flex flex-col gap-3">
                  <h2 className="type-label mt-2 text-fg-3">{group.label}</h2>
                  {group.workouts.map((workout) => (
                    <HistoryCard
                      key={workout.id}
                      workout={workout}
                      expanded={workout.id === openId}
                      onToggle={() => setExpandedId(workout.id === openId ? "" : workout.id)}
                      onRepeat={() => repeat(workout)}
                      onEdit={() => router.push(`/workout/${workout.id}/edit`)}
                      onOptions={() => openMenu(workout)}
                    />
                  ))}
                </section>
              ))}

              {filtered.length === 0 && <p className="py-10 text-center text-sm text-fg-3">No workouts match your search.</p>}
            </>
          )}
        </div>
        {copySheet}
      </TabScreen>
    </>
  );
}

interface HistoryCardProps {
  workout: Workout;
  expanded: boolean;
  onToggle: () => void;
  onRepeat: () => void;
  onEdit: () => void;
  onOptions: () => void;
}

function HistoryCard({ workout, expanded, onToggle, onRepeat, onEdit, onOptions }: HistoryCardProps) {
  const done = doneSetCount(workout);
  const total = setCount(workout);
  const meta = [
    pluralize(workout.exercises.length, "exercise"),
    workout.isCompleted ? "completed" : done > 0 ? `${done}/${total} sets` : "",
    workout.duration ? `${workout.duration} min` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onToggle} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex h-[52px] w-12 shrink-0 flex-col items-center justify-center rounded-[14px] bg-surface-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-fg-3">{weekdayShort(workout.date)}</span>
            <span className="font-display text-lg font-extrabold leading-5">{dayOfMonth(workout.date)}</span>
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="truncate font-display text-lg font-bold">{workout.name}</h3>
            <span className="truncate text-[13px] text-fg-3">{meta}</span>
          </span>
        </button>
        <IconButton
          label={`Options for ${workout.name}, ${formatShortDay(workout.date)}`}
          icon={<MoreIcon />}
          onClick={onOptions}
          className="-mr-2"
        />
      </div>

      {expanded ? (
        <>
          <Link href={`/workout/${workout.id}`} aria-label={`Open ${workout.name}`} className="flex flex-col">
            {workout.exercises.map((exercise) => {
              const reps = repsSummary(exercise);
              return (
                <span key={exercise.id} className="flex items-center justify-between gap-3 border-t border-line py-2.5">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium">{exercise.name}</span>
                    {reps && <span className="text-xs text-fg-3">Target {formatReps(reps)} reps</span>}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-0.5 whitespace-nowrap tabular-nums">
                    <span className="text-sm font-semibold">{weightLabel(exercise.weight) || "—"}</span>
                    <span className="text-xs text-fg-3">
                      {exercise.sets} × {formatReps(reps) || "–"}
                    </span>
                  </span>
                </span>
              );
            })}
          </Link>
          {workout.notes && (
            <p className="text-[13px] leading-[19px] text-fg-2">
              <LinkifyText text={workout.notes} />
            </p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="tonal" onClick={onRepeat}>
              <RepeatIcon className="h-4 w-4" strokeWidth={2.2} />
              Repeat
            </Button>
            <Button variant="secondary" onClick={onEdit}>
              <PencilIcon className="h-4 w-4" />
              Edit
            </Button>
          </div>
        </>
      ) : (
        workout.exercises.length > 0 && (
          <p className="line-clamp-2 text-[13px] leading-[19px] text-fg-2">
            {workout.exercises.map((exercise) => exercise.name).join(" · ")}
          </p>
        )
      )}
    </article>
  );
}
