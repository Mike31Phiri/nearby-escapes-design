"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/shared/SearchBar";
import { serializeDates, deserializeDates, type DateRange } from "@/components/ui/DateRangePicker";
import {
  Compass,
  Star,
  MapPin,
  SlidersHorizontal,
  X,
  Clock,
  Users,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  Search,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { Experience } from "@/types/entities";
import { fetchExperiences } from "@/lib/api/discovery";
import { ExperienceCard } from "@/components/shared/ListingCards";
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
    label: "Price per Person",
    type: "price-range",
    min: 0,
    max: 1000,
    step: 25,
    unit: "K",
  },
  {
    id: "duration",
    label: "Duration",
    type: "checkbox-group",
    options: [
      { value: "< 3 Hours", label: "Under 2 hours" },
      { value: "Half Day", label: "Half-day (2–4 hrs)" },
      { value: "Full Day", label: "Full day (4+ hrs)" },
      { value: "Multi-Day", label: "Multi-day" },
    ],
  },
  {
    id: "rating",
    label: "Authenticity Rating",
    type: "radio-group",
    options: [
      { value: "any", label: "Any" },
      { value: "4.5", label: "Highly Recommended (4.5+)" },
      { value: "4.8", label: "Exceptional (4.8+)" },
    ],
  },
  {
    id: "groupSize",
    label: "Group Size",
    type: "radio-group",
    options: [
      { value: "any", label: "Any" },
      { value: "Solo", label: "Solo" },
      { value: "Small (2-4)", label: "Small (2–4)" },
      { value: "Group (5+)", label: "Group (5+)" },
    ],
  },
];

const DEFAULT_DRAWER_FILTERS: Record<string, any> = {
  priceRange: { min: 0, max: 1000 },
  duration: [],
  rating: "any",
  groupSize: "any",
};

// Independent Experience Category Pills (Clean text only)
const CATEGORY_PILLS: { label: string; cat: string }[] = [
  { label: "Popular", cat: "popular" },
  { label: "Unique", cat: "unique" },
  { label: "Wildlife & Safari", cat: "wildlife" },
  { label: "Farm Visits", cat: "farm" },
  { label: "Cultural & Heritage", cat: "cultural" },
  { label: "Hidden Gems & Adventure", cat: "adventure" },
  { label: "Water & Lakes", cat: "water" },
  { label: "Industrial Tours", cat: "industrial" },
];

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Best Rated" },
];

const CATEGORY_COLORS: Record<string, string> = {
  wildlife: "from-amber-900/80",
  farm: "from-green-900/80",
  cultural: "from-purple-900/80",
  adventure: "from-orange-900/80",
  water: "from-blue-900/80",
  industrial: "from-slate-900/80",
  general: "from-neutral-900/80",
};

// Experience Card
// (removed - using shared ListingCards ExperienceCard)

function matchDuration(expDuration: string | undefined, filters: string[]): boolean {
  if (!expDuration || filters.length === 0) return true;
  const d = expDuration.toLowerCase();
  return filters.some((filter) => {
    if (filter === "< 3 Hours")
      return (
        d.includes("15 min") || d.includes("1 hour") || d.includes("2 hour") || /^\d+\s*min/.test(d)
      );
    if (filter === "Half Day") return d.includes("half day");
    if (filter === "Full Day") return d.includes("full day");
    if (filter === "Multi-Day") return d.includes("multi") || d.includes("multi-day");
    return false;
  });
}

function matchGroupSize(expGroupSize: string | undefined, filter: string): boolean {
  if (!expGroupSize) return false;
  const nums = expGroupSize.match(/\d+/g)?.map(Number) ?? [];
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  if (filter === "Solo") return max === 1;
  if (filter === "Small (2-4)") return max >= 2 && max <= 4;
  if (filter === "Group (5+)") return max >= 5;
  return false;
}

