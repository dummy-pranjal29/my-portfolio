import { NextResponse } from "next/server";
import { startOfMonth, endOfMonth, isValid } from "date-fns";
import { getAvailability } from "@/domain/calendar/availabilityService";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const month = body?.month ? new Date(body.month) : new Date();

  if (!isValid(month)) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }

  try {
    const availabilityMap = await getAvailability(
      startOfMonth(month),
      endOfMonth(month),
    );
    return NextResponse.json({ availabilityMap });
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
