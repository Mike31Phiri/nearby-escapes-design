"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Navigation,
  Package as PackageIcon,
  Search,
  Ship,
  Sprout,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type HeroCategory = "escapes" | "stays" | "transport" | "packages";

export interface AutocompleteOption {
  title: string;
  sub: string;
  kind?: "destination" | "escape" | "stay" | "transport" | "package";
}

interface HeroSearchBarProps {
  activeCategory: HeroCategory;
  onCategoryChange: (cat: HeroCategory) => void;
  extraSuggestions?: AutocompleteOption[];
}

const HERO_TABS: { id: HeroCategory; label: string; route: string; placeholder: string }[] = [
  {
    id: "escapes",
    label: "Escapes",
    route: "/experiences",
    placeholder: "Search for a place or escape in Zambia",
  },
  {
    id: "stays",
    label: "Stays",
    route: "/stays",
    placeholder: "Search river chalets, Kabulonga apartments, lodges...",
  },
  {
    id: "transport",
    label: "Transport",
    route: "/transport",
    placeholder: "Search 4×4 cruisers, LVI airport transfers, boats...",
  },
  {
    id: "packages",
    label: "Packages",
    route: "/packages",
    placeholder: "Search 3-day Livingstone, Kafue safari bundles...",
  },
];

interface SuggestionItem {
  title: string;
  sub: string;
  icon: typeof MapPin;
}

const WHERE_SUGGESTIONS: SuggestionItem[] = [
  { title: "Near me (Lusaka)", sub: "Discover escapes & stays around Lusaka", icon: Navigation },
  { title: "Lower Zambezi", sub: "Chiawa · Canoe & river escapes", icon: MapPin },
  { title: "Victoria Falls", sub: "Livingstone · Rainforest & cruises", icon: MapPin },
  { title: "Livingstone", sub: "Falls, sunset cruises & lodges", icon: MapPin },
  { title: "Lusaka", sub: "Kabulonga stays, day trips & dining", icon: MapPin },
  { title: "Kafue River", sub: "Glass chalets & boat trips", icon: MapPin },
  { title: "South Luangwa", sub: "Mfuwe · Walking safaris & 4×4", icon: MapPin },
  { title: "Farm trips", sub: "Chisamba & Lusaka East", icon: Sprout },
  { title: "Farm stays & eco-lodges", sub: "Weekend countryside escapes", icon: Home },
  { title: "Farm-to-table bush lunch", sub: "Lower Zambezi & Kafue", icon: UtensilsCrossed },
  { title: "Siavonga", sub: "Lake Kariba · Houseboats & villas", icon: MapPin },
  { title: "River sunset cruises", sub: "Upper & Lower Zambezi", icon: Ship },
  { title: "4×4 safari transfers", sub: "LVI & LUN airport pickups", icon: Car },
  { title: "Chisimba Falls", sub: "Kasama · Waterfall day trips", icon: MapPin },
  { title: "Weekend packages", sub: "Stay + 4×4 + Escape bundles", icon: PackageIcon },
];

function iconForKind(kind?: AutocompleteOption["kind"]): typeof MapPin {
  switch (kind) {
    case "stay":
      return Home;
    case "transport":
      return Car;
    case "package":
      return PackageIcon;
    case "escape":
      return Ship;
    default:
      return MapPin;
  }
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const idx = lowerText.indexOf(lowerQuery);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-semibold text-on-surface">
        {text.slice(idx, idx + trimmed.length)}
      </strong>
      {text.slice(idx + trimmed.length)}
    </>
  );
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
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

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return startOfDay(next);
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function fmtDate(d: Date | null, withYear = false): string {
  if (!d) return "Select date";
  const short = MONTHS_SHORT[d.getMonth()];
  return withYear ? `${short} ${d.getDate()}, ${d.getFullYear()}` : `${short} ${d.getDate()}`;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildCalendarCells(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, month, d));
  }
  return cells;
}

