/** Availability is always worked out in the owner's timezone, not the server's. */
export const OWNER_TIME_ZONE = "Asia/Kolkata";
const OWNER_UTC_OFFSET = "+05:30";

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: OWNER_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: OWNER_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** yyyy-MM-dd in the owner's timezone. */
export function toOwnerDateKey(instant: Date | string): string {
  return dateFormat.format(new Date(instant));
}

/** HH:mm in the owner's timezone. */
export function toOwnerTime(instant: Date | string): string {
  return timeFormat.format(new Date(instant));
}

/** The moment a yyyy-MM-dd day begins for the owner. */
export function startOfOwnerDay(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00${OWNER_UTC_OFFSET}`);
}
