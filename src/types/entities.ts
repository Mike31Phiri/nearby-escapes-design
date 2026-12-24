import type { RoomType } from "@/types/listing";

/**
 * Guest-facing entities.
 *
 * These are the shapes the discovery API mappers (`@/lib/api/discovery`,
 * `@/lib/api/discovery-packages`) return and the UI renders. They are not the
 * backend Prisma models: the backend stores a `Property` with `Stay` /
 * `Experience` / `Transport` units and prices in Ngwee (integer), while these
 * entities are flat, display-ready cards with prices in ZMW.
 */

export interface Stay {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  images?: string[];
  amenities: string[];
  /** Stay unit type, e.g. "Chalet", "Standard Room". */
  type: string;
  description?: string;
  beds?: number;
  baths?: number;
  sqft?: number;
  guests?: number;
  checkInRules?: string[];
  checkOutRules?: string[];
  lat?: number;
  lng?: number;
  closestAttraction?: string;
  distance?: string;
  roomTypes?: RoomType[];
  customPolicies?: string;
  customCancellationPolicy?: string;
}

/** How a transport service is sold: a seat on a shared service, or the whole vehicle. */
export type TransportKind = "private" | "shared";

export interface Transport {
  id: string;
  from: string;
  to: string;
  operator: string;
  duration: string;
  departures: string;
  price: number;
  image: string;
  /** Display times used on the transport detail page (falls back to defaults when absent). */
  departureTime?: string;
  arrivalTime?: string;
  rateUnit?: "trip" | "day";
  /** Sale model reported by the backend (`rentalType`). */
  kind?: TransportKind;
}

export type ExperienceCategory =
  | "cultural"
  | "wildlife"
  | "farm"
  | "industrial"
  | "adventure"
  | "water"
  | "general";

export const categoryLabels: Record<ExperienceCategory, string> = {
  cultural: "Cultural & Community",
  wildlife: "Wildlife & Nature",
  farm: "Farm Visits & Agri-Tourism",
  industrial: "Industrial Heritage",
  adventure: "Adventure & Tours",
  water: "Water Sports & Lakes",
  general: "General Attractions",
};

export const categoryIcons: Record<ExperienceCategory, string> = {
  cultural: "",
  wildlife: "",
  farm: "",
  industrial: "",
  adventure: "",
  water: "",
  general: "",
};

export interface ExperienceItineraryStop {
  time: string;
  title: string;
  description: string;
}

export interface Experience {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  category: ExperienceCategory;
  duration?: string;
  groupSize?: string;
  description?: string;
  meetingPoint?: string;
  meetingPointAddress?: string;
  address?: string;
  lat?: number;
  lng?: number;
  whatsIncluded?: string[];
  whatsNotIncluded?: string[];
  whatToBring?: string[];
  whatNotToBring?: string[];
  importantInformation?: string[];
  notSuitableFor?: string[];
  inclusions?: string[];
  exclusions?: string[];
  guidelines?: string[];
  suitability?: string[];
  itinerary?: ExperienceItineraryStop[];
  slots?: { id: string; label: string; timeSlot: string; capacity: number }[];
  experienceDetails?: {
    activityType?: string;
    meetingPoint?: string;
    whatsIncluded?: string[];
    whatsNotIncluded?: string[];
    whatToBring?: string[];
    whatNotToBring?: string[];
    importantInformation?: string[];
    notSuitableFor?: string[];
    itinerary?: ExperienceItineraryStop[];
    slots?: { id: string; label: string; timeSlot: string; capacity: number }[];
  };
}

export interface Package {
  id: string;
  name: string;
  location: string;
  rating: number;
  price: number;
  image: string;
  duration: string;
}

export interface Destination {
  name: string;
  image: string;
}
