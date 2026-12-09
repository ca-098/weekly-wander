// Weeks run Monday–Sunday in Pacific time (both demo cities are in Washington).
// NOTE: call these only after an `await createClient()` (which calls io()),
// because they read the current time.

const TIME_ZONE = "America/Los_Angeles";
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Today's date in Pacific time, as a UTC-midnight Date, plus weekday (0 = Monday). */
function todayPacific() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  const date = new Date(Date.UTC(Number(get("year")), Number(get("month")) - 1, Number(get("day"))));
  return { date, weekday: WEEKDAYS.indexOf(get("weekday")) };
}

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Monday of the current week, e.g. "2026-12-07". */
export function currentWeekStart() {
  const { date, weekday } = todayPacific();
  date.setUTCDate(date.getUTCDate() - weekday);
  return toISODate(date);
}

/** Monday of the week `n` weeks before the given Monday. */
export function weeksBefore(weekStart: string, n: number) {
  const d = new Date(weekStart + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - 7 * n);
  return toISODate(d);
}

/** Days left in this week, counting today (Sunday = 1). */
export function daysLeftInWeek() {
  return 7 - todayPacific().weekday;
}

/**
 * Current streak: how many weeks in a row have a logged adventure,
 * counting back from this week (or from last week, if this week isn't logged yet).
 */
export function streakFrom(loggedWeeks: string[], thisWeek: string) {
  const weeks = new Set(loggedWeeks);
  let cursor = weeks.has(thisWeek) ? thisWeek : weeksBefore(thisWeek, 1);
  let streak = 0;
  while (weeks.has(cursor)) {
    streak++;
    cursor = weeksBefore(cursor, 1);
  }
  return streak;
}

export const SIZE_POINTS = { simple: 10, medium: 25, large: 50 } as const;
export const STREAK_BONUS = 5;
