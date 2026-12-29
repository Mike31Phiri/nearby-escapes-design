"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  MapPin,
  Calendar,
  User,
  ChevronRight,
  CheckCircle2,
  Clock,
  Pencil,
  Compass,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AccountSettingsMenu } from "./AccountSettingsMenu";
import { useAuth, useAuthStore } from "@/lib/store/authStore";
import { useBookingStore } from "@/store/bookingStore";
import { getMyBookings } from "@/lib/api/bookings";
import { getMyGuestReviews, type ReviewItemDto } from "@/lib/api/reviews";
import { getAuthCookie } from "@/lib/auth/cookies";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface TripItem {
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

function TripCard({ trip, onOpen }: { trip: TripItem; onOpen: () => void }) {
  const isUpcoming = trip.status === "upcoming";

  return (
    <div className="bg-surface-low hover:bg-surface-container/60 rounded-2xl p-4 transition-all flex flex-col sm:flex-row gap-3.5 sm:gap-4 items-start sm:items-center justify-between w-full overflow-hidden">
      <div className="flex items-start gap-3.5 w-full sm:w-auto flex-1 min-w-0">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-container shrink-0 relative">
          <img src={trip.image} alt={trip.title} className="w-full h-full object-cover" />
          <span className="absolute bottom-1 left-1 text-[12px] font-semibold bg-gold text-black/85 px-1.5 py-0.5 rounded-md capitalize leading-none">
            {trip.type}
          </span>
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h4 className="font-semibold text-[15px] text-on-surface truncate">{trip.title}</h4>
            <span
              className={cn(
                "inline-block text-[12px] font-semibold px-2.5 py-0.5 rounded-full shrink-0",
                isUpcoming
                  ? "text-purple bg-purple-subtle"
                  : trip.status === "completed"
                    ? "text-emerald-800 bg-emerald-100"
                    : "text-on-surface-variant bg-surface-container",
              )}
            >
              {isUpcoming ? "Upcoming" : "Completed"}
            </span>
          </div>

          <p className="text-[13px] text-on-surface-variant flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{trip.location}</span>
          </p>

          <p className="text-[13px] text-on-surface-variant flex items-center gap-1.5 min-w-0 flex-wrap">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{trip.dates}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{trip.guests}</span>
          </p>

          <p className="text-[14px] font-semibold text-on-surface tabular-nums pt-0.5">{trip.price}</p>
        </div>
      </div>

      <div className="w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
        <button
          type="button"
          onClick={onOpen}
          className="text-[13px] font-semibold text-black/85 bg-gold hover:bg-gold-hover px-4 min-h-[40px] rounded-xl transition-colors flex items-center justify-center gap-1 w-full sm:w-auto cursor-pointer"
        >
          <span>See details</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function ProfileSkeletonLoading() {
  return (
    <div className="min-h-screen bg-surface-low font-sans">
      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-8 sm:pt-10 pb-16">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          <div className="w-full lg:w-2/3 space-y-6">
            <div className="bg-surface rounded-3xl p-6 sm:p-8 shadow-card text-center">
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-surface-container animate-pulse mb-4" />
                <div className="h-6 w-44 bg-surface-container rounded-lg animate-pulse mb-2.5" />
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="h-5 w-20 rounded-full bg-surface-container animate-pulse" />
                  <div className="h-5 w-24 rounded-full bg-surface-container animate-pulse" />
                </div>
                <div className="h-4 w-48 bg-surface-container rounded animate-pulse mb-1.5" />
                <div className="h-3 w-32 bg-surface-container rounded animate-pulse" />
              </div>
              <div className="grid grid-cols-3 divide-x divide-outline-variant/60 border-t border-outline-variant/60 mt-6 pt-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div className="h-5 w-10 bg-surface-container rounded animate-pulse" />
                    <div className="h-3 w-12 bg-surface-container rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-card space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-2xl bg-surface-low animate-pulse" />
              ))}
            </div>
          </div>
          <div className="w-full lg:w-1/3">
            <div className="bg-surface rounded-3xl p-6 shadow-card space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 rounded-2xl bg-surface-low animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function GuestProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isHydrating } = useAuth();
  const { bookings: localBookings } = useBookingStore();

  const [trips, setTrips] = useState<TripItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItemDto[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<"trips" | "reviews">("trips");
  const [selectedTrip, setSelectedTrip] = useState<TripItem | null>(null);

  useEffect(() => {
    useAuthStore.getState().fetchProfile().catch(() => null);
  }, []);

  useEffect(() => {
    if (isHydrating) return;

    if (!isAuthenticated && !user) {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("nearby_access_token") ||
            localStorage.getItem("token") ||
            getAuthCookie()
          : null;
      if (!token) {
        router.replace("/auth/login?next=/profile");
      }
    }
  }, [isAuthenticated, isHydrating, !!user, router]);

  useEffect(() => {
    if (isHydrating) return;
    let isMounted = true;

    async function loadDatabaseData() {
      setIsLoadingData(true);
      try {
        const [apiBookings, apiReviews] = await Promise.all([
          getMyBookings().catch(() => []),
          getMyGuestReviews().catch(() => []),
        ]);

        if (!isMounted) return;

        const mappedApiTrips: TripItem[] = (apiBookings || []).map((b) => {
          const checkIn = b.checkIn || b.date;
          const isUpcoming =
            b.status === "confirmed" && checkIn ? new Date(checkIn) >= new Date() : false;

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
        const mappedLocalTrips: TripItem[] = currentLocalBookings.map((b) => {
          const checkIn = b.details?.checkIn;
          const isUpcoming =
            b.status === "confirmed" && checkIn ? new Date(checkIn) >= new Date() : false;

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

        const mergedTrips = [...mappedApiTrips];
        for (const localTrip of mappedLocalTrips) {
          if (!mergedTrips.some((t) => t.bookingRef === localTrip.bookingRef)) {
            mergedTrips.push(localTrip);
          }
        }

        setTrips(mergedTrips);
        setReviews(apiReviews || []);
      } catch (err) {
        console.error("Failed to load profile database data", err);
      } finally {
        if (isMounted) {
          setIsLoadingData(false);
        }
      }
    }

    loadDatabaseData();

    return () => {
      isMounted = false;
    };
  }, [user?.id, isHydrating, localBookings.length]);

  const averageRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return null;
    const sum = reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  if (isHydrating || !isAuthenticated || !user || isLoadingData) {
    return <ProfileSkeletonLoading />;
  }

  const displayName = user.name || user.email.split("@")[0];
  const displayEmail = user.email;
  const displayRole = user.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "Guest";
  const userInitial = displayName.charAt(0).toUpperCase();
  const isHost = user.role === "host" || user.roles?.includes("host");
  const isVerified = user.isVerified || user.verificationStatus === "VERIFIED";

  const memberSince = user.createdAt
    ? new Date(user.createdAt).getFullYear()
    : new Date().getFullYear();

  return (
    <div className="min-h-screen bg-surface-low font-sans">
      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-8 sm:pt-12 pb-16">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="w-full lg:w-2/3 space-y-6">
            {/* Profile Overview Card */}
            <div className="relative bg-surface rounded-3xl p-6 sm:p-8 shadow-card text-center">
              <Link
                href="/settings/info"
                className="absolute top-4 right-4 h-10 w-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-gold-ink hover:bg-gold-subtle transition-colors"
                aria-label="Edit profile"
                title="Edit profile"
              >
                <Pencil className="w-4 h-4" />
              </Link>

              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full p-1 bg-gold/25 flex items-center justify-center overflow-hidden mb-4">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      className="w-full h-full rounded-full object-cover"
                      alt={displayName}
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gold text-black/85 flex items-center justify-center font-semibold text-[28px]">
                      {userInitial || <User className="w-10 h-10" />}
                    </div>
                  )}
                </div>

                <h1 className="text-[24px] sm:text-[28px] font-medium text-on-surface/90 tracking-tight">
                  {displayName}
                </h1>

                <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
                  <span className="bg-purple-subtle text-purple text-[12px] font-semibold px-3 py-1 rounded-full">
                    {displayRole}
                  </span>

                  {isVerified ? (
                    <span className="bg-emerald-100 text-emerald-800 text-[12px] font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="bg-gold-subtle text-gold-ink text-[12px] font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Pending verification
                    </span>
                  )}
                </div>

                {displayEmail && (
                  <p className="text-[14px] text-on-surface-variant mt-2.5">{displayEmail}</p>
                )}

                <p className="text-[12px] text-on-surface-variant/80 mt-1">
                  Member since {memberSince}
                </p>
              </div>

              {/* Stats Strip */}
              <div className="grid grid-cols-3 divide-x divide-outline-variant/60 border-t border-outline-variant/60 mt-6 pt-5 text-center">
                <div>
                  <span className="text-[22px] font-semibold text-on-surface tabular-nums">
                    {trips.length}
                  </span>
                  <p className="text-[12px] font-medium text-on-surface-variant mt-0.5">Trips</p>
                </div>
                <div>
                  <span className="text-[22px] font-semibold text-on-surface tabular-nums flex items-center justify-center gap-1">
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    {averageRating ?? "—"}
                  </span>
                  <p className="text-[12px] font-medium text-on-surface-variant mt-0.5">Rating</p>
                </div>
                <div>
                  <span className="text-[22px] font-semibold text-on-surface tabular-nums">
                    {reviews.length}
                  </span>
                  <p className="text-[12px] font-medium text-on-surface-variant mt-0.5">Reviews</p>
                </div>
              </div>
            </div>

            {/* Host Banner */}
            {!isHost ? (
              <div className="bg-purple-deep rounded-3xl p-5 sm:p-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white text-[17px]">
                    Share your space, earn extra income
                  </p>
                  <p className="text-[14px] text-white/80 mt-1">
                    List your guest house, safari lodge, escape, or transport on Nearby Escapes.
                  </p>
                </div>
                <Link
                  href="/become-host"
                  className="bg-gold hover:bg-gold-hover text-black/85 px-5 min-h-[46px] rounded-2xl text-[14px] font-semibold transition inline-flex items-center justify-center whitespace-nowrap shrink-0"
                >
                  Become a host
                </Link>
              </div>
            ) : (
              <div className="bg-purple-deep rounded-3xl p-5 sm:p-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gold text-black/85 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-[17px]">Host dashboard</p>
                    <p className="text-[14px] text-white/80 mt-0.5">
                      Manage your listings, calendar, reservations, and payouts.
                    </p>
                  </div>
                </div>
                <Link
                  href="/host"
                  className="bg-gold hover:bg-gold-hover text-black/85 px-5 min-h-[46px] rounded-2xl text-[14px] font-semibold transition inline-flex items-center justify-center whitespace-nowrap shrink-0"
                >
                  Go to dashboard
                </Link>
              </div>
            )}

            {/* Activity Tabs */}
            <div className="bg-surface rounded-3xl p-5 sm:p-6 shadow-card">
              <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-4 mb-5">
                <button
                  type="button"
                  onClick={() => setActiveTab("trips")}
                  className={cn(
                    "min-h-[42px] px-4 rounded-full text-[14px] font-semibold transition-colors cursor-pointer",
                    activeTab === "trips"
                      ? "bg-gold text-black/85"
                      : "bg-surface-low text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  Recent trips ({trips.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("reviews")}
                  className={cn(
                    "min-h-[42px] px-4 rounded-full text-[14px] font-semibold transition-colors cursor-pointer",
                    activeTab === "reviews"
                      ? "bg-gold text-black/85"
                      : "bg-surface-low text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  Reviews ({reviews.length})
                </button>
              </div>

              {activeTab === "trips" && (
                <div className="space-y-3">
                  {trips.length > 0 ? (
                    <>
                      {trips.slice(0, 5).map((trip) => (
                        <TripCard
                          key={trip.id}
                          trip={trip}
                          onOpen={() => setSelectedTrip(trip)}
                        />
                      ))}

                      {trips.length > 5 && (
                        <Link
                          href="/settings/history"
                          className="flex items-center justify-center gap-1.5 w-full min-h-[46px] mt-4 bg-surface-low hover:bg-surface-container rounded-2xl text-[14px] font-semibold text-on-surface transition"
                        >
                          <span>See all {trips.length} trips</span>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      )}
                    </>
                  ) : (
                    <div className="py-12 text-center px-4 rounded-2xl bg-surface-low">
                      <div className="w-14 h-14 rounded-2xl bg-gold-subtle text-gold-ink flex items-center justify-center mx-auto mb-3.5">
                        <Compass className="w-7 h-7" />
                      </div>
                      <p className="text-[17px] font-semibold text-on-surface">No trips booked yet</p>
                      <p className="text-[14px] text-on-surface-variant mt-1 max-w-sm mx-auto leading-relaxed">
                        Your booked stays, escapes, and transfers will appear here once confirmed.
                      </p>
                      <Link
                        href="/stays"
                        className="inline-flex items-center gap-1.5 mt-5 px-6 min-h-[46px] rounded-2xl bg-gold hover:bg-gold-hover text-black/85 text-[14px] font-semibold transition shadow-sm"
                      >
                        <span>Explore stays &amp; escapes</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-3">
                  {reviews.length > 0 ? (
                    reviews.map((rev) => (
                      <div key={rev.id} className="rounded-2xl p-4 bg-surface-low">
                        <div className="flex justify-between items-start gap-3 mb-1.5">
                          <p className="font-semibold text-[15px] text-on-surface">
                            {rev.propertyName || rev.listingName || "Verified booking"}
                          </p>
                          <span className="text-[13px] font-semibold text-on-surface flex items-center gap-1 shrink-0 tabular-nums">
                            <Star className="w-4 h-4 fill-gold text-gold" />
                            {rev.rating ? rev.rating.toFixed(1) : "5.0"}
                          </span>
                        </div>
                        {rev.text && (
                          <p className="text-[14px] text-on-surface-variant leading-relaxed">
                            &ldquo;{rev.text}&rdquo;
                          </p>
                        )}
                        <p className="text-[12px] text-on-surface-variant/80 mt-2">
                          {rev.createdAt
                            ? new Date(rev.createdAt).toLocaleDateString("en-US", {
                                month: "long",
                                year: "numeric",
                              })
                            : "Recent review"}{" "}
                          · Verified stay
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center px-4 rounded-2xl bg-surface-low">
                      <div className="w-14 h-14 rounded-2xl bg-gold-subtle text-gold-ink flex items-center justify-center mx-auto mb-3.5">
                        <MessageSquare className="w-7 h-7" />
                      </div>
                      <p className="text-[17px] font-semibold text-on-surface">
                        No reviews submitted yet
                      </p>
                      <p className="text-[14px] text-on-surface-variant mt-1 max-w-sm mx-auto leading-relaxed">
                        Once you complete a trip and submit a review for your host, it will appear
                        here.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (Settings Menu) */}
          <div className="w-full lg:w-1/3">
            <div className="bg-surface rounded-3xl p-5 sm:p-6 shadow-card lg:sticky lg:top-24">
              <div className="mb-3 pb-3 border-b border-outline-variant/60">
                <h2 className="text-[12px] font-medium text-gold-ink uppercase tracking-[0.08em]">
                  Account settings
                </h2>
              </div>
              <AccountSettingsMenu />
            </div>
          </div>
        </div>
      </main>

      {/* Trip Details Dialog */}
      <Dialog open={!!selectedTrip} onOpenChange={(open) => !open && setSelectedTrip(null)}>
        <DialogContent
          overlayClassName="backdrop-blur-sm bg-black/50"
          className="sm:max-w-lg p-0 overflow-hidden bg-surface border-0 rounded-3xl shadow-floating"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Trip details: {selectedTrip?.title}</DialogTitle>
            <DialogDescription>
              Details and reservation summary for {selectedTrip?.bookingRef}
            </DialogDescription>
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
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[12px] font-semibold bg-gold text-black/85 px-2.5 py-0.5 rounded-full capitalize">
                      {selectedTrip.type}
                    </span>
                    <span
                      className={cn(
                        "text-[12px] font-semibold px-2.5 py-0.5 rounded-full",
                        selectedTrip.status === "completed"
                          ? "bg-emerald-500/30 text-emerald-100"
                          : "bg-white/20 text-white",
                      )}
                    >
                      {selectedTrip.status === "completed" ? "Completed" : "Upcoming"}
                    </span>
                  </div>
                  <h3 className="text-[20px] font-medium text-white leading-snug">
                    {selectedTrip.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-3 p-4 bg-surface-low rounded-2xl text-[14px]">
                  <div>
                    <p className="text-on-surface-variant text-[12px]">Booking reference</p>
                    <p className="font-semibold font-mono text-on-surface mt-0.5">
                      {selectedTrip.bookingRef}
                    </p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant text-[12px]">Total amount</p>
                    <p className="font-semibold text-on-surface tabular-nums mt-0.5">
                      {selectedTrip.price}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-[14px] text-on-surface-variant">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-purple shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12px]">Location</p>
                      <p className="text-on-surface font-semibold">{selectedTrip.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-purple shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12px]">Dates &amp; schedule</p>
                      <p className="text-on-surface font-semibold">{selectedTrip.dates}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-purple shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12px]">Party / guests</p>
                      <p className="text-on-surface font-semibold">{selectedTrip.guests}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <Link
                    href="/settings/history"
                    onClick={() => setSelectedTrip(null)}
                    className="text-[14px] font-semibold text-purple hover:underline"
                  >
                    View in trip history
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedTrip(null)}
                    className="px-6 min-h-[44px] bg-gold hover:bg-gold-hover text-black/85 text-[14px] font-semibold rounded-2xl transition cursor-pointer"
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
