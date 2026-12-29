"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Star,
  ChevronLeft,
  CheckCircle2,
  Camera,
  MessageSquare,
  MapPin,
  CalendarDays,
  Users,
  Home,
  Heart,
  Sparkles,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBookingStore } from "@/store/bookingStore";
import { useReviewStore } from "@/store/reviewStore";
import { toast } from "sonner";

interface ReviewPageProps {
  bookingRef: string;
}

const successTips = [
  { icon: Heart, text: "Your review helps other guests make better choices" },
  { icon: Sparkles, text: "Hosts love hearing from happy guests" },
  { icon: Home, text: "You can edit your review within 48 hours" },
];

export function ReviewPage({ bookingRef }: ReviewPageProps) {
  const { getBookingByRef } = useBookingStore();
  const booking = useMemo(() => getBookingByRef(bookingRef), [bookingRef, getBookingByRef]);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState("");
  const [nickname, setNickname] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md mx-auto bg-surface rounded-3xl shadow-card p-8">
            <div className="h-14 w-14 rounded-2xl bg-gold-subtle flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-7 w-7 text-gold-ink" />
            </div>
            <h1 className="text-[24px] font-medium tracking-tight text-on-surface/90 mb-2">
              Booking not found
            </h1>
            <p className="text-on-surface-variant text-[15px] leading-relaxed mb-6">
              We couldn&apos;t find a booking with this reference. Please check your booking details
              and try again.
            </p>
            <Link
              href="/trips"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
            >
              <Home className="h-4 w-4" /> Go to my trips
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const canSubmit = rating > 0 && content.trim().length >= 10;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      useReviewStore.getState().addReview({
        listingId: booking.listingId,
        listingName: booking.listingName,
        listingType: (booking.type as any) || "stay",
        bookingRef: booking.bookingRef,
        rating,
        text: content.trim(),
        guestName: nickname.trim() || booking.customerName || "Guest",
      });
      await new Promise((r) => setTimeout(r, 600));
      setSubmitted(true);
      toast.success("Review submitted! Thank you for sharing your experience.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans">
        <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="bg-surface rounded-3xl shadow-card p-8 text-center">
            <div className="inline-flex h-16 w-16 rounded-full bg-emerald-100 items-center justify-center mb-5">
              <CheckCircle2 className="h-8 w-8 text-emerald-700" />
            </div>
            <h1 className="text-[28px] font-medium tracking-tight text-on-surface/90 mb-2">
              Review submitted
            </h1>
            <p className="text-on-surface-variant text-[15px] mb-3 leading-relaxed">
              Thank you for reviewing{" "}
              <strong className="text-on-surface">{booking.listingName}</strong>
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-4 mb-7">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-6 w-6",
                    i < rating ? "fill-gold text-gold" : "fill-surface-container text-surface-container",
                  )}
                />
              ))}
            </div>

            <div className="text-left space-y-3 mb-8 bg-surface-low rounded-2xl p-4">
              {successTips.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-start gap-3 text-[14px] text-on-surface-variant">
                  <Icon className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/trips"
                className="min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] flex items-center justify-center gap-2 transition-colors"
              >
                <Home className="h-4 w-4" /> Back to my trips
              </Link>
              <Link
                href={`/listings/${booking.type === "stay" ? "stays" : booking.type === "experience" ? "experiences" : "transport"}/${booking.listingId}`}
                className="min-h-[48px] px-6 rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface font-semibold text-[15px] flex items-center justify-center gap-2 transition-colors"
              >
                View listing
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Back link */}
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors mb-6 min-h-[44px]"
        >
          <ChevronLeft className="h-4 w-4 text-gold-ink" />
          Back to my trips
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[30px] sm:text-[36px] font-medium tracking-tight text-on-surface/90 leading-tight mb-2">
            Leave a review
          </h1>
          <p className="text-on-surface-variant text-[16px] leading-relaxed">
            Share your experience to help other travelers pick their next escape.
          </p>
        </div>

        {/* Booking Summary Card */}
        <div className="flex items-center gap-4 p-4 sm:p-5 rounded-3xl bg-surface shadow-card mb-6">
          <div className="h-16 w-16 rounded-2xl overflow-hidden bg-surface-container shrink-0">
            <img
              src={booking.image}
              alt={booking.listingName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[16px] text-on-surface line-clamp-1">
              {booking.listingName}
            </p>
            <p className="text-[13px] text-on-surface-variant flex items-center gap-1 mt-0.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{booking.location}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[12px] text-on-surface-variant mt-1">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {booking.details.checkIn
                  ? new Date(booking.details.checkIn).toLocaleDateString("en-ZM", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {booking.details.guests} guest{booking.details.guests > 1 ? "s" : ""}
              </span>
            </div>
          </div>
          <span className="text-[12px] font-semibold text-gold-ink bg-gold-subtle px-3 py-1 rounded-full shrink-0">
            {booking.type === "stay"
              ? "Stay"
              : booking.type === "experience"
                ? "Escape"
                : "Transport"}
          </span>
        </div>

        {/* Overall Rating */}
        <div className="bg-surface rounded-3xl p-6 shadow-card mb-4">
          <h2 className="font-medium text-on-surface/90 text-[18px] mb-1">Overall rating</h2>
          <p className="text-[14px] text-on-surface-variant mb-4">
            Tap a star to rate your experience
          </p>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-transform duration-150 cursor-pointer p-1"
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              >
                <Star
                  className={cn(
                    "h-10 w-10 sm:h-11 sm:w-11 transition-colors duration-150",
                    (hoverRating || rating) >= star
                      ? "fill-gold text-gold"
                      : "fill-surface-container text-surface-container hover:fill-gold/40 hover:text-gold/40",
                  )}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="text-[16px] font-semibold text-on-surface ml-2 tabular-nums">
                {rating}/5
              </span>
            )}
          </div>
        </div>

        {/* Written Review */}
        <div className="bg-surface rounded-3xl p-6 shadow-card mb-4">
          <h2 className="font-medium text-on-surface/90 text-[18px] mb-1">Your review</h2>
          <p className="text-[14px] text-on-surface-variant mb-3">
            What stood out about your stay, escape, or trip?
          </p>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            placeholder="Share the details of your experience — the good, the unexpected, and the unforgettable..."
            className="w-full rounded-2xl bg-surface-low px-4 py-3.5 text-[16px] sm:text-[15px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-gold resize-none transition-all"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              {content.length} / 5000 characters
            </span>
            {content.trim().length < 10 && content.length > 0 && (
              <span className="text-[12px] text-rose-600 font-medium">Minimum 10 characters</span>
            )}
          </div>
        </div>

        {/* Add Photos (placeholder) */}
        <div className="bg-surface rounded-3xl p-6 shadow-card mb-4">
          <h2 className="font-medium text-on-surface/90 text-[18px] mb-1">Add photos (optional)</h2>
          <p className="text-[14px] text-on-surface-variant mb-3">
            Show off your experience — photos make reviews more helpful.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toast.success("Photo upload coming soon!")}
              className="flex items-center justify-center h-20 w-20 rounded-2xl border-2 border-dashed border-outline-variant hover:border-gold hover:bg-gold-subtle/40 transition-all text-on-surface-variant hover:text-gold-ink cursor-pointer"
            >
              <Camera className="h-6 w-6" />
            </button>
            <span className="text-[13px] text-on-surface-variant">Upload up to 5 photos</span>
          </div>
        </div>

        {/* Display Name */}
        <div className="bg-surface rounded-3xl p-6 shadow-card mb-6">
          <h2 className="font-medium text-on-surface/90 text-[18px] mb-1">Display name</h2>
          <p className="text-[14px] text-on-surface-variant mb-3">
            This name will appear publicly with your review.
          </p>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Your name or nickname"
            className="w-full min-h-[48px] rounded-2xl bg-surface-low px-4 text-[16px] sm:text-[15px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-gold transition-all"
          />
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
          className={cn(
            "w-full min-h-[52px] rounded-2xl font-semibold text-[16px] flex items-center justify-center gap-2 transition-all",
            canSubmit && !submitting
              ? "bg-gold text-black/85 hover:bg-gold-hover shadow-sm cursor-pointer"
              : "bg-surface-container text-on-surface-variant/60 cursor-not-allowed",
            submitting && "opacity-70",
          )}
        >
          {submitting ? (
            <>
              <div className="h-4 w-4 rounded-full border-2 border-black/30 border-t-black animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit review
            </>
          )}
        </button>

        <p className="text-center text-[12px] text-on-surface-variant mt-3">
          Your review will be visible on the listing page after moderation.
        </p>
      </main>
    </div>
  );
}
