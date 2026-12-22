import { google } from "googleapis";

/** The only event details this site ever asks Google for. */
export interface BusyEvent {
  start?: { date?: string | null; dateTime?: string | null };
  end?: { date?: string | null; dateTime?: string | null };
  status?: string | null;
  transparency?: string | null;
}

/**
 * Fetch when the calendar is busy, never what it is busy with.
 * Throws on failure: returning an empty list would look like "fully free".
 */
export async function fetchBusyEvents(
  timeMin: string,
  timeMax: string,
): Promise<BusyEvent[]> {
  if (!process.env.GOOGLE_REFRESH_TOKEN) {
    throw new Error("GOOGLE_REFRESH_TOKEN is not set");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });
  const events: BusyEvent[] = [];
  let pageToken: string | undefined;

  do {
    const { data } = await calendar.events.list({
      calendarId: "primary",
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 2500,
      pageToken,
      // Titles, notes, places and guests are left out here, so they never
      // reach this server and cannot leak from it.
      fields: "nextPageToken,items(start,end,status,transparency)",
    });
    events.push(...(data.items ?? []));
    pageToken = data.nextPageToken ?? undefined;
  } while (pageToken);

  return events;
}
