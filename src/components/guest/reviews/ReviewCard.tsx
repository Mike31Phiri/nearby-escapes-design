"use client";

import { ShieldCheck, Star, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Display-ready review / comment shape used by every ReviewCard. */
export interface ReviewCardData {
  id: string;
  author: string;
  rating: number;
  content: string;
  date?: string;
  authorLocation?: string;
  avatar?: string;
  verified?: boolean;
}

/**
 * Raw review shapes that arrive from the API, the mock data files or the
 * listing detail pages (userName/comment, author/content, createdAt/date...).
 */
export interface RawReview {
  id?: string | number;
  author?: string;
  userName?: string;
  rating?: number | string;
  content?: string;
  comment?: string;
  date?: string;
  createdAt?: string;
  authorLocation?: string;
  avatar?: string;
  verified?: boolean;
  [key: string]: unknown;
}

function formatDate(value?: string): string | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Normalise any review/comment object into the card model. */
export function toReviewCard(raw: RawReview, index = 0): ReviewCardData {
  const numericRating = Number(raw.rating);
  const author = String(raw.author || raw.userName || "Guest").trim() || "Guest";
  return {
    id: String(raw.id ?? `review-${index}`),
    author,
    rating: Number.isFinite(numericRating) ? Math.max(0, Math.min(5, numericRating)) : 5,
    content: String(raw.content || raw.comment || "").trim(),
    date: raw.date || formatDate(raw.createdAt),
    authorLocation: raw.authorLocation,
    avatar: raw.avatar,
    verified: raw.verified ?? true,
  };
}

/** Map a list of raw reviews into card models. Use with `.map(ReviewCard)`. */
export function mapReviewsToCards(reviews: RawReview[] = []): ReviewCardData[] {
  return reviews.map((review, index) => toReviewCard(review, index));
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export interface ReviewCardProps {
  review: ReviewCardData | RawReview;
  /** `compact` is used inside modals and carousels, `default` on detail pages. */
  variant?: "default" | "compact";
  className?: string;
  helpfulCount?: number;
  helpfulActive?: boolean;
  onHelpful?: () => void;
}

/**
 * Reusable single review / comment card.
 * Used by ReviewSection and by every listing detail page review list.
 */
export function ReviewCard({
  review,
  variant = "default",
  className,
  helpfulCount,
  helpfulActive = false,
  onHelpful,
}: ReviewCardProps) {
  const r = toReviewCard(review as RawReview);
  const compact = variant === "compact";

  return (
    <article
      className={cn(
        "rounded-2xl border border-neutral-200 bg-white",
        compact ? "p-3.5 space-y-2" : "p-4 space-y-2.5",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {r.avatar ? (
            <img
              src={r.avatar}
              alt=""
              className="w-8 h-8 rounded-full object-cover shrink-0"
              loading="lazy"
            />
          ) : (
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-purple/10 text-purple flex items-center justify-center font-bold text-xs shrink-0"
            >
              {initials(r.author)}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-medium text-sm text-neutral-900 truncate">{r.author}</span>
              {r.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-purple/10 px-1.5 py-0.5 text-[10px] font-semibold text-purple whitespace-nowrap">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              )}
            </div>
            {(r.authorLocation || r.date) && (
              <p className="text-[11px] font-normal text-neutral-400 truncate">
                {[r.authorLocation, r.date].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-0.5 text-xs font-medium text-neutral-700 shrink-0 tabular-nums"
          aria-label={`Rated ${r.rating.toFixed(1)} out of 5`}
        >
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
          <span>{r.rating.toFixed(1)}</span>
        </div>
      </header>

      {r.content && (
        <p
          className={cn(
            "text-neutral-700 font-normal leading-relaxed whitespace-pre-line",
            compact ? "text-xs" : "text-xs sm:text-[13px] line-clamp-4",
          )}
        >
          &ldquo;{r.content}&rdquo;
        </p>
      )}

      {onHelpful && (
        <footer className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={onHelpful}
            aria-pressed={helpfulActive}
            className={cn(
              "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-normal transition-colors cursor-pointer",
              helpfulActive ? "text-purple font-medium" : "text-neutral-400 hover:text-purple",
            )}
          >
            <ThumbsUp className="h-3 w-3" aria-hidden="true" />
            Helpful{helpfulCount ? ` (${helpfulCount})` : ""}
          </button>
        </footer>
      )}
    </article>
  );
}
