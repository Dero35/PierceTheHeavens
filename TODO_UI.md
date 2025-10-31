# UI & Styling Improvement Backlog

Prioritize these design-focused opportunities to enhance the Pierce the Heavens experience without touching core business logic. Items are grouped by level of effort and can be checked off as they are completed.

## 🌟 Quick Wins (1–2 hours)
- [ ] Replace `alert`/`confirm` usage with a consistent toast + modal system (e.g., Headless UI + Radix primitives) for non-blocking feedback.
- [ ] Standardize typography scale and color usage via Tailwind CSS variables to ensure consistent visuals across pages.
- [ ] Add focus-visible ring styles and keyboard-visible states to all primary actions for accessibility.
- [ ] Tighten spacing and alignment on the login card (`src/pages/index.tsx`) to better mirror the dashboard aesthetic.
- [ ] Enhance the header bar in `dashboard.tsx` with avatar/initial badge and hover states for icons.
- [ ] Swap plain buttons in `Calendar.tsx` and `WorkoutList.tsx` for reusable button components with shared hover/disabled states.
- [ ] Introduce loading skeletons or shimmer placeholders for workouts, vault entries, and nutrition panels while data fetches.
- [ ] Harmonize icon sizing and padding across action buttons (edit, delete, copy) to prevent layout jitter.

## ⚙️ Medium Effort (0.5–1 day)
- [ ] Build a shared layout shell component handling safe-area padding, background, and header logic to reduce duplication.
- [ ] Refine modal styling (`WorkoutView`, `NutritionForm`, `NutritionProfileForm`, `VaultView`) with consistent sizing, backdrop blur, and responsive breakpoints.
- [ ] Create reusable card, section header, and stat components to unify look across workouts, nutrition, and vault tabs.
- [ ] Introduce a theme token map (colors, border radii, shadows) and update Tailwind config to consume them.
- [ ] Revisit calendar mobile view to improve tap targets and add subtle gradients for completed vs upcoming sessions.
- [ ] Implement contextual empty-state illustrations and CTAs for workouts, vault, and nutrition modules.
- [ ] Add micro-interactions (e.g., drag handle pulse, button press animations) to reinforce drag-and-drop affordances.
- [ ] Improve clipboard status pill with live updates and subtle animation when new data is copied.

## 🚀 Larger Styling Initiatives (multi-day)
- [ ] Build a component library (Storybook or Ladle) for visual regression and design-system exploration.
- [ ] Redesign workout and nutrition tabs with responsive grid layouts, separating summary metrics from forms.
- [ ] Craft a dark/light theme toggle with persisted preference and accessible contrast ratios.
- [ ] Replace the current calendar with a custom-designed, animated view aligned to new Figma visuals.
- [ ] Audit all pages for WCAG AA compliance; document color contrast fixes and aria-label gaps.
- [ ] Design and implement a guided onboarding flow with illustrated panels and progress dots.

## 🎨 Design Hygiene & Tooling
- [ ] Document typography, spacing, and iconography guidelines alongside Figma components.
- [ ] Add linting rules (e.g., ESLint plugin JSX a11y) and Tailwind class order tooling for consistent styling.
- [ ] Set up visual regression tests (Chromatic or Playwright) once the design system stabilizes.

## 🛠️ Core Product Opportunities
- [ ] Replace the custom Supabase `users` lookup with Supabase Auth (hashed passwords, secure sessions) and remove plaintext password storage.
- [ ] Cache the Supabase client instance in `lib/supabase.ts` to avoid re-instantiation and improve connection reuse.
- [ ] Introduce a data-fetching layer (SWR, React Query, or app router server actions) to centralize caching, loading, and error states.
- [ ] Emit clipboard changes through context or custom events so `ClipboardStatus` and calendar paste flows stay in sync without manual refreshes.
- [ ] Redesign the service worker strategy (precache manifest, Workbox, refined cache versioning, remove five-minute polling) to reduce churn while keeping updates reliable.
- [ ] Expand feedback tooling with structured toast/modals, snackbars, and inline validation to replace remaining `alert`/`confirm` usage across the app.
- [ ] Add automated quality gates—unit tests for utilities, integration tests for Supabase flows, and CI hooks for lint/test enforcement.

> Tip: Keep this list updated as Figma explorations evolve—link each implemented task to the corresponding design handoff for traceability.
