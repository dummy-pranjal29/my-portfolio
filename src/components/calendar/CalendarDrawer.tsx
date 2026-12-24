"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { MonthNavigator } from "./MonthNavigator";
import { CalendarGrid } from "./CalendarGrid";
import { AvailabilityBlock } from "@/domain/calendar/availability";
import { toOwnerDateKey } from "@/domain/calendar/ownerTime";
import { DayContextPanel } from "./DayContextPanel";
import { DateActionPanel } from "./DateActionPanel";

interface PublicCalendar {
  availabilityMap: Record<string, AvailabilityBlock>;
  firstDay: string;
  lastDay: string;
}

interface CalendarDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalendarDrawer({ open, onOpenChange }: CalendarDrawerProps) {
  const [visibleMonth, setVisibleMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendar, setCalendar] = useState<PublicCalendar | "error" | null>(
    null,
  );
  const [chatOpen, setChatOpen] = useState(false);

  const loaded = calendar === "error" ? null : calendar;

  /* ---------------- CALENDAR LIFECYCLE ---------------- */
  useEffect(() => {
    if (open) {
      window.dispatchEvent(new Event("calendar-opened"));
    } else {
      window.dispatchEvent(new Event("calendar-closed"));
    }
  }, [open]);

  /* ---------------- CHAT LIFECYCLE ---------------- */
  useEffect(() => {
    const onChatOpen = () => setChatOpen(true);
    const onChatClose = () => setChatOpen(false);

    window.addEventListener("chat-opened", onChatOpen);
    window.addEventListener("chat-closed", onChatClose);

    return () => {
      window.removeEventListener("chat-opened", onChatOpen);
      window.removeEventListener("chat-closed", onChatClose);
    };
  }, []);

  /* ---------------- FETCH AVAILABILITY ---------------- */
  useEffect(() => {
    if (!open) return;

    // Ignore a reply that arrives after the drawer has closed.
    let stale = false;

    fetch("/api/calendar/sync", { method: "POST" })
      .then((res) => {
        if (!res.ok) throw new Error("Calendar request failed");
        return res.json();
      })
      .then((data) => {
        if (stale) return;
        const normalized: Record<string, AvailabilityBlock> = {};
        Object.entries(data.availabilityMap).forEach(([k, v]) => {
          normalized[toOwnerDateKey(k)] = v as AvailabilityBlock;
        });
        setCalendar({
          availabilityMap: normalized,
          firstDay: data.firstDay,
          lastDay: data.lastDay,
        });
      })
      .catch(() => {
        if (!stale) setCalendar("error");
      });

    return () => {
      stale = true;
    };
  }, [open]);

  /* ---------------- ASK AI ---------------- */
  const handleAskAI = (date: string) => {
    window.dispatchEvent(
      new CustomEvent("open-chat", {
        detail: {
          source: "calendar",
          context: { date },
        },
      }),
    );
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* 🔑 OVERLAY */}
        <Dialog.Overlay
          className={`
            fixed inset-0 bg-black/40 z-40
            ${chatOpen ? "pointer-events-none" : ""}
          `}
        />

        {/* 🔑 CONTENT */}
        <Dialog.Content
          className={`
            fixed right-0 top-0 h-full w-full sm:w-[460px]
            bg-zinc-950 text-zinc-100
            z-50 border-l border-zinc-800
            flex flex-col
            transition-all duration-200
            ${chatOpen ? "blur-sm brightness-75 pointer-events-none" : ""}
          `}
        >
          <header className="flex items-center justify-between p-4 border-b border-zinc-800">
            <h2 className="text-sm font-semibold">Availability</h2>
            <Dialog.Close className="text-zinc-400 hover:text-white">
              ✕
            </Dialog.Close>
          </header>

          <MonthNavigator
            currentMonth={visibleMonth}
            onChange={setVisibleMonth}
          />

          {/* Without data every day would look free, so show no days at all. */}
          {loaded ? (
            <CalendarGrid
              visibleMonth={visibleMonth}
              selectedDate={selectedDate}
              availabilityMap={loaded.availabilityMap}
              firstDay={loaded.firstDay}
              lastDay={loaded.lastDay}
              onSelectDate={setSelectedDate}
            />
          ) : (
            <p role="status" className="p-4 text-sm text-zinc-400">
              {calendar === null
                ? "Loading availability…"
                : "The calendar can't be loaded right now. Please try again later."}
            </p>
          )}

          {loaded && selectedDate && (
            <DateActionPanel
              date={selectedDate}
              onAskAI={() => handleAskAI(selectedDate)}
              // onProposeMeeting={() => alert("Meeting coming 👀")}
              // onMakeCall={() => alert("Call coming 📞")}
            />
          )}

          {loaded && (
            <DayContextPanel
              date={selectedDate}
              availability={
                selectedDate ? loaded.availabilityMap[selectedDate] : undefined
              }
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
