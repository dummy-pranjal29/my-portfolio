import type { AvailabilityBlock } from "./availability";
import { fetchBusyEvents } from "./googleCalendarService";
import { normalizeCalendarEvents } from "./normalizeEvents";

type AvailabilityMap = Record<string, AvailabilityBlock>;

const CACHE_MS = 5 * 60 * 1000;
const MAX_CACHED_RANGES = 24;
const cache = new Map<string, { expires: number; map: AvailabilityMap }>();

/** Busy slots between two moments. Throws if the calendar cannot be read. */
export async function getAvailability(
  start: Date,
  end: Date,
): Promise<AvailabilityMap> {
  const key = `${start.toISOString()}|${end.toISOString()}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.map;

  const events = await fetchBusyEvents(start.toISOString(), end.toISOString());
  // An event that overlaps the edges brings slots from outside the range.
  const map = Object.fromEntries(
    Object.entries(normalizeCalendarEvents(events)).filter(([slot]) => {
      const time = Date.parse(slot);
      return time >= start.getTime() && time < end.getTime();
    }),
  );

  if (cache.size >= MAX_CACHED_RANGES) cache.clear();
  cache.set(key, { expires: Date.now() + CACHE_MS, map });
  return map;
}
