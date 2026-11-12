import type { Exercise } from "../../types";
import { normalizeExercise } from "../../lib/workouts";
import SegmentedControl from "../ui/SegmentedControl";
import Stepper from "../ui/Stepper";
import { FIELD, TextField } from "../ui/TextField";

interface ExerciseFieldsProps {
  exercise: Exercise;
  onChange: (exercise: Exercise) => void;
  /** "Last time: 50 kg" under the weight. */
  lastTime?: string;
}

type RepsMode = "same" | "per";

/** Sets, reps (same for all sets or per set), weight and note of one exercise. */
export default function ExerciseFields({ exercise, onChange, lastTime }: ExerciseFieldsProps) {
  const perSet = Boolean(exercise.repsPerSet);
  const update = (patch: Partial<Exercise>) => onChange(normalizeExercise({ ...exercise, ...patch }));

  const setMode = (mode: RepsMode) => {
    if (mode === "per") update({ repsPerSet: Array.from({ length: exercise.sets }, () => exercise.reps) });
    else update({ repsPerSet: undefined, reps: exercise.repsPerSet?.[0] ?? exercise.reps });
  };

  const setRepsForSet = (index: number, value: string) => {
    const repsPerSet = [...(exercise.repsPerSet ?? [])];
    repsPerSet[index] = value;
    update({ repsPerSet, reps: index === 0 ? value : exercise.reps });
  };

  return (
    <div className="flex flex-col gap-3.5">
      <SegmentedControl<RepsMode>
        block
        label="Reps"
        value={perSet ? "per" : "same"}
        onChange={setMode}
        options={[
          { value: "same", label: "Same for all sets" },
          { value: "per", label: "Per set" },
        ]}
      />

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Sets</span>
        <Stepper label="Sets" value={exercise.sets} min={1} max={20} onChange={(sets) => update({ sets })} />
      </div>

      {perSet ? (
        <>
          <div className="flex flex-col gap-2">
            {(exercise.repsPerSet ?? []).map((reps, index) => (
              <label key={index} className="flex items-center gap-3">
                <span className="w-14 shrink-0 text-[13px] font-semibold text-fg-2">Set {index + 1}</span>
                <input
                  value={reps}
                  onChange={(event) => setRepsForSet(index, event.target.value)}
                  placeholder="Reps"
                  enterKeyHint="next"
                  className={`${FIELD} h-11 px-3.5 font-semibold tabular-nums`}
                />
              </label>
            ))}
          </div>
          <TextField
            label="Weight"
            value={exercise.weight ?? ""}
            onChange={(event) => update({ weight: event.target.value || undefined })}
            placeholder="e.g. 50 kg, BW"
            hint={lastTime ? `Last time: ${lastTime}` : undefined}
          />
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <TextField
            label="Reps"
            value={exercise.reps}
            onChange={(event) => update({ reps: event.target.value })}
            placeholder="e.g. 8-12"
            hint="Number, range or “max”"
            enterKeyHint="next"
          />
          <TextField
            label="Weight"
            value={exercise.weight ?? ""}
            onChange={(event) => update({ weight: event.target.value || undefined })}
            placeholder="e.g. 50 kg"
            hint={lastTime ? `Last time: ${lastTime}` : undefined}
          />
        </div>
      )}

      <TextField
        label="Note"
        value={exercise.notes ?? ""}
        onChange={(event) => update({ notes: event.target.value || undefined })}
        placeholder="e.g. felt heavy, technique video link"
      />
    </div>
  );
}
