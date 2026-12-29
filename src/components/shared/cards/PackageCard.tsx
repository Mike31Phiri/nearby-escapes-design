"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Package } from "@/types/entities";

export interface PackageCardProps {
  pkg: Package;
  /** Link target. Defaults to the package detail page. */
  href?: string;
  className?: string;
}

/** Reusable curated package card. Packages are admin-curated bundles of stay + experience + transport. */
export function PackageCard({ pkg, href, className }: PackageCardProps) {
  const [saved, setSaved] = useState(false);

  return (
    <Link
      href={href ?? `/packages/${pkg.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-surface shadow-card hover:shadow-card-hover transition-shadow duration-150",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
        <img
          src={pkg.image}
          alt={pkg.name}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-label-sm font-medium text-on-surface backdrop-blur-sm">
          Package
        </span>
        <button
          type="button"
          aria-label="Save package"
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
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] sm:text-[13px] font-normal text-on-surface-variant">
              {pkg.location}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[12px] sm:text-[13px] font-semibold text-on-surface tabular-nums">
              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
              {pkg.rating ? pkg.rating.toFixed(1) : "New"}
            </span>
          </div>
          <h3 className="mt-0.5 line-clamp-1 text-[15px] sm:text-[16px] font-medium leading-snug tracking-tight text-on-surface/90">
            {pkg.name}
          </h3>
          {pkg.duration && (
            <span className="text-[12px] font-normal text-on-surface-variant">{pkg.duration}</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] sm:text-[17px] font-semibold tabular-nums text-on-surface">
              K{pkg.price}
            </span>
            <span className="text-[12px] font-normal text-on-surface-variant">/ person</span>
          </div>
          <span className="shrink-0 rounded-full bg-gold group-hover:bg-gold-hover px-3.5 py-1.5 text-[12px] font-semibold text-black/85 transition-colors">
            Book
          </span>
        </div>
      </div>
    </Link>
  );
}
