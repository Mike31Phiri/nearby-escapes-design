"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Headset,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  HeroSearchBar,
  type AutocompleteOption,
  type HeroCategory,
} from "@/components/guest/home/HeroSearchBar";
import {
  mockExperiences,
  mockPackages,
  mockStays,
  type Experience,
  type Stay,
  type Transport,
} from "@/lib/mock-data";
import { fetchAllListings } from "@/lib/api/discovery";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@/lib/utils";

const VALUE_STRIP_ITEMS = [
  {
    icon: CalendarCheck,
    title: "Free cancellation",
    desc: "Stay flexible on most escapes",
  },
  {
    icon: ShieldCheck,
    title: "Vetted local hosts",
    desc: "Verified guides & lodges",
  },
  {
    icon: Wallet,
    title: "Transparent & Local Pricing",
    desc: "No hidden FX fees at checkout",
  },
  {
    icon: Headset,
    title: "Local support",
    desc: "Lusaka-based travel team",
  },
];

const WHY_BOOK_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Vetted local hosts",
    desc: "Every guide, lodge, and 4×4 operator is verified by our Lusaka team before going live.",
  },
  {
    icon: Wallet,
    title: "Local Pricing (ZMW)",
    desc: "Book in Zambian Kwacha with Mobile Money or card — zero hidden FX fees at checkout.",
  },
  {
    icon: CalendarCheck,
    title: "Flexible cancellation",
    desc: "Plans shift. Enjoy free cancellation on most escapes and stays up to 48 hours ahead.",
  },
  {
    icon: Headset,
    title: "Local support, 7 days",
    desc: "Reach our travel team anytime before, during, or after your escape.",
  },
];

const TOP_DESTINATIONS = [
  {
    name: "Livingstone",
    subtitle: "42 escapes",
    href: "/livingstone/stays",
    image: "https://images.unsplash.com/photo-1589979481223-deb893043163?w=600&q=80",
  },
  {
    name: "Lower Zambezi",
    subtitle: "28 escapes",
    href: "/lower-zambezi/stays",
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&q=80",
  },
  {
    name: "Kafue River",
    subtitle: "19 escapes",
    href: "/kafue-national-park/stays",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80",
  },
  {
    name: "Lusaka",
    subtitle: "34 stays",
    href: "/lusaka/stays",
    image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&q=80",
  },
  {
    name: "Siavonga",
    subtitle: "16 stays",
    href: "/lake-kariba/stays",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&q=80",
  },
  {
    name: "South Luangwa",
    subtitle: "22 safaris",
    href: "/south-luangwa/stays",
    image: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=600&q=80",
  },
];

const ESCAPE_BADGES: Record<number, { label: string; tone: "neutral" | "tint" }> = {
  0: { label: "Top Rated", tone: "neutral" },
};

