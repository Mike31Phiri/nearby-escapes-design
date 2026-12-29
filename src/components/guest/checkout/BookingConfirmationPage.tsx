"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import {
  CheckCircle2,
  AlertCircle,
  MapPin,
  CalendarDays,
  Users,
  CreditCard,
  Search,
  ArrowLeft,
  Star,
  Mail,
  User,
  CheckCheck,
  Phone,
  Copy,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AirtelMoneyIcon,
  MtnMomoIcon,
  EscrowGatewayIcon,
} from "@/components/shared/PaymentMethodIcons";
import { useBookingStore } from "@/store/bookingStore";
import { toast } from "sonner";

function PaymentBadgeIcon({ methodName }: { methodName?: string }) {
  const normalized = (methodName || "").toLowerCase();
  if (normalized.includes("airtel")) {
    return <AirtelMoneyIcon className="h-9 w-9 rounded-xl shrink-0" />;
  }
  if (normalized.includes("mtn")) {
    return <MtnMomoIcon className="h-9 w-9 rounded-xl shrink-0" />;
  }
  if (normalized.includes("escrow")) {
    return <EscrowGatewayIcon className="h-9 w-9 rounded-xl shrink-0" />;
  }
  return (
    <div className="h-9 w-9 rounded-xl bg-surface flex items-center justify-center shrink-0">
      <CreditCard className="h-4 w-4 text-purple" />
    </div>
  );
}

