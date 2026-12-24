"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SearchBar } from "@/components/shared/SearchBar";
import { serializeDates, deserializeDates, type DateRange } from "@/components/ui/DateRangePicker";
import {
  Bus,
  Clock,
  MapPin,
  SlidersHorizontal,
  X,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  ChevronDown,
  Users,
  Car,
  Search,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { Transport } from "@/types/entities";
import { fetchTransports } from "@/lib/api/discovery";
import { TransportCard } from "@/components/shared/ListingCards";
import { SearchListingSkeleton } from "@/components/shared/SearchListingSkeleton";
import {
  VerticalFilterSidebar,
  type FilterConfig,
} from "@/components/shared/VerticalFilterSidebar";
import { FilterChips } from "@/components/shared/FilterChips";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Drawer Filter Config
const DRAWER_FILTER_CONFIG: FilterConfig[] = [
  {
    id: "priceRange",
    label: "Price per person",
    type: "price-range",
    min: 0,
    max: 1000,
    step: 25,
    unit: "K",
  },
  {
    id: "capacity",
    label: "Capacity",
    type: "checkbox-group",
    options: [
      { value: "small", label: "1 - 4 seats" },
      { value: "medium", label: "5 - 10 seats" },
      { value: "large", label: "10+ seats" },
    ],
  },
  {
    id: "departureTime",
    label: "Departure time",
    type: "checkbox-group",
    options: [
      { value: "morning", label: "Morning (6AM - 12PM)" },
      { value: "afternoon", label: "Afternoon (12PM - 6PM)" },
      { value: "evening", label: "Evening (6PM - 10PM)" },
    ],
  },
];

const DEFAULT_DRAWER_FILTERS: Record<string, any> = {
  priceRange: { min: 0, max: 1000 },
  capacity: [],
  departureTime: [],
};

// Independent Vehicle Type Pills (Clean text only)
const VEHICLE_TYPE_PILLS = [
  { label: "Popular", type: "popular" },
  { label: "Unique", type: "unique" },
  { label: "Bus (Shared)", type: "bus" },
  { label: "Private Car", type: "private" },
  { label: "Minivan (Group)", type: "minivan" },
];

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

// Transport Card
// (removed - using shared ListingCards TransportCard)

// Main Page
export function TransportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromParam = searchParams.get("from") ?? "";
  const toParam = searchParams.get("to") ?? "";
  const qParam = searchParams.get("q") ?? "";
  const tripParam = (searchParams.get("trip") as "one_way" | "round_trip" | null) ?? "one_way";
  const datesParam = searchParams.get("dates") ?? "";
  const passengersParam = searchParams.get("passengers") || searchParams.get("guests") || "";

  const [selectedVehicleTypes, setSelectedVehicleTypes] = useState<string[]>([]);
  const [drawerFilters, setDrawerFilters] = useState<Record<string, any>>(DEFAULT_DRAWER_FILTERS);

  const [sortValue, setSortValue] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Search state matching SearchBar inputs: Leaving from, Going to, Dates, Passengers, Trip Type
  const [leavingFrom, setLeavingFrom] = useState(fromParam);
  const [goingTo, setGoingTo] = useState(toParam || qParam);
  const [tripType, setTripType] = useState<"one_way" | "round_trip">(
    tripParam === "round_trip" ? "round_trip" : "one_way",
  );
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    datesParam ? deserializeDates(datesParam) : { checkIn: null, checkOut: null },
  );
  const [passengers, setPassengers] = useState<number>(() =>
    passengersParam ? Math.max(1, Number(passengersParam) || 1) : 1,
  );

  // Synchronize when searchParams update
  useEffect(() => {
    setLeavingFrom(fromParam);
  }, [fromParam]);

  useEffect(() => {
    setGoingTo(toParam || qParam);
  }, [toParam, qParam]);

  useEffect(() => {
    if (tripParam) {
      setTripType(tripParam === "round_trip" ? "round_trip" : "one_way");
    }
  }, [tripParam]);

  useEffect(() => {
    if (datesParam) {
      setDateRange(deserializeDates(datesParam));
    }
  }, [datesParam]);

  useEffect(() => {
    if (passengersParam) {
      setPassengers(Math.max(1, Number(passengersParam) || 1));
    }
  }, [passengersParam]);

  // Live Backend Data
  const [transports, setTransports] = useState<Transport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    fetchTransports({ q: (goingTo || leavingFrom || qParam || "").trim() || undefined })
      .then((data) => {
        if (isMounted) {
          setTransports(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("fetchTransports error:", err);
        if (isMounted) {
          setTransports([]);
          setIsLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [leavingFrom, goingTo, qParam]);

  const toggleVehicleType = (type: string) => {
    setSelectedVehicleTypes((prev) => (prev.includes(type) ? [] : [type]));
  };

  const handleDrawerFilterChange = (filterId: string, value: any) => {
    setDrawerFilters((prev) => ({ ...prev, [filterId]: value }));
  };

  const handleResetAll = () => {
    setSelectedVehicleTypes([]);
    setDrawerFilters(DEFAULT_DRAWER_FILTERS);
  };

  const filteredTransport = useMemo(() => {
    let result = [...transports];

    const f = leavingFrom.trim().toLowerCase();
    const t = goingTo.trim().toLowerCase();

    if (f || t) {
      const matched = result.filter((item) => {
        const matchFrom = !f || item.from.toLowerCase().includes(f);
        const matchTo = !t || item.to.toLowerCase().includes(t);
        return matchFrom && matchTo;
      });
      if (matched.length > 0) result = matched;
    } else if (fromParam || toParam || qParam) {
      const matched = result.filter((item) => {
        const text = `${item.from} ${item.to} ${item.operator}`.toLowerCase();
        return (
          (!fromParam || item.from.toLowerCase().includes(fromParam.toLowerCase())) &&
          (!toParam || item.to.toLowerCase().includes(toParam.toLowerCase())) &&
          (!qParam || text.includes(qParam.toLowerCase()))
        );
      });
      if (matched.length > 0) result = matched;
    }

    if (selectedVehicleTypes.length > 0) {
      result = result.filter((item) => {
        const isPrivate =
          item.operator.toLowerCase().includes("tour") ||
          item.operator.toLowerCase().includes("transfer") ||
          item.operator.toLowerCase().includes("safari");
        const isMinivan = item.id.includes("mini") || item.operator.toLowerCase().includes("van");
        const vType = isPrivate ? "private" : isMinivan ? "minivan" : "bus";
        return selectedVehicleTypes.some((type) => {
          if (type === "popular") return true;
          if (type === "unique") return isPrivate || isMinivan;
          return type === vType;
        });
      });
    }

    const pr = drawerFilters.priceRange;
    if (pr) result = result.filter((item) => item.price >= pr.min && item.price <= pr.max);

    if (sortValue === "price_asc") result.sort((a, b) => a.price - b.price);
    else if (sortValue === "price_desc") result.sort((a, b) => b.price - a.price);

    return result;
  }, [transports, leavingFrom, goingTo, selectedVehicleTypes, drawerFilters, sortValue, fromParam, toParam, qParam]);

  const chips = useMemo(() => {
    const c: { label: string; onRemove: () => void }[] = [];

    const pr = drawerFilters.priceRange;
    if (pr && (pr.min > 0 || pr.max < 1000))
      c.push({
        label: `K${pr.min}–K${pr.max}`,
        onRemove: () => handleDrawerFilterChange("priceRange", { min: 0, max: 1000 }),
      });

    return c;
  }, [selectedVehicleTypes, drawerFilters]);

  const dynamicTitle = useMemo(() => {
    if (leavingFrom && goingTo) {
      return `Transport & Rides from ${leavingFrom} to ${goingTo}`;
    }
    if (fromParam && toParam) {
      return `Transport & Rides from ${fromParam} to ${toParam}`;
    }
    const raw = goingTo || leavingFrom || qParam || fromParam || toParam || "Zambia";
    const area = raw.charAt(0).toUpperCase() + raw.slice(1);
    return `Transport & Rides in ${area}`;
  }, [leavingFrom, goingTo, qParam, fromParam, toParam]);

  // Pagination for search results & next database requests
  const PAGE_SIZE = 6;
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Scroll to top immediately on mount
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  // Reset pagination when search parameters or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [leavingFrom, goingTo, selectedVehicleTypes, drawerFilters, fromParam, toParam, qParam]);

  const totalCount = filteredTransport.length;
  const visibleTransport = useMemo(() => {
    return filteredTransport.slice(0, currentPage * PAGE_SIZE);
  }, [filteredTransport, currentPage]);

  const hasMore = visibleTransport.length < totalCount;
  const remainingCount = Math.max(0, totalCount - visibleTransport.length);

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setCurrentPage((prev) => prev + 1);
      setIsLoadingMore(false);
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#faf8f4] font-sans">
      {/* SEARCH HEADER SECTION */}
      <div className="bg-white border-b border-neutral-100 py-3.5">
        <div className="max-w-[1400px] mx-auto px-3 md:px-6">
          {/* Search Bar — identical floating pill capsule to Home Page */}
          <div className="max-w-md sm:max-w-2xl lg:max-w-3xl mx-auto">
            <SearchBar
              activeCategory="transport"
              initialLeavingFrom={leavingFrom}
              initialGoingTo={goingTo}
              initialTripType={tripType}
              initialDates={dateRange}
              initialGuests={passengers}
              onChange={(st) => {
                if (st.leavingFrom !== undefined) setLeavingFrom(st.leavingFrom);
                if (st.goingTo !== undefined) setGoingTo(st.goingTo);
                if (st.tripType) setTripType(st.tripType);
                setDateRange(st.dates);
                setPassengers(st.guests);
              }}
              onSearch={(_term, dates, g, extra) => {
                const nextFrom = extra?.leavingFrom !== undefined ? extra.leavingFrom : leavingFrom;
                const nextTo = extra?.goingTo !== undefined ? extra.goingTo : goingTo;
                const nextTrip = extra?.tripType || tripType;
                setLeavingFrom(nextFrom);
                setGoingTo(nextTo);
                setTripType(nextTrip);
                setDateRange(dates);
                setPassengers(g);

                const params = new URLSearchParams(searchParams.toString());
                if (nextFrom) params.set("from", nextFrom);
                else params.delete("from");
                if (nextTo) params.set("to", nextTo);
                else params.delete("to");
                params.set("trip", nextTrip);
                const dStr = serializeDates(dates);
                if (dStr) params.set("dates", dStr);
                else params.delete("dates");
                params.set("guests", String(g));

                router.replace(`/transport?${params.toString()}`, { scroll: false });
              }}
            />
          </div>
        </div>
      </div>

      {/* STICKY FILTER BAR (Pinned Filters button + Scrolling Vehicle Type pills) */}
      <div className="sticky top-[64px] z-20 bg-white border-b border-neutral-200 shadow-xs">
        <div className="max-w-[1400px] mx-auto px-3 md:px-6">
          <div className="flex items-center py-2.5 relative">
            {/* Pinned Static Filters Button */}
            <div className="flex-none flex items-center pr-3 z-10 bg-white">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className={cn(
                  "flex items-center gap-2 border rounded-full px-4 sm:px-5 py-2 text-sm font-medium transition-all duration-150 active:scale-95 whitespace-nowrap shadow-2xs cursor-pointer",
                  chips.length > 0
                    ? "bg-purple/10 border-purple text-purple hover:bg-purple/15"
                    : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50",
                )}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span>Filters</span>
                {chips.length > 0 && (
                  <span className="inline-flex items-center justify-center h-4.5 min-w-[18px] px-1.5 rounded-full bg-purple text-white text-[11px] font-bold tabular-nums">
                    {chips.length}
                  </span>
                )}
              </button>
              <div className="h-5 w-px bg-neutral-200 ml-3 shrink-0" />
            </div>

            {/* Scrolling Vehicle Type Pills */}
            <div
              className="flex-1 flex items-center gap-2.5 overflow-x-auto scrollbar-none pl-1 py-0.5"
              style={{ scrollbarWidth: "none" }}
            >
              {VEHICLE_TYPE_PILLS.map((cat) => {
                const active = selectedVehicleTypes.includes(cat.type);
                return (
                  <button
                    key={cat.type}
                    onClick={() => toggleVehicleType(cat.type)}
                    className={cn(
                      "flex-none whitespace-nowrap px-5 py-2 rounded-full border text-sm transition-all duration-150 active:scale-95 select-none font-medium cursor-pointer",
                      active
                        ? "bg-purple text-white border-purple shadow-xs"
                        : "bg-white border-neutral-200 text-neutral-600 hover:border-purple/50 hover:text-purple hover:bg-purple/[0.03]",
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT (3 Cards Per Row) */}
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Results meta + sort */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-headline-md font-semibold tracking-tight text-on-surface">
              Transport across Zambia
            </h1>
            <p className="mt-0.5 text-sm text-on-surface-variant">
              Showing{" "}
              <span className="font-medium text-on-surface">{filteredTransport.length}</span> routes · All prices
              in ZMW
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="transport-sort" className="text-label-sm font-medium text-on-surface-variant">
              Sort by
            </label>
            <div className="relative">
              <select
                id="transport-sort"
                value={sortValue}
                onChange={(e) => setSortValue(e.target.value)}
                className="appearance-none rounded-full border border-outline-variant bg-surface pl-4 pr-9 py-2 text-label-md font-medium text-on-surface focus:border-purple focus:outline-none transition-colors duration-150 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
            </div>
          </div>
        </div>

                {/* Cards grid: 3 larger columns */}
        {isLoading ? (
          <SearchListingSkeleton count={6} />
        ) : filteredTransport.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface-low px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-tint text-on-purple-tint">
              <Bus className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-title-lg font-semibold text-on-surface">No transport routes found</h2>
              <p className="mx-auto max-w-md text-sm text-on-surface-variant">
                Try changing your search or filters to see more results.
              </p>
            </div>
            <Button
              onClick={handleResetAll}
              className="mt-1 rounded-full bg-purple px-5 py-2 text-label-md font-medium text-white hover:bg-purple-hover"
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleTransport.map((route) => (
                <TransportCard key={route.id} route={route} />
              ))}
            </div>

            {/* Pagination / Database Next Page Request Section */}
            <div className="mt-10 mb-8 flex flex-col items-center justify-center gap-3">
              {hasMore ? (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-surface border border-outline-variant text-label-md font-medium text-on-surface hover:border-purple transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-purple" />
                      <span>Loading more routes from database...</span>
                    </>
                  ) : (
                    <>
                      <span>Load More Routes</span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-tint text-on-purple-tint text-label-sm font-medium">
                        +{Math.min(PAGE_SIZE, remainingCount)}
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-low border border-outline-variant text-label-md text-on-surface-variant font-medium">
                  <CheckCircle2 className="h-4 w-4 text-purple shrink-0" />
                  <span>No more transport routes to load — You&apos;ve reached the end of the results</span>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* FILTERS DRAWER */}
      {filtersOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white flex items-center justify-between px-5 py-3 border-b border-neutral-100">
              <span className="text-base font-bold text-neutral-900">Filters</span>
              <button
                onClick={() => setFiltersOpen(false)}
                className="h-7 w-7 flex items-center justify-center rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-3.5 w-3.5 text-neutral-600" />
              </button>
            </div>
            <div className="px-5 pb-8">
              <VerticalFilterSidebar
                filters={DRAWER_FILTER_CONFIG}
                activeFilters={drawerFilters}
                onChange={handleDrawerFilterChange}
                onReset={() => setDrawerFilters(DEFAULT_DRAWER_FILTERS)}
              />
            </div>
            <div className="sticky bottom-0 bg-white px-5 py-4 border-t border-neutral-100">
              <Button
                onClick={() => setFiltersOpen(false)}
                className="w-full bg-purple hover:bg-purple-hover text-white font-bold"
              >
                Show {filteredTransport.length} routes
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