function CardSkeleton() {
  return (
    <div className="w-[248px] sm:w-[264px] shrink-0 snap-start lg:w-auto rounded-2xl bg-surface border border-outline-variant overflow-hidden flex flex-col">
      <div className="aspect-[4/3] bg-surface-container animate-pulse" />
      <div className="p-3.5 sm:p-4 flex flex-col gap-2 sm:gap-2.5">
        <div className="h-3.5 w-2/3 bg-surface-container rounded animate-pulse" />
        <div className="h-4 w-5/6 bg-surface-container rounded animate-pulse" />
        <div className="h-3.5 w-1/3 bg-surface-container rounded animate-pulse" />
        <div className="pt-2 border-t border-outline-variant flex flex-col gap-1.5">
          <div className="h-3 w-1/2 bg-surface-container rounded animate-pulse" />
          <div className="h-4 w-1/3 bg-surface-container rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const [activeCategory, setActiveCategory] = useState<HeroCategory>("escapes");
  const [stays, setStays] = useState<Stay[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [transports, setTransports] = useState<Transport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeWhyIndex, setActiveWhyIndex] = useState(0);

  const whyBookScrollRef = useRef<HTMLDivElement>(null);
  const isWhyPausedRef = useRef(false);
  const whyResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isSaved, addItem, removeItem } = useWishlistStore();

  const scrollToWhyCard = (index: number) => {
    const el = whyBookScrollRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setActiveWhyIndex(index);
  };

  const pauseWhyAutoScroll = () => {
    isWhyPausedRef.current = true;
    if (whyResumeTimerRef.current) {
      clearTimeout(whyResumeTimerRef.current);
      whyResumeTimerRef.current = null;
    }
  };

  const resumeWhyAutoScrollSoon = () => {
    if (whyResumeTimerRef.current) clearTimeout(whyResumeTimerRef.current);
    whyResumeTimerRef.current = setTimeout(() => {
      isWhyPausedRef.current = false;
    }, 2500);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      if (window.innerWidth >= 640 || isWhyPausedRef.current) return;
      const el = whyBookScrollRef.current;
      if (!el || el.clientWidth === 0) return;
      const current = Math.round(el.scrollLeft / el.clientWidth);
      const next = (current + 1) % WHY_BOOK_ITEMS.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
      setActiveWhyIndex(next);
    }, 3800);

    return () => {
      clearInterval(interval);
      if (whyResumeTimerRef.current) clearTimeout(whyResumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchAllListings()
      .then((data) => {
        if (!isMounted) return;
        setStays(data.stays);
        setExperiences(data.experiences);
        setTransports(data.transports);
        setIsLoading(false);
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const displayedEscapes = useMemo(() => {
    const source = experiences.length > 0 ? experiences : mockExperiences;
    return source.slice(0, 4);
  }, [experiences]);

  const displayedStays = useMemo(() => {
    const source = stays.length > 0 ? stays : mockStays;
    return source.slice(0, 3);
  }, [stays]);

  const featuredPackage = mockPackages[0];

  const autocompleteSuggestions = useMemo<AutocompleteOption[]>(() => {
    const expSource = experiences.length > 0 ? experiences : mockExperiences;
    const staySource = stays.length > 0 ? stays : mockStays;
    const items: AutocompleteOption[] = [];
    for (const exp of expSource) {
      items.push({ title: exp.name, sub: `${exp.location} · Escape`, kind: "escape" });
    }
    for (const stay of staySource) {
      items.push({ title: stay.name, sub: `${stay.location} · Stay`, kind: "stay" });
    }
    for (const t of transports) {
      items.push({
        title: `${t.from} to ${t.to}`,
        sub: `${t.operator} · Transport`,
        kind: "transport",
      });
    }
    for (const pkg of mockPackages) {
      items.push({ title: pkg.name, sub: `${pkg.duration} · Package`, kind: "package" });
    }
    return items;
  }, [experiences, stays, transports]);

  const handleToggleFavorite = async (
    e: React.MouseEvent,
    item: {
      id: string;
      name: string;
      image: string;
      price: number;
      location: string;
      rating: number;
      type: "stay" | "experience";
    },
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (isSaved(item.id)) {
        await removeItem(item.id);
        toast.success(`Removed ${item.name} from saved`);
      } else {
        await addItem(item);
        toast.success(`Saved ${item.name}`, {
          icon: <Heart className="h-4 w-4 fill-ne-primary text-ne-primary" />,
        });
      }
    } catch {
      toast.error("Could not update your saved collection.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-instrument antialiased overflow-x-hidden">
      {/* 1. Clean No-Image Hero (Leads with Escapes) */}
      <section className="bg-surface pt-8 pb-7 sm:pt-12 sm:pb-10 lg:pt-16 lg:pb-12 border-b border-outline-variant">
        <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 flex flex-col items-center text-center gap-5 sm:gap-7">
          <div className="flex flex-col items-center gap-2 max-w-2xl">
            <h1 className="font-instrument text-display-lg-mobile sm:text-display-lg font-semibold text-on-surface tracking-tight">
              Find an{" "}
              <span className="font-script text-[1.25em] leading-none text-ne-primary font-normal lowercase relative -top-0.5">
                escape
              </span>{" "}
              that suits you
            </h1>
          </div>

          <HeroSearchBar
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            extraSuggestions={autocompleteSuggestions}
          />
        </div>
      </section>

      {/* 2. Compact Value Strip */}
      <section className="hidden md:block bg-surface-low/60 border-b border-outline-variant">
        <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {VALUE_STRIP_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-full bg-purple-tint text-on-purple-tint inline-flex items-center justify-center shrink-0">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <p className="text-label-md font-medium text-on-surface leading-snug">{title}</p>
                <p className="text-body-sm text-on-surface-variant leading-snug">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Main Content Sections */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 py-8 sm:py-10 lg:py-14 flex flex-col gap-10 sm:gap-12 lg:gap-14">
        {/* Popular Escapes */}
        <section id="section-escapes" className="flex flex-col gap-4 sm:gap-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface">
              Popular Escapes
            </h2>
            <Link
              href="/experiences"
              className="inline-flex items-center gap-1.5 text-label-sm sm:text-label-md font-medium text-ne-primary hover:underline shrink-0"
            >
              <span>See all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory gap-4 sm:gap-5 -mx-5 px-5 scroll-px-5 pb-1 after:content-[''] after:w-1 after:shrink-0 sm:-mx-8 sm:px-8 sm:scroll-px-8 md:-mx-10 md:px-10 md:scroll-px-10 lg:mx-0 lg:px-0 lg:pb-0 lg:after:hidden lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
            {isLoading && experiences.length === 0
              ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
              : displayedEscapes.map((exp, idx) => {
                  const badge = ESCAPE_BADGES[idx];
                  const saved = isSaved(exp.id);
                  return (
                    <Link
                      key={exp.id}
                      href={`/listings/experiences/${exp.id}`}
                      className="group w-[248px] sm:w-[264px] shrink-0 snap-start lg:w-auto rounded-2xl bg-surface border border-outline-variant overflow-hidden hover:border-ne-primary transition-colors flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                        <img
                          src={exp.image}
                          alt={exp.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {badge && (
                          <span
                            className={cn(
                              "absolute top-3 left-3 rounded-full px-2.5 py-1 text-label-sm font-medium",
                              badge.tone === "tint"
                                ? "bg-purple-tint text-on-purple-tint"
                                : "bg-surface/95 backdrop-blur-sm text-on-surface",
                            )}
                          >
                            {badge.label}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) =>
                            handleToggleFavorite(e, {
                              id: exp.id,
                              name: exp.name,
                              image: exp.image,
                              price: exp.price,
                              location: exp.location,
                              rating: exp.rating,
                              type: "experience",
                            })
                          }
                          aria-label={saved ? "Remove saved escape" : "Save escape"}
                          className={cn(
                            "absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/90 backdrop-blur-sm inline-flex items-center justify-center transition-colors cursor-pointer",
                            saved ? "text-ne-primary" : "text-on-surface hover:text-ne-primary",
                          )}
                        >
                          <Heart
                            className={cn("h-4 w-4", saved && "fill-ne-primary")}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-2.5">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1 text-body-sm text-on-surface-variant min-w-0">
                            <MapPin
                              className="h-3.5 w-3.5 text-ne-primary shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{exp.location}</span>
                          </span>
                          <h3 className="font-instrument text-body-lg sm:text-title-md font-semibold text-on-surface leading-snug line-clamp-2">
                            {exp.name}
                          </h3>
                          <div className="flex items-center gap-1 text-label-sm font-medium text-on-surface mt-0.5">
                            <Star
                              className="h-3.5 w-3.5 fill-ne-primary text-ne-primary"
                              aria-hidden="true"
                            />
                            <span>{exp.rating.toFixed(1)}</span>
                            <span className="text-on-surface-variant font-normal">
                              ({exp.reviews})
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-outline-variant flex flex-col gap-0.5">
                          <span className="text-body-sm text-on-surface-variant">
                            {exp.duration || "Flexible duration"} · Free cancellation
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-body-sm text-on-surface-variant">from</span>
                            <span className="font-instrument text-title-md font-semibold text-on-surface tabular-nums">
                              ZMW {exp.price.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
          </div>
        </section>

        {/* Why Book With Us */}
        <section
          aria-labelledby="why-book-heading"
          className="-mx-5 px-5 py-6 rounded-none border-y border-x-0 bg-purple-subtle/60 border-ne-primary/15 sm:mx-0 sm:rounded-2xl sm:border-x sm:px-8 sm:py-8 lg:px-12 lg:py-10 flex flex-col gap-4 sm:gap-7"
        >
          <div className="text-center">
            <h2
              id="why-book-heading"
              className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface"
            >
              Why book with us?
            </h2>
          </div>

          <div
            ref={whyBookScrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (window.innerWidth >= 640 || el.clientWidth === 0) return;
              const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
              if (nextIdx >= 0 && nextIdx < WHY_BOOK_ITEMS.length) {
                setActiveWhyIndex(nextIdx);
              }
            }}
            onTouchStart={pauseWhyAutoScroll}
            onTouchEnd={resumeWhyAutoScrollSoon}
            onPointerDown={pauseWhyAutoScroll}
            onPointerUp={resumeWhyAutoScrollSoon}
            onMouseEnter={pauseWhyAutoScroll}
            onMouseLeave={resumeWhyAutoScrollSoon}
            className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-4 lg:gap-6"
          >
            {WHY_BOOK_ITEMS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="w-full shrink-0 snap-center px-0.5 sm:w-auto sm:shrink sm:px-0 flex"
              >
                <div className="w-full rounded-2xl bg-surface border border-outline-variant p-5 sm:p-5 lg:p-6 flex flex-col gap-3 sm:gap-3.5">
                  <span className="w-10 h-10 rounded-full bg-purple-tint text-on-purple-tint inline-flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-instrument text-title-md font-semibold text-on-surface leading-snug">
                      {title}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant leading-relaxed">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            className="flex sm:hidden items-center justify-center gap-1.5"
            aria-label="Why book with us carousel indicators"
          >
            {WHY_BOOK_ITEMS.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                aria-label={`Show ${item.title}`}
                aria-current={activeWhyIndex === idx ? "true" : undefined}
                onClick={() => {
                  pauseWhyAutoScroll();
                  scrollToWhyCard(idx);
                  resumeWhyAutoScrollSoon();
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  activeWhyIndex === idx ? "w-5 bg-ne-primary" : "w-1.5 bg-ne-primary/25",
                )}
              />
            ))}
          </div>
        </section>

        {/* Popular Stays & Curated Package Split */}
        <section id="section-stays" className="flex flex-col gap-4 sm:gap-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface">
              Popular Stays
            </h2>
            <Link
              href="/stays"
              className="inline-flex items-center gap-1.5 text-label-sm sm:text-label-md font-medium text-ne-primary hover:underline shrink-0"
            >
              <span>See all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory gap-4 sm:gap-5 -mx-5 px-5 scroll-px-5 pb-1 after:content-[''] after:w-1 after:shrink-0 sm:-mx-8 sm:px-8 sm:scroll-px-8 md:-mx-10 md:px-10 md:scroll-px-10 lg:mx-0 lg:px-0 lg:pb-0 lg:after:hidden lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
            {isLoading && stays.length === 0
              ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
              : displayedStays.map((stay) => {
                  const saved = isSaved(stay.id);
                  return (
                    <Link
                      key={stay.id}
                      href={`/listings/stays/${stay.id}`}
                      className="group w-[248px] sm:w-[264px] shrink-0 snap-start lg:w-auto rounded-2xl bg-surface border border-outline-variant overflow-hidden hover:border-ne-primary transition-colors flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                        <img
                          src={stay.image}
                          alt={stay.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {stay.type && (
                          <span className="absolute top-3 left-3 rounded-full bg-surface/95 backdrop-blur-sm px-2.5 py-1 text-label-sm font-medium text-on-surface">
                            {stay.type}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) =>
                            handleToggleFavorite(e, {
                              id: stay.id,
                              name: stay.name,
                              image: stay.image,
                              price: stay.price,
                              location: stay.location,
                              rating: stay.rating,
                              type: "stay",
                            })
                          }
                          aria-label={saved ? "Remove saved stay" : "Save stay"}
                          className={cn(
                            "absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/90 backdrop-blur-sm inline-flex items-center justify-center transition-colors cursor-pointer",
                            saved ? "text-ne-primary" : "text-on-surface hover:text-ne-primary",
                          )}
                        >
                          <Heart
                            className={cn("h-4 w-4", saved && "fill-ne-primary")}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-2.5">
                        <div className="flex flex-col gap-1">
                          <span className="text-body-sm text-on-surface-variant truncate">
                            {stay.location}
                          </span>
                          <h3 className="font-instrument text-body-lg sm:text-title-md font-semibold text-on-surface leading-snug line-clamp-2">
                            {stay.name}
                          </h3>
                          <div className="flex items-center gap-1 text-label-sm font-medium text-on-surface mt-0.5">
                            <Star
                              className="h-3.5 w-3.5 fill-ne-primary text-ne-primary"
                              aria-hidden="true"
                            />
                            <span>{stay.rating.toFixed(1)}</span>
                            <span className="text-on-surface-variant font-normal">
                              ({stay.reviews})
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-outline-variant flex items-baseline gap-1">
                          <span className="font-instrument text-title-md font-semibold text-on-surface tabular-nums">
                            ZMW {stay.price.toLocaleString()}
                          </span>
                          <span className="text-body-sm text-on-surface-variant">/ night</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}

            {/* Curated Package Highlight Card */}
            {featuredPackage && (
              <Link
                href={`/listings/packages/${featuredPackage.id}`}
                className="group w-[248px] sm:w-[264px] shrink-0 snap-start lg:w-auto rounded-2xl bg-purple-subtle border border-ne-primary/25 overflow-hidden hover:border-ne-primary transition-colors flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                  <img
                    src={featuredPackage.image}
                    alt={featuredPackage.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-ne-primary text-ne-on-primary px-2.5 py-1 text-label-sm font-medium">
                    Package · Save 18%
                  </span>
                </div>

                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-2.5">
                  <div className="flex flex-col gap-1">
                    <span className="text-body-sm text-on-purple-subtle truncate">
                      Stay + 4×4 + Cruise · {featuredPackage.duration}
                    </span>
                    <h3 className="font-instrument text-body-lg sm:text-title-md font-semibold text-on-surface leading-snug line-clamp-2">
                      {featuredPackage.name}
                    </h3>
                    <div className="flex items-center gap-1 text-label-sm font-medium text-on-surface mt-0.5">
                      <Star
                        className="h-3.5 w-3.5 fill-ne-primary text-ne-primary"
                        aria-hidden="true"
                      />
                      <span>{featuredPackage.rating.toFixed(1)}</span>
                      <span className="text-on-surface-variant font-normal">(89)</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-ne-primary/15 flex items-baseline gap-1">
                    <span className="text-body-sm text-on-surface-variant">from</span>
                    <span className="font-instrument text-title-md font-semibold text-on-surface tabular-nums">
                      ZMW {featuredPackage.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </section>

        {/* Transport quick shelf when Transport tab is selected */}
        {activeCategory === "transport" && transports.length > 0 && (
          <section className="flex flex-col gap-4 sm:gap-6">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface">
                Popular Transport Routes
              </h2>
              <Link
                href="/transport"
                className="inline-flex items-center gap-1.5 text-label-sm sm:text-label-md font-medium text-ne-primary hover:underline shrink-0"
              >
                <span>See all</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory gap-4 sm:gap-5 -mx-5 px-5 scroll-px-5 pb-1 after:content-[''] after:w-1 after:shrink-0 sm:-mx-8 sm:px-8 sm:scroll-px-8 md:-mx-10 md:px-10 md:scroll-px-10 lg:mx-0 lg:px-0 lg:pb-0 lg:after:hidden lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
              {transports.slice(0, 4).map((t) => (
                <Link
                  key={t.id}
                  href={`/listings/transport/${t.id}`}
                  className="group w-[248px] sm:w-[264px] shrink-0 snap-start lg:w-auto rounded-2xl bg-surface border border-outline-variant overflow-hidden hover:border-ne-primary transition-colors flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                    <img
                      src={t.image}
                      alt={`${t.from} to ${t.to}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="font-instrument text-body-lg sm:text-title-md font-semibold text-on-surface">
                        {t.from} → {t.to}
                      </h3>
                      <p className="text-body-sm text-on-surface-variant mt-0.5">{t.operator}</p>
                    </div>
                    <div className="pt-2 border-t border-outline-variant flex items-center justify-between">
                      <span className="text-body-sm text-on-surface-variant">{t.duration}</span>
                      <span className="font-instrument text-title-md font-semibold text-on-surface tabular-nums">
                        ZMW {t.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Top Destinations (Portrait Photo Tiles) */}
        <section className="flex flex-col gap-4 sm:gap-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface">
              Top destinations
            </h2>
          </div>

          <div className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory gap-3.5 sm:gap-4 -mx-5 px-5 scroll-px-5 pb-1 after:content-[''] after:w-1.5 after:shrink-0 sm:-mx-8 sm:px-8 sm:scroll-px-8 md:-mx-10 md:px-10 md:scroll-px-10 lg:mx-0 lg:px-0 lg:pb-0 lg:after:hidden lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible">
            {TOP_DESTINATIONS.map((dest) => (
              <Link
                key={dest.name}
                href={dest.href}
                className="group relative w-[144px] sm:w-[170px] shrink-0 snap-start lg:w-auto aspect-[4/5] rounded-2xl overflow-hidden bg-surface-container"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/75 via-on-surface/15 to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 text-surface">
                  <span className="font-instrument text-label-lg sm:text-title-md font-semibold block leading-snug">
                    {dest.name}
                  </span>
                  <span className="text-label-sm sm:text-body-sm opacity-90">{dest.subtitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Turn Your Passion Into Profit (Cohesive Host Banner) */}
        <section className="rounded-2xl bg-surface-low border border-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[240px] bg-surface-container overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900&q=80"
              alt="Sunset over the Zambezi River in Zambia"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-5 sm:p-8 lg:p-12 flex flex-col justify-center gap-3.5 sm:gap-4">
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-purple-tint text-on-purple-tint px-3 py-1 text-label-sm font-medium">
              For Zambian Hosts &amp; Guides
            </span>
            <h2 className="font-instrument text-title-lg sm:text-headline-md font-semibold text-on-surface">
              Turn your passion into profit
            </h2>
            <p className="text-body-md text-on-surface-variant max-w-xl">
              List your escapes, stays, or 4×4 transport on Nearby Escapes. Fair commissions, direct
              ZMW payouts, and a local team that has your back.
            </p>
            <div className="pt-1">
              <Link
                href="/become-host"
                className="inline-flex items-center gap-2 rounded-full bg-ne-primary hover:bg-ne-primary-container text-ne-on-primary px-6 py-2.5 text-label-md font-medium transition-colors"
              >
                <span>List your escape</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
