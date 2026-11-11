import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** Small line above the title (greeting, count…). */
  eyebrow?: string;
  /** Buttons on the right. */
  actions?: ReactNode;
}

/** Large page title of a tab screen (Montserrat display). */
export default function PageHeader({ title, eyebrow, actions }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-3 pb-6">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm font-medium text-fg-2">{eyebrow}</p>}
        <h1 className="type-display truncate">{title}</h1>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
