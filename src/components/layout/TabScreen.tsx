import type { ReactNode } from "react";
import RequireAuth from "./RequireAuth";
import TabBar, { type TabId } from "./TabBar";

interface TabScreenProps {
  active: TabId;
  /** Wider content column on desktop (e.g. the month grid). */
  wide?: boolean;
  children: ReactNode;
}

/**
 * Screen with the bottom tab bar (Calendar, History, Vault, Profile).
 * The scroll area starts under the status bar, so sticky headers don't slide beneath it.
 */
export default function TabScreen({ active, wide = false, children }: TabScreenProps) {
  return (
    <RequireAuth>
      <div className="fixed inset-0 bg-bg text-fg">
        <main
          className="absolute inset-x-0 bottom-0 overflow-y-auto overscroll-contain"
          style={{ top: "env(safe-area-inset-top, 0px)" }}
        >
          <div className={`mx-auto px-5 pb-tabbar pt-4 ${wide ? "max-w-5xl" : "max-w-2xl"}`}>{children}</div>
        </main>
        <TabBar active={active} />
      </div>
    </RequireAuth>
  );
}
