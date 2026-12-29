"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Transport } from "@/types/entities";

export interface TransportCardProps {
  route: Transport;
  /** Link target. Defaults to the transport detail page. */
  href?: string;
  className?: string;
}

/** Reusable transport listing card. */
export function TransportCard({ route, href, className }: TransportCardProps) {
  const [saved, setSaved] = useState(false);
  const isPrivate = route.kind ? route.kind === "private" : true;
  const rateLabel = route.rateUnit === "day" ? "day" : "trip";

  return (
    <Link
      href={href ?? `/transport/${route.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-surface shadow-card hover:shadow-card-hover transition-shadow duration-150",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
        <img
          src={route.image}
          alt={`${route.from} to ${route.to}`}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-label-sm font-medium text-on-surface backdrop-blur-sm">
          {isPrivate ? "Private transfer" : "Shared shuttle"}
        </span>
        <button
          type="button"
          aria-label="Save transport"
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
              {route.operator}
            </span>
            <span className="shrink-0 text-[12px] sm:text-[13px] font-medium text-on-surface">
              {route.duration}
            </span>
          </div>
          <h3 className="mt-0.5 flex items-center gap-1.5 line-clamp-1 text-[15px] sm:text-[16px] font-medium leading-snug tracking-tight text-on-surface/90">
            <span className="truncate">{route.from}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-ink" />
            <span className="truncate">{route.to}</span>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] sm:text-[17px] font-semibold tabular-nums text-on-surface">
              K{route.price}
            </span>
            <span className="text-[12px] font-normal text-on-surface-variant">/ {rateLabel}</span>
          </div>
          <span className="shrink-0 rounded-full bg-gold group-hover:bg-gold-hover px-3.5 py-1.5 text-[12px] font-semibold text-black/85 transition-colors">
            Book
          </span>
        </div>
      </div>
    </Link>
  );
}
