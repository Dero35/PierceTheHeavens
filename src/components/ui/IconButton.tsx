import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Accessible name (icon-only buttons need one). */
  label: string;
  icon: ReactNode;
  /** filled = surface-2 square (e.g. "…" options); ghost = transparent (headers, rows). */
  variant?: "ghost" | "filled";
}

/** 44×44 icon button from the UI kit. */
export default function IconButton({ label, icon, variant = "ghost", className = "", type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-field transition",
        "active:scale-95 disabled:pointer-events-none disabled:opacity-40",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        variant === "filled" ? "bg-surface-2 text-fg-2 hover:text-fg" : "text-fg-2 hover:bg-surface-2 hover:text-fg",
        className,
      ].join(" ")}
      {...rest}
    >
      {icon}
    </button>
  );
}
