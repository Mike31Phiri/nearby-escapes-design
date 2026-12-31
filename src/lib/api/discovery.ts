import apiClient from "./client";
import type {
  Stay,
  Transport,
  Experience,
  ExperienceCategory,
} from "@/types/entities";

export interface BackendListing {
  id: string;
  type: "stay" | "experience" | "transport" | "package";
  status: string;
  name: string;
  title?: string;
  description: string;
  location: string;
  city?: string;
  province?: string;
  /** Formatted stay section returned by the search endpoint. */
  stay?: {
    roomTypes?: Array<{ name?: string; maxGuests?: number; baseRate?: number }>;
    rateTypes?: Array<{ baseRate?: number }>;
  } | null;
  /** Formatted escape section returned by the search endpoint. */
  escape?: {
    slots?: Array<{ startTime?: string; endTime?: string; maxSpots?: number }>;
    rateTypes?: Array<{ baseRate?: number }>;
  } | null;
  /** Formatted transport section returned by the search endpoint. */
  transport?: {
    originName?: string;
    destinationName?: string;
    transportType?: { name?: string } | null;
    vehicleType?: { name?: string; seatCapacity?: number } | null;
    rateTypes?: Array<{ baseRate?: number }>;
  } | null;
  price: number;
  priceFormatted?: string;
  rating: number;
  reviewCount?: number;
  reviews?: number;
  thumbnailUrl?: string;
  featuredImage?: string;
  image?: string;
  images?: Array<{ url: string; sortOrder?: number } | string>;
  amenities?: Array<{ name: string; icon?: string | null } | string>;
  rules?: string[];
  hostId?: string;
  hostName?: string;
  hostAvatar?: string | null;
  host?: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    superhost?: boolean;
  };
  meetingPoint?: string | null;
  meetingPointAddress?: string | null;
  itinerary?: Array<{ time: string; title: string; description: string }>;
  slots?: Array<{ id: string; label: string; capacity?: number; timeSlot?: string }>;
  timeSlots?: string[];
  inclusions?: string[];
  whatsIncluded?: string[];
  whatsNotIncluded?: string[];
  exclusions?: string[];
  whatToBring?: string[];
  whatNotToBring?: string[];
  importantInformation?: string[];
  guidelines?: string[];
  notSuitableFor?: string[];
  stays?: Array<{
    id: string;
    name: string;
    description?: string;
    price: number;
    rate?: number;
    unitType?: string;
    bedrooms?: number;
    beds?: number;
    baths?: number;
    maxGuests?: number;
    checkInFrom?: string;
    checkInUntil?: string;
    checkOutBefore?: string;
    cancellationPolicy?: string;
    isActive?: boolean;
  }>;
  experiences?: Array<{
    id: string;
    name: string;
    description?: string;
    price: number;
    activityType?: string;
    experienceType?: string;
    duration?: string;
    maxParticipants?: number;
    difficultyLevel?: string;
    meetingPoint?: string;
    meetingPointAddress?: string;
    isActive?: boolean;
    slots?: Array<any>;
    itinerary?: Array<any>;
    inclusions?: string[];
    whatsIncluded?: string[];
    whatsNotIncluded?: string[];
    whatToBring?: string[];
  }>;
  transports?: Array<{
    id: string;
    name: string;
    description?: string;
    from?: string;
    to?: string;
    vehicleType?: string;
    rate?: number;
    rentalType?: string;
    routeType?: string;
    tripType?: string;
    departureTime?: string;
    returnTime?: string;
    capacity?: number;
    pricePerSeat?: number;
    priceFormatted?: string;
    schedule?: {
      duration?: string;
      rateUnit?: "trip" | "day";
      departures?: string;
      departureTime?: string;
      arrivalTime?: string;
    };
    isActive?: boolean;
  }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mapping helpers
// ─────────────────────────────────────────────────────────────────────────────

const FALLBACK_STAY_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80";
const FALLBACK_EXPERIENCE_IMAGE =
  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80";
const FALLBACK_TRANSPORT_IMAGE =
  "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&q=80";

/** Backend prices are integers in Ngwee (ZMW × 100). Cards show whole Kwacha. */
function toZmw(ngwee?: number | null): number {
  if (typeof ngwee !== "number" || !Number.isFinite(ngwee) || ngwee <= 0) return 0;
  return Math.round(ngwee / 100);
}

/** "STANDARD_ROOM" → "Standard Room" */
function enumLabel(value?: string | null): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function listingImages(item: BackendListing): string[] {
  return (item.images || [])
    .map((img) => (typeof img === "string" ? img : img?.url))
    .filter(Boolean) as string[];
}

