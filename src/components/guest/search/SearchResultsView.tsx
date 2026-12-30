"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BedDouble,
  Building2,
  Bus,
  Calendar,
  Car,
  ChevronDown,
  Compass,
  Fish,
  Footprints,
  Heart,
  Home,
  KeyRound,
  Leaf,
  Package as PackageIcon,
  PawPrint,
  PlaneLanding,
  Sailboat,
  Search,
  SearchX,
  Ship,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tent,
  Trees,
  Users,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchExperiences,
  fetchStays,
  fetchTransports,
  fetchTransportTypes,
  type TransportTypeOption,
} from "@/lib/api/discovery";
import { fetchPackages } from "@/lib/api/discovery-packages";
import {
  mockExperiences,
  mockPackages,
  mockStays,
  mockTransport,
} from "@/lib/mock-data";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@/lib/utils";
import type { ResolvedLocation } from "@/lib/utils/locationSlug";

export type SearchCategory = "stays" | "escapes" | "transport" | "packages";

type SortOption = "recommended" | "price-asc" | "price-desc" | "rating";

interface SubfilterConfig {
  id: string;
  label: string;
  icon: LucideIcon;
  keywords: string[];
}

interface CategoryConfig {
  label: string;
  countLabel: string;
  heading: string;
  route: string;
  icon: LucideIcon;
  subfilters: SubfilterConfig[];
}

interface SearchResultItem {
  id: string;
  href: string;
  category: SearchCategory;
  wishlistType: "stay" | "experience" | "transport" | "package";
  title: string;
  location: string;
  price: number;
  unit: string;
  rating: number;
  reviews?: number;
  instant: boolean;
  freeCancel: boolean;
  image: string;
  tag: string;
  searchText: string;
}

const DATE_OPTIONS = [
  { value: "flexible", label: "Any weekend" },
  { value: "2026-12-27,2026-12-29", label: "Dec 27 – Dec 29, 2026" },
  { value: "2027-01-02,2027-01-05", label: "Jan 2 – Jan 5, 2027" },
  { value: "2027-01-10,2027-01-12", label: "Jan 10 – Jan 12, 2027" },
];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

const CATEGORY_ORDER: SearchCategory[] = [
  "escapes",
  "stays",
  "transport",
  "packages",
];

const CATEGORY_CONFIG: Record<SearchCategory, CategoryConfig> = {
  stays: {
    label: "Stays",
    countLabel: "stays",
    heading: "Stays across Zambia",
    route: "/stays",
    icon: BedDouble,
    subfilters: [
      {
        id: "apartments",
        label: "Apartments",
        icon: Building2,
        keywords: ["apartment", "loft", "studio", "flat", "residence"],
      },
      {
        id: "chalets",
        label: "River Chalets",
        icon: Home,
        keywords: ["chalet", "river", "kafue", "zambezi", "bank"],
      },
      {
        id: "lodges",
        label: "Safari Lodges",
        icon: Trees,
        keywords: ["lodge", "safari", "bush", "park", "luangwa"],
      },
      {
        id: "tented",
        label: "Tented Camps",
        icon: Tent,
        keywords: ["camp", "tented", "bush camp", "wetlands", "glamping"],
      },
      {
        id: "villas",
        label: "Lakeshore Villas",
        icon: Waves,
        keywords: ["villa", "lake", "kariba", "resort", "shore", "siavonga"],
      },
      {
        id: "eco",
        label: "Eco Cabins",
        icon: Leaf,
        keywords: ["eco", "cabin", "farm", "green", "retreat", "nature"],
      },
      {
        id: "suites",
        label: "Boutique Suites",
        icon: Sparkles,
        keywords: ["boutique", "suite", "hotel", "executive", "city", "lusaka"],
      },
    ],
  },
  escapes: {
    label: "Escapes",
    countLabel: "escapes",
    heading: "Escapes",
    route: "/experiences",
    icon: Compass,
    subfilters: [
      {
        id: "canoe",
        label: "Canoe & River",
        icon: Waves,
        keywords: ["canoe", "kayak", "rafting", "river", "zambezi", "water", "snorkel"],
      },
      {
        id: "sunset",
        label: "Sunset Cruises",
        icon: Sailboat,
        keywords: ["sunset", "cruise", "boat", "sundowner", "lake", "kariba"],
      },
      {
        id: "walks",
        label: "Guided Walks",
        icon: Footprints,
        keywords: ["walk", "hike", "trek", "falls", "rainforest", "guided"],
      },
      {
        id: "cultural",
        label: "Cultural Villages",
        icon: Users,
        keywords: ["cultural", "village", "art", "food", "market", "heritage", "mining", "farm"],
      },
      {
        id: "fishing",
        label: "Fishing Charters",
        icon: Fish,
        keywords: ["fish", "charter", "tiger", "angling", "boat", "lake"],
      },
      {
        id: "wildlife",
        label: "Wildlife Trails",
        icon: PawPrint,
        keywords: ["wildlife", "safari", "game drive", "luangwa", "kafue", "helicopter"],
      },
    ],
  },
  transport: {
    label: "Transport",
    countLabel: "transport",
    heading: "4×4 & Safari Transport",
    route: "/transport",
    icon: Car,
    subfilters: [
      {
        id: "cruisers",
        label: "4×4 Cruisers",
        icon: Car,
        keywords: ["4x4", "4×4", "cruiser", "safari", "land", "rental"],
      },
      {
        id: "airport",
        label: "Airport Transfers",
        icon: PlaneLanding,
        keywords: ["airport", "transfer", "pickup", "suv", "private", "lvi", "lun"],
      },
      {
        id: "boats",
        label: "River Boats",
        icon: Ship,
        keywords: ["boat", "river", "speedboat", "ferry", "water", "chirundu"],
      },
      {
        id: "shuttles",
        label: "Intercity Shuttles",
        icon: Bus,
        keywords: ["bus", "shuttle", "express", "coach", "lines", "power tools", "lusaka"],
      },
      {
        id: "selfdrive",
        label: "Self-Drive 4×4",
        icon: KeyRound,
        keywords: ["self-drive", "self drive", "rental", "flexible", "4x4", "4×4"],
      },
    ],
  },
  packages: {
    label: "Packages",
    countLabel: "packages",
    heading: "Curated Package Escapes",
    route: "/packages",
    icon: PackageIcon,
    subfilters: [
      {
        id: "weekend",
        label: "Weekend Getaways",
        icon: Calendar,
        keywords: ["weekend", "2 days", "3 days", "falls", "livingstone"],
      },
      {
        id: "safari",
        label: "Safari + Stay",
        icon: Compass,
        keywords: ["safari", "luangwa", "kafue", "park", "4x4", "game"],
      },
      {
        id: "river",
        label: "River & Cruise",
        icon: Sailboat,
        keywords: ["river", "cruise", "lake", "kariba", "canoe", "zambezi"],
      },
      {
        id: "private",
        label: "Private Luxury",
        icon: Sparkles,
        keywords: ["luxury", "private", "exclusive", "5 days", "4 nights"],
      },
      {
        id: "family",
        label: "Family Bundles",
        icon: Users,
        keywords: ["family", "relaxation", "bundle", "weekend", "falls"],
      },
    ],
  },
};

