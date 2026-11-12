import { useMemo, useState } from "react";
import type { Exercise } from "../../types";
import { useAppData } from "../../lib/data";
import { blankExercise, copyExercise, exerciseCatalog, exerciseSummary, templatesFromHistory, type CatalogEntry } from "../../lib/workouts";
import Sheet, { useSheet } from "../ui/Sheet";
import Button from "../ui/Button";
import { Chip } from "../ui/Chip";
import { SearchField } from "../ui/TextField";
import { CheckIcon, PlusIcon } from "../ui/icons";

interface AddExerciseSheetProps {
  open: boolean;
  onClose: () => void;
  /** New exercises (fresh ids, prefilled with what was done last time). */
  onAdd: (exercises: Exercise[]) => void;
  /** Exercises already in the workout ("In workout"). */
  existing: Exercise[];
}

/** Bottom sheet: pick exercises from history (several at once) or create a new one. */
export default function AddExerciseSheet({ open, onClose, onAdd, existing }: AddExerciseSheetProps) {
  if (!open) return null;
  return <ExercisePicker onClose={onClose} onAdd={onAdd} existing={existing} />;
}

const keyOf = (name: string) => name.trim().toLowerCase();

function ExercisePicker({ onClose, onAdd, existing }: Omit<AddExerciseSheetProps, "open">) {
  const { workouts } = useAppData();
  const catalog = useMemo(() => exerciseCatalog(workouts), [workouts]);
  const templates = useMemo(() => templatesFromHistory(workouts, 3), [workouts]);
  const existingKeys = useMemo(() => new Set(existing.map((exercise) => keyOf(exercise.name))), [existing]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("recent");
  const [selected, setSelected] = useState<string[]>([]);

  const search = keyOf(query);
  const items: CatalogEntry[] = search
    ? catalog.filter((entry) => entry.key.includes(search))
    : filter === "recent"
      ? catalog.slice(0, 20)
      : filter === "all"
        ? [...catalog].sort((a, b) => a.name.localeCompare(b.name))
        : catalog.filter((entry) => entry.workoutNames.has(filter));

  const filterTemplate = templates.find((template) => keyOf(template.name) === filter);
  const sectionLabel = search
    ? "Results"
    : filter === "recent"
      ? "Recently used"
      : filter === "all"
        ? "All exercises"
        : `From your ${filterTemplate?.name ?? ""} workouts`;

  const exactMatch = catalog.some((entry) => entry.key === search);

  const toggle = (key: string) =>
    setSelected((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));

  const addSelected = () => {
    const picked = selected
      .map((key) => catalog.find((entry) => entry.key === key))
      .filter((entry): entry is CatalogEntry => Boolean(entry))
      .map((entry) => copyExercise(entry.last));
    onAdd(picked);
  };

  const count = selected.length;

  return (
    <Sheet
      open
      onClose={onClose}
      title="Add exercise"
      fullHeight
      toolbar={
        <div className="flex flex-col gap-3">
          <SearchField
            label="Search or create exercise"
            placeholder="Search or create exercise"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            tone="surface-2"
          />
          {!search && catalog.length > 0 && (
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5">
              <Chip selected={filter === "recent"} onClick={() => setFilter("recent")}>
                Recent
              </Chip>
              {templates.map((template) => (
                <Chip key={template.id} selected={filter === keyOf(template.name)} onClick={() => setFilter(keyOf(template.name))}>
                  From {template.name}
                </Chip>
              ))}
              <Chip selected={filter === "all"} onClick={() => setFilter("all")}>
                All
              </Chip>
            </div>
          )}
        </div>
      }
      footer={<AddButton count={count} onAdd={addSelected} />}
    >
      <div className="-mx-2 flex flex-col">
        {(!search || !exactMatch) && (
          <CreateRow
            label={search ? `Create “${query.trim()}”` : "Create custom exercise"}
            onCreate={() => onAdd([blankExercise(query.trim())])}
          />
        )}

        {items.length > 0 && <span className="type-label px-2 pb-1.5 pt-3 text-fg-3">{sectionLabel}</span>}

        {items.map((entry) => {
          const inWorkout = existingKeys.has(entry.key);
          const isSelected = !inWorkout && selected.includes(entry.key);
          return (
            <button
              key={entry.key}
              type="button"
              onClick={() => !inWorkout && toggle(entry.key)}
              aria-pressed={isSelected}
              aria-disabled={inWorkout}
              className={`flex min-h-16 items-center gap-3.5 rounded-[14px] p-2 text-left transition-colors ${
                isSelected ? "bg-accent/[0.08]" : ""
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                  isSelected
                    ? "border-accent bg-accent text-on-accent"
                    : inWorkout
                      ? "border-line-input bg-line-input text-fg-3"
                      : "border-line-dashed"
                }`}
              >
                {(isSelected || inWorkout) && <CheckIcon className="h-[15px] w-[15px]" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={`truncate text-[15px] font-semibold ${inWorkout ? "text-fg-2" : ""}`}>{entry.name}</span>
                <span className="truncate text-[13px] tabular-nums text-fg-3">Last: {exerciseSummary(entry.last)}</span>
              </span>
              {inWorkout && (
                <span className="flex h-6 shrink-0 items-center rounded-full bg-surface-3 px-2 text-[11px] font-semibold text-fg-2">
                  In workout
                </span>
              )}
            </button>
          );
        })}

        {catalog.length === 0 && (
          <p className="px-2 pt-6 text-center text-sm text-fg-3">Exercises from your workouts will show up here.</p>
        )}
        {catalog.length > 0 && items.length === 0 && (
          <p className="px-2 pt-6 text-center text-sm text-fg-3">No exercise matches “{query.trim()}”.</p>
        )}
      </div>
    </Sheet>
  );
}

function CreateRow({ label, onCreate }: { label: string; onCreate: () => void }) {
  const { close } = useSheet();
  return (
    <button
      type="button"
      onClick={() => {
        onCreate();
        close();
      }}
      className="flex min-h-[60px] items-center gap-3.5 rounded-[14px] p-2 text-left"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-text">
        <PlusIcon className="h-4 w-4" strokeWidth={2.4} />
      </span>
      <span className="truncate text-[15px] font-semibold text-accent-text">{label}</span>
    </button>
  );
}

function AddButton({ count, onAdd }: { count: number; onAdd: () => void }) {
  const { close } = useSheet();
  return (
    <Button
      size="xl"
      block
      variant={count === 0 ? "secondary" : "primary"}
      disabled={count === 0}
      onClick={() => {
        onAdd();
        close();
      }}
    >
      {count === 0 ? "Select exercises" : count === 1 ? "Add 1 exercise" : `Add ${count} exercises`}
    </Button>
  );
}
