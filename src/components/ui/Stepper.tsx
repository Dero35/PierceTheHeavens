import { MinusIcon, PlusIcon } from "./icons";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Accessible name, e.g. "Sets". */
  label: string;
  min?: number;
  max?: number;
}

/** − value + with 44 px buttons: changing sets without the keyboard. */
export default function Stepper({ value, onChange, label, min = 1, max = 99 }: StepperProps) {
  const button =
    "flex h-11 w-11 items-center justify-center rounded-field border border-line-strong bg-surface-2 text-fg transition active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Fewer ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={button}
      >
        <MinusIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
      </button>
      <span aria-live="polite" className="w-11 text-center font-display text-xl font-extrabold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label={`More ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={button}
      >
        <PlusIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
      </button>
    </div>
  );
}
