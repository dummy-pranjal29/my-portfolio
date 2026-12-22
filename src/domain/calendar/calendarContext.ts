import type { AvailabilityBlock } from "./availability";
import { SLOT_MS } from "./normalizeEvents";
import { toOwnerDateKey, toOwnerTime } from "./ownerTime";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Describe each day's busy times in plain text for the AI chat. */
export function buildCalendarContext(
  availabilityMap: Record<string, AvailabilityBlock>,
  start: Date,
  days: number,
  now: Date,
): string {
  const busyByDay = new Map<string, string[]>();
  const slots = Object.keys(availabilityMap).sort();

  for (let i = 0; i < slots.length; ) {
    const day = toOwnerDateKey(slots[i]);
    const from = slots[i];
    let last = slots[i];
    i++;

    // Join back-to-back slots, stopping at midnight.
    while (
      i < slots.length &&
      Date.parse(slots[i]) - Date.parse(last) === SLOT_MS &&
      toOwnerDateKey(slots[i]) === day
    ) {
      last = slots[i];
      i++;
    }

    const endTime = toOwnerTime(new Date(Date.parse(last) + SLOT_MS));
    const until = endTime === "00:00" ? "24:00" : endTime;
    busyByDay.set(day, [
      ...(busyByDay.get(day) ?? []),
      `${toOwnerTime(from)}-${until}`,
    ]);
  }

  const lines = Array.from({ length: days }, (_, i) => {
    const day = toOwnerDateKey(new Date(start.getTime() + i * DAY_MS));
    const weekday = new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });
    const busy = busyByDay.get(day)?.join(", ");
    if (!busy) return `${weekday} ${day}: nothing booked`;
    return `${weekday} ${day}: busy ${busy === "00:00-24:00" ? "all day" : busy}`;
  });

  return [
    `Now: ${toOwnerDateKey(now)} ${toOwnerTime(now)}. All times are India time (IST).`,
    "Only busy times are known, never the reason. If asked why, say it is private.",
    "For dates not listed below, say the calendar has not been checked that far.",
    ...lines,
  ].join("\n");
}
