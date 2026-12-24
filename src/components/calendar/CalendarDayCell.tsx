"use client";

import clsx from "clsx";
import { format } from "date-fns";
import {
  AvailabilityBlock,
  AvailabilityStatus,
} from "@/domain/calendar/availability";

interface CalendarDayCellProps {
  date: Date;
  dateKey: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  availability?: AvailabilityBlock;
  /** False for days whose availability is not public. */
  isShared: boolean;
  onSelect: (date: string) => void;
}

export function CalendarDayCell({
  date,
  dateKey,
  isCurrentMonth,
  isToday,
  isSelected,
  availability,
  isShared,
  onSelect,
}: CalendarDayCellProps) {
  const isUnavailable = availability?.status === AvailabilityStatus.Unavailable;

  // No dot here: a green one would claim the day is free.
  if (!isShared) {
    return (
      <div
        aria-disabled="true"
        title="Availability not shown for this date"
        className="h-10 w-full flex items-center justify-center text-sm font-mono text-zinc-700"
      >
        {format(date, "d")}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        onSelect(dateKey);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onSelect(dateKey);
        }
      }}
      className={clsx(
        "h-10 w-full rounded-md flex items-center justify-center text-sm font-mono relative cursor-pointer",
        "hover:bg-zinc-800 transition-colors",
        !isCurrentMonth && "text-zinc-600",
        isSelected && "ring-1 ring-indigo-500",
        isToday && "border border-indigo-400",
      )}
    >
      {format(date, "d")}

      <span
        className={clsx(
          "absolute bottom-1 h-1.5 w-1.5 rounded-full",
          isUnavailable ? "bg-red-400" : "bg-emerald-400",
        )}
      />
    </div>
  );
}
