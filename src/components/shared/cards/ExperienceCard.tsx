"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Experience } from "@/types/entities";
import { categoryLabels } from "@/types/entities";

export interface ExperienceCardProps {
  exp: Experience;
  /** Link target. Defaults to the experience detail page. */
  href?: string;
  className?: string;
}

/** Reusable experience listing card. */
export function ExperienceCard({ exp, href, className }: ExperienceCardProps) {
  const [saved, setSaved] = useState(false);
  const label = categoryLabels[exp.category] ?? "Experience";

  return (
    <Link
      href={href ?? `/experiences/${exp.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface hover:border-purple transition-colors duration-150",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
        <img
          src={exp.image}
          alt={exp.name}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-label-sm font-medium text-on-surface backdrop-blur-sm">
          {label}
        </span>
        <button
          type="button"
          aria-label="Save experience"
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
            <span className="truncate text-body-sm text-on-surface-variant">{exp.location}</span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-label-sm font-medium text-on-surface">
              <Star className="h-3.5 w-3.5 fill-purple text-purple" />
              {exp.rating} ({exp.reviews})
            </span>
          </div>
          <h3 className="mt-0.5 line-clamp-1 text-title-md font-semibold tracking-tight text-on-surface">
            {exp.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5">
          <div className="flex items-baseline gap-1">
            <span className="text-title-md font-semibold tabular-nums text-on-surface">
              K{exp.price}
            </span>
            <span className="text-body-sm text-on-surface-variant">/ person</span>
          </div>
          <span className="rounded-full bg-purple-subtle px-2.5 py-0.5 text-label-sm font-medium text-on-purple-subtle">
            {exp.duration ?? "Instant book"}
          </span>
        </div>
      </div>
    </Link>
  );
}
