/**
 * transport.ts — Transport API service
 *
 * Host writes go through the unified listing create route (POST /listings)
 * and the unit routes under the owning property:
 *   POST   /listings                              → create a listing with its transport unit
 *   PATCH  /listings/:id/transport/:transportId   → update one transport route
 *   DELETE /listings/:id                          → soft-delete the listing
 *
 * All prices are integers in Ngwee (ZMW × 100). Never float.
 */

import apiClient from "./client";
import type {
  TransportListing,
  TransportServiceType,
  Transmission,
  FuelType,
} from "@/types/listing";

export interface TransportSearchQuery {
  from?: string;
  to?: string;
  date?: string;
  seats?: number;
  serviceType?: TransportServiceType;
  page?: number;
  limit?: number;
}

export interface TransportSearchResult {
  data: TransportListing[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateTransportPayload {
  title: string;
  description: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  transmission: Transmission;
  fuelType: FuelType;
  passengerCapacity: number;
  serviceType: TransportServiceType;
  images: string[];
  location: {
    address: string;
    city: string;
    province: string;
    latitude: number;
    longitude: number;
  };
  /** Daily rate in Ngwee (integer). Never float. */
  dailyRateNgwee: number;
  /** Per-km rate in Ngwee (integer). Never float. */
  perKmRateNgwee: number;
}

function vehicleLabel(payload: Pick<CreateTransportPayload, "vehicleMake" | "vehicleModel">): string {
  return `${payload.vehicleMake || ""} ${payload.vehicleModel || ""}`.trim();
}

/** Search / list transport listings with optional filters. */
export const searchTransport = async (
  query: TransportSearchQuery,
): Promise<TransportSearchResult> => {
  const params: Record<string, unknown> = { type: "transport" };
  if (query.from) params.from = query.from;
  if (query.to) params.to = query.to;
  if (query.seats !== undefined) params.passengers = query.seats;
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  const { data } = await apiClient.get<TransportSearchResult>("/listings", { params });
  return data;
};

/** Fetch a single transport listing by ID or slug. */
export const getTransport = async (idOrSlug: string): Promise<TransportListing> => {
  const { data } = await apiClient.get<TransportListing>(`/listings/${idOrSlug}`);
  return data;
};

/** Create a transport listing through the unified listing route. */
export const createTransport = async (
  payload: CreateTransportPayload,
): Promise<TransportListing> => {
  const isSelfDrive = String(payload.serviceType || "").toLowerCase().includes("self");
  const dto = {
    vertical: "transport",
    title: payload.title || vehicleLabel(payload),
    description: payload.description,
    city: payload.location.city,
    province: payload.location.province,
    address: payload.location.address,
    latitude: payload.location.latitude,
    longitude: payload.location.longitude,
    pricePerUnitNgwee: payload.dailyRateNgwee || payload.perKmRateNgwee || 0,
    currency: "ZMW",
    images: payload.images,
    amenities: [],
    houseRules: [],
    cancellationPolicy: "moderate",
    transportDetails: {
      vehicleType: vehicleLabel(payload) || payload.serviceType,
      seatingCapacity: Math.max(payload.passengerCapacity || 1, 1),
      pickupLocation: payload.location.address,
      dropoffLocation: payload.location.address,
      includesDriver: !isSelfDrive,
    },
  };

  const { data } = await apiClient.post<TransportListing>("/listings", dto);
  return data;
};

/** Update one transport route under its owning property. */
export const updateTransport = async (
  propertyId: string,
  transportId: string,
  payload: Partial<CreateTransportPayload>,
): Promise<TransportListing> => {
  const dto: Record<string, unknown> = {};
  if (payload.title !== undefined) dto.name = payload.title;
  if (payload.description !== undefined) dto.description = payload.description;
  if (payload.dailyRateNgwee !== undefined) dto.rate = payload.dailyRateNgwee;
  const label = vehicleLabel({
    vehicleMake: payload.vehicleMake || "",
    vehicleModel: payload.vehicleModel || "",
  });
  if (label) dto.vehicleType = label;
  const { data } = await apiClient.patch<TransportListing>(
    `/listings/${propertyId}/transport/${transportId}`,
    dto,
  );
  return data;
};

/** Delete / deactivate a transport listing (host only). */
export const deleteTransport = async (id: string): Promise<{ success: boolean }> => {
  await apiClient.delete(`/listings/${id}`);
  return { success: true };
};
