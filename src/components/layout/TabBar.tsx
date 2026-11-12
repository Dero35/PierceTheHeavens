import Link from "next/link";
import type { ComponentType } from "react";
import { CalendarIcon, HistoryIcon, PlusIcon, UserIcon, VaultIcon, type IconProps } from "../ui/icons";

export type TabId = "calendar" | "history" | "vault" | "profile";

interface Tab {
  id: TabId;
  label: string;
  href: string;
  Icon: ComponentType<IconProps>;
}

const LEFT_TABS: Tab[] = [
  { id: "calendar", label: "Calendar", href: "/calendar", Icon: CalendarIcon },
  { id: "history", label: "History", href: "/history", Icon: HistoryIcon },
];

const RIGHT_TABS: Tab[] = [
  { id: "vault", label: "Vault", href: "/vault", Icon: VaultIcon },
  { id: "profile", label: "Profile", href: "/profile", Icon: UserIcon },
];

/** Bottom navigation (thumb reach): 4 tabs with the "new workout" button in the middle. */
export default function TabBar({ active }: { active: TabId }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-frame z-40 border-t border-line bg-bar pb-safe pl-safe pr-safe backdrop-blur-xl"
    >
      <div className="mx-auto grid h-[58px] max-w-lg grid-cols-5 items-center px-2">
        {LEFT_TABS.map((tab) => (
          <TabLink key={tab.id} tab={tab} active={tab.id === active} />
        ))}
        <Link
          href="/workout/new"
          aria-label="New workout"
          className="-mt-2.5 flex h-14 w-14 items-center justify-center justify-self-center rounded-[18px] bg-accent text-on-accent shadow-accent transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg"
        >
          <PlusIcon className="h-[26px] w-[26px]" strokeWidth={2.4} />
        </Link>
        {RIGHT_TABS.map((tab) => (
          <TabLink key={tab.id} tab={tab} active={tab.id === active} />
        ))}
      </div>
    </nav>
  );
}

function TabLink({ tab, active }: { tab: Tab; active: boolean }) {
  const { Icon } = tab;
  return (
    <Link
      href={tab.href}
      aria-current={active ? "page" : undefined}
      className={`flex h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        active ? "text-accent" : "text-fg-3 active:text-fg"
      }`}
    >
      <Icon />
      <span>{tab.label}</span>
    </Link>
  );
}
