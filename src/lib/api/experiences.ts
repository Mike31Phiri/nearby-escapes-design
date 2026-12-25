/**
 * experiences.ts — Experiences API service
 *
 * Host writes go through the unified listing create route (POST /listings)
 * and the unit routes under the owning property:
 *   POST   /listings                              → create a listing with its experience unit
 *   PATCH  /listings/:id/experiences/:experienceId → update one experience unit
 *   DELETE /listings/:id                          → soft-delete the listing
 *
 * All prices are integers in Ngwee (ZMW × 100). Never float.
 */

import apiClient from "./client";
import type { ExperienceListing, ExperienceDifficulty } from "@/types/listing";

export interface ExperienceSearchQuery {
  province?: string;
  date?: string;
  category?: string;
  groupSize?: number;
  /** Minimum per-adult price in Ngwee (integer) */
  minPriceNgwee?: number;
  /** Maximum per-adult price in Ngwee (integer) */
  maxPriceNgwee?: number;
  difficulty?: ExperienceDifficulty;
  page?: number;
  limit?: number;
}

export interface ExperienceSearchResult {
  data: ExperienceListing[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateExperiencePayload {
  title: string;
  description: string;
  category: string;
  durationHours: number;
  meetingPointAddress: string;
  meetingLatitude: number;
  meetingLongitude: number;
  difficulty: ExperienceDifficulty;
  minAge: number;
  maxGroupSize: number;
  minGroupSize: number;
  inclusions: string[];
  exclusions: string[];
  images: string[];
  /** Per-adult price in Ngwee (integer). Never float. */
  pricePerAdultNgwee: number;
  /** Per-child price in Ngwee (integer). Never float. */
  pricePerChildNgwee: number;
  location: {
    address: string;
    city: string;
    province: string;
    latitude: number;
    longitude: number;
  };
}

const EXPERIENCE_TYPES = [
  "ENTERTAINMENT",
  "CULTURAL",
  "ADVENTURE",
  "NATURE",
  "CULINARY",
  "WELLNESS",
  "SPORT",
  "EDUCATIONAL",
  "WILDLIFE",
  "PHOTOGRAPHY",
  "OTHER",
] as const;

const CATEGORY_ALIASES: Record<string, string> = {
  WATER: "SPORT",
  INDUSTRIAL: "OTHER",
  GENERAL: "OTHER",
};

function toExperienceType(category?: string): string {
  const key = (category || "").toUpperCase().replace(/[^A-Z]/g, "");
  const mapped = CATEGORY_ALIASES[key] || key;
  return (EXPERIENCE_TYPES as readonly string[]).includes(mapped) ? mapped : "OTHER";
}

function formatTime(totalMinutes: number): string {
  const minutes = Math.min(Math.max(totalMinutes, 0), 23 * 60 + 59);
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** Backend slots need start/end times, so read the duration as an 08:00 window. */
function slotWindow(durationHours?: number): { startTime: string; endTime: string } {
  const startMinutes = 8 * 60;
  const hours = Math.min(Math.max(durationHours || 2, 0.5), 15);
  return {
    startTime: formatTime(startMinutes),
    endTime: formatTime(startMinutes + Math.round(hours * 60)),
  };
}

/** Search / list experiences with optional filters. */
export const searchExperiences = async (
  query: ExperienceSearchQuery,
): Promise<ExperienceSearchResult> => {
  const params: Record<string, unknown> = { type: "experience" };
  if (query.province) params.province = query.province;
  if (query.category && query.category !== "all") params.category = query.category;
  if (query.groupSize !== undefined) params.guests = query.groupSize;
  if (query.minPriceNgwee !== undefined) params.minPriceNgwee = query.minPriceNgwee;
  if (query.maxPriceNgwee !== undefined) params.maxPriceNgwee = query.maxPriceNgwee;
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  const { data } = await apiClient.get<ExperienceSearchResult>("/listings", { params });
  return data;
};

/** Fetch a single experience by ID or slug. */
export const getExperience = async (idOrSlug: string): Promise<ExperienceListing> => {
  const { data } = await apiClient.get<ExperienceListing>(`/listings/${idOrSlug}`);
  return data;
};

/** Create an experience listing through the unified listing route. */
export const createExperience = async (
  payload: CreateExperiencePayload,
): Promise<ExperienceListing> => {
  const slot = slotWindow(payload.durationHours);
  const dto = {
    vertical: "experience",
    title: payload.title,
    description: payload.description,
    city: payload.location.city,
    province: payload.location.province,
    address: payload.location.address,
    latitude: payload.location.latitude,
    longitude: payload.location.longitude,
    pricePerUnitNgwee: payload.pricePerAdultNgwee,
    currency: "ZMW",
    images: payload.images,
    amenities: [],
    houseRules: [],
    cancellationPolicy: "moderate",
    experienceDetails: {
      overview: payload.description,
      experienceType: toExperienceType(payload.category),
      inclusions: payload.inclusions,
      exclusions: payload.exclusions,
      meetingPoint: payload.meetingPointAddress,
      meetingPointAddress: payload.meetingPointAddress,
      slots: [
        {
          ...slot,
          label: "Standard session",
          maxCapacity: Math.max(payload.maxGroupSize || 1, 1),
        },
      ],
    },
  };

  const { data } = await apiClient.post<ExperienceListing>("/listings", dto);
  return data;
};

/** Update one experience unit under its owning property. */
export const updateExperience = async (
  propertyId: string,
  experienceId: string,
  payload: Partial<CreateExperiencePayload>,
): Promise<ExperienceListing> => {
  const dto: Record<string, unknown> = {};
  if (payload.title !== undefined) dto.name = payload.title;
  if (payload.description !== undefined) dto.overview = payload.description;
  if (payload.pricePerAdultNgwee !== undefined) dto.rate = payload.pricePerAdultNgwee;
  const { data } = await apiClient.patch<ExperienceListing>(
    `/listings/${propertyId}/experiences/${experienceId}`,
    dto,
  );
  return data;
};

/** Delete / deactivate an experience listing (host only). */
export const deleteExperience = async (id: string): Promise<{ success: boolean }> => {
  await apiClient.delete(`/listings/${id}`);
  return { success: true };
};
