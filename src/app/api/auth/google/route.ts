import { NextResponse } from "next/server";

export async function GET() {
  // Setup tool for the owner's own machine; never reachable on the live site.
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: "code",

    access_type: "offline",
    prompt: "consent select_account",
    include_granted_scopes: "false",

    // Read busy times, and later add or change events from the private app.
    scope: "https://www.googleapis.com/auth/calendar.events",
  });

  return NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  );
}
