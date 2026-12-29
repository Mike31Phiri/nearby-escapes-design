"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Hotel,
  Ticket,
  Bus,
  Compass,
  Calendar,
  MapPin,
  ChevronRight,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileSubpageHeader } from "./ProfileSubpageHeader";
import { useAuth } from "@/lib/store/authStore";
import { useBookingStore } from "@/store/bookingStore";
import { getMyBookings } from "@/lib/api/bookings";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface HistoryTripItem {
  id: string;
  bookingRef: string;
  type: string;
  title: string;
  location: string;
  image: string;
  dates: string;
  guests: string;
  price: string;
  status: "completed" | "upcoming" | "confirmed" | "cancelled";
  customerName?: string;
  hostName?: string;
}

export function TripHistoryPage() {
  const router = useRouter();
  const { isAuthenticated, isHydrating } = useAuth();

  const [trips, setTrips] = useState<HistoryTripItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed" | "cancelled">("all");
  const [selectedTrip, setSelectedTrip] = useState<HistoryTripItem | null>(null);

  useEffect(() => {
    if (isHydrating) return;
    if (!isAuthenticated) {
      router.replace("/auth/login?next=/settings/history");
      return;
    }

    let isMounted = true;

    async function loadTrips() {
      setIsLoading(true);
      try {
        const apiBookings = await getMyBookings().catch(() => []);

        if (!isMounted) return;

        const mappedApiTrips: HistoryTripItem[] = (apiBookings || []).map((b) => {
          const checkIn = b.checkIn || b.date;
          const isUpcoming =
            b.status === "confirmed" && checkIn
              ? new Date(checkIn) >= new Date()
              : false;

          return {
            id: b.id || b.bookingRef,
            bookingRef: b.bookingRef,
            type: b.vertical || "stay",
            title: b.listingTitle || "Reservation",
            location: "Zambia",
            image:
              "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80",
            dates: checkIn || "Scheduled",
            guests: `${b.guests} guest${b.guests > 1 ? "s" : ""}`,
            price: `ZMW ${(b.totalNgwee / 100).toLocaleString()}`,
            status: isUpcoming
              ? "upcoming"
              : b.status === "completed"
                ? "completed"
                : b.status === "cancelled"
                  ? "cancelled"
                  : "completed",
          };
        });

        const currentLocalBookings = useBookingStore.getState().bookings || [];
        const mappedLocalTrips: HistoryTripItem[] = currentLocalBookings.map((b) => {
          const checkIn = b.details?.checkIn;
          const isUpcoming =
            b.status === "confirmed" && checkIn
              ? new Date(checkIn) >= new Date()
              : false;

          return {
            id: b.bookingRef || b.id,
            bookingRef: b.bookingRef || "NE-CONFIRMED",
            type: b.type || "stay",
            title: b.listingName || "Booking",
            location: b.location || "Zambia",
            image:
              b.image ||
              "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80",
            dates: checkIn || b.details?.date || "Recent booking",
            guests: b.details?.guests
              ? `${b.details.guests} guest${b.details.guests > 1 ? "s" : ""}`
              : "1 guest",
            price: `${b.currency || "ZMW"} ${(b.amount || 0).toLocaleString()}`,
            status: isUpcoming
              ? "upcoming"
              : b.status === "cancelled"
                ? "cancelled"
                : "completed",
            customerName: b.customerName,
            hostName: b.hostName,
          };
        });

        const merged = [...mappedApiTrips];
        for (const lt of mappedLocalTrips) {
          if (!merged.some((m) => m.bookingRef === lt.bookingRef)) {
            merged.push(lt);
          }
        }

        setTrips(merged);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTrips();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isHydrating, router]);

  const filteredTrips = useMemo(() => {
    if (filter === "all") return trips;
    return trips.filter((t) => t.status === filter);
  }, [trips, filter]);

  const counts = useMemo(
    () => ({
      all: trips.length,
      upcoming: trips.filter((t) => t.status === "upcoming").length,
      completed: trips.filter((t) => t.status === "completed").length,
      cancelled: trips.filter((t) => t.status === "cancelled").length,
    }),
    [trips],
  );

  const getVerticalBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case "experience":
        return {
          icon: Ticket,
          label: "Escape",
          className: "bg-purple-subtle text-purple",
        };
      case "transport":
        return {
          icon: Bus,
          label: "Transport",
          className: "bg-gold-subtle text-gold-ink",
        };
      default:
        return {
          icon: Hotel,
          label: "Stay",
          className: "bg-surface-low text-on-surface",
        };
    }
  };

  if (isHydrating || !isAuthenticated || isLoading) {
    return (
      <div className="min-h-screen bg-surface-low flex flex-col">
        <ProfileSubpageHeader title="Trip history" />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-9 h-9 border-2 border-gold/30 border-t-gold rounded-full animate-spin mb-3" />
          <p className="text-[14px] text-on-surface-variant font-medium">
            Loading your reservations...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans pb-16">
      <ProfileSubpageHeader title="Trip history" />

      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "all", label: "All trips", count: counts.all },
              { id: "upcoming", label: "Upcoming", count: counts.upcoming },
              { id: "completed", label: "Completed", count: counts.completed },
              { id: "cancelled", label: "Cancelled", count: counts.cancelled },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "min-h-[42px] px-4 rounded-full text-[13px] font-semibold transition cursor-pointer flex items-center gap-2 whitespace-nowrap",
                filter === tab.id
                  ? "bg-gold text-black/85 shadow-sm"
                  : "bg-surface text-on-surface-variant hover:text-on-surface shadow-card",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-[12px] px-1.5 py-0.5 rounded-full tabular-nums font-semibold",
                  filter === tab.id ? "bg-black/10 text-black" : "bg-surface-low text-on-surface-variant",
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Trips List */}
        {filteredTrips.length > 0 ? (
          <div className="space-y-4">
            {filteredTrips.map((trip) => {
              const badge = getVerticalBadge(trip.type);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={trip.id}
                  className="bg-surface rounded-3xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-surface-container shrink-0">
                      <img
                        src={trip.image}
                        alt={trip.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "text-[12px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1",
                            badge.className,
                          )}
                        >
                          <BadgeIcon className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>
                        <span className="text-[12px] font-mono text-on-surface-variant">
                          {trip.bookingRef}
                        </span>
                      </div>

                      <h3 className="font-medium text-[16px] text-on-surface/90 truncate">
                        {trip.title}
                      </h3>

                      <p className="text-[13px] text-on-surface-variant flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{trip.location}</span>
                      </p>

                      <p className="text-[13px] text-on-surface-variant flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{trip.dates}</span>
                        <span aria-hidden="true">·</span>
                        <span>{trip.guests}</span>
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-outline-variant/60">
                    <span
                      className={cn(
                        "text-[12px] font-semibold px-3 py-1 rounded-full",
                        trip.status === "upcoming"
                          ? "bg-purple-subtle text-purple"
                          : trip.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800",
                      )}
                    >
                      {trip.status === "upcoming"
                        ? "Upcoming"
                        : trip.status === "completed"
                          ? "Completed"
                          : "Cancelled"}
                    </span>

                    <p className="text-[16px] font-semibold text-on-surface tabular-nums">
                      {trip.price}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedTrip(trip)}
                      className="text-[13px] font-semibold text-purple hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Details</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center px-6 rounded-3xl bg-surface shadow-card">
            <div className="w-14 h-14 rounded-2xl bg-gold-subtle text-gold-ink flex items-center justify-center mx-auto mb-4">
              <Compass className="w-7 h-7" />
            </div>
            <p className="text-[20px] font-semibold text-on-surface">
              No {filter !== "all" ? filter : ""} trips found
            </p>
            <p className="text-[15px] text-on-surface-variant mt-1.5 max-w-sm mx-auto leading-relaxed">
              {filter === "all"
                ? "You haven't booked any trips yet. Discover stays, escapes, and transport across Zambia."
                : `You currently have no ${filter} bookings recorded in your account.`}
            </p>
            <Link
              href="/stays"
              className="inline-flex items-center gap-2 mt-6 px-6 min-h-[48px] rounded-2xl bg-gold hover:bg-gold-hover text-black/85 text-[15px] font-semibold transition shadow-sm"
            >
              <span>Explore stays &amp; escapes</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </main>

      {/* Details Dialog */}
      <Dialog open={!!selectedTrip} onOpenChange={(open) => !open && setSelectedTrip(null)}>
        <DialogContent
          overlayClassName="backdrop-blur-sm bg-black/50"
          className="sm:max-w-lg p-0 overflow-hidden bg-surface border-0 rounded-3xl shadow-floating"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Trip: {selectedTrip?.title}</DialogTitle>
            <DialogDescription>Details for reservation {selectedTrip?.bookingRef}</DialogDescription>
          </DialogHeader>

          {selectedTrip && (
            <div>
              <div className="relative h-48 w-full bg-surface-container">
                <img
                  src={selectedTrip.image}
                  alt={selectedTrip.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="inline-flex rounded-full bg-gold px-3 py-0.5 text-[12px] font-semibold text-black/85 capitalize">
                    {selectedTrip.type}
                  </span>
                  <h3 className="text-[20px] font-medium text-white mt-1.5 leading-snug">
                    {selectedTrip.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-5 text-[14px]">
                <div className="grid grid-cols-2 gap-3 p-4 bg-surface-low rounded-2xl">
                  <div>
                    <p className="text-on-surface-variant text-[12px]">Booking reference</p>
                    <p className="font-semibold text-on-surface font-mono mt-0.5">
                      {selectedTrip.bookingRef}
                    </p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant text-[12px]">Total paid</p>
                    <p className="font-semibold text-on-surface tabular-nums mt-0.5">
                      {selectedTrip.price}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-on-surface-variant">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-purple shrink-0" />
                    <span>{selectedTrip.location}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-purple shrink-0" />
                    <span>{selectedTrip.dates}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-purple shrink-0" />
                    <span>{selectedTrip.guests}</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedTrip(null)}
                    className="px-6 min-h-[44px] bg-gold hover:bg-gold-hover text-black/85 rounded-2xl font-semibold text-[14px] transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