function unitImages(unit?: { images?: Array<{ url: string } | string> }): string[] {
  return (unit?.images || [])
    .map((img) => (typeof img === "string" ? img : img?.url))
    .filter(Boolean) as string[];
}

function primaryImage(
  item: BackendListing,
  unitImg: string[],
  fallback: string,
): string {
  return (
    item.featuredImage ||
    item.thumbnailUrl ||
    item.image ||
    unitImages({ images: item.images as any })[0] ||
    unitImg[0] ||
    fallback
  );
}

function locationOf(item: BackendListing): string {
  if (item.location) return item.location;
  if (item.city && item.province) return `${item.city}, ${item.province}`;
  return item.city || item.province || "Zambia";
}

/** Backend ExperienceType → the UI's experience categories. */
const EXPERIENCE_TYPE_TO_CATEGORY: Record<string, ExperienceCategory> = {
  ENTERTAINMENT: "cultural",
  CULTURAL: "cultural",
  ADVENTURE: "adventure",
  NATURE: "wildlife",
  CULINARY: "cultural",
  WELLNESS: "general",
  SPORT: "water",
  EDUCATIONAL: "industrial",
  WILDLIFE: "wildlife",
  PHOTOGRAPHY: "adventure",
  OTHER: "general",
};

function experienceCategory(unit?: { experienceType?: string }): ExperienceCategory {
  const key = (unit?.experienceType || "").toUpperCase();
  return EXPERIENCE_TYPE_TO_CATEGORY[key] ?? "general";
}

/** A slot's start/end times read as the experience's duration ("10:00 – 13:00"). */
function slotDuration(unit?: {
  slots?: Array<{ startTime?: string; endTime?: string }>;
}): string | undefined {
  const slot = unit?.slots?.[0];
  if (!slot?.startTime || !slot.endTime) return undefined;
  return `${slot.startTime} – ${slot.endTime}`;
}

function slotGroupSize(unit?: {
  slots?: Array<{ maxCapacity?: number; maxSpots?: number }>;
}): string | undefined {
  const capacities = (unit?.slots || [])
    .map((slot) => slot.maxSpots ?? slot.maxCapacity)
    .filter((value): value is number => typeof value === "number" && value > 0);
  if (capacities.length === 0) return undefined;
  return `Up to ${Math.max(...capacities)} guests`;
}

/** Backend Transport rentalType → how the service is sold. */
function transportKind(unit?: {
  rentalType?: string;
  vehicleType?: string;
}): "private" | "shared" {
  const rental = (unit?.rentalType || "").toLowerCase();
  if (rental.includes("private") || rental.includes("charter")) return "private";
  if (rental.includes("seat")) return "shared";
  const vehicle = (unit?.vehicleType || "").toLowerCase();
  return /bus|minivan|shuttle|coach/.test(vehicle) ? "shared" : "private";
}

// ─────────────────────────────────────────────────────────────────────────────
// API mappers
// ─────────────────────────────────────────────────────────────────────────────

export function mapListingToStay(item: BackendListing): Stay {
  const staySub = (item.stay ?? item.stays?.[0]) as
    | (NonNullable<BackendListing["stays"]>[number] & {
        images?: Array<{ url: string } | string>;
        rate?: number;
        unitType?: string;
        roomTypes?: Array<{ name?: string; maxGuests?: number; baseRate?: number }>;
        slots?: Array<{ maxCapacity?: number; maxSpots?: number }>;
      })
    | undefined;
  const images = listingImages(item);
  const primaryImg = primaryImage(item, unitImages(staySub), FALLBACK_STAY_IMAGE);
  const amenities = (item.amenities || [])
    .map((a) => (typeof a === "string" ? a : a.name))
    .filter(Boolean);

  const roomTypes = item.stay?.roomTypes ?? item.stays ?? [];
  const guests = Math.max(
    ...(item.stay?.roomTypes || []).map((room) => room.maxGuests || 0),
    0,
  );
  const ngwee = staySub?.rate ?? item.price;

  return {
    id: item.id,
    name: item.name || item.title || "Stay in Zambia",
    location: locationOf(item),
    rating: Number(item.rating) || 0,
    reviews: Number(item.reviewCount ?? item.reviews) || 0,
    price: toZmw(ngwee),
    image: primaryImg,
    images: images.length > 0 ? images : [primaryImg],
    amenities: amenities.length > 0 ? amenities : ["WiFi", "Breakfast", "En-suite Bath"],
    type: enumLabel(staySub?.unitType) || item.stay?.roomTypes?.[0]?.name || "Stay",
    description: item.description || staySub?.description || "",
    beds: 1,
    baths: 1,
    guests: guests > 0 ? guests : 2,
    checkInRules: item.rules || ["Check-in from 14:00", "Check-out by 11:00"],
    checkOutRules: ["Please leave keys with reception"],
    roomTypes: roomTypes as any,
  };
}

