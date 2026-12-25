/**
 * packages.ts — Packages API service
 *
 * Curated bundles of stay + experiences + optional transport, managed by admins.
 * All prices are integers in Ngwee (ZMW × 100). Never float.
 *
 * Backend routes:
 *   GET    /api/packages               → list published packages (public)
 *   GET    /api/packages/:idOrSlug     → one published package (public)
 *   POST   /api/packages               → create an unpublished package (admin)
 *   PATCH  /api/packages/:id           → edit an unpublished package (admin)
 *   POST   /api/packages/:id/publish   → publish (admin)
 *   POST   /api/packages/:id/unpublish → take off sale (admin)
 *   DELETE /api/packages/:id           → archive (admin)
 */

import apiClient from "./client";
import type { Package } from "@/types/listing";

export interface PackageSearchQuery {
  category?: string;
  guests?: number;
  startDate?: string;
  /** Maximum bundle price in Ngwee (integer) */
  maxPriceNgwee?: number;
  page?: number;
  limit?: number;
}

export interface PackageSearchResult {
  data: Package[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PackageInclusionInput {
  propertyId: string;
  type: "STAY" | "EXPERIENCE" | "TRANSPORT";
  stayId?: string;
  experienceId?: string;
  experienceSlotId?: string;
  transportId?: string;
  title: string;
  details?: string;
  dayOffset: number;
  nights?: number;
  units?: number;
  maxGuestsPerUnit?: number;
  /** Gross payout allocation per guest, in Ngwee. */
  hostPayoutPerGuestNgwee: number;
}

export interface CreatePackagePayload {
  title: string;
  description: string;
  overview?: string;
  imageUrl?: string;
  /** Package price per guest in Ngwee (integer). Never float. */
  pricePerGuestNgwee: number;
  currency?: string;
  inclusions: PackageInclusionInput[];
}

export type UpdatePackagePayload = Partial<CreatePackagePayload>;

/** Shape returned by the backend package routes (GET /packages). */
interface BackendPackage {
  id: string;
  slug?: string;
  title?: string;
  description?: string;
  overview?: string | null;
  imageUrl?: string | null;
  pricePerGuestNgwee?: number;
  publishedAt?: string | null;
  inclusions?: Array<{
    id?: string;
    type?: string;
    title?: string;
    property?: { id?: string; coverImage?: string | null } | null;
  }>;
}

function mapBackendPackage(item: BackendPackage): Package {
  const inclusions = item.inclusions || [];
  const propertyIdsOf = (type: string) =>
    inclusions
      .filter((i) => (i.type || "").toLowerCase() === type)
      .map((i) => i.property?.id)
      .filter(Boolean) as string[];
  const stamps = item.publishedAt || new Date().toISOString();

  return {
    id: item.id,
    title: item.title || "Curated Package",
    slug: item.slug || item.id,
    description: item.description || "",
    tagline: item.overview || "",
    category: "Curated",
    images: [item.imageUrl, ...inclusions.map((i) => i.property?.coverImage)].filter(
      Boolean,
    ) as string[],
    stayListingId: propertyIdsOf("stay")[0] || "",
    experienceListingIds: propertyIdsOf("experience"),
    transportListingId: propertyIdsOf("transport")[0] || undefined,
    totalPriceNgwee: Number(item.pricePerGuestNgwee ?? 0),
    highlights: inclusions.map((i) => i.title).filter(Boolean) as string[],
    status: "active",
    createdAt: stamps,
    updatedAt: stamps,
  };
}

/** List published packages with optional client-side filters. */
export const searchPackages = async (
  query: PackageSearchQuery = {},
): Promise<PackageSearchResult> => {
  const { data } = await apiClient.get<BackendPackage[] | { data?: BackendPackage[] }>(
    "/packages",
  );
  const items = (Array.isArray(data) ? data : data?.data || []).map(mapBackendPackage);

  const filtered =
    query.maxPriceNgwee !== undefined
      ? items.filter((p) => p.totalPriceNgwee <= query.maxPriceNgwee!)
      : items;

  const page = Math.max(1, query.page || 1);
  const limit = Math.max(1, query.limit || 20);
  const start = (page - 1) * limit;

  return {
    data: filtered.slice(start, start + limit),
    meta: {
      page,
      limit,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
    },
  };
};

/** Fetch a single published package by ID or slug. */
export const getPackage = async (idOrSlug: string): Promise<Package> => {
  const { data } = await apiClient.get<BackendPackage>(`/packages/${idOrSlug}`);
  return mapBackendPackage(data);
};

/** Create a new package (admin only). */
export const createPackage = async (payload: CreatePackagePayload): Promise<Package> => {
  const { data } = await apiClient.post<BackendPackage>("/packages", payload);
  return mapBackendPackage(data);
};

/** Update an unpublished package (admin only). */
export const updatePackage = async (
  id: string,
  payload: UpdatePackagePayload,
): Promise<Package> => {
  const { data } = await apiClient.patch<BackendPackage>(`/packages/${id}`, payload);
  return mapBackendPackage(data);
};

/** Publish a package (admin only). */
export const publishPackage = async (id: string): Promise<Package> => {
  const { data } = await apiClient.post<BackendPackage>(`/packages/${id}/publish`);
  return mapBackendPackage(data);
};

/** Take a package off sale (admin only). */
export const unpublishPackage = async (id: string): Promise<Package> => {
  const { data } = await apiClient.post<BackendPackage>(`/packages/${id}/unpublish`);
  return mapBackendPackage(data);
};

/** Delete / archive a package (admin only). */
export const deletePackage = async (id: string): Promise<{ success: boolean }> => {
  await apiClient.delete(`/packages/${id}`);
  return { success: true };
};
