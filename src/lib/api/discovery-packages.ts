import apiClient from "./client";
import type { Package } from "@/types/entities";

/**
 * Packages — public read layer for the guest-facing design app.
 * Backend read routes are public:
 *   GET /api/packages            → list published packages
 *   GET /api/packages/:idOrSlug  → one published package with its inclusions
 */

export interface BackendPackageProperty {
  id?: string;
  name?: string;
  description?: string | null;
  location?: string | null;
  type?: string;
  /** First property image, already picked by the backend. */
  coverImage?: string | null;
}

export interface BackendPackageUnit {
  id?: string;
  name?: string;
  description?: string | null;
  slot?: {
    id?: string;
    label?: string | null;
    startTime?: string;
    endTime?: string;
  };
}

export interface BackendPackageInclusion {
  id?: string;
  /** Lowercase inclusion type from the backend: "stay" | "experience" | "transport". */
  type?: "stay" | "experience" | "transport" | string;
  title?: string;
  details?: string | null;
  dayOffset?: number;
  nights?: number | null;
  units?: number;
  property?: BackendPackageProperty | null;
  unit?: BackendPackageUnit | null;
}

export interface BackendPackage {
  id: string;
  slug?: string;
  title?: string;
  name?: string;
  description?: string;
  overview?: string | null;
  imageUrl?: string | null;
  /** Package price per guest in Ngwee (ZMW × 100). */
  pricePerGuestNgwee?: number;
  currency?: string;
  rating?: number;
  publishedAt?: string | null;
  inclusions?: BackendPackageInclusion[];
}

export interface PackageDetail extends Package {
  description: string;
  overview?: string;
  highlights: string[];
  gallery: string[];
  inclusions: string[];
  exclusions: string[];
  meetingPoint: string;
  cancellationPolicy: string;
}

const PACKAGE_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80";

function inclusionCover(inclusion: BackendPackageInclusion): string | undefined {
  return inclusion.property?.coverImage || undefined;
}

function packageGallery(item: BackendPackage): string[] {
  const urls = [
    item.imageUrl,
    ...(item.inclusions || []).map(inclusionCover),
  ].filter(Boolean) as string[];
  return Array.from(new Set(urls));
}

function packageImage(item: BackendPackage): string {
  return packageGallery(item)[0] || PACKAGE_FALLBACK_IMAGE;
}

function packageLocation(item: BackendPackage): string {
  const withLocation = item.inclusions?.find((i) => i.property?.location);
  return withLocation?.property?.location || "Zambia";
}

function packageDuration(item: BackendPackage): string {
  const inclusions = item.inclusions || [];
  if (inclusions.length === 0) return "Curated package";
  const maxNights = Math.max(...inclusions.map((i) => i.nights ?? 0));
  const totalDays = Math.max(
    ...inclusions.map(
      (i) => (i.dayOffset ?? 0) + (i.nights && i.nights > 0 ? i.nights : 1),
    ),
    1,
  );
  if (maxNights > 0) return `${totalDays} days / ${maxNights} nights`;
  return totalDays > 1 ? `${totalDays} days` : "Curated package";
}

/** Map a backend package to the shape used by PackageCard. */
export function mapPackageToCard(item: BackendPackage): Package {
  const ngwee = Number(item.pricePerGuestNgwee ?? 0);
  return {
    id: item.id,
    name: item.title || item.name || "Curated Package",
    location: packageLocation(item),
    rating: Number(item.rating) || 5,
    // Backend prices are integer Ngwee (ZMW × 100); cards show whole Kwacha.
    price: ngwee > 0 ? Math.round(ngwee / 100) : 0,
    image: packageImage(item),
    duration: packageDuration(item),
  };
}

/** Map a backend package to the shape used by PackageDetailPage. */
export function mapPackageToDetail(item: BackendPackage): PackageDetail {
  const card = mapPackageToCard(item);
  const inclusions = item.inclusions || [];
  const gallery = packageGallery(item);
  return {
    ...card,
    description:
      item.description ||
      item.overview ||
      `A curated Nearby Escapes package in ${card.location}.`,
    overview: item.overview ?? undefined,
    highlights: inclusions.map((i) => i.title).filter(Boolean) as string[],
    gallery: gallery.length > 0 ? gallery : [card.image],
    inclusions: inclusions.map((i) => {
      const label = i.title || i.type || "Inclusion";
      const nights = i.nights ? ` (${i.nights} night${i.nights > 1 ? "s" : ""})` : "";
      return `${label}${nights}`;
    }),
    exclusions: [],
    meetingPoint: card.location,
    cancellationPolicy: "Flexible cancellation up to 48 hours before start.",
  };
}

/** Search published packages through the search endpoint. */
export async function fetchPackages(query?: {
  q?: string;
  city?: string;
  dates?: string;
  date?: string;
  guests?: number;
  /** Whole Kwacha. The API takes Ngwee, so the fetcher multiplies by 100. */
  minPrice?: number;
  /** Whole Kwacha. The API takes Ngwee, so the fetcher multiplies by 100. */
  maxPrice?: number;
  limit?: number;
}): Promise<Package[]> {
  try {
    // Text and category are required by the search endpoint.
    const params: Record<string, any> = { type: "PACKAGE", q: query?.q ?? "" };
    if (query?.city) params.city = query.city;
    if (query?.dates) params.dates = query.dates;
    if (query?.date) params.date = query.date;
    if (query?.guests) params.guests = query.guests;
    if (query?.minPrice) params.minPrice = Math.round(query.minPrice * 100);
    if (query?.maxPrice) params.maxPrice = Math.round(query.maxPrice * 100);

    const res = await apiClient.get<BackendPackage[] | { data?: BackendPackage[] }>(
      "/search",
      { params },
    );
    const items = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.data)
        ? res.data.data
        : [];
    const cards = items.map(mapPackageToCard);
    return query?.limit ? cards.slice(0, query.limit) : cards;
  } catch {
    return [];
  }
}

/** Public read: get one published package by id or slug. */
export async function fetchPackageById(
  idOrSlug: string,
): Promise<PackageDetail | null> {
  try {
    const res = await apiClient.get<BackendPackage>(`/packages/${idOrSlug}`);
    if (!res.data || typeof res.data !== "object" || !("id" in res.data)) return null;
    return mapPackageToDetail(res.data);
  } catch {
    return null;
  }
}
