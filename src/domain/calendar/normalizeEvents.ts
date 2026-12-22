import { type AvailabilityBlock, AvailabilityStatus } from "./availability";
import type { BusyEvent } from "./googleCalendarService";
import { startOfOwnerDay } from "./ownerTime";

export const SLOT_MS = 30 * 60 * 1000;

/** Turn events into busy half-hour slots, keyed by the slot's UTC start time. */
export function normalizeCalendarEvents(
  events: BusyEvent[],
): Record<string, AvailabilityBlock> {
  const availabilityMap: Record<string, AvailabilityBlock> = {};

  for (const event of events) {
    // "transparent" is how Google marks events shown as Free (e.g. birthdays).
    if (event.status === "cancelled" || event.transparency === "transparent") {
      continue;
    }

    const start = toInstant(event.start);
    const end = toInstant(event.end);
    if (!start || !end) continue;

    // Round down, so an event starting at 10:15 also marks the 10:00 slot.
    let cursor = Math.floor(start.getTime() / SLOT_MS) * SLOT_MS;

    while (cursor < end.getTime()) {
      const key = new Date(cursor).toISOString();
      availabilityMap[key] = {
        date: key,
        status: AvailabilityStatus.Unavailable,
        reason: "Busy",
        source: "google",
        confidence: "derived",
      };
      cursor += SLOT_MS;
    }
  }

  return availabilityMap;
}

function toInstant(time: BusyEvent["start"]): Date | null {
  if (time?.dateTime) return new Date(time.dateTime);
  if (time?.date) return startOfOwnerDay(time.date);
  return null;
}