// Main Page
export function ExperiencesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const province = searchParams.get("province") ?? "";
  const city = searchParams.get("city") ?? "";
  const attraction = searchParams.get("attraction") ?? "";
  const q = searchParams.get("q") ?? "";
  const catParam = searchParams.get("cat") ?? searchParams.get("category") ?? "";
  const datesParam = searchParams.get("dates") ?? "";
  const guestsParam = searchParams.get("guests") ?? "";

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    catParam ? [catParam] : [],
  );
  const [drawerFilters, setDrawerFilters] = useState<Record<string, any>>(DEFAULT_DRAWER_FILTERS);

  const [sortValue, setSortValue] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Live Backend Data
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Harmonized Search Inputs: Where, When, Guests
  const initialWhere = city || province || attraction || q || "";
  const [whereInput, setWhereInput] = useState(initialWhere);
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    datesParam ? deserializeDates(datesParam) : { checkIn: null, checkOut: null },
  );
  const [groupSizeInput, setGroupSizeInput] = useState<number>(() =>
    guestsParam ? Math.max(1, Number(guestsParam) || 2) : 2,
  );

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    fetchExperiences({ q: whereInput.trim() || undefined })
      .then((data) => {
        if (isMounted) {
          setExperiences(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("fetchExperiences error:", err);
        if (isMounted) {
          setExperiences([]);
          setIsLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [whereInput]);

  useEffect(() => {
    if (datesParam) {
      setDateRange(deserializeDates(datesParam));
    }
  }, [datesParam]);

  useEffect(() => {
    if (guestsParam) {
      setGroupSizeInput(Math.max(1, Number(guestsParam) || 2));
    }
  }, [guestsParam]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? [] : [cat]));
  };

  const handleDrawerFilterChange = (filterId: string, value: any) => {
    setDrawerFilters((prev) => ({ ...prev, [filterId]: value }));
  };

  const handleResetAll = () => {
    setSelectedCategories([]);
    setDrawerFilters(DEFAULT_DRAWER_FILTERS);
  };

  const filteredExperiences = useMemo(() => {
    let result = [...experiences];

    if (whereInput.trim()) {
      const search = whereInput.toLowerCase();
      const matched = result.filter(
        (e) => e.location.toLowerCase().includes(search) || e.name.toLowerCase().includes(search),
      );
      if (matched.length > 0) result = matched;
    } else {
      const locationCtx = [attraction, city, province, q].filter(Boolean);
      if (locationCtx.length > 0) {
        const narrowed = result.filter((e) =>
          locationCtx.some((ctx) => e.location.toLowerCase().includes(ctx.toLowerCase())),
        );
        if (narrowed.length > 0) result = narrowed;
      }
    }

    if (selectedCategories.length > 0) {
      result = result.filter((e) => {
        return selectedCategories.some((cat) => {
          if (cat === "popular") return e.rating >= 4.7;
          if (cat === "unique")
            return e.category === "cultural" || e.category === "adventure" || e.category === "farm";
          return e.category === cat;
        });
      });
    }

    const pr = drawerFilters.priceRange;
    if (pr) result = result.filter((e) => e.price >= pr.min && e.price <= pr.max);

    const durs: string[] = drawerFilters.duration ?? [];
    if (durs.length > 0) result = result.filter((e) => matchDuration(e.duration, durs));

    const ratingFilter = drawerFilters.rating;
    if (ratingFilter && ratingFilter !== "any") {
      result = result.filter((e) => e.rating >= parseFloat(ratingFilter));
    }

    const gs = drawerFilters.groupSize;
    if (gs && gs !== "any") {
      result = result.filter((e) => matchGroupSize(e.groupSize, gs));
    }

    if (sortValue === "price_asc") result.sort((a, b) => a.price - b.price);
    else if (sortValue === "price_desc") result.sort((a, b) => b.price - a.price);
    else if (sortValue === "rating") result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [experiences, whereInput, selectedCategories, drawerFilters, sortValue, province, city, attraction, q]);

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
  }, [whereInput, selectedCategories, drawerFilters, sortValue, province, city, attraction, q]);

  const totalCount = filteredExperiences.length;
  const visibleExperiences = useMemo(() => {
    return filteredExperiences.slice(0, currentPage * PAGE_SIZE);
  }, [filteredExperiences, currentPage]);

  const hasMore = visibleExperiences.length < totalCount;
  const remainingCount = Math.max(0, totalCount - visibleExperiences.length);

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setCurrentPage((prev) => prev + 1);
      setIsLoadingMore(false);
    }, 450);
  };

  const chips = useMemo(() => {
    const c: { label: string; onRemove: () => void }[] = [];

    const durs: string[] = drawerFilters.duration ?? [];
    durs.forEach((v) =>
      c.push({
        label: v,
        onRemove: () =>
          handleDrawerFilterChange(
            "duration",
            durs.filter((x) => x !== v),
          ),
      }),
    );

    if (drawerFilters.rating && drawerFilters.rating !== "any")
      c.push({
        label: `${drawerFilters.rating}+ stars`,
        onRemove: () => handleDrawerFilterChange("rating", "any"),
      });

    if (drawerFilters.groupSize && drawerFilters.groupSize !== "any")
      c.push({
        label: drawerFilters.groupSize,
        onRemove: () => handleDrawerFilterChange("groupSize", "any"),
      });

    const pr = drawerFilters.priceRange;
    if (pr && (pr.min > 0 || pr.max < 1000))
      c.push({
        label: `K${pr.min}–K${pr.max}`,
        onRemove: () => handleDrawerFilterChange("priceRange", { min: 0, max: 1000 }),
      });

    return c;
  }, [selectedCategories, drawerFilters]);

  const dynamicTitle = useMemo(() => {
    const raw = q || city || province || attraction || "Zambia";
    const area = raw.charAt(0).toUpperCase() + raw.slice(1);
    return `Experiences & Tours in ${area}`;
  }, [q, city, province, attraction]);

  return (
    <div className="min-h-screen bg-[#faf8f4] font-sans">
      {/* SEARCH HEADER SECTION */}
      <div className="bg-white border-b border-neutral-100 py-3.5">
        <div className="max-w-[1400px] mx-auto px-3 md:px-6">
          {/* Search Bar — identical floating pill capsule to Home Page */}
          <div className="max-w-md sm:max-w-2xl lg:max-w-3xl mx-auto">
            <SearchBar
              activeCategory="experiences"
              initialDestination={whereInput}
              initialDates={dateRange}
              initialGuests={groupSizeInput}
              onChange={(st) => {
                setWhereInput(st.destination);
                setDateRange(st.dates);
                setGroupSizeInput(st.guests);
              }}
              onSearch={(term, dates, g) => {
                setWhereInput(term);
                setDateRange(dates);
                setGroupSizeInput(g);
                const params = new URLSearchParams(searchParams.toString());
                if (term) params.set("q", term);
                else params.delete("q");
                const dStr = serializeDates(dates);
                if (dStr) params.set("dates", dStr);
                else params.delete("dates");
                params.set("guests", String(g));
                router.replace(`/experiences?${params.toString()}`, { scroll: false });
              }}
            />
          </div>
        </div>
      </div>

      {/* STICKY FILTER BAR (Pinned Filters button + Scrolling Category pills) */}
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

            {/* Scrolling Category Pills */}
            <div
              className="flex-1 flex items-center gap-2.5 overflow-x-auto scrollbar-none pl-1 py-0.5"
              style={{ scrollbarWidth: "none" }}
            >
              {CATEGORY_PILLS.map((item) => {
                const active = selectedCategories.includes(item.cat);
                return (
                  <button
                    key={item.cat}
                    onClick={() => toggleCategory(item.cat)}
                    className={cn(
                      "flex-none whitespace-nowrap px-5 py-2 rounded-full border text-sm transition-all duration-150 active:scale-95 select-none font-medium cursor-pointer",
                      active
                        ? "bg-purple text-white border-purple shadow-xs"
                        : "bg-white border-neutral-200 text-neutral-600 hover:border-purple/50 hover:text-purple hover:bg-purple/[0.03]",
                    )}
                  >
                    {item.label}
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
              Experiences across Zambia
            </h1>
            <p className="mt-0.5 text-sm text-on-surface-variant">
              Showing{" "}
              <span className="font-medium text-on-surface">{filteredExperiences.length}</span> experiences · All prices
              in ZMW
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="experiences-sort" className="text-label-sm font-medium text-on-surface-variant">
              Sort by
            </label>
            <div className="relative">
              <select
                id="experiences-sort"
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
        ) : filteredExperiences.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface-low px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-tint text-on-purple-tint">
              <Compass className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-title-lg font-semibold text-on-surface">No experiences found</h2>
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
              {visibleExperiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} />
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
                      <span>Loading more experiences from database...</span>
                    </>
                  ) : (
                    <>
                      <span>Load More Experiences</span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-tint text-on-purple-tint text-label-sm font-medium">
                        +{Math.min(PAGE_SIZE, remainingCount)}
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-low border border-outline-variant text-label-md text-on-surface-variant font-medium">
                  <CheckCircle2 className="h-4 w-4 text-purple shrink-0" />
                  <span>No more experiences to load — You&apos;ve reached the end of the results</span>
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
                Show {filteredExperiences.length} experiences
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
