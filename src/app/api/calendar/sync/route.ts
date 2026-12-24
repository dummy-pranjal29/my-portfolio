import { NextResponse } from "next/server";
import { getAvailability } from "@/domain/calendar/availabilityService";
import { getPublicWindow } from "@/domain/calendar/publicWindow";

/** Takes no dates from the caller, so nobody can ask for other months. */
export async function POST() {
  const { start, end, firstDay, lastDay } = getPublicWindow(new Date());

  try {
    const availabilityMap = await getAvailability(start, end);
    return NextResponse.json({ availabilityMap, firstDay, lastDay });
  } catch (err) {
    // Message only: Google's error object can carry credentials.
    console.error(
      "Calendar sync failed:",
      err instanceof Error ? err.message : "unknown error",
    );
    return NextResponse.json(
      { error: "Calendar sync failed" },
      { status: 502 },
    );
  }
}