export function HeroSearchBar({
  activeCategory,
  onCategoryChange,
  extraSuggestions = [],
}: HeroSearchBarProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const whereInputRef = useRef<HTMLInputElement>(null);

  const [whereQuery, setWhereQuery] = useState("");
  const [whereOpen, setWhereOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [whenOpen, setWhenOpen] = useState(false);
  const [flexible, setFlexible] = useState(false);
  const [calActiveStep, setCalActiveStep] = useState<"from" | "to">("from");

  // Default to upcoming dates relative to today (Dec 27 - Dec 29 when viewed on Dec 22, 2026)
  const [startDate, setStartDate] = useState<Date | null>(() => addDays(new Date(), 5));
  const [endDate, setEndDate] = useState<Date | null>(() => addDays(new Date(), 7));
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const base = addDays(new Date(), 5);
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const activeTabMeta = HERO_TABS.find((t) => t.id === activeCategory) ?? HERO_TABS[0];

  const allSuggestions = useMemo<SuggestionItem[]>(() => {
    const seen = new Set<string>();
    const combined: SuggestionItem[] = [];
    for (const item of WHERE_SUGGESTIONS) {
      const key = item.title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    for (const extra of extraSuggestions) {
      const key = extra.title.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push({
        title: extra.title,
        sub: extra.sub,
        icon: iconForKind(extra.kind),
      });
    }
    return combined;
  }, [extraSuggestions]);

  const suggestions = useMemo(() => {
    const q = whereQuery.trim().toLowerCase();
    if (!q) return [];
    const ranked: { item: SuggestionItem; score: number }[] = [];
    for (const item of allSuggestions) {
      const titleLower = item.title.toLowerCase();
      const subLower = item.sub.toLowerCase();
      if (titleLower.startsWith(q)) {
        ranked.push({ item, score: 0 });
      } else if (titleLower.includes(q)) {
        ranked.push({ item, score: 1 });
      } else if (subLower.includes(q)) {
        ranked.push({ item, score: 2 });
      }
    }
    ranked.sort((a, b) => a.score - b.score || a.item.title.localeCompare(b.item.title));
    return ranked.slice(0, 6).map((entry) => entry.item);
  }, [whereQuery, allSuggestions]);

  const showAutocomplete = whereOpen && whereQuery.trim().length > 0;

  const calCells = useMemo(
    () => buildCalendarCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month],
  );

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setWhereOpen(false);
        setWhenOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWhereOpen(false);
        setWhenOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const triggerWhenLabel = flexible
    ? "Flexible dates"
    : startDate && endDate
      ? `${fmtDate(startDate)} – ${fmtDate(endDate)}`
      : startDate
        ? `${fmtDate(startDate)} – Select end`
        : "Select dates";

  const handleSelectSuggestion = (value: string) => {
    setWhereQuery(value);
    setWhereOpen(false);
    setActiveIndex(-1);
  };

  const handleSelectDay = (day: Date) => {
    setFlexible(false);
    if (calActiveStep === "from" || !startDate || day.getTime() < startDate.getTime()) {
      setStartDate(day);
      setEndDate(null);
      setCalActiveStep("to");
    } else {
      setEndDate(day);
      setCalActiveStep("from");
    }
  };

  const handleShiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handlePresetWeekend = () => {
    const today = startOfDay(new Date());
    const dayOfWeek = today.getDay(); // 0=Sun..6=Sat
    const daysUntilFri = (5 - dayOfWeek + 7) % 7 || 7;
    const fri = addDays(today, daysUntilFri);
    const sun = addDays(fri, 2);
    setFlexible(false);
    setStartDate(fri);
    setEndDate(sun);
    setViewMonth({ year: fri.getFullYear(), month: fri.getMonth() });
    setCalActiveStep("from");
  };

  const handlePresetFlexible = () => {
    setFlexible(true);
    setStartDate(null);
    setEndDate(null);
  };

  const handleClearDates = () => {
    setFlexible(false);
    setStartDate(null);
    setEndDate(null);
    setCalActiveStep("from");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWhereOpen(false);
    setWhenOpen(false);

    const params = new URLSearchParams();
    const cleaned = whereQuery.trim();
    if (cleaned) {
      if (activeCategory === "transport") {
        params.set("to", cleaned);
      } else {
        params.set("q", cleaned.replace(/^Near me \((.+)\)$/i, "$1"));
      }
    }
    if (!flexible && startDate) {
      const serialized = endDate
        ? `${toIsoDate(startDate)},${toIsoDate(endDate)}`
        : toIsoDate(startDate);
      params.set("dates", serialized);
    }

    const qs = params.toString();
    router.push(qs ? `${activeTabMeta.route}?${qs}` : activeTabMeta.route);
  };

  return (
    <div ref={containerRef} className="w-full max-w-4xl flex flex-col items-center gap-4 sm:gap-5 relative z-20">
      {/* Underline Category Tabs */}
      <div
        role="tablist"
        aria-label="Search categories"
        className="flex items-center justify-between px-1 sm:justify-center sm:gap-10 sm:px-2 border-b border-outline-variant w-full max-w-2xl"
      >
        {HERO_TABS.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(tab.id)}
              className={cn(
                "pb-2.5 sm:pb-3 border-b-2 text-label-sm sm:text-label-md transition-colors cursor-pointer whitespace-nowrap",
                isActive
                  ? "border-ne-primary text-ne-primary font-semibold"
                  : "border-transparent text-on-surface-variant hover:text-on-surface font-medium",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Clean Search Pill with Top-Layer Popovers */}
      <form
        onSubmit={handleSubmit}
        className="relative w-full rounded-full bg-surface border border-outline-variant shadow-floating p-1.5 md:p-2 flex flex-row items-center gap-1.5 md:gap-0 md:divide-x md:divide-outline-variant text-left"
      >
        {/* Where to? + Autocomplete Popover */}
        <div className="md:relative flex-1 flex items-center gap-2.5 md:gap-3.5 pl-3.5 pr-1.5 py-1.5 md:pl-5 md:pr-4 md:py-2 min-w-0">
          <Search
            className="h-4 w-4 md:h-5 md:w-5 text-on-surface-variant shrink-0"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <div className="flex flex-col min-w-0 flex-1">
            <label
              htmlFor="hero-where"
              className="hidden md:block text-label-sm font-medium text-on-surface-variant leading-tight"
            >
              Where to?
            </label>
            <input
              ref={whereInputRef}
              id="hero-where"
              role="combobox"
              aria-label="Where to?"
              aria-autocomplete="list"
              aria-expanded={showAutocomplete}
              aria-controls="hero-where-listbox"
              aria-activedescendant={
                showAutocomplete && activeIndex >= 0 && suggestions[activeIndex]
                  ? `hero-suggestion-${activeIndex}`
                  : undefined
              }
              type="text"
              autoComplete="off"
              value={whereQuery}
              onFocus={() => {
                setWhenOpen(false);
                if (whereQuery.trim().length > 0) {
                  setWhereOpen(true);
                }
              }}
              onChange={(e) => {
                const next = e.target.value;
                setWhereQuery(next);
                setActiveIndex(-1);
                setWhereOpen(next.trim().length > 0);
              }}
              onKeyDown={(e) => {
                if (!showAutocomplete || suggestions.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % suggestions.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
                } else if (e.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
                  e.preventDefault();
                  handleSelectSuggestion(suggestions[activeIndex].title);
                }
              }}
              placeholder={activeTabMeta.placeholder}
              className="w-full border-0 p-0 bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 truncate"
            />
          </div>
          {whereQuery.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setWhereQuery("");
                setActiveIndex(-1);
                setWhereOpen(false);
                whereInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="w-7 h-7 rounded-full hover:bg-surface-container inline-flex items-center justify-center text-on-surface-variant shrink-0 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {/* Type-to-Autocomplete Popover */}
          {showAutocomplete && (
            <div
              id="hero-where-listbox"
              role="listbox"
              aria-label="Search suggestions"
              className="absolute left-0 right-0 md:right-auto md:w-[440px] top-full mt-2.5 md:mt-3 z-50 rounded-2xl bg-surface border border-outline-variant shadow-floating p-2 flex flex-col gap-0.5"
            >
              {suggestions.length > 0 ? (
                suggestions.map((item, idx) => {
                  const Icon = item.icon;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={item.title}
                      id={`hero-suggestion-${idx}`}
                      role="option"
                      aria-selected={isHighlighted}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectSuggestion(item.title)}
                      className={cn(
                        "flex items-center gap-3.5 w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer",
                        isHighlighted ? "bg-purple-subtle" : "hover:bg-purple-subtle",
                      )}
                    >
                      <span
                        className={cn(
                          "w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0",
                          item.title.startsWith("Near me")
                            ? "bg-purple-tint text-on-purple-tint"
                            : "bg-surface-container text-on-surface-variant",
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-label-md font-medium text-on-surface-variant truncate">
                          <HighlightMatch text={item.title} query={whereQuery} />
                        </span>
                        <span className="text-body-sm text-on-surface-variant/85 truncate">
                          {item.sub}
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <button
                  role="option"
                  aria-selected={false}
                  type="button"
                  onClick={() => handleSelectSuggestion(whereQuery.trim())}
                  className="flex items-center gap-3.5 w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-purple-subtle transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-purple-tint text-on-purple-tint inline-flex items-center justify-center shrink-0">
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-label-md font-medium text-on-surface truncate">
                      Search &ldquo;{whereQuery.trim()}&rdquo;
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      Explore matching {activeTabMeta.label.toLowerCase()} across Zambia
                    </span>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>

        {/* When + From–To Calendar Popover (tablet/desktop only) */}
        <div className="relative hidden md:flex items-center px-5 lg:px-6 py-2 md:w-56 lg:w-64 shrink-0">
          <button
            type="button"
            aria-expanded={whenOpen}
            onClick={() => {
              setWhereOpen(false);
              setWhenOpen((prev) => {
                const next = !prev;
                if (next) {
                  setCalActiveStep(startDate && !endDate ? "to" : "from");
                }
                return next;
              });
            }}
            className="w-full flex items-center gap-3 text-left min-w-0 cursor-pointer"
          >
            <Calendar className="h-5 w-5 text-on-surface-variant shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-label-sm font-medium text-on-surface-variant leading-tight">
                When
              </span>
              <span className="text-body-md text-on-surface truncate">{triggerWhenLabel}</span>
            </div>
          </button>

          {whenOpen && (
            <div className="absolute left-0 lg:right-0 lg:left-auto top-full mt-3 z-50 w-full sm:w-[340px] rounded-2xl bg-surface border border-outline-variant shadow-floating p-4 flex flex-col gap-3">
              {/* Start / End Pills */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCalActiveStep("from")}
                  className={cn(
                    "text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer",
                    calActiveStep === "from"
                      ? "bg-purple-subtle border-ne-primary"
                      : "bg-surface-low border-outline-variant",
                  )}
                >
                  <span
                    className={cn(
                      "text-label-sm font-medium block",
                      calActiveStep === "from" ? "text-ne-primary" : "text-on-surface-variant",
                    )}
                  >
                    Start date
                  </span>
                  <span className="text-label-md font-medium text-on-surface">
                    {flexible ? "Flexible" : fmtDate(startDate, true)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCalActiveStep("to")}
                  className={cn(
                    "text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer",
                    calActiveStep === "to"
                      ? "bg-purple-subtle border-ne-primary"
                      : "bg-surface-low border-outline-variant",
                  )}
                >
                  <span
                    className={cn(
                      "text-label-sm font-medium block",
                      calActiveStep === "to" ? "text-ne-primary" : "text-on-surface-variant",
                    )}
                  >
                    End date
                  </span>
                  <span className="text-label-md font-medium text-on-surface">
                    {flexible ? "Any weekend" : fmtDate(endDate, true)}
                  </span>
                </button>
              </div>

              <p className="text-body-sm text-on-surface-variant text-center">
                {startDate && endDate
                  ? "Start & end dates selected"
                  : calActiveStep === "to"
                    ? "Now click an end date on the calendar"
                    : "Click a start date on the calendar"}
              </p>

              {/* Month Header */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleShiftMonth(-1)}
                  aria-label="Previous month"
                  className="w-8 h-8 rounded-full hover:bg-surface-container inline-flex items-center justify-center text-on-surface cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-title-md font-semibold text-on-surface">
                  {MONTHS_LONG[viewMonth.month]} {viewMonth.year}
                </span>
                <button
                  type="button"
                  onClick={() => handleShiftMonth(1)}
                  aria-label="Next month"
                  className="w-8 h-8 rounded-full hover:bg-surface-container inline-flex items-center justify-center text-on-surface cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Weekday Labels */}
              <div className="grid grid-cols-7 text-center text-label-sm font-medium text-on-surface-variant">
                {WEEKDAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {calCells.map((cell, idx) => {
                  if (!cell) return <span key={`empty-${idx}`} />;
                  const isStart = isSameDay(cell, startDate);
                  const isEnd = isSameDay(cell, endDate);
                  const inRange =
                    startDate &&
                    endDate &&
                    cell.getTime() > startDate.getTime() &&
                    cell.getTime() < endDate.getTime();
                  return (
                    <button
                      key={toIsoDate(cell)}
                      type="button"
                      onClick={() => handleSelectDay(cell)}
                      className={cn(
                        "h-9 w-9 mx-auto rounded-full text-label-sm font-medium inline-flex items-center justify-center transition-colors cursor-pointer",
                        isStart || isEnd
                          ? "bg-ne-primary text-ne-on-primary"
                          : inRange
                            ? "bg-purple-tint text-on-purple-tint"
                            : "text-on-surface hover:bg-surface-container",
                      )}
                    >
                      {cell.getDate()}
                    </button>
                  );
                })}
              </div>

              {/* Quick Presets & Actions */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePresetWeekend}
                    className="rounded-full bg-surface-container hover:bg-surface-container-high px-2.5 py-1 text-label-sm font-medium text-on-surface cursor-pointer"
                  >
                    This weekend
                  </button>
                  <button
                    type="button"
                    onClick={handlePresetFlexible}
                    className="rounded-full bg-surface-container hover:bg-surface-container-high px-2.5 py-1 text-label-sm font-medium text-on-surface cursor-pointer"
                  >
                    Flexible
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearDates}
                    className="text-label-sm font-medium text-on-surface-variant hover:text-on-surface px-1.5 py-1 cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setWhenOpen(false)}
                    className="rounded-full bg-ne-primary hover:bg-ne-primary-container text-ne-on-primary px-3.5 py-1.5 text-label-sm font-medium cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search CTA */}
        <div className="md:pl-3 shrink-0">
          <button
            type="submit"
            className="w-auto rounded-full bg-ne-primary hover:bg-ne-primary-container text-ne-on-primary px-4 py-2.5 md:px-8 md:py-3 text-label-sm md:text-label-md font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Search</span>
          </button>
        </div>
      </form>
    </div>
  );
}
