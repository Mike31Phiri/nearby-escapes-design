/**
 * stays.ts — Stays API service
 *
 * Host writes go through the unified listing create route (POST /listings)
 * and the unit routes under the owning property:
 *   POST   /listings                    → create a listing with its stay units
 *   PATCH  /listings/:id/stays/:stayId  → update one stay unit
 *   DELETE /listings/:id                → soft-delete the listing
 *
 * All prices are integers in Ngwee (ZMW × 100). Never float.
 */

import apiClient from "./client";
import type { StayListing } from "@/types/listing";

export interface StaySearchQuery {
  province?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  category?: string;
  /** Minimum nightly rate in Ngwee (integer) */
  minRateNgwee?: number;
  /** Maximum nightly rate in Ngwee (integer) */
  maxRateNgwee?: number;
  page?: number;
  limit?: number;
}

export interface StaySearchResult {
  data: StayListing[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateStayRoomType {
  id: string;
  name: string;
  /** How many identical units of this room type exist */
  count: number;
  maxGuests: number;
  bedrooms: number;
  beds: { type: string; count: number }[];
  /** Nightly rate per unit in Ngwee (integer). Never float. */
  pricePerNightNgwee: number;
}

export interface CreateStayPayload {
  title: string;
  description: string;
  propertyType: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  images: string[];
  location: {
    address: string;
    city: string;
    province: string;
    latitude: number;
    longitude: number;
  };
  /** Base nightly rate in Ngwee (integer). Never float. */
  baseRateNgwee: number;
  cancellationPolicy: string;
  /** Room types + inventory captured by the host. */
  roomTypes: CreateStayRoomType[];
  /** Free-text policies the host wants to put across. */
  customPolicies?: string;
  /** Host-written cancellation policy (overrides dropdown when set). */
  customCancellationPolicy?: string;
}

const CANCELLATION_POLICIES = ["flexible", "moderate", "strict"] as const;
type CancellationPolicy = (typeof CANCELLATION_POLICIES)[number];

function toCancellationPolicy(value?: string): CancellationPolicy {
  const key = (value || "").toLowerCase();
  return CANCELLATION_POLICIES.find((policy) => key.includes(policy)) ?? "moderate";
}

/** Search / list stays with optional filters. */
export const searchStays = async (query: StaySearchQuery): Promise<StaySearchResult> => {
  const params: Record<string, unknown> = { type: "stay" };
  if (query.province) params.province = query.province;
  if (query.checkIn) params.checkIn = query.checkIn;
  if (query.checkOut) params.checkOut = query.checkOut;
  if (query.guests !== undefined) params.guests = query.guests;
  if (query.category) params.category = query.category;
  if (query.minRateNgwee !== undefined) params.minPriceNgwee = query.minRateNgwee;
  if (query.maxRateNgwee !== undefined) params.maxPriceNgwee = query.maxRateNgwee;
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  const { data } = await apiClient.get<StaySearchResult>("/listings", { params });
  return data;
};

/** Fetch a single stay listing by ID or slug. */
export const getStay = async (idOrSlug: string): Promise<StayListing> => {
  const { data } = await apiClient.get<StayListing>(`/listings/${idOrSlug}`);
  return data;
};

/** Create a stay listing with its room units through the unified listing route. */
export const createStay = async (payload: CreateStayPayload): Promise<StayListing> => {
  const roomTypes = payload.roomTypes || [];
  const dto = {
    vertical: "stay",
    title: payload.title,
    description: payload.description,
    city: payload.location.city,
    province: payload.location.province,
    address: payload.location.address,
    latitude: payload.location.latitude,
    longitude: payload.location.longitude,
    pricePerUnitNgwee: payload.baseRateNgwee,
    currency: "ZMW",
    images: payload.images,
    amenities: payload.amenities,
    houseRules: payload.customPolicies ? [payload.customPolicies] : [],
    cancellationPolicy: toCancellationPolicy(
      payload.customCancellationPolicy || payload.cancellationPolicy,
    ),
    inventoryCount: Math.max(
      roomTypes.reduce((sum, room) => sum + (room.count || 1), 0),
      1,
    ),
    stayDetails: {
      propertyType: payload.propertyType,
      bedrooms: payload.bedrooms,
      beds: payload.bedrooms,
      baths: payload.bathrooms,
      maxGuests: payload.maxGuests,
      units: roomTypes.map((room) => ({
        name: room.name,
        type: room.name,
        maxGuests: Math.max(room.maxGuests || 1, 1),
      })),
    },
  };

  const { data } = await apiClient.post<StayListing>("/listings", dto);
  return data;
};

/** Update one stay unit under its owning property. */
export const updateStay = async (
  propertyId: string,
  stayId: string,
  payload: Partial<CreateStayPayload>,
): Promise<StayListing> => {
  const dto: Record<string, unknown> = {};
  if (payload.title !== undefined) dto.name = payload.title;
  if (payload.description !== undefined) dto.description = payload.description;
  if (payload.baseRateNgwee !== undefined) dto.rate = payload.baseRateNgwee;
  const { data } = await apiClient.patch<StayListing>(
    `/listings/${propertyId}/stays/${stayId}`,
    dto,
  );
  return data;
};

/** Delete / deactivate a stay listing (host only). */
export const deleteStay = async (id: string): Promise<{ success: boolean }> => {
  await apiClient.delete(`/listings/${id}`);
  return { success: true };
};
