import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Filter chip. Active = white (doesn't compete with the green action). */
export function Chip({ selected = false, className = "", type = "button", children, ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={[
        "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-[13px] font-semibold transition",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        selected ? "border-fg bg-fg text-bg" : "border-line-input bg-surface text-fg-2 hover:text-fg",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Small accent-soft label, e.g. a vault category. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-full bg-accent-soft px-2.5 text-xs font-semibold text-accent-text ${className}`}>
      {children}
    </span>
  );
}
