/** Small, consistent date formatting used across the app. */
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export const formatDayMonth = (iso: string) => dayMonth.format(new Date(iso));
/** "2 Dec – 5 Dec", or just "2 Dec" for a one-day loan. */
export const formatDateRange = (startIso: string, endIso: string) =>
  startIso === endIso ? formatDayMonth(startIso) : `${formatDayMonth(startIso)} – ${formatDayMonth(endIso)}`;
export const formatMonthYear = (iso: string) => monthYear.format(new Date(iso));

/**
 * Today's date in Finland as YYYY-MM-DD (our users are in Joensuu).
 * Finland is never behind UTC, so this is never earlier than the database's
 * current_date: a date that passes this check also passes the database check.
 */
export const todayInFinland = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date());

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
