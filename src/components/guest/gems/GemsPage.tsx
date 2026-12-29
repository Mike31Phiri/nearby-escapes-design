"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Star, ArrowRight, Diamond } from "lucide-react";
import { fetchExperiences } from "@/lib/api/discovery";
import type { Experience } from "@/types/entities";

export function GemsPage() {
  const [gems, setGems] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadGems() {
      try {
        setIsLoading(true);
        const data = await fetchExperiences({ limit: 30 });
        if (isMounted) {
          setGems(data);
        }
      } catch (err) {
        console.error("Failed to load gems from API:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    loadGems();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-purple-deep pt-10 pb-14 sm:pt-14 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-black/85 shrink-0">
                <Diamond className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-[28px] sm:text-[38px] font-medium tracking-tight text-white leading-tight">
                  Hidden gems
                </h1>
                <p className="text-[15px] sm:text-[16px] text-white/80 mt-0.5 max-w-2xl">
                  Off-the-beaten-path treasures across Zambia, handpicked for the curious traveler.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Gems Grid */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-6 pb-16">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-3xl bg-surface shadow-card p-4 flex flex-col sm:flex-row gap-4 animate-pulse"
                >
                  <div className="h-44 sm:h-40 sm:w-52 rounded-2xl bg-surface-container shrink-0" />
                  <div className="flex-1 flex flex-col justify-between py-2">
                    <div className="space-y-2.5">
                      <div className="h-5 bg-surface-container rounded w-3/4" />
                      <div className="h-4 bg-surface-container rounded w-1/2" />
                    </div>
                    <div className="h-9 bg-surface-container rounded-xl w-1/3 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : gems.length === 0 ? (
            <div className="rounded-3xl bg-surface shadow-card p-12 text-center">
              <div className="h-14 w-14 rounded-2xl bg-gold-subtle flex items-center justify-center mx-auto mb-4">
                <Diamond className="h-7 w-7 text-gold-ink" />
              </div>
              <h3 className="font-medium text-[20px] text-on-surface/90">
                No hidden gems available yet
              </h3>
              <p className="text-[15px] text-on-surface-variant mt-1.5 max-w-md mx-auto">
                Check back soon as new authentic local escapes are added.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {gems.map((gem) => {
                const gemAny = gem as any;
                const img =
                  gemAny.images?.[0] ||
                  gem.image ||
                  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=70";
                const title = gemAny.title || gem.name || "Hidden gem";
                const reviewsCount = gemAny.reviewsCount ?? gemAny.reviews ?? 0;

                return (
                  <article
                    key={gem.id}
                    className="group relative rounded-3xl bg-surface shadow-card hover:shadow-card-hover transition-shadow overflow-hidden flex flex-col sm:flex-row"
                  >
                    {/* Image */}
                    <div className="relative h-48 sm:h-auto sm:w-52 shrink-0 overflow-hidden bg-surface-container">
                      <img
                        src={img}
                        alt={title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent sm:bg-gradient-to-r sm:from-black/25 sm:to-transparent" />
                      <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-black/85 text-[12px] font-semibold shadow-sm">
                          <Diamond className="h-3 w-3" />
                          Hidden gem
                        </span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-[18px] text-on-surface/90 group-hover:text-purple transition-colors leading-snug">
                          {title}
                        </h3>
                        <p className="text-[14px] text-on-surface-variant flex items-center gap-1.5 mt-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{gem.location}</span>
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                          <Star className="h-4 w-4 fill-gold text-gold" />
                          <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                            {gem.rating || 5.0}
                          </span>
                          <span className="text-[13px] text-on-surface-variant tabular-nums">
                            ({reviewsCount} reviews)
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/60">
                        <div>
                          <span className="text-[20px] font-semibold text-on-surface tabular-nums">
                            K{gem.price}
                          </span>
                          <span className="text-[13px] text-on-surface-variant"> / person</span>
                        </div>
                        <Link
                          href={`/listings/experiences/${gem.id}`}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-gold hover:bg-gold-hover text-black/85 text-[13px] font-semibold transition-colors"
                        >
                          Explore
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom note */}
          <div className="mt-12 rounded-3xl bg-surface shadow-card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p className="text-[15px] text-on-surface-variant max-w-lg leading-relaxed">
              Know an off-the-beaten-path stay or local escape that belongs on Nearby Escapes?
            </p>
            <Link
              href="/become-host"
              className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] shrink-0 transition-colors"
            >
              Share a hidden gem
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
