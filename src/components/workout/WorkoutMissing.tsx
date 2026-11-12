import Button from "../ui/Button";

/** Shown when a workout id from the URL doesn't exist (deleted, other account…). */
export default function WorkoutMissing({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="type-section">Workout not found</p>
      <p className="type-meta text-fg-3">It may have been deleted on another device.</p>
      <Button variant="secondary" onClick={onBack}>
        Back to calendar
      </Button>
    </div>
  );
}
