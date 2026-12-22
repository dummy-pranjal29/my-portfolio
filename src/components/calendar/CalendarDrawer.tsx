"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { MonthNavigator } from "./MonthNavigator";
import { CalendarGrid } from "./CalendarGrid";
import { AvailabilityBlock } from "@/domain/calendar/availability";
import { toOwnerDateKey } from "@/domain/calendar/ownerTime";
import { DayContextPanel } from "./DayContextPanel";
import { DateActionPanel } from "./DateActionPanel";

interface CalendarDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalendarDrawer({ open, onOpenChange }: CalendarDrawerProps) {
  const [visibleMonth, setVisibleMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // The last answer and the month it belongs to; a null map means it failed.
  const [result, setResult] = useState<{
    month: Date;
    map: Record<string, AvailabilityBlock> | null;
  } | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const isLoading = result?.month !== visibleMonth;
  const availabilityMap = isLoading ? null : result.map;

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

    // Ignore a slow reply for a month the visitor has already left.
    let stale = false;

    fetch("/api/calendar/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month: visibleMonth.toISOString() }),
    })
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
        setResult({ month: visibleMonth, map: normalized });
      })
      .catch(() => {
        if (!stale) setResult({ month: visibleMonth, map: null });
      });

    return () => {
      stale = true;
    };
  }, [open, visibleMonth]);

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
          {availabilityMap ? (
            <CalendarGrid
              visibleMonth={visibleMonth}
              selectedDate={selectedDate}
              availabilityMap={availabilityMap}
              onSelectDate={setSelectedDate}
            />
          ) : (
            <p role="status" className="p-4 text-sm text-zinc-400">
              {isLoading
                ? "Loading availability…"
                : "The calendar can't be loaded right now. Please try again later."}
            </p>
          )}

          {availabilityMap && selectedDate && (
            <DateActionPanel
              date={selectedDate}
              onAskAI={() => handleAskAI(selectedDate)}
              // onProposeMeeting={() => alert("Meeting coming 👀")}
              // onMakeCall={() => alert("Call coming 📞")}
            />
          )}

          {availabilityMap && (
            <DayContextPanel
              date={selectedDate}
              availability={
                selectedDate ? availabilityMap[selectedDate] : undefined
              }
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
