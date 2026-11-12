// Date helpers. Workouts store dates as "YYYY-MM-DD" in the user's local time
// (never via toISOString(), which is UTC and shows "yesterday" just after midnight).
// Labels are built by hand so Safari and Chrome print exactly the same text.

const WEEKDAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const WEEKDAY_INITIALS = WEEKDAYS_SHORT;

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export const todayISO = () => toISODate(new Date());

/** Local Date at midnight. */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Monday = 0 … Sunday = 6 */
const weekdayIndex = (date: Date) => (date.getDay() + 6) % 7;

/** Monday of the week containing `iso`. */
export function startOfWeek(iso: string): string {
  const date = parseISODate(iso);
  return addDays(iso, -weekdayIndex(date));
}

export function weekDays(iso: string): string[] {
  const monday = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

/** Cells of a month grid starting on Monday: null for the empty leading cells. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = Array.from({ length: weekdayIndex(first) }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, index) => toISODate(new Date(year, month, index + 1)));
  return [...leading, ...days];
}

export const dayOfMonth = (iso: string) => parseISODate(iso).getDate();
export const weekdayShort = (iso: string) => WEEKDAYS_SHORT[weekdayIndex(parseISODate(iso))];
export const weekdayLong = (iso: string) => WEEKDAYS_LONG[weekdayIndex(parseISODate(iso))];
export const monthShort = (iso: string) => MONTHS_SHORT[parseISODate(iso).getMonth()];

/** "Wednesday, 11 Nov" */
export const formatLongDay = (iso: string) => `${weekdayLong(iso)}, ${dayOfMonth(iso)} ${monthShort(iso)}`;

/** "Wed, 11 Nov" */
export const formatShortDay = (iso: string) => `${weekdayShort(iso)}, ${dayOfMonth(iso)} ${monthShort(iso)}`;

/** "9 – 15 Nov" or "30 Nov – 6 Dec" */
export function formatWeekRange(iso: string): string {
  const days = weekDays(iso);
  const first = days[0];
  const last = days[6];
  return monthShort(first) === monthShort(last)
    ? `${dayOfMonth(first)} – ${dayOfMonth(last)} ${monthShort(last)}`
    : `${dayOfMonth(first)} ${monthShort(first)} – ${dayOfMonth(last)} ${monthShort(last)}`;
}

/** "13 Jul 2025" (also accepts full ISO timestamps) */
export function formatDate(isoOrTimestamp: string): string {
  const iso = isoOrTimestamp.slice(0, 10);
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** "NOVEMBER 2026" group label from "2026-11" */
export function formatMonthLabel(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  return `${MONTHS_LONG[(month || 1) - 1]} ${year}`;
}

/** "November 2026" */
export const formatMonthYear = (year: number, month: number) => `${MONTHS_LONG[month]} ${year}`;

/** "Today", "Yesterday", "Tomorrow" or "Wednesday, 11 Nov" */
export function formatRelativeDay(iso: string): string {
  const today = todayISO();
  if (iso === today) return "Today";
  if (iso === addDays(today, -1)) return "Yesterday";
  if (iso === addDays(today, 1)) return "Tomorrow";
  return formatLongDay(iso);
}

/** Seconds → "m:ss" (or "h:mm:ss"). */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}