export function mapListingToExperience(item: BackendListing): Experience {
  const expSub = (item.escape ?? item.experiences?.[0]) as
    | (NonNullable<BackendListing["experiences"]>[number] & {
        images?: Array<{ url: string } | string>;
        rate?: number;
        experienceType?: string;
        slots?: Array<{
          startTime?: string;
          endTime?: string;
          maxCapacity?: number;
          maxSpots?: number;
        }>;
      })
    | undefined;

  const images = listingImages(item);
  const primaryImg = primaryImage(item, unitImages(expSub), FALLBACK_EXPERIENCE_IMAGE);
  const ngwee = expSub?.rate ?? item.price;

  return {
    id: item.id,
    name: item.name || item.title || "Zambian Escape",
    location: locationOf(item),
    rating: Number(item.rating) || 0,
    reviews: Number(item.reviewCount ?? item.reviews) || 0,
    price: toZmw(ngwee),
    image: primaryImg,
    category: experienceCategory(expSub),
    duration: slotDuration(expSub) || "Half day",
    groupSize: slotGroupSize(expSub) || "Up to 8 guests",
    description: item.description || expSub?.description || "",
    meetingPoint:
      expSub?.meetingPoint || item.meetingPoint || item.meetingPointAddress || item.location,
    meetingPointAddress:
      expSub?.meetingPointAddress || item.meetingPointAddress || item.location,
    whatsIncluded: expSub?.whatsIncluded || item.whatsIncluded || item.inclusions || [],
    whatsNotIncluded: expSub?.whatsNotIncluded || item.whatsNotIncluded || item.exclusions || [],
    whatToBring: expSub?.whatToBring || item.whatToBring || [
      "Comfortable Walking Shoes",
      "Camera or Smartphone",
      "Sun Protection & Hat",
    ],
    whatNotToBring: item.whatNotToBring || ["Unauthorized Drones", "Pets"],
    itinerary: (expSub?.itinerary || item.itinerary || []) as any,
  };
}

