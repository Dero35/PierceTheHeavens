import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "tonal" | "danger" | "ghost";
type Size = "sm" | "md" | "lg" | "xl";

// UI kit: one primary (green) action per screen; the rest secondary or tonal.
// Destructive = danger, always behind a confirmation.
const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent font-bold text-on-accent hover:bg-accent-hover",
  secondary: "border border-line-strong bg-surface-2 font-semibold text-fg hover:bg-surface-3",
  tonal: "bg-accent-soft font-semibold text-accent-text hover:bg-accent/20",
  danger: "bg-danger-soft font-semibold text-danger hover:bg-danger/20",
  ghost: "font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg",
};

// md and up meet the 44 pt touch target. lg/xl = primary actions (52 / 56).
const SIZES: Record<Size, string> = {
  sm: "h-9 rounded-field px-3 text-sm",
  md: "h-11 rounded-field px-4 text-sm",
  lg: "h-[52px] rounded-button px-5 text-base",
  xl: "h-14 rounded-2xl px-6 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Full width. */
  block?: boolean;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
}

export default function Button({
  variant = "primary",
  size = "md",
  block = false,
  loading = false,
  disabled,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        "inline-flex select-none items-center justify-center gap-2 transition",
        "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        VARIANTS[variant],
        SIZES[size],
        block ? "w-full" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
