import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { SYSTEM_PROMPT } from "@/lib/ai/systemPrompt";
import { PROFILE_DATA } from "@/data/profile";
import { buildCalendarContext } from "@/domain/calendar/calendarContext";
import { getAvailability } from "@/domain/calendar/availabilityService";
import { getPublicWindow } from "@/domain/calendar/publicWindow";

/** The chat reads the calendar itself, so it never depends on the calendar UI. */
async function loadCalendarContext(): Promise<string> {
  const now = new Date();
  const { start, end, days } = getPublicWindow(now);

  try {
    const map = await getAvailability(start, end);
    return buildCalendarContext(map, start, days, now);
  } catch (err) {
    console.error(
      "Calendar unavailable for chat:",
      err instanceof Error ? err.message : "unknown error",
    );
    return "The calendar could not be read. Say so if asked about availability. Never guess.";
  }
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    // 1️⃣ Read live availability as AI-readable text
    const calendarContext = await loadCalendarContext();

    // 2️⃣ Compose the final system prompt dynamically
    const finalSystemPrompt = `
${SYSTEM_PROMPT}

--------------------
CANDIDATE PROFILE:
${PROFILE_DATA}

--------------------
CALENDAR AVAILABILITY (internal reference):
${calendarContext}
--------------------
`.trim();

    // 3️⃣ Send to Groq
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: finalSystemPrompt },
        { role: "user", content: message },
      ],
      temperature: 0.3,
    });

    return NextResponse.json({
      reply: completion.choices[0]?.message?.content ?? "No response",
    });
  } catch (error) {
    console.error("Groq error:", error);
    return NextResponse.json(
      { reply: "Assistant temporarily unavailable." },
      { status: 200 },
    );
  }
}
