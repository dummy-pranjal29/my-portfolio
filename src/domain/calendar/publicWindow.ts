import { startOfOwnerDay, toOwnerDateKey } from "./ownerTime";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Visitors and the chat see today plus this many days, and nothing else. */
const DAYS_AHEAD = 60;

/** The only stretch of the calendar that may ever be made public. */
export function getPublicWindow(now: Date) {
  const start = startOfOwnerDay(toOwnerDateKey(now));
  const days = DAYS_AHEAD + 1;

  return {
    start,
    end: new Date(start.getTime() + days * DAY_MS),
    days,
    firstDay: toOwnerDateKey(start),
    lastDay: toOwnerDateKey(new Date(start.getTime() + DAYS_AHEAD * DAY_MS)),
  };
}
