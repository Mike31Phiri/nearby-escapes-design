"use client";

import { useMemo, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function toIsoDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfDay(dt: Date): Date {
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

function formatReadable(iso?: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return "";
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface CalendarDatePickerProps {
  value: string;
  onChange: (isoDate: string) => void;
  min?: string;
  placeholder?: string;
  title?: string;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

export function CalendarDatePicker({
  value,
  onChange,
  min,
  placeholder = "Select date",
  title = "Select date",
  className,
  disabled = false,
  "aria-label": ariaLabel,
}: CalendarDatePickerProps) {
  const [open, setOpen] = useState(false);

  const today = useMemo(() => startOfDay(new Date()), []);
  const minDate = useMemo(() => {
    const parsed = parseIsoDate(min);
    return parsed ? startOfDay(parsed) : today;
  }, [min, today]);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const base = selectedDate || minDate;
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const handleOpen = () => {
    if (disabled) return;
    const base = selectedDate || minDate;
    setViewMonth({ year: base.getFullYear(), month: base.getMonth() });
    setOpen(true);
  };

  const canGoPrev =
    viewMonth.year > minDate.getFullYear() ||
    (viewMonth.year === minDate.getFullYear() && viewMonth.month > minDate.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    setViewMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  };

  const handleNextMonth = () => {
    setViewMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  };

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(viewMonth.year, viewMonth.month, day));
    }
    return cells;
  }, [viewMonth]);

  const handlePick = (dt: Date) => {
    onChange(toIsoDate(dt));
    setOpen(false);
  };

  const tomorrow = useMemo(() => {
    const dt = new Date(today);
    dt.setDate(dt.getDate() + 1);
    return dt;
  }, [today]);

  const nextFriday = useMemo(() => {
    const dt = new Date(today);
    const daysUntilFri = (5 - dt.getDay() + 7) % 7 || 7;
    dt.setDate(dt.getDate() + daysUntilFri);
    return dt;
  }, [today]);

  const formatted = formatReadable(value);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel || title}
        onClick={handleOpen}
        className={cn(
          "w-full min-h-[44px] bg-surface-low rounded-xl py-2 px-3 border border-transparent hover:bg-surface-container focus:border-purple focus:bg-surface text-[14px] font-medium transition-colors flex items-center gap-2 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple/15 disabled:opacity-50 disabled:cursor-not-allowed",
          formatted ? "text-neutral-900" : "text-neutral-500",
          className,
        )}
      >
        <CalendarIcon className="h-4 w-4 text-gold-ink shrink-0" aria-hidden="true" />
        <span className="truncate tabular-nums flex-1">{formatted || placeholder}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[348px] rounded-3xl border-0 bg-surface p-5 shadow-floating gap-4">
          <DialogHeader className="text-left space-y-0.5 pr-6">
            <DialogTitle className="text-[17px] font-semibold text-on-surface">{title}</DialogTitle>
            <DialogDescription className="text-[13px] text-on-surface-variant">
              Pick an available date
            </DialogDescription>
          </DialogHeader>

          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              aria-label="Previous month"
              className="h-9 w-9 rounded-full bg-surface-low hover:bg-surface-container disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[15px] font-semibold text-on-surface tabular-nums">
              {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="h-9 w-9 rounded-full bg-surface-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="text-[12px] font-semibold text-on-surface-variant py-1"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const cellIso = toIsoDate(cell);
              const isDisabled = cell < minDate;
              const isSelected = value === cellIso;
              const isToday = toIsoDate(today) === cellIso;

              return (
                <button
                  key={cellIso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handlePick(cell)}
                  className={cn(
                    "h-10 w-full rounded-xl text-[14px] tabular-nums transition-colors flex items-center justify-center cursor-pointer",
                    isDisabled && "opacity-30 cursor-not-allowed text-neutral-400",
                    !isDisabled &&
                      !isSelected &&
                      "text-on-surface hover:bg-purple-subtle font-medium",
                    isToday && !isSelected && "ring-1 ring-inset ring-gold font-semibold",
                    isSelected && "bg-gold text-black/85 font-semibold hover:bg-gold-hover shadow-sm",
                  )}
                >
                  {cell.getDate()}
                </button>
              );
            })}
          </div>

          {/* Quick presets */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant">
            <div className="flex items-center gap-1.5 flex-wrap">
              {today >= minDate && (
                <button
                  type="button"
                  onClick={() => handlePick(today)}
                  className="rounded-full bg-surface-low hover:bg-surface-container px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors cursor-pointer"
                >
                  Today
                </button>
              )}
              {tomorrow >= minDate && (
                <button
                  type="button"
                  onClick={() => handlePick(tomorrow)}
                  className="rounded-full bg-surface-low hover:bg-surface-container px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors cursor-pointer"
                >
                  Tomorrow
                </button>
              )}
              {nextFriday >= minDate && (
                <button
                  type="button"
                  onClick={() => handlePick(nextFriday)}
                  className="rounded-full bg-surface-low hover:bg-surface-container px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors cursor-pointer"
                >
                  This weekend
                </button>
              )}
            </div>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="text-[12px] font-semibold text-on-surface-variant hover:text-on-surface px-2 py-1 cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
