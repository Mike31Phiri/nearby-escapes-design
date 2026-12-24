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
        "group flex flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface hover:border-purple transition-colors duration-150",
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
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-on-surface backdrop-blur-sm hover:text-purple transition-colors duration-150 cursor-pointer"
        >
          <Heart className={cn("h-4 w-4", saved && "fill-purple text-purple")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-body-sm text-on-surface-variant">{route.operator}</span>
            <span className="shrink-0 text-label-sm font-medium text-on-surface">
              {route.duration}
            </span>
          </div>
          <h3 className="mt-0.5 flex items-center gap-1.5 line-clamp-1 text-title-md font-semibold tracking-tight text-on-surface">
            <span className="truncate">{route.from}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" />
            <span className="truncate">{route.to}</span>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5">
          <div className="flex items-baseline gap-1">
            <span className="text-title-md font-semibold tabular-nums text-on-surface">
              K{route.price}
            </span>
            <span className="text-body-sm text-on-surface-variant">/ {rateLabel}</span>
          </div>
          <span className="rounded-full bg-purple-subtle px-2.5 py-0.5 text-label-sm font-medium text-on-purple-subtle">
            {route.departures || "Book seat"}
          </span>
        </div>
      </div>
    </Link>
  );
}