function formatExperienceTag(category: string): string {
  switch (category) {
    case "wildlife":
      return "Wildlife Trail";
    case "water":
      return "River & Water";
    case "adventure":
      return "Adventure";
    case "cultural":
      return "Cultural";
    case "farm":
      return "Farm Visit";
    case "industrial":
      return "Heritage Tour";
    default:
      return "Escape";
  }
}

function formatTransportTag(item: {
  operator: string;
  rateUnit?: "trip" | "day";
  kind?: "private" | "shared";
}): string {
  const lower = item.operator.toLowerCase();
  if (lower.includes("4x4") || lower.includes("safari") || item.rateUnit === "day") {
    return "4×4 Cruiser";
  }
  if (lower.includes("boat") || lower.includes("ferry")) return "River Boat";
  if (item.kind === "private" || lower.includes("transfer")) {
    return "Private Transfer";
  }
  return "Intercity Shuttle";
}

function hasTextMatch(haystack: string, keywords: string[]): boolean {
  const lower = haystack.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

function hashFlag(id: string, mod: number): boolean {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) {
    sum += id.charCodeAt(i);
  }
  return sum % mod !== 0;
}

interface SearchResultsViewProps {
  category: SearchCategory;
  location?: ResolvedLocation;
}

export function SearchResultsView({
  category,
  location,
}: SearchResultsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cfg = CATEGORY_CONFIG[category];
  const CategoryIcon = cfg.icon;

  const qParam =
    searchParams.get("q") ||
    searchParams.get("to") ||
    searchParams.get("city") ||
    searchParams.get("province") ||
    searchParams.get("attraction") ||
    "";
  const fromParam = searchParams.get("from") || "";
  const datesParam = searchParams.get("dates") || "";
  const subParam =
    searchParams.get("sub") ||
    searchParams.get("type") ||
    searchParams.get("cat") ||
    searchParams.get("category") ||
    "";

  const initialLocationText =
    qParam ||
    fromParam ||
    location?.city?.name ||
    location?.province?.name ||
    "";

  const [whereQuery, setWhereQuery] = useState(initialLocationText);
  const [selectedDates, setSelectedDates] = useState(
    DATE_OPTIONS.some((d) => d.value === datesParam)
      ? datesParam
      : ISO_DATE.test(datesParam)
        ? datesParam
        : "flexible",
  );
  const dateOptions = useMemo(() => {
    if (!datesParam || DATE_OPTIONS.some((d) => d.value === datesParam)) {
      return DATE_OPTIONS;
    }
    return [
      ...DATE_OPTIONS,
      { value: datesParam, label: datesParam.replace(",", " – ") },
    ];
  }, [datesParam]);
  const [activeSubfilter, setActiveSubfilter] = useState<string | null>(() => {
    if (!subParam) return null;
    const lower = subParam.toLowerCase();
    const matched = cfg.subfilters.find(
      (s) => s.id === lower || s.label.toLowerCase().includes(lower),
    );
    return matched ? matched.id : null;
  });
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  // Applied modal filters (sent to the search endpoint)
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minPrice, setMinPrice] = useState(0);
  const [guests, setGuests] = useState(0);
  const [roomType, setRoomType] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [transportType, setTransportType] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [onlyFreeCancel, setOnlyFreeCancel] = useState(false);
  const [onlyInstant, setOnlyInstant] = useState(false);

  // Draft modal filters (committed on "Show results")
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftSubfilter, setDraftSubfilter] = useState<string | null>(null);
  const [draftMaxPrice, setDraftMaxPrice] = useState(10000);
  const [draftMinPrice, setDraftMinPrice] = useState(0);
  const [draftGuests, setDraftGuests] = useState(0);
  const [draftRoomType, setDraftRoomType] = useState("");
  const [draftOrigin, setDraftOrigin] = useState("");
  const [draftDestination, setDraftDestination] = useState("");
  const [draftTransportType, setDraftTransportType] = useState("");
  const [draftVehicleType, setDraftVehicleType] = useState("");
  const [draftFreeCancel, setDraftFreeCancel] = useState(false);
  const [draftInstant, setDraftInstant] = useState(false);

  // Transport types for the transport filter dropdowns
  const [transportTypes, setTransportTypes] = useState<TransportTypeOption[]>([]);
  useEffect(() => {
    if (category !== "transport") return;
    let active = true;
    fetchTransportTypes().then((list) => {
      if (active) setTransportTypes(list);
    });
    return () => {
      active = false;
    };
  }, [category]);
  const vehicleOptions = useMemo(() => {
    const types = draftTransportType
      ? transportTypes.filter((t) => t.id === draftTransportType)
      : transportTypes;
    return types.flatMap((t) =>
      t.vehicleTypes.map((v) => ({ id: v.id, name: v.name, type: t.name })),
    );
  }, [transportTypes, draftTransportType]);

  // Dropdown state & refs
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const catDropdownRef = useRef<HTMLDivElement>(null);

  // Data loading
  const [items, setItems] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Wishlist (hydration-safe)
  const [mounted, setMounted] = useState(false);
  const isSaved = useWishlistStore((s) => s.isSaved);
  const toggleItem = useWishlistStore((s) => s.toggleItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setWhereQuery(
      qParam ||
        fromParam ||
        location?.city?.name ||
        location?.province?.name ||
        "",
    );
  }, [qParam, fromParam, location]);

  useEffect(() => {
    if (!datesParam) return;
    if (ISO_DATE.test(datesParam)) {
      setSelectedDates(datesParam);
    } else if (DATE_OPTIONS.some((d) => d.value === datesParam)) {
      setSelectedDates(datesParam);
    }
  }, [datesParam]);

  useEffect(() => {
    if (!subParam) return;
    const lower = subParam.toLowerCase();
    const matched = cfg.subfilters.find(
      (s) => s.id === lower || s.label.toLowerCase().includes(lower),
    );
    setActiveSubfilter(matched ? matched.id : null);
  }, [subParam, cfg.subfilters]);

  // Close dropdown / modal on outside click or Escape
  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(event.target as Node)
      ) {
        setCatMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCatMenuOpen(false);
        setFiltersOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Load live search results with clean fallback to mock data.
  // The search endpoint takes the home page search (q, dates) and filters.
  useEffect(() => {
    let active = true;
    setIsLoading(true);

    const serverDates = ISO_DATE.test(datesParam) ? datesParam : undefined;
    const serverQuery = {
      q: qParam || undefined,
      city: qParam ? undefined : location?.city?.name,
      dates: serverDates,
      minPrice: minPrice > 0 ? minPrice : undefined,
      maxPrice: maxPrice < 10000 ? maxPrice : undefined,
      guests: guests > 0 ? guests : undefined,
      roomType: category === "stays" && roomType ? roomType : undefined,
      origin: category === "transport" && origin ? origin : undefined,
      destination:
        category === "transport" && destination ? destination : undefined,
      transportType:
        category === "transport" && transportType ? transportType : undefined,
      vehicleType:
        category === "transport" && vehicleType ? vehicleType : undefined,
      limit: 50,
    };
    const hasServerFilter = Boolean(
      serverQuery.q ||
        serverQuery.city ||
        serverDates ||
        serverQuery.minPrice ||
        serverQuery.maxPrice ||
        serverQuery.guests ||
        serverQuery.roomType ||
        serverQuery.origin ||
        serverQuery.destination ||
        serverQuery.transportType ||
        serverQuery.vehicleType,
    );

    async function load() {
      let normalized: SearchResultItem[] = [];

      if (category === "stays") {
        const live = await fetchStays(serverQuery);
        const source = live.length > 0 || hasServerFilter ? live : mockStays;
        normalized = source.map((s) => ({
          id: s.id,
          href: `/listings/stays/${s.id}`,
          category: "stays",
          wishlistType: "stay",
          title: s.name,
          location: s.location,
          price: s.price,
          unit: "night",
          rating: s.rating > 0 ? s.rating : 4.8,
          reviews: s.reviews,
          instant: hashFlag(s.id, 4),
          freeCancel: hashFlag(s.id, 5),
          image: s.image,
          tag: s.type || "Stay",
          searchText: `${s.name} ${s.location} ${s.type} ${s.description || ""} ${s.amenities.join(" ")}`,
        }));
      } else if (category === "escapes") {
        const live = await fetchExperiences(serverQuery);
        const source = live.length > 0 || hasServerFilter ? live : mockExperiences;
        normalized = source.map((e) => ({
          id: e.id,
          href: `/listings/experiences/${e.id}`,
          category: "escapes",
          wishlistType: "experience",
          title: e.name,
          location: e.location,
          price: e.price,
          unit: "person",
          rating: e.rating > 0 ? e.rating : 4.8,
          reviews: e.reviews,
          instant: hashFlag(e.id, 4),
          freeCancel: true,
          image: e.image,
          tag: formatExperienceTag(e.category),
          searchText: `${e.name} ${e.location} ${e.category} ${e.duration || ""} ${e.description || ""}`,
        }));
      } else if (category === "transport") {
        const live = await fetchTransports(serverQuery);
        const source = live.length > 0 || hasServerFilter ? live : mockTransport;
        normalized = source.map((t) => ({
          id: t.id,
          href: `/listings/transport/${t.id}`,
          category: "transport",
          wishlistType: "transport",
          title: t.operator,
          location: `${t.from} → ${t.to}`,
          price: t.price,
          unit: t.rateUnit === "day" ? "day" : "trip",
          rating: 4.8,
          reviews: undefined,
          instant: hashFlag(t.id, 3),
          freeCancel: true,
          image: t.image,
          tag: formatTransportTag(t),
          searchText: `${t.operator} ${t.from} ${t.to} ${t.duration} ${t.departures} ${t.kind || ""}`,
        }));
      } else {
        const live = await fetchPackages(serverQuery);
        const source = live.length > 0 || hasServerFilter ? live : mockPackages;
        normalized = source.map((p) => ({
          id: p.id,
          href: `/listings/packages/${p.id}`,
          category: "packages",
          wishlistType: "package",
          title: p.name,
          location: `${p.location} · ${p.duration}`,
          price: p.price,
          unit: "person",
          rating: p.rating > 0 ? p.rating : 4.9,
          reviews: undefined,
          instant: true,
          freeCancel: true,
          image: p.image,
          tag: p.duration || "Package",
          searchText: `${p.name} ${p.location} ${p.duration}`,
        }));
      }

      if (active) {
        setItems(normalized);
        setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [
    category,
    qParam,
    datesParam,
    location,
    maxPrice,
    minPrice,
    guests,
    roomType,
    origin,
    destination,
    transportType,
    vehicleType,
  ]);

  const activeFilterCount =
    (activeSubfilter ? 1 : 0) +
    (maxPrice < 10000 ? 1 : 0) +
    (minPrice > 0 ? 1 : 0) +
    (guests > 0 ? 1 : 0) +
    (roomType ? 1 : 0) +
    (origin ? 1 : 0) +
    (destination ? 1 : 0) +
    (transportType ? 1 : 0) +
    (vehicleType ? 1 : 0) +
    (onlyFreeCancel ? 1 : 0) +
    (onlyInstant ? 1 : 0);

  const filteredItems = useMemo(() => {
    const query = whereQuery.trim().toLowerCase();
    const activeChip = activeSubfilter
      ? cfg.subfilters.find((s) => s.id === activeSubfilter)
      : undefined;

    const list = items.filter((item) => {
      if (activeChip && !hasTextMatch(item.searchText, activeChip.keywords)) {
        return false;
      }
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.location.toLowerCase().includes(query) &&
        !item.searchText.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (maxPrice < 10000 && item.price > maxPrice) return false;
      if (onlyFreeCancel && !item.freeCancel) return false;
      if (onlyInstant && !item.instant) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [
    items,
    whereQuery,
    activeSubfilter,
    cfg.subfilters,
    maxPrice,
    onlyFreeCancel,
    onlyInstant,
    sortBy,
  ]);

  const dynamicHeading = useMemo(() => {
    const rawPlace =
      whereQuery.trim() ||
      location?.city?.name ||
      location?.province?.name ||
      "";
    if (!rawPlace) {
      return `${cfg.label} across Zambia`;
    }
    const formattedPlace = rawPlace
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
    return `${cfg.label} across ${formattedPlace}`;
  }, [whereQuery, location, cfg.label]);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    const trimmed = whereQuery.trim();
    if (trimmed) params.set("q", trimmed);
    if (selectedDates && selectedDates !== "flexible") {
      params.set("dates", selectedDates);
    }
    const qs = params.toString();
    router.replace(qs ? `${cfg.route}?${qs}` : cfg.route, { scroll: false });
  }

  function handleSelectCategory(next: SearchCategory) {
    setCatMenuOpen(false);
    if (next === category) return;
    const params = new URLSearchParams();
    const trimmed = whereQuery.trim();
    if (trimmed) params.set("q", trimmed);
    if (selectedDates && selectedDates !== "flexible") {
      params.set("dates", selectedDates);
    }
    const qs = params.toString();
    const targetRoute = CATEGORY_CONFIG[next].route;
    router.push(qs ? `${targetRoute}?${qs}` : targetRoute);
  }

  function clearServerFilters() {
    setMaxPrice(10000);
    setMinPrice(0);
    setGuests(0);
    setRoomType("");
    setOrigin("");
    setDestination("");
    setTransportType("");
    setVehicleType("");
    setDraftMaxPrice(10000);
    setDraftMinPrice(0);
    setDraftGuests(0);
    setDraftRoomType("");
    setDraftOrigin("");
    setDraftDestination("");
    setDraftTransportType("");
    setDraftVehicleType("");
  }

  function handleOpenFilters() {
    setDraftSubfilter(activeSubfilter);
    setDraftMaxPrice(maxPrice);
    setDraftMinPrice(minPrice);
    setDraftGuests(guests);
    setDraftRoomType(roomType);
    setDraftOrigin(origin);
    setDraftDestination(destination);
    setDraftTransportType(transportType);
    setDraftVehicleType(vehicleType);
    setDraftFreeCancel(onlyFreeCancel);
    setDraftInstant(onlyInstant);
    setFiltersOpen(true);
  }

  function handleApplyFilters() {
    setActiveSubfilter(draftSubfilter);
    setMaxPrice(draftMaxPrice);
    setMinPrice(draftMinPrice);
    setGuests(draftGuests);
    setRoomType(draftRoomType.trim());
    setOrigin(draftOrigin.trim());
    setDestination(draftDestination.trim());
    setTransportType(draftTransportType);
    setVehicleType(draftVehicleType);
    setOnlyFreeCancel(draftFreeCancel);
    setOnlyInstant(draftInstant);
    setFiltersOpen(false);
  }

  function handleResetModalFilters() {
    setDraftSubfilter(null);
    setDraftFreeCancel(false);
    setDraftInstant(false);
    clearServerFilters();
    setActiveSubfilter(null);
    setOnlyFreeCancel(false);
    setOnlyInstant(false);
    setFiltersOpen(false);
  }

  function handleResetAllFilters() {
    setWhereQuery("");
    setActiveSubfilter(null);
    setDraftSubfilter(null);
    setOnlyFreeCancel(false);
    setOnlyInstant(false);
    setDraftFreeCancel(false);
    setDraftInstant(false);
    clearServerFilters();
    router.replace(cfg.route, { scroll: false });
  }

  async function handleToggleSave(
    item: SearchResultItem,
    e: React.MouseEvent<HTMLButtonElement>,
  ) {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved = await toggleItem({
        id: item.id,
        name: item.title,
        image: item.image,
        price: item.price,
        location: item.location,
        rating: item.rating,
        reviews: item.reviews,
        type: item.wishlistType,
      });
      toast.success(
        saved ? "Saved to your wishlist" : "Removed from wishlist",
      );
    } catch {
      toast.error("Could not update saved items. Please try again.");
    }
  }

  return (
    <div className="bg-surface text-on-surface/90 font-sans flex-1 flex flex-col">
      {/* Compact Search Bar strip */}
      <div className="bg-surface-low/70 border-b border-outline-variant">
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-full bg-surface border border-outline-variant shadow-sm p-1.5 flex items-center gap-2 md:gap-0 md:divide-x md:divide-outline-variant"
          >
            {/* Destination / Keyword */}
            <div className="flex-1 flex items-center gap-2.5 px-3 sm:px-3.5 py-1.5 min-w-0">
              <Search
                className="w-5 h-5 text-ne-primary shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col min-w-0 flex-1">
                <label
                  htmlFor="search-where"
                  className="hidden md:block text-label-sm font-medium text-on-surface-variant"
                >
                  Where
                </label>
                <input
                  id="search-where"
                  type="text"
                  value={whereQuery}
                  onChange={(e) => setWhereQuery(e.target.value)}
                  placeholder="Lusaka, Livingstone, Kafue, Lower Zambezi..."
                  className="w-full border-0 p-0 bg-transparent text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 truncate"
                />
              </div>
              {whereQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setWhereQuery("")}
                  aria-label="Clear search"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-outline hover:bg-surface-container hover:text-on-surface shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Dates (hidden on mobile for single inline pill) */}
            <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 md:w-56 shrink-0">
              <Calendar
                className="w-5 h-5 text-ne-primary shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col min-w-0 flex-1">
                <label
                  htmlFor="search-dates"
                  className="text-label-sm font-medium text-on-surface-variant"
                >
                  From – To
                </label>
                <select
                  id="search-dates"
                  value={selectedDates}
                  onChange={(e) => setSelectedDates(e.target.value)}
                  className="w-full border-0 p-0 bg-transparent text-body-sm text-on-surface focus:outline-none focus:ring-0 cursor-pointer"
                >
                  {dateOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search CTA */}
            <div className="md:pl-2 shrink-0">
              <button
                type="submit"
                className="rounded-full bg-ne-primary hover:bg-ne-primary-container text-ne-on-primary px-4 sm:px-6 py-2.5 text-label-md font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filter Bar: Pinned Far-Left Filters Button | Mobile: Category Pills | Desktop: Category Dropdown */}
      <div className="sticky top-[64px] z-20 bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-3 flex items-center gap-2 sm:gap-3">
          {/* Pinned Far-Left Filters Button (holds all filters) */}
          <button
            type="button"
            onClick={handleOpenFilters}
            className={cn(
              "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-label-md font-medium transition-colors cursor-pointer",
              activeFilterCount > 0
                ? "border-gold-border bg-gold-muted text-on-surface"
                : "border-outline-variant bg-surface text-on-surface hover:border-gold-border",
            )}
          >
            <SlidersHorizontal
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-ink shrink-0"
              aria-hidden="true"
            />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-gold text-black/85 text-[12px] font-semibold inline-flex items-center justify-center tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Vertical Divider */}
          <div
            className="w-px h-5 sm:h-6 bg-outline-variant shrink-0"
            aria-hidden="true"
          />

          {/* Mobile: Category Dropdown broken into scrollable pills */}
          <div className="flex-1 min-w-0 flex md:hidden items-center gap-1.5 overflow-x-auto scrollbar-hide py-0.5 scroll-smooth">
            {CATEGORY_ORDER.map((catKey) => {
              const option = CATEGORY_CONFIG[catKey];
              const OptionIcon = option.icon;
              const isActive = catKey === category;
              return (
                <button
                  key={catKey}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectCategory(catKey)}
                  className={cn(
                    "shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-ne-primary text-ne-on-primary font-semibold"
                      : "bg-surface-container text-on-surface hover:bg-surface-container-high",
                  )}
                >
                  <OptionIcon
                    className={cn(
                      "w-3.5 h-3.5 shrink-0",
                      isActive ? "text-gold" : "text-gold-ink",
                    )}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop: Compact Category Dropdown */}
          <div className="hidden md:block relative shrink-0" ref={catDropdownRef}>
            <button
              type="button"
              onClick={() => setCatMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={catMenuOpen}
              className="inline-flex items-center gap-2 rounded-full bg-purple-tint text-on-purple-tint border border-ne-primary/25 px-4 py-2 text-label-md font-medium hover:border-ne-primary transition-colors cursor-pointer"
            >
              <CategoryIcon
                className="w-4 h-4 text-ne-primary shrink-0"
                aria-hidden="true"
              />
              <span>{cfg.label}</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-150 shrink-0",
                  catMenuOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {catMenuOpen && (
              <div
                role="listbox"
                aria-label="Choose category"
                className="absolute left-0 md:left-1/2 md:-translate-x-1/2 top-12 z-40 w-48 rounded-2xl bg-surface border border-outline-variant shadow-floating p-1.5 flex flex-col gap-0.5"
              >
                {CATEGORY_ORDER.map((catKey) => {
                  const option = CATEGORY_CONFIG[catKey];
                  const OptionIcon = option.icon;
                  const isActive = catKey === category;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => handleSelectCategory(catKey)}
                      className={cn(
                        "flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-xl text-label-md font-medium transition-colors cursor-pointer",
                        isActive
                          ? "bg-purple-subtle text-on-purple-subtle"
                          : "text-on-surface hover:bg-purple-subtle",
                      )}
                    >
                      <OptionIcon
                        className="w-4 h-4 text-gold-ink shrink-0"
                        aria-hidden="true"
                      />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Results Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col gap-5 sm:gap-6">
        {/* Results Meta & Sort Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-[22px] sm:text-[28px] font-medium text-on-surface/90 tracking-tight leading-snug">
              {dynamicHeading}
            </h1>
            <p className="text-[13px] sm:text-[14px] font-normal text-on-surface/60">
              Showing{" "}
              <span className="font-semibold text-on-surface/85 tabular-nums">
                {isLoading ? "…" : filteredItems.length}
              </span>{" "}
              {cfg.countLabel}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label
              htmlFor="sort-select"
              className="text-label-sm font-medium text-on-surface-variant"
            >
              Sort by
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none rounded-full border border-outline-variant bg-surface pl-4 pr-9 py-2 text-label-md font-medium text-on-surface focus:border-ne-primary focus:outline-none focus:ring-0 cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-surface shadow-card overflow-hidden flex flex-col animate-pulse"
              >
                <div className="aspect-[16/10] bg-surface-container" />
                <div className="p-4 flex flex-col gap-3">
                  <div className="h-3.5 w-1/2 rounded-full bg-surface-container" />
                  <div className="h-5 w-4/5 rounded-full bg-surface-container" />
                  <div className="pt-1 flex items-center justify-between">
                    <div className="h-5 w-28 rounded-full bg-surface-container" />
                    <div className="h-5 w-20 rounded-full bg-surface-container" />
                  </div>
                </div>
              </div>
            ))}
          </section>
        ) : filteredItems.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl bg-surface-low p-10 text-center flex flex-col items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-gold-muted text-gold-ink inline-flex items-center justify-center">
              <SearchX className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 className="text-title-lg font-medium text-on-surface/90">
              No listings match these filters
            </h2>
            <p className="text-body-sm text-on-surface/60 max-w-md">
              Try switching your sub-category chip or clearing your price and
              destination filters.
            </p>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="rounded-full bg-ne-primary hover:bg-ne-primary-container text-ne-on-primary px-5 py-2 text-label-md font-medium transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          /* Results Grid */
          <section
            id="results-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredItems.map((item) => {
              const saved = mounted && isSaved(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="rounded-2xl bg-surface shadow-card hover:shadow-card-hover overflow-hidden transition-shadow flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-surface-container overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-surface/95 backdrop-blur-sm px-3 py-1 text-label-sm font-medium text-on-surface">
                      {item.tag}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleToggleSave(item, e)}
                      aria-label={
                        saved ? `Remove ${item.title} from saved` : `Save ${item.title}`
                      }
                      aria-pressed={saved}
                      className={cn(
                        "absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/95 backdrop-blur-sm inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer",
                        saved
                          ? "text-gold"
                          : "text-gold-ink hover:text-gold",
                      )}
                    >
                      <Heart
                        className={cn("w-4 h-4", saved && "fill-gold text-gold")}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] sm:text-[13px] font-normal text-on-surface-variant truncate">
                          {item.location}
                        </span>
                        <span className="text-[12px] sm:text-[13px] text-on-surface inline-flex items-center gap-1 shrink-0 tabular-nums">
                          <Star
                            className="w-3.5 h-3.5 text-gold fill-gold"
                            aria-hidden="true"
                          />
                          <span className="font-semibold">
                            {item.rating.toFixed(1)}
                          </span>
                          {typeof item.reviews === "number" && item.reviews > 0 && (
                            <span className="font-normal text-on-surface-variant">
                              ({item.reviews})
                            </span>
                          )}
                        </span>
                      </div>
                      <h2 className="text-[15px] sm:text-[16px] font-medium text-on-surface/90 leading-snug mt-0.5 line-clamp-1">
                        {item.title}
                      </h2>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[16px] sm:text-[17px] font-semibold text-on-surface/90 tabular-nums">
                          ZMW {item.price.toLocaleString()}
                        </span>
                        <span className="text-[12px] font-normal text-on-surface/60">
                          / {item.unit}
                        </span>
                      </div>
                      {item.instant ? (
                        <span className="rounded-full bg-gold text-black/85 px-3.5 py-1 text-[12px] font-semibold">
                          Book
                        </span>
                      ) : (
                        <span className="rounded-full bg-surface-container text-on-surface/85 border border-outline-variant px-3.5 py-1 text-[12px] font-medium">
                          View
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </main>

      {/* All Filters Modal */}
      {filtersOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFiltersOpen(false);
          }}
        >
          <div
            className="bg-surface rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-5 shadow-floating"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filters-modal-title"
          >
            <div className="flex items-center justify-between gap-3">
              <h3
                id="filters-modal-title"
                className="text-[18px] font-medium text-on-surface/90"
              >
                Filters
              </h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {/* Sub-filter / Type chips moved inside Filters */}
              <div className="flex flex-col gap-2.5">
                <span className="text-label-md font-medium text-on-surface">
                  {cfg.label} type
                </span>
                <div className="flex flex-wrap gap-2">
                  {cfg.subfilters.map((chip) => {
                    const ChipIcon = chip.icon;
                    const isSelected = draftSubfilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setDraftSubfilter((prev) =>
                            prev === chip.id ? null : chip.id,
                          )
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer",
                          isSelected
                            ? "bg-ne-primary text-ne-on-primary font-semibold"
                            : "bg-surface-container text-on-surface hover:bg-surface-container-high",
                        )}
                      >
                        <ChipIcon
                          className={cn(
                            "w-3.5 h-3.5 shrink-0",
                            isSelected ? "text-gold" : "text-gold-ink",
                          )}
                          aria-hidden="true"
                        />
                        <span>{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guests (all categories) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-guests"
                  className="text-label-md font-medium text-on-surface"
                >
                  Guests
                </label>
                <input
                  id="filter-guests"
                  type="number"
                  min={0}
                  step={1}
                  value={draftGuests}
                  onChange={(e) =>
                    setDraftGuests(Math.max(0, Number(e.target.value) || 0))
                  }
                  placeholder="Any number of guests"
                  className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none"
                />
                <span className="text-body-sm text-on-surface-variant">
                  Shows only listings that fit this many guests. 0 means any.
                </span>
              </div>

              {/* Room type (stays) */}
              {category === "stays" && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="filter-room-type"
                    className="text-label-md font-medium text-on-surface"
                  >
                    Room type
                  </label>
                  <input
                    id="filter-room-type"
                    type="text"
                    value={draftRoomType}
                    onChange={(e) => setDraftRoomType(e.target.value)}
                    placeholder="e.g. Chalet, Deluxe Room"
                    className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none"
                  />
                  <span className="text-body-sm text-on-surface-variant">
                    Matches a room type name in the stay.
                  </span>
                </div>
              )}

              {/* Route and types (transport) */}
              {category === "transport" && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="filter-transport-type"
                      className="text-label-md font-medium text-on-surface"
                    >
                      Transport type
                    </label>
                    <select
                      id="filter-transport-type"
                      value={draftTransportType}
                      onChange={(e) => {
                        setDraftTransportType(e.target.value);
                        setDraftVehicleType("");
                      }}
                      className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none cursor-pointer"
                    >
                      <option value="">Any transport type</option>
                      {transportTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-body-sm text-on-surface-variant">
                      Bus, shuttle or boat, as set on the transport.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="filter-vehicle-type"
                      className="text-label-md font-medium text-on-surface"
                    >
                      Vehicle type
                    </label>
                    <select
                      id="filter-vehicle-type"
                      value={draftVehicleType}
                      onChange={(e) => setDraftVehicleType(e.target.value)}
                      className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none cursor-pointer"
                    >
                      <option value="">Any vehicle type</option>
                      {vehicleOptions.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.type})
                        </option>
                      ))}
                    </select>
                    <span className="text-body-sm text-on-surface-variant">
                      The vehicle used for the trip.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="filter-origin"
                      className="text-label-md font-medium text-on-surface"
                    >
                      Origin
                    </label>
                    <input
                      id="filter-origin"
                      type="text"
                      value={draftOrigin}
                      onChange={(e) => setDraftOrigin(e.target.value)}
                      placeholder="e.g. Lusaka"
                      className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none"
                    />
                    <span className="text-body-sm text-on-surface-variant">
                      Matches the departure place name.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="filter-destination"
                      className="text-label-md font-medium text-on-surface"
                    >
                      Destination
                    </label>
                    <input
                      id="filter-destination"
                      type="text"
                      value={draftDestination}
                      onChange={(e) => setDraftDestination(e.target.value)}
                      placeholder="e.g. Livingstone"
                      className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none"
                    />
                    <span className="text-body-sm text-on-surface-variant">
                      Matches the arrival place name.
                    </span>
                  </div>
                </div>
              )}

              {/* Minimum price (all categories) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-min-price"
                  className="text-label-md font-medium text-on-surface"
                >
                  Min price (ZMW)
                </label>
                <input
                  id="filter-min-price"
                  type="number"
                  min={0}
                  step={100}
                  value={draftMinPrice}
                  onChange={(e) =>
                    setDraftMinPrice(Math.max(0, Number(e.target.value) || 0))
                  }
                  placeholder="Any"
                  className="rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-ne-primary focus:outline-none"
                />
                <span className="text-body-sm text-on-surface-variant">
                  Lowest nightly, trip or guest price. 0 means any.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-max-price"
                  className="text-label-md font-medium text-on-surface"
                >
                  Max price (ZMW):{" "}
                  <span className="text-gold-ink font-semibold tabular-nums">
                    {draftMaxPrice >= 10000
                      ? "Any"
                      : `ZMW ${draftMaxPrice.toLocaleString()}`}
                  </span>
                </label>
                <input
                  id="filter-max-price"
                  type="range"
                  min={1000}
                  max={10000}
                  step={500}
                  value={draftMaxPrice}
                  onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#f2ba0d] cursor-pointer"
                />
                <div className="flex justify-between text-body-sm text-outline tabular-nums">
                  <span>ZMW 1,000</span>
                  <span>ZMW 10,000+</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-low cursor-pointer">
                  <div>
                    <span className="text-label-md font-medium text-on-surface block">
                      Free cancellation
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      Flexible 48h or 7-day refund terms
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftFreeCancel}
                    onChange={(e) => setDraftFreeCancel(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#f2ba0d] cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-low cursor-pointer">
                  <div>
                    <span className="text-label-md font-medium text-on-surface block">
                      Instant book
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      Confirm immediately without host wait
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftInstant}
                    onChange={(e) => setDraftInstant(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#f2ba0d] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={handleResetModalFilters}
                className="text-label-md font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleApplyFilters}
                className="rounded-full bg-gold hover:bg-gold-hover text-black/85 px-6 py-2.5 text-label-md font-semibold transition-colors cursor-pointer"
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