export function BookingConfirmationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [emailSent, setEmailSent] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailTimestamp, setEmailTimestamp] = useState<string | null>(null);
  const bookingRef = searchParams.get("ref") || "";
  const status = searchParams.get("status") || "";
  const { getBookingByRef } = useBookingStore();

  const booking = useMemo(() => getBookingByRef(bookingRef), [bookingRef, getBookingByRef]);

  const isPending = !!booking && booking.status === "pending";
  const isSuccess = (status === "success" || (!status && !!booking)) && !isPending;
  const isCancelled = status === "cancelled";

  useEffect(() => {
    if (isPending && bookingRef) {
      const params = new URLSearchParams({ ref: bookingRef });
      const rawMethod = String(booking?.details.extras?.paymentMethod || "").toLowerCase();
      params.set(
        "method",
        rawMethod.includes("mtn") ? "mtn" : rawMethod.includes("escrow") ? "escrow" : "airtel",
      );
      if (booking?.amount) params.set("amount", String(booking.amount));
      const acct =
        typeof booking?.details.extras?.paymentAccount === "string"
          ? booking.details.extras.paymentAccount
          : "";
      if (acct) params.set("account", acct);
      router.replace(`/checkout/processing?${params.toString()}`);
    }
  }, [isPending, bookingRef, booking, router]);

  const paymentMethodLabel = useMemo(() => {
    const raw = booking?.details.extras?.paymentMethod;
    return typeof raw === "string" && raw.trim() ? raw.trim() : "Payment verified";
  }, [booking]);

  const paymentAccountLabel = useMemo(() => {
    const rawAccount = booking?.details.extras?.paymentAccount;
    if (typeof rawAccount === "string" && rawAccount.trim()) return rawAccount.trim();
    const rawPhone = booking?.details.extras?.paymentPhone;
    if (typeof rawPhone === "string" && rawPhone.trim()) return rawPhone.trim();
    return "";
  }, [booking]);

  // Auto-simulate email receipt on page load for successful bookings
  useEffect(() => {
    if (isSuccess && booking) {
      const timer = setTimeout(() => {
        setEmailSent(true);
        setEmailTimestamp(
          new Date().toLocaleTimeString("en-ZM", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, booking]);

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans items-center justify-center px-4 text-center">
        <div className="max-w-md bg-surface rounded-3xl shadow-card p-8 space-y-3">
          <h1 className="text-[22px] font-medium text-on-surface/90">Waiting for payment verification</h1>
          <p className="text-[15px] text-on-surface-variant leading-relaxed">
            Redirecting you back to complete payment through the gateway...
          </p>
        </div>
      </div>
    );
  }

  if (!bookingRef && !status) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md mx-auto bg-surface rounded-3xl shadow-card p-8">
            <div className="h-14 w-14 rounded-full bg-surface-low flex items-center justify-center mx-auto mb-5">
              <Search className="h-6 w-6 text-on-surface-variant" />
            </div>
            <h1 className="text-[24px] font-medium tracking-tight mb-2 text-on-surface/90">
              No booking reference found
            </h1>
            <p className="text-on-surface-variant text-[15px] leading-relaxed mb-6">
              This page displays booking confirmations. Please open it using a valid booking link.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
            >
              Back to home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Status Header */}
        <div className="text-center mb-8">
          {isSuccess ? (
            <div className="inline-flex h-16 w-16 rounded-full bg-emerald-100 items-center justify-center mb-5">
              <CheckCircle2 className="h-8 w-8 text-emerald-700" />
            </div>
          ) : (
            <div className="inline-flex h-16 w-16 rounded-full bg-rose-100 items-center justify-center mb-5">
              <AlertCircle className="h-8 w-8 text-rose-600" />
            </div>
          )}

          <h1 className="text-[24px] sm:text-[28px] font-medium tracking-tight text-on-surface/85 leading-snug mb-2">
            {isSuccess
              ? "Booking confirmed"
              : isCancelled
                ? "Payment cancelled"
                : "Payment could not be completed"}
          </h1>
          <p className="text-on-surface/65 text-[15px] sm:text-[16px] max-w-md mx-auto leading-relaxed">
            {isSuccess
              ? "Your reservation is locked in. We've sent your receipt and trip details to your email."
              : isCancelled
                ? "The payment was cancelled before completion. No funds were charged."
                : "We could not verify your payment. Please try again or pick another method."}
          </p>
        </div>

        {/* Booking Details Card */}
        {booking && isSuccess && (
          <div className="bg-surface rounded-3xl shadow-card overflow-hidden mb-6">
            {/* Listing Image Header */}
            <div className="relative h-48 sm:h-52 overflow-hidden">
              <img
                src={booking.image}
                alt={booking.listingName}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <span className="inline-flex items-center rounded-full bg-gold px-3 py-1 text-[12px] font-semibold text-black/85 mb-2">
                  {booking.type === "stay"
                    ? "Stay"
                    : booking.type === "experience"
                      ? "Escape"
                      : "Transport"}
                </span>
                <h2 className="font-medium text-white text-[18px] sm:text-[20px] leading-snug">
                  {booking.listingName}
                </h2>
                <p className="text-white/90 text-[13px] sm:text-[14px] flex items-center gap-1.5 mt-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{booking.location}</span>
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              {/* Booking Reference Strip */}
              <div className="bg-purple-subtle/65 rounded-2xl px-4 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-on-surface/60">
                    Booking reference
                  </p>
                  <p className="font-mono font-semibold text-[19px] sm:text-[21px] text-on-surface/85 tracking-tight mt-0.5 truncate">
                    {booking.bookingRef}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(booking.bookingRef);
                    toast.success("Reference copied to clipboard");
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-surface text-purple font-semibold text-[13px] hover:bg-surface-container transition-colors shrink-0 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>

              {/* Trip Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DetailCard
                  icon={<CalendarDays className="h-4 w-4 text-purple" />}
                  label={booking.details.checkIn ? "Check-in" : "Date"}
                  value={
                    booking.details.checkIn
                      ? new Date(booking.details.checkIn).toLocaleDateString("en-ZM", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : booking.details.date
                        ? new Date(booking.details.date).toLocaleDateString("en-ZM", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"
                  }
                />
                {booking.details.checkOut && (
                  <DetailCard
                    icon={<CalendarDays className="h-4 w-4 text-purple" />}
                    label="Check-out"
                    value={new Date(booking.details.checkOut).toLocaleDateString("en-ZM", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  />
                )}
                <DetailCard
                  icon={<Users className="h-4 w-4 text-purple" />}
                  label="Guests"
                  value={`${booking.details.guests} guest${booking.details.guests > 1 ? "s" : ""}`}
                />
                <DetailCard
                  icon={<CreditCard className="h-4 w-4 text-purple" />}
                  label="Total paid"
                  value={`K${booking.amount.toLocaleString()}`}
                  highlight
                />
              </div>

              {/* Payment Method Row */}
              <div className="rounded-2xl bg-surface-low p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PaymentBadgeIcon methodName={paymentMethodLabel} />
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-on-surface/60">Paid with</p>
                    <p className="text-[14px] sm:text-[15px] font-semibold text-on-surface/85 truncate">
                      {paymentMethodLabel}
                    </p>
                    {paymentAccountLabel && (
                      <p className="text-[13px] text-on-surface/65 tabular-nums truncate">
                        {paymentAccountLabel}
                      </p>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-1 text-[12px] font-medium text-emerald-800/85 shrink-0">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Paid
                </span>
              </div>

              {/* Guest Details */}
              <div className="rounded-2xl bg-surface-low p-4 space-y-1">
                <p className="text-[12px] font-medium text-on-surface/60">Booked by</p>
                <p className="text-[15px] font-semibold text-on-surface/85">{booking.customerName}</p>
                <p className="text-[14px] text-on-surface/65 tabular-nums">
                  {booking.customerPhone}
                </p>
              </div>

              {/* Receipt Delivery Section */}
              <div className="rounded-2xl bg-emerald-50/75 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-emerald-700 shrink-0" />
                    <h3 className="text-[14px] font-medium text-emerald-950">Booking receipt</h3>
                  </div>
                  {emailSent && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <CheckCheck className="h-3.5 w-3.5" />
                      Delivered
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-surface/90">
                    <div className="w-8 h-8 rounded-full bg-purple-subtle flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4 text-purple" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-on-surface">
                        Confirmation to you
                      </p>
                      <p className="text-[12px] text-on-surface-variant truncate">
                        {booking.customerEmail || "guest@email.com"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {emailSent ? (
                        <span className="text-[12px] text-emerald-700 font-medium tabular-nums">
                          {emailTimestamp}
                        </span>
                      ) : sendingEmail ? (
                        <div className="h-3.5 w-3.5 rounded-full border-2 border-emerald-300 border-t-emerald-700 animate-spin" />
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-surface/90">
                    <div className="w-8 h-8 rounded-full bg-gold-subtle flex items-center justify-center shrink-0">
                      <User className="h-4 w-4 text-on-surface" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-on-surface">
                        Notification to host
                      </p>
                      <p className="text-[12px] text-on-surface-variant truncate">
                        {booking.hostName || "Nearby Escapes Verified Host"} (
                        {booking.hostEmail || "support@nearbyescapes.com"})
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {emailSent ? (
                        <span className="text-[12px] text-emerald-700 font-medium tabular-nums">
                          {emailTimestamp}
                        </span>
                      ) : sendingEmail ? (
                        <div className="h-3.5 w-3.5 rounded-full border-2 border-emerald-300 border-t-emerald-700 animate-spin" />
                      ) : null}
                    </div>
                  </div>
                </div>

                {!emailSent && (
                  <button
                    type="button"
                    onClick={async () => {
                      setSendingEmail(true);
                      await new Promise((r) => setTimeout(r, 1200));
                      setSendingEmail(false);
                      setEmailSent(true);
                      setEmailTimestamp(
                        new Date().toLocaleTimeString("en-ZM", {
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                      );
                      toast.success("Receipt sent to you and your host");
                    }}
                    disabled={sendingEmail}
                    className="w-full min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Mail className="h-4 w-4" />
                    {sendingEmail ? "Sending receipt..." : "Resend receipt"}
                  </button>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-1">
                <Link
                  href="/trips"
                  className="w-full min-h-[52px] rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] sm:text-[16px] flex items-center justify-center transition-colors shadow-sm"
                >
                  View my trips
                </Link>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/account/reviews/${booking.bookingRef}`}
                    className="min-h-[46px] rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors"
                  >
                    <Star className="h-4 w-4 fill-gold text-gold" />
                    Leave a review
                  </Link>
                  <Link
                    href="/"
                    className="min-h-[46px] rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface font-semibold text-[14px] flex items-center justify-center transition-colors"
                  >
                    Back to home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Failed / Cancelled / Missing booking state */}
        {(!isSuccess || !booking) && (
          <div className="bg-surface rounded-3xl shadow-card p-6 sm:p-8 text-center space-y-6">
            <div className="space-y-2">
              <p className="text-on-surface-variant text-[15px] leading-relaxed">
                {isSuccess && !booking
                  ? "Your payment succeeded, and we are still syncing the booking details on this device."
                  : isCancelled
                    ? "Your booking was not finalized and no charges were made to your account."
                    : "This can happen if a mobile money prompt timed out, funds were insufficient, or the connection dropped."}
              </p>
              {bookingRef && (
                <p className="text-[13px] text-on-surface-variant pt-1">
                  Reference:{" "}
                  <span className="font-mono font-semibold text-on-surface">{bookingRef}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {isSuccess ? (
                <Link
                  href="/trips"
                  className="min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] inline-flex items-center justify-center transition-colors"
                >
                  View my trips
                </Link>
              ) : (
                <Button
                  type="button"
                  onClick={() => router.back()}
                  className="min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Try again
                </Button>
              )}
              <Link
                href="/"
                className="min-h-[48px] px-6 rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface font-semibold text-[14px] inline-flex items-center justify-center transition-colors"
              >
                Back to home
              </Link>
            </div>
          </div>
        )}

        {/* Support Footer */}
        <div className="text-center mt-8 space-y-2">
          <p className="text-[13px] text-on-surface-variant">Need help with your booking?</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[13px]">
            <a
              href="mailto:support@nearbyescapes.com"
              className="text-purple font-semibold hover:underline inline-flex items-center gap-1.5 min-h-[44px]"
            >
              <Mail className="h-4 w-4" />
              Email support
            </a>
            <span className="text-on-surface-variant/40" aria-hidden="true">
              |
            </span>
            <a
              href="tel:+260970000000"
              className="text-purple font-semibold hover:underline inline-flex items-center gap-1.5 min-h-[44px] tabular-nums"
            >
              <Phone className="h-4 w-4" />
              +260 97 000 0000
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailCard({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-3.5 rounded-2xl ${
        highlight ? "bg-gold-subtle/60" : "bg-surface-low"
      }`}
    >
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-on-surface/60 mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <p
        className={`text-[15px] font-semibold tabular-nums ${
          highlight ? "text-on-surface/85" : "text-on-surface/80"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
