import apiClient from "./client";
import type { Package } from "@/types/entities";

/**
 * Packages — public read layer for the guest-facing design app.
 * Backend read routes are public:
 *   GET /api/packages            → list published packages
 *   GET /api/packages/:idOrSlug  → one published package with its inclusions
 */

export interface BackendPackageInclusion {
  id?: string;
  type?: "STAY" | "EXPERIENCE" | "TRANSPORT" | string;
  title?: string;
  details?: string | null;
  dayOffset?: number;
  nights?: number | null;
  units?: number;
  property?: {
    name?: string;
    location?: string;
    images?: Array<{ url: string } | string>;
  } | null;
}

export interface BackendPackage {
  id: string;
  slug?: string;
  title?: string;
  name?: string;
  description?: string;
  overview?: string | null;
  imageUrl?: string | null;
  images?: Array<{ url: string } | string>;
  pricePerGuest?: number;
  price?: number;
  currency?: string;
  rating?: number;
  reviewCount?: number;
  status?: string;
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

function packageGallery(item: BackendPackage): string[] {
  return (item.images || [])
    .map((img) => (typeof img === "string" ? img : img.url))
    .filter(Boolean);
}

function packageImage(item: BackendPackage): string {
  const gallery = packageGallery(item);
  const propertyImg = item.inclusions?.find((i) => i.property?.images?.length)?.property
    ?.images?.[0];
  const fromProperty =
    typeof propertyImg === "string" ? propertyImg : propertyImg?.url;
  return item.imageUrl || gallery[0] || fromProperty || PACKAGE_FALLBACK_IMAGE;
}

function packageDuration(item: BackendPackage): string {
  const inclusions = item.inclusions || [];
  if (inclusions.length === 0) return "Curated package";
  const maxDay = Math.max(...inclusions.map((i) => i.dayOffset ?? 0));
  const maxNights = Math.max(...inclusions.map((i) => i.nights ?? 0));
  const days = Math.max(maxDay + 1, inclusions.length);
  if (maxNights > 0) {
    return `${Math.max(days, maxNights + 1)} days / ${maxNights} nights`;
  }
  return inclusions.length > 1 ? `${inclusions.length} stops` : "Curated package";
}

function packageLocation(item: BackendPackage): string {
  const withLocation = item.inclusions?.find((i) => i.property?.location);
  return withLocation?.property?.location || "Zambia";
}

/** Map a backend package to the shape used by PackageCard. */
export function mapPackageToCard(item: BackendPackage): Package {
  return {
    id: item.id,
    name: item.title || item.name || "Curated Package",
    location: packageLocation(item),
    rating: Number(item.rating) || 5,
    // Backend prices are integer Ngwee (ZMW × 100); cards show whole Kwacha.
    price: Math.round(Number(item.pricePerGuest ?? item.price ?? 0) / 100),
    image: packageImage(item),
    duration: packageDuration(item),
  };
}

/** Map a backend package to the shape used by PackageDetailPage. */
export function mapPackageToDetail(item: BackendPackage): PackageDetail {
  const card = mapPackageToCard(item);
  const gallery = packageGallery(item);
  const inclusions = item.inclusions || [];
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

/** Public read: list published packages. */
export async function fetchPackages(query?: { limit?: number }): Promise<Package[]> {
  try {
    const res = await apiClient.get<BackendPackage[] | { data: BackendPackage[] }>(
      "/packages",
      { params: query?.limit ? { limit: query.limit } : undefined },
    );
    const items = Array.isArray(res.data) ? res.data : res.data?.data || [];
    return items
      .filter((p) => !p.status || p.status === "PUBLISHED")
      .map(mapPackageToCard);
  } catch (err) {
    console.error("fetchPackages API error:", err);
    return [];
  }
}

/** Public read: get one published package by id or slug. */
export async function fetchPackageById(
  idOrSlug: string,
): Promise<PackageDetail | null> {
  try {
    const res = await apiClient.get<BackendPackage>(`/packages/${idOrSlug}`);
    if (!res.data) return null;
    return mapPackageToDetail(res.data);
  } catch (err) {
    console.error(`fetchPackageById(${idOrSlug}) API error:`, err);
    return null;
  }
}
