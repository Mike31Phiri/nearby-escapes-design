"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EscapeCardData {
  /** Destination / experience name shown on the card. */
  name: string;
  image: string;
  location?: string;
  /** Hero blurb from the public listing API. */
  description?: string;
  price?: number;
  /** Price unit label, e.g. "person" or "night". */
  priceUnit?: string;
  /** Count of published listings at this destination. */
  listingCount?: number;
}

export interface EscapeCardProps {
  escape: EscapeCardData;
  /** Link target. Defaults to the destination detail page. */
  href: string;
  className?: string;
}

/** Reusable card for escapes (destinations and attraction-led escapes). */
export function EscapeCard({ escape, href, className }: EscapeCardProps) {
  const [saved, setSaved] = useState(false);
  const hasPrice = typeof escape.price === "number" && escape.price > 0;

  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-surface shadow-card hover:shadow-card-hover transition-shadow duration-150",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
        <img
          src={escape.image}
          alt={escape.name}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-label-sm font-medium text-on-surface backdrop-blur-sm">
          Escape
        </span>
        <button
          type="button"
          aria-label="Save escape"
          aria-pressed={saved}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setSaved((value) => !value);
          }}
          className={cn(
            "absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 backdrop-blur-sm shadow-sm transition-colors duration-150 cursor-pointer",
            saved ? "text-gold" : "text-gold-ink hover:text-gold",
          )}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-gold text-gold")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-1">
          {escape.location && (
            <span className="truncate text-[12px] sm:text-[13px] font-normal text-on-surface-variant">
              {escape.location}
            </span>
          )}
          <h3 className="mt-0.5 line-clamp-1 text-[15px] sm:text-[16px] font-medium leading-snug tracking-tight text-on-surface/90">
            {escape.name}
          </h3>
          {escape.description && (
            <p className="mt-0.5 line-clamp-2 text-[13px] font-normal text-on-surface-variant leading-relaxed">
              {escape.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {hasPrice ? (
            <div className="flex items-baseline gap-1">
              <span className="text-[16px] sm:text-[17px] font-semibold tabular-nums text-on-surface">
                K{escape.price}
              </span>
              <span className="text-[12px] font-normal text-on-surface-variant">
                / {escape.priceUnit ?? "person"}
              </span>
            </div>
          ) : (
            <span className="text-[12px] sm:text-[13px] font-normal text-on-surface-variant">
              {escape.listingCount ? `${escape.listingCount} listings` : "Explore"}
            </span>
          )}
          <span className="shrink-0 rounded-full bg-surface-container group-hover:bg-gold px-3.5 py-1.5 text-[12px] font-semibold text-on-surface transition-colors">
            View
          </span>
        </div>
      </div>
    </Link>
  );
}
