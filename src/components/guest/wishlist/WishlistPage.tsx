"use client";

import Link from "next/link";
import {
  Heart,
  MapPin,
  Star,
  Trash2,
  ArrowRight,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect } from "react";
import { useWishlistStore, getListingHref } from "@/store/wishlistStore";

export function WishlistPage() {
  const { items, removeItem, fetchFromBackend } = useWishlistStore();

  useEffect(() => {
    fetchFromBackend();
  }, [fetchFromBackend]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1">
        {/* Header */}
        <section className="bg-purple-deep pt-10 pb-14 sm:pt-14 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-black/85 shrink-0">
                <Heart className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-[28px] sm:text-[38px] font-medium tracking-tight text-white leading-tight">
                  My collections
                </h1>
                <p className="text-[15px] sm:text-[16px] text-white/80 mt-0.5">
                  {items.length > 0
                    ? `${items.length} saved ${items.length === 1 ? "listing" : "listings"}`
                    : "Your saved stays, escapes, and transport will appear here"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-6 pb-16">
          {items.length === 0 ? (
            <div className="bg-surface rounded-3xl shadow-card flex flex-col items-center justify-center py-20 px-6 text-center">
              <div className="h-16 w-16 rounded-2xl bg-gold-subtle flex items-center justify-center mb-5">
                <Heart className="h-8 w-8 text-gold-ink" />
              </div>
              <h2 className="text-[22px] sm:text-[26px] font-medium tracking-tight text-on-surface/90 mb-2">
                Nothing saved yet
              </h2>
              <p className="text-[15px] sm:text-[16px] text-on-surface-variant max-w-md mb-8 leading-relaxed">
                Tap the heart icon on any listing to save it here — your personal collection of
                stays, escapes, and transport across Zambia.
              </p>
              <Link
                href="/experiences"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] shadow-sm transition-colors"
              >
                <Search className="h-4 w-4" />
                Explore listings
              </Link>
            </div>
          ) : (
            <div className="bg-surface rounded-3xl shadow-card p-5 sm:p-7">
              <div className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("saved-scroll");
                    el?.scrollBy({ left: -400, behavior: "smooth" });
                  }}
                  className="hidden md:flex shrink-0 h-11 w-11 items-center justify-center rounded-full bg-surface-low hover:bg-surface-container text-on-surface transition-colors mr-3 z-10 cursor-pointer"
                  aria-label="Scroll saved items left"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div
                  id="saved-scroll"
                  className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide scroll-smooth flex-1 py-1"
                >
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="min-w-[270px] sm:min-w-[300px] lg:min-w-[320px] shrink-0"
                    >
                      <div className="group relative rounded-2xl bg-surface-low overflow-hidden h-full transition-shadow hover:shadow-card">
                        <Link href={getListingHref(item)} className="block">
                          <div className="relative h-48 overflow-hidden bg-surface-container">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                            <div className="absolute bottom-3 left-3">
                              <span className="rounded-full bg-surface px-3 py-1 text-[13px] font-semibold text-on-surface shadow-sm tabular-nums">
                                K{item.price}
                                <span className="font-normal text-on-surface-variant"> / night</span>
                              </span>
                            </div>
                          </div>
                        </Link>

                        <div className="p-4">
                          <Link
                            href={getListingHref(item)}
                            className="font-semibold text-[16px] text-on-surface hover:text-purple transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[13px] text-on-surface-variant flex items-center gap-1 mt-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </p>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-gold text-gold" />
                              <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                                {item.rating}
                              </span>
                              <span className="text-[13px] text-on-surface-variant tabular-nums">
                                ({item.reviews})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="h-10 w-10 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              aria-label={`Remove ${item.name} from saved`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("saved-scroll");
                    el?.scrollBy({ left: 400, behavior: "smooth" });
                  }}
                  className="hidden md:flex shrink-0 h-11 w-11 items-center justify-center rounded-full bg-surface-low hover:bg-surface-container text-on-surface transition-colors ml-3 z-10 cursor-pointer"
                  aria-label="Scroll saved items right"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex justify-center mt-8">
                <Link
                  href="/experiences"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
                >
                  <Search className="h-4 w-4" />
                  Discover more
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
