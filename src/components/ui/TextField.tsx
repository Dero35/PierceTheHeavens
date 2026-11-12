import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { SearchIcon } from "./icons";

// UI kit: height 48, radius 12, label always above the field,
// focus = green border + 3 px glow. Numeric fields set inputMode.
// Background and radius are set per variant (never two conflicting classes).
const FIELD_BASE =
  "w-full border border-line-input text-fg placeholder:text-fg-3 outline-none transition focus:border-accent focus:shadow-[0_0_0_3px_rgb(34_197_94/0.18)] disabled:opacity-50";

/** Shared field look for bare inputs (e.g. per-set reps). */
export const FIELD = `${FIELD_BASE} rounded-field bg-surface-2`;

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}

function FieldShell({ id, label, hint, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-fg-2">
        {label}
      </label>
      {children}
      {hint && <span className="text-xs text-fg-3">{hint}</span>}
    </div>
  );
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  /** Small text under the field, e.g. "Last time: 50 kg". */
  hint?: string;
  /** Unit shown inside the field on the right, e.g. "kg", "min". */
  suffix?: string;
  /** lg = the big title field (workout name). */
  size?: "md" | "lg";
}

export function TextField({ label, hint, suffix, size = "md", id, className = "", ...rest }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const sizing =
    size === "lg" ? "h-[52px] rounded-[14px] bg-surface px-4 text-[17px]" : "h-12 rounded-field bg-surface-2 px-3.5";
  return (
    <FieldShell id={inputId} label={label} hint={hint}>
      <div className="relative">
        <input
          id={inputId}
          className={`${FIELD_BASE} ${sizing} font-semibold tabular-nums ${suffix ? "pr-11" : ""} ${className}`}
          {...rest}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-fg-3">
            {suffix}
          </span>
        )}
      </div>
    </FieldShell>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
}

export function TextArea({ label, hint, id, className = "", rows = 3, ...rest }: TextAreaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hint={hint}>
      <textarea
        id={inputId}
        rows={rows}
        className={`${FIELD_BASE} resize-none rounded-field bg-surface px-3.5 py-3 text-[15px] leading-[22px] ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Accessible name; the visible hint is the placeholder. */
  label: string;
  /** Background: surface on screens, surface-2 inside sheets. */
  tone?: "surface" | "surface-2";
}

export function SearchField({ label, tone = "surface", className = "", ...rest }: SearchFieldProps) {
  return (
    <div className="relative">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-fg-3" />
      <input
        type="search"
        aria-label={label}
        className={`${FIELD_BASE} h-12 rounded-[14px] ${tone === "surface" ? "bg-surface" : "bg-surface-2"} pl-[42px] pr-3.5 text-[15px] ${className}`}
        {...rest}
      />
    </div>
  );
}