export function mapListingToTransport(item: BackendListing): Transport {
  const transSub = (item.transport ?? item.transports?.[0]) as
    | (NonNullable<BackendListing["transports"]>[number] & {
        images?: Array<{ url: string } | string>;
        rate?: number;
        rentalType?: string;
        routeType?: string;
        tripType?: string;
        departureTime?: string;
        returnTime?: string;
        originName?: string;
        destinationName?: string;
        transportType?: { name?: string } | null;
        vehicleType?: string | { name?: string; seatCapacity?: number } | null;
        schedule?: {
          duration?: string;
          rateUnit?: "trip" | "day";
          departures?: string;
          departureTime?: string;
          arrivalTime?: string;
        };
      })
    | undefined;

  const primaryImg = primaryImage(item, unitImages(transSub), FALLBACK_TRANSPORT_IMAGE);
  const ngwee = transSub?.rate ?? item.price;
  const tripType = (transSub?.tripType || "").toUpperCase();
  const vehicleTypeValue = (transSub as any)?.vehicleType as
    | string
    | { name?: string }
    | null
    | undefined;
  const vehicleName =
    typeof vehicleTypeValue === "string"
      ? vehicleTypeValue
      : vehicleTypeValue?.name;

  return {
    id: item.id,
    from: transSub?.from || transSub?.originName || item.city || "Lusaka",
    to: transSub?.to || transSub?.destinationName || item.location || "Livingstone",
    operator:
      item.name ||
      item.title ||
      transSub?.transportType?.name ||
      vehicleName ||
      "Nearby Escapes Transport",
    duration:
      transSub?.schedule?.duration ||
      (tripType === "ROUND_TRIP" ? "Round trip" : "One way"),
    departures:
      transSub?.schedule?.departures || transSub?.departureTime || "Daily",
    price: toZmw(ngwee),
    image: primaryImg,
    departureTime: transSub?.schedule?.departureTime || transSub?.departureTime || "08:00",
    arrivalTime: transSub?.schedule?.arrivalTime || transSub?.returnTime || "14:00",
    rateUnit: transSub?.schedule?.rateUnit || (transSub?.rentalType?.toLowerCase().includes("day") ? "day" : "trip"),
    kind: transportKind(transSub),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// API Fetchers
// ─────────────────────────────────────────────────────────────────────────────

/** Fields shared by every category search route. */
interface BaseSearchQuery {
  q?: string;
  city?: string;
  dates?: string;
  date?: string;
  guests?: number;
  /** Whole Kwacha. The API takes Ngwee, so the fetcher multiplies by 100. */
  minPrice?: number;
  /** Whole Kwacha. The API takes Ngwee, so the fetcher multiplies by 100. */
  maxPrice?: number;
  partnerId?: string;
  limit?: number;
}

/** Stay search: room type only. No transport fields. */
export interface StaySearchQuery extends BaseSearchQuery {
  roomType?: string;
}

/** Escape search: common fields only. */
export type EscapeSearchQuery = BaseSearchQuery;

/** Transport search: route and vehicle fields only. No room type fields. */
export interface TransportSearchQuery extends BaseSearchQuery {
  to?: string;
  origin?: string;
  destination?: string;
  transportType?: string;
  vehicleType?: string;
}

/** Common fields only. Category fields are added by the category fetcher. */
function baseParams(query?: BaseSearchQuery): Record<string, any> {
  // Text is required by every category search endpoint.
  const params: Record<string, any> = { q: query?.q ?? "" };
  if (query?.city) params.city = query.city;
  if (query?.dates) params.dates = query.dates;
  if (query?.date) params.date = query.date;
  if (query?.guests) params.guests = query.guests;
  if (query?.minPrice) params.minPrice = Math.round(query.minPrice * 100);
  if (query?.maxPrice) params.maxPrice = Math.round(query.maxPrice * 100);
  if (query?.partnerId) params.partnerId = query.partnerId;
  return params;
}

/** Search runs on the category search routes, not /listings. */
async function searchListings(
  route: string,
  params: Record<string, any>,
  limit?: number,
): Promise<BackendListing[]> {
  try {
    const res = await apiClient.get<
      { data?: BackendListing[] } | BackendListing[]
    >(route, { params });
    const items = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.data)
        ? res.data.data
        : [];
    return limit ? items.slice(0, limit) : items;
  } catch {
    return [];
  }
}

export async function fetchStays(query?: StaySearchQuery): Promise<Stay[]> {
  const params = baseParams(query);
  if (query?.roomType) params.roomType = query.roomType;
  const items = await searchListings("/search/stays", params, query?.limit);
  return items.map(mapListingToStay);
}

export async function fetchStayById(id: string): Promise<Stay | null> {
  try {
    const res = await apiClient.get<BackendListing>(`/listings/${id}`);
    if (!res.data || typeof res.data !== "object" || !("id" in res.data)) return null;
    return mapListingToStay(res.data);
  } catch {
    return null;
  }
}

export async function fetchExperiences(
  query?: EscapeSearchQuery,
): Promise<Experience[]> {
  const items = await searchListings("/search/escapes", baseParams(query), query?.limit);
  return items.map(mapListingToExperience);
}

export async function fetchExperienceById(id: string): Promise<Experience | null> {
  try {
    const res = await apiClient.get<BackendListing>(`/listings/${id}`);
    if (!res.data || typeof res.data !== "object" || !("id" in res.data)) return null;
    return mapListingToExperience(res.data);
  } catch {
    return null;
  }
}

export async function fetchTransports(
  query?: TransportSearchQuery,
): Promise<Transport[]> {
  const params = baseParams(query);
  if (query?.to) params.to = query.to;
  if (query?.origin) params.origin = query.origin;
  if (query?.destination) params.destination = query.destination;
  if (query?.transportType) params.transportType = query.transportType;
  if (query?.vehicleType) params.vehicleType = query.vehicleType;
  const items = await searchListings("/search/transport", params, query?.limit);
  return items.map(mapListingToTransport);
}

export async function fetchTransportById(id: string): Promise<Transport | null> {
  try {
    const res = await apiClient.get<BackendListing>(`/listings/${id}`);
    if (!res.data || typeof res.data !== "object" || !("id" in res.data)) return null;
    return mapListingToTransport(res.data);
  } catch {
    return null;
  }
}

export async function fetchAllListings(): Promise<{
  stays: Stay[];
  experiences: Experience[];
  transports: Transport[];
}> {
  try {
    const [stays, experiences, transports] = await Promise.all([
      fetchStays({ limit: 50 }),
      fetchExperiences({ limit: 50 }),
      fetchTransports({ limit: 50 }),
    ]);
    return { stays, experiences, transports };
  } catch {
    return { stays: [], experiences: [], transports: [] };
  }
}
