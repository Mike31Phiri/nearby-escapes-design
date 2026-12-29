"use client";

import { useMemo, useCallback, useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  Hotel,
  Ticket,
  Bus,
  Compass,
  ArrowRight,
  ArrowUpRight,
  Ban,
  Star,
  Gem,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBookingStore, type ConfirmedBooking } from "@/store/bookingStore";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ReviewDialog } from "@/components/guest/reviews/ReviewDialog";
import { useAuth } from "@/lib/store/authStore";

const typeIcons = {
  stay: Hotel,
  experience: Ticket,
  transport: Bus,
  gem: Gem,
} as const;

const typeLabels = {
  stay: "Stay",
  experience: "Escape",
  transport: "Transport",
  gem: "Hidden gem",
} as const;

function BookingCard({
  booking,
  onCancel,
  onReview,
}: {
  booking: ConfirmedBooking;
  onCancel: (ref: string) => void;
  onReview: (booking: ConfirmedBooking) => void;
}) {
  const TypeIcon = typeIcons[booking.type];

  const isUpcoming =
    booking.status === "confirmed" &&
    (() => {
      const now = new Date();
      const bookingDate = booking.details.checkIn || booking.details.date || "";
      return bookingDate ? new Date(bookingDate) >= now : true;
    })();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-ZM", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const listingHref = `/listings/${
    booking.type === "stay" ? "stays" : booking.type === "experience" ? "experiences" : "transport"
  }/${booking.listingId}`;

  return (
    <div className="group bg-surface rounded-3xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        <div className="relative h-36 w-full sm:h-auto sm:w-44 shrink-0 overflow-hidden bg-surface-container">
          <img
            src={booking.image}
            alt={booking.listingName}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/35 to-transparent" />
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[12px] font-semibold text-black/85">
            <TypeIcon className="h-3 w-3" />
            <span>{typeLabels[booking.type]}</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={listingHref}
                className="text-[17px] font-semibold text-on-surface hover:text-purple transition-colors line-clamp-1"
              >
                {booking.listingName}
              </Link>
              <p className="text-[13px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{booking.location}</span>
              </p>
            </div>
            <Link
              href={listingHref}
              className="shrink-0 h-9 w-9 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-low transition-colors"
              aria-label={`View ${booking.listingName}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-on-surface-variant">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-purple shrink-0" />
              {booking.details.checkIn
                ? `${formatDate(booking.details.checkIn)}${booking.details.checkOut ? ` – ${formatDate(booking.details.checkOut)}` : ""}`
                : formatDate(booking.details.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <CreditCard className="h-4 w-4 text-purple shrink-0" />
              <span className="font-semibold text-on-surface tabular-nums">
                K{booking.amount.toLocaleString()}
              </span>
            </span>
            <span className="font-mono text-[12px] text-on-surface-variant bg-surface-low px-2 py-0.5 rounded-lg">
              {booking.bookingRef}
            </span>
          </div>

          {/* Status + Actions */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full text-[12px] font-semibold px-3 py-1",
                booking.status === "confirmed" && isUpcoming
                  ? "bg-purple-subtle text-purple"
                  : booking.status === "confirmed" && !isUpcoming
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-surface-container text-on-surface-variant",
              )}
            >
              {booking.status === "confirmed" && isUpcoming && (
                <>
                  <Clock className="h-3.5 w-3.5" /> Upcoming
                </>
              )}
              {booking.status === "confirmed" && !isUpcoming && (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </>
              )}
              {booking.status === "cancelled" && (
                <>
                  <Ban className="h-3.5 w-3.5" /> Cancelled
                </>
              )}
            </span>

            <div className="flex items-center gap-2">
              {booking.status === "confirmed" && isUpcoming && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      className="min-h-[36px] rounded-xl text-[13px] font-semibold text-on-surface-variant hover:text-rose-600 hover:bg-rose-50 px-3 inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl border-0 shadow-floating">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-semibold tracking-tight">
                        Cancel this booking?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-[15px] leading-relaxed">
                        This will cancel your booking at{" "}
                        <span className="font-semibold text-on-surface">{booking.listingName}</span>{" "}
                        (ref: {booking.bookingRef}). Refunds are subject to the host&apos;s
                        cancellation policy.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-2xl font-semibold text-[14px]">
                        Keep booking
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-2xl bg-rose-600 text-white hover:bg-rose-700 font-semibold text-[14px]"
                        onClick={() => onCancel(booking.bookingRef)}
                      >
                        Yes, cancel booking
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              {booking.status === "confirmed" && !isUpcoming && (
                <button
                  type="button"
                  onClick={() => onReview(booking)}
                  className="min-h-[36px] rounded-xl bg-gold hover:bg-gold-hover text-black/85 text-[13px] font-semibold px-3.5 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Star className="h-3.5 w-3.5 fill-black text-black" />
                  Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingSection({
  title,
  icon: Icon,
  iconClass,
  count,
  bookings,
  onCancel,
  onReview,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: {
  title: string;
  icon: React.ElementType;
  iconClass: string;
  count: number;
  bookings: ConfirmedBooking[];
  onCancel: (ref: string) => void;
  onReview: (booking: ConfirmedBooking) => void;
  emptyIcon: React.ElementType;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-4">
        <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center", iconClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-[18px] font-medium text-on-surface/90">{title}</h2>
        <span className="text-[13px] font-semibold text-on-surface-variant tabular-nums">
          ({count})
        </span>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center rounded-3xl bg-surface shadow-card">
          <div className="h-12 w-12 rounded-2xl bg-gold-subtle flex items-center justify-center mb-3 text-gold-ink">
            <EmptyIcon className="h-6 w-6" />
          </div>
          <h3 className="text-[17px] font-medium text-on-surface/90">{emptyTitle}</h3>
          <p className="text-[14px] text-on-surface-variant mt-1 max-w-xs leading-relaxed">
            {emptyDescription}
          </p>
          {emptyAction && <div className="mt-5">{emptyAction}</div>}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.bookingRef}
              booking={booking}
              onCancel={onCancel}
              onReview={onReview}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TripsPage() {
  const { bookings, cancelBooking, fetchMyBookings } = useBookingStore();
  const { user } = useAuth();
  const [reviewBooking, setReviewBooking] = useState<ConfirmedBooking | null>(null);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const now = useMemo(() => new Date(), []);

  const upcoming = useMemo(
    () =>
      bookings.filter((b) => {
        if (b.status !== "confirmed") return false;
        const bookingDate = b.details.checkIn || b.details.date || "";
        return bookingDate ? new Date(bookingDate) >= now : true;
      }),
    [bookings, now],
  );

  const past = useMemo(
    () =>
      bookings.filter((b) => {
        if (b.status !== "confirmed") return false;
        const bookingDate = b.details.checkIn || b.details.date || "";
        return bookingDate ? new Date(bookingDate) < now : false;
      }),
    [bookings, now],
  );

  const cancelled = useMemo(() => bookings.filter((b) => b.status === "cancelled"), [bookings]);

  const handleCancel = useCallback(
    (bookingRef: string) => {
      cancelBooking(bookingRef);
      toast.success("Booking cancelled successfully.");
    },
    [cancelBooking],
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <section className="bg-purple-deep pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gold text-black/85 flex items-center justify-center shrink-0">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[28px] sm:text-[38px] font-medium text-white tracking-tight leading-tight">
              My trips
            </h1>
            <p className="text-[15px] sm:text-[16px] text-white/80 mt-0.5">
              View and manage your reservations across Zambia.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 -mt-6 pb-16 space-y-10">
        {bookings.length > 0 ? (
          <>
            <BookingSection
              title="Upcoming trips"
              icon={Clock}
              iconClass="bg-gold-subtle text-gold-ink"
              count={upcoming.length}
              bookings={upcoming}
              onCancel={handleCancel}
              onReview={setReviewBooking}
              emptyIcon={CalendarDays}
              emptyTitle="No upcoming trips"
              emptyDescription="You haven't booked any upcoming trips yet. Plan your next getaway."
              emptyAction={
                <Link
                  href="/experiences"
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] transition-colors"
                >
                  Explore escapes <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />

            <BookingSection
              title="Past trips"
              icon={CheckCircle2}
              iconClass="bg-emerald-100 text-emerald-700"
              count={past.length}
              bookings={past}
              onCancel={handleCancel}
              onReview={setReviewBooking}
              emptyIcon={CheckCircle2}
              emptyTitle="No past trips"
              emptyDescription="Completed trips will appear here after your escapes."
            />

            {cancelled.length > 0 && (
              <BookingSection
                title="Cancelled"
                icon={Ban}
                iconClass="bg-surface-container text-on-surface-variant"
                count={cancelled.length}
                bookings={cancelled}
                onCancel={handleCancel}
                onReview={setReviewBooking}
                emptyIcon={XCircle}
                emptyTitle="No cancelled bookings"
                emptyDescription=""
              />
            )}
          </>
        ) : (
          <div className="bg-surface rounded-3xl shadow-card flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="h-16 w-16 rounded-2xl bg-gold-subtle flex items-center justify-center mb-5 text-gold-ink">
              <Compass className="h-8 w-8" />
            </div>
            <h2 className="text-[22px] sm:text-[26px] font-medium tracking-tight text-on-surface/90 mb-2">
              No trips yet
            </h2>
            <p className="text-[15px] sm:text-[16px] text-on-surface-variant max-w-md mb-8 leading-relaxed">
              Your booking history will appear here once you book your first stay, escape, or
              transport. Start exploring Zambia.
            </p>
            <Link
              href="/experiences"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] shadow-sm transition-colors"
            >
              Start exploring <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </main>

      {reviewBooking && (
        <ReviewDialog
          isOpen={!!reviewBooking}
          onClose={() => setReviewBooking(null)}
          listingId={reviewBooking.listingId}
          listingName={reviewBooking.listingName}
          listingType={reviewBooking.type}
          bookingRef={reviewBooking.bookingRef}
          guestName={user?.name ?? "Guest"}
        />
      )}
    </div>
  );
}
