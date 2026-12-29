"use client";

import { ReviewCard, toReviewCard } from "@/components/guest/reviews/ReviewCard";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Star,
  Users,
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldCheck,
  CalendarDays,
  Compass,
  Utensils,
  Hotel,
  Car,
  Check,
  X,
  Plus,
  Minus,
  MessageSquare,
  Search,
  Loader2,
  ArrowRight,
} from "lucide-react";
import type { Package } from "@/types/entities";
import { mockPackages } from "@/lib/mock-data";
import { mockListingReviews } from "@/lib/mock-listing-reviews";
import { useAuth } from "@/lib/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { AuthGuardDialog } from "@/components/guest/auth/AuthGuardDialog";
import { CalendarDatePicker } from "@/components/shared/CalendarDatePicker";
import { cn } from "@/lib/utils";

interface PackageDetailPageProps {
  packageItem: Package;
  backHref?: string;
}

const packageItineraries: Record<
  string,
  {
    day: number;
    title: string;
    highlights: string[];
    description: string;
    stay: string;
    meals: string;
  }[]
> = {
  p1: [
    {
      day: 1,
      title: "Arrival in Livingstone & Zambezi Sunset Cruise",
      highlights: [
        "Private Airport Transfer",
        "Zambezi River Sunset Cruise",
        "Hippo & Elephant Spotting",
      ],
      description:
        "Arrive at Harry Mwaanga Nkumbula International Airport (Livingstone) where your private driver awaits. Transfer to your luxury riverfront lodge along the banks of the Zambezi. In the late afternoon, board our classic wooden river cruiser for a peaceful 2-hour sunset cruise. Enjoy complimentary local Zambian craft beer, wine, and freshly prepared bush hors d'oeuvres while observing resident hippos and elephants coming to drink.",
      stay: "David Livingstone Safari Lodge & Spa (or similar)",
      meals: "Welcome Drinks & Gourmet Dinner",
    },
    {
      day: 2,
      title: "Victoria Falls Walking Tour & Flight of Angels Helicopter",
      highlights: ["Knife-Edge Bridge", "Cataract Viewpoints", "15-Minute Helicopter Tour"],
      description:
        "After a hearty breakfast overlooking the river, join our certified Zambian naturalist guide for an intimate walking tour of Victoria Falls (Mosi-oa-Tunya). Feel the mist on the Knife-Edge Bridge, visit Danger Point, and capture iconic rainbow photos. In the afternoon, take to the skies for the unforgettable 15-minute 'Flight of Angels' helicopter tour for dramatic panoramic views of the Batoka Basalt Gorges.",
      stay: "David Livingstone Safari Lodge & Spa",
      meals: "Full Breakfast & Sunset Dinner",
    },
    {
      day: 3,
      title: "Mukuni Cultural Village & Departure",
      highlights: ["Historic Village Tour", "Artisan Woodcarvers Market", "Scenic Farewell Brunch"],
      description:
        "Visit the historic Mukuni Village, home of the Toka-Leya people for over 700 years. Learn about local traditions, traditional herbal medicine, and browse handmade crafts directly from local artisans. Return for a farewell brunch before your private transfer back to the airport for your onward journey.",
      stay: "Departure Day",
      meals: "Full Breakfast & Farewell Brunch",
    },
  ],
  p2: [
    {
      day: 1,
      title: "Flight into Mfuwe & Night Safari Drive",
      highlights: ["Mfuwe Airport Transfer", "Luangwa River View", "Nocturnal Leopard Safari"],
      description:
        "Fly into Mfuwe Airport and take a scenic bush drive to your open-air safari camp nestled along the Luangwa River. Settle into your luxury safari tent with panoramic wildlife views. At 4:00 PM, embark on your first game drive in a custom 4x4 open vehicle, transitioning into a night safari using high-powered infrared spotlights to locate prowling leopards, hyenas, and civets.",
      stay: "Mfuwe River Lodge (Luxury Safari Suite)",
      meals: "Lunch, Sundowner Drinks & 3-Course Camp Dinner",
    },
    {
      day: 2,
      title: "Dawn Walking Safari & Lagoon Wildlife",
      highlights: ["Birthplace of Walking Safari", "Animal Spoor Tracking", "Birdwatching"],
      description:
        "South Luangwa is the birthplace of the African walking safari. Guided by an armed national parks scout and master tracker, walk along game trails at first light. Learn to track lion footprints, identify bird alarms, and witness giraffes and zebras on foot. Return for a relaxed midday siesta by the camp pool.",
      stay: "Mfuwe River Lodge",
      meals: "Early Coffee, Full Bush Brunch & Dinner",
    },
    {
      day: 3,
      title: "Remote Northern Sector Exploration",
      highlights: ["Lion Pride Tracking", "Wild Dog Territory", "Giant Mahogany Picnic"],
      description:
        "Spend the full day exploring the less-frequented northern dambos and oxbow lagoons. Encounter massive herds of Thornicroft's giraffes, Cookson's wildebeests, and elephant families. Enjoy a private hot picnic lunch beneath ancient mahogany trees surrounded by wild bird song.",
      stay: "Mfuwe River Lodge",
      meals: "All Meals & Bush Picnic Included",
    },
    {
      day: 4,
      title: "Pelican Lagoons & Sundowner at Hippo Pools",
      highlights: ["Pelican Lagoon", "Hippo Congregation", "Campfire Storytelling"],
      description:
        "Morning boat and vehicle safari exploring seasonal lagoons filled with pelicans, storks, and crowned cranes. Afternoon relaxation and complimentary foot massage at the lodge spa. End the day sipping classic Zambian gin & tonics as the African sun sets over a pod of 50+ hippos.",
      stay: "Mfuwe River Lodge",
      meals: "All Meals Included",
    },
    {
      day: 5,
      title: "Final Morning Safari & Farewell Mfuwe",
      highlights: ["Dawn Photography Drive", "Gift Shop & Tribal Textiles", "Airport Transfer"],
      description:
        "One last early morning game drive to catch predators returning from their night hunt. Visit the famous Tribal Textiles workshop to pick up hand-painted Zambian fabrics before your transfer to Mfuwe Airport.",
      stay: "Departure Day",
      meals: "Hearty Bush Breakfast",
    },
  ],
  p3: [
    {
      day: 1,
      title: "Arrival in Siavonga & Sunset Catamaran Cruise",
      highlights: ["Scenic Escarpment Drive", "Lake Kariba Sunset", "Fresh Tiger Fish Braai"],
      description:
        "Arrive on the sunny shores of Lake Kariba in Siavonga. Check in to your lakeside villa with infinity pool views. Board a luxury pontoon boat for a 2-hour sunset cruise as the sky turns brilliant hues of crimson and gold. Dine under the stars with freshly grilled Kariba tiger fish and local vegetables.",
      stay: "Lake Kariba Safari Resort",
      meals: "Welcome Drink & Lakeshore Dinner",
    },
    {
      day: 2,
      title: "Kariba Dam Wall Tour & Morning Boat Safari",
      highlights: ["Engineering Wonder of Kariba Dam", "Crocodile & Hippo Viewing", "Craft Market"],
      description:
        "Morning boat tour visiting quiet inlets and shoreline reserves to observe sunbathing crocodiles and birdlife. Later, take a guided tour of the massive Kariba Dam wall and learn about the folklore of the Nyami Nyami river spirit. Check out in the afternoon feeling completely refreshed.",
      stay: "Departure Day",
      meals: "Full Lakeside Breakfast",
    },
  ],
};

export function PackageDetailPage({ packageItem, backHref = "/packages" }: PackageDetailPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isSaved, addItem, removeItem } = useWishlistStore();
  const isFavorited = isSaved(packageItem.id);

  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const [isBookingSectionVisible, setIsBookingSectionVisible] = useState(false);
  useEffect(() => {
    const el = document.getElementById("booking-section");
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsBookingSectionVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Booking options state
  const today = new Date().toISOString().split("T")[0];
  const [travelDate, setTravelDate] = useState("2026-07-18");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomType, setRoomType] = useState<"standard" | "luxury">("standard");
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<
    "idle" | "available" | "unavailable"
  >("idle");

  const totalGuests = adults + children;

  // Itinerary
  const itinerary = packageItineraries[packageItem.id] || packageItineraries.p1;

  // Image list
  const images = [
    packageItem.image ||
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1547721064-da6cfb341d50?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
  ];

  const prevImg = () => setActiveImg((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImg = () => setActiveImg((i) => (i === images.length - 1 ? 0 : i + 1));

  // Reviews
  const reviews = mockListingReviews[packageItem.id] || [
    {
      id: "rev-1",
      author: "Chilufya M.",
      rating: 5,
      comment:
        "The all-inclusive package made everything so stress-free. Every transfer was on time, the lodge was pure paradise, and the helicopter flight was an experience I'll never forget.",
      date: "Feb 2026",
    },
    {
      id: "rev-2",
      author: "David & Sarah K.",
      rating: 5,
      comment:
        "Incredible value. Having all meals, safari drives, and park fees included meant we didn't have to worry about a single extra cost. 10/10 recommend.",
      date: "Jan 2026",
    },
    {
      id: "rev-3",
      author: "Tariro B.",
      rating: 4.8,
      comment:
        "Our guide was phenomenal! Very knowledgeable about wildlife and Zambian history. Loved the sunset cruise.",
      date: "Dec 2025",
    },
  ];

  // Pricing calculation
  const basePrice = packageItem.price;
  const roomUpgradeCost = roomType === "luxury" ? 250 : 0;
  const pricePerAdult = basePrice + roomUpgradeCost;
  const pricePerChild = Math.round(pricePerAdult * 0.5);
  const totalPackageCost = pricePerAdult * adults + pricePerChild * children;

  const handleToggleFavorite = async () => {
    try {
      if (isFavorited) {
        await removeItem(packageItem.id);
        toast.success("Removed from wishlist");
      } else {
        await addItem({
          id: packageItem.id,
          name: packageItem.name,
          location: packageItem.location,
          image: packageItem.image,
          price: packageItem.price,
          rating: packageItem.rating,
          reviews: 48,
          type: "Package",
        });
        toast.success("Saved to your wishlist!", {
          icon: <Heart className="h-4 w-4 fill-gold text-gold" />,
        });
      }
    } catch {
      toast.error("Could not update your wishlist. Please try again.");
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Package link copied to clipboard!");
    } else {
      toast.success("Sharing package: " + packageItem.name);
    }
  };

  const handleCheckAvailability = () => {
    if (!travelDate) {
      toast.error("Please pick a departure date for your package.");
      return;
    }
    setCheckingAvailability(true);
    setTimeout(() => {
      setAvailabilityResult("available");
      setCheckingAvailability(false);
      toast.success("Package dates confirmed! Ready to lock your booking.");
    }, 500);
  };

  const handleProceedToBook = () => {
    if (!travelDate) {
      toast.error("Please pick a departure date for your package.");
      return;
    }
    if (availabilityResult !== "available") {
      toast.info("Please verify package availability for your date first.");
      handleCheckAvailability();
      return;
    }
    const params = new URLSearchParams({
      type: "experience",
      id: packageItem.id,
      date: travelDate,
      guests: String(totalGuests),
    });
    router.push(`/checkout/book?${params.toString()}`);
  };

  return (
    <div className="bg-surface text-on-surface font-sans min-h-screen">
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex flex-wrap items-center text-xs text-on-surface-variant mb-5">
          <Link href="/" className="hover:text-purple transition-colors">
            Home
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          <Link href="/packages" className="hover:text-purple transition-colors">
            Holiday Packages
          </Link>
          <span className="mx-2 text-neutral-300">/</span>
          <span className="text-neutral-900 font-semibold truncate">{packageItem.name}</span>
        </nav>

        {/* Title Row */}
        <section className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-[28px] leading-[1.15] sm:text-[36px] lg:text-[44px] font-medium tracking-tight text-on-surface/90">
                {packageItem.name}
              </h1>
              <p className="text-[13px] sm:text-sm font-medium text-on-surface-variant flex items-center gap-1.5 mt-1">
                <MapPin className="h-3.5 w-3.5 text-gold-ink shrink-0" />
                <span className="truncate">
                  {packageItem.location} · {packageItem.duration}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={isFavorited ? "Remove from saved" : "Save package"}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-low sm:w-auto sm:h-auto sm:bg-transparent sm:gap-1.5 text-label-md font-medium text-on-surface hover:text-gold-ink transition-colors duration-150 cursor-pointer"
                title="Save package"
              >
                <Heart
                  className={cn(
                    "h-[18px] w-[18px] text-gold-ink",
                    isFavorited && "fill-gold text-gold",
                  )}
                />
                <span className="hidden sm:inline">{isFavorited ? "Saved" : "Save"}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share package"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-low sm:w-auto sm:h-auto sm:bg-transparent sm:gap-1.5 text-label-md font-medium text-on-surface hover:text-gold-ink transition-colors duration-150 cursor-pointer"
              >
                <Share2 className="h-[18px] w-[18px] text-gold-ink" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </div>
          </div>

          {/* Photo Bento Grid */}
          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-3">
            <div
              className="relative md:col-span-7 aspect-[16/10] md:aspect-auto md:h-[400px] rounded-2xl overflow-hidden bg-surface-container cursor-pointer group/main"
              onClick={() => setShowAllPhotos(true)}
            >
              <img
                src={images[activeImg]}
                alt={packageItem.name}
                className="w-full h-full object-cover hover:opacity-95 transition-opacity"
              />
            </div>

            <div className="hidden md:grid md:col-span-5 grid-cols-2 grid-rows-2 gap-3 md:h-[400px]">
              {images.slice(1, 5).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={cn(
                    "relative w-full h-full rounded-2xl overflow-hidden bg-surface-container cursor-pointer",
                    idx === 2 && images.length < 5 && "col-span-2",
                  )}
                  onClick={() => {
                    setActiveImg(idx + 1);
                    setShowAllPhotos(true);
                  }}
                >
                  <img
                    src={img}
                    alt={`${packageItem.name} photo ${idx + 2}`}
                    className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                  />
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAllPhotos(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white border border-black/15 px-3 py-1.5 text-xs font-semibold text-black shadow-sm hover:bg-white transition-colors duration-150 cursor-pointer"
            >
              View all {images.length} photos
            </button>
          </div>
        </section>

                {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_400px] gap-8 lg:gap-12">
          {/* LEFT COLUMN: Details & Itinerary */}
          <div className="space-y-10 min-w-0">
            {/* Highlights Banner */}
            <div className="bg-surface-low rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-outline-variant">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gold-muted flex items-center justify-center text-gold-ink shrink-0">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-[20px] sm:text-[24px] font-medium tracking-tight text-on-surface/90">
                      Curated Safari Circuit
                    </h2>
                    <p className="text-[13px] text-on-surface-variant">
                      Handcrafted by local Zambian adventure specialists
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[14px]">
                  <span className="flex items-center gap-1 font-semibold text-on-surface tabular-nums">
                    <Star className="h-4 w-4 fill-gold text-gold" />
                    {packageItem.rating.toFixed(1)}
                  </span>
                  <span className="text-neutral-300">·</span>
                  <button
                    type="button"
                    onClick={() => setShowReviewsModal(true)}
                    className="text-[13px] font-semibold text-purple hover:underline cursor-pointer"
                  >
                    {reviews.length} reviews
                  </button>
                </div>
              </div>

              {/* Quick Perks Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[12px] text-on-surface-variant font-medium">Duration</div>
                    <div className="text-[14px] font-semibold text-on-surface mt-0.5">
                      {packageItem.duration}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Hotel className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[12px] text-on-surface-variant font-medium">Stay</div>
                    <div className="text-[14px] font-semibold text-on-surface mt-0.5">
                      Luxury Lodges
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Car className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[12px] text-on-surface-variant font-medium">Transfers</div>
                    <div className="text-[14px] font-semibold text-on-surface mt-0.5">
                      Private 4×4 Included
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Utensils className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[12px] text-on-surface-variant font-medium">Catering</div>
                    <div className="text-[14px] font-semibold text-on-surface mt-0.5">
                      Full Board Included
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quiet Section Jump Nav */}
            <nav
              aria-label="Jump to section"
              className="flex items-center gap-6 overflow-x-auto scrollbar-hide border-b border-outline-variant pb-3 text-[13px] sm:text-[14px] font-medium text-on-surface-variant"
            >
              <a href="#pkg-itinerary" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
                Itinerary
              </a>
              <a href="#pkg-included" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
                Included
              </a>
              <a href="#pkg-reviews" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
                Reviews
              </a>
            </nav>

            {/* MOBILE QUICK-BOOK CARD */}
            <div className="lg:hidden bg-surface shadow-card rounded-3xl p-5 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-semibold text-neutral-900 tabular-nums">
                      K{packageItem.price.toLocaleString()}
                    </span>
                    <span className="text-xs font-normal text-neutral-500">/ person</span>
                  </div>
                  <span className="text-[12px] text-neutral-500 font-medium">
                    All-inclusive safari package · Instant confirmation
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                    Tour start date
                  </label>
                  <CalendarDatePicker
                    value={travelDate}
                    min={today}
                    title="Select tour start date"
                    placeholder="Pick start date"
                    onChange={setTravelDate}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Adults (12+)
                    </label>
                    <select
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full min-h-[44px] bg-surface-low rounded-xl px-3 text-[14px] font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-purple/15"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} Adult{n > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Children (3–11)
                    </label>
                    <select
                      value={children}
                      onChange={(e) => setChildren(Number(e.target.value))}
                      className="w-full min-h-[44px] bg-surface-low rounded-xl px-3 text-[14px] font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-purple/15"
                    >
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "Child" : "Children"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProceedToBook}
                className="w-full min-h-[48px] bg-gold hover:bg-gold-hover text-black/85 rounded-full py-3 font-semibold text-[15px] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Book Package · K{totalPackageCost.toLocaleString()}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Day-by-Day Itinerary */}
            <section id="pkg-itinerary" className="scroll-mt-24 pt-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                <div>
                  <h3 className="text-[20px] sm:text-[22px] font-medium tracking-tight text-on-surface/90">
                    Day-by-day itinerary
                  </h3>
                  <p className="text-[13px] text-on-surface-variant mt-1">
                    Carefully paced for wildlife encounters and unhurried rest
                  </p>
                </div>
                <span className="text-[13px] font-semibold text-gold-ink tabular-nums">
                  {itinerary.length} days planned
                </span>
              </div>

              <div className="relative pl-7 space-y-8 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gold/40">
                {itinerary.map((item) => (
                  <div key={item.day} className="relative">
                    {/* Numbered node */}
                    <div className="absolute -left-7 top-0 w-8 h-8 rounded-full bg-gold text-black/85 font-semibold text-[12px] flex items-center justify-center ring-4 ring-surface tabular-nums">
                      D{item.day}
                    </div>

                    <div className="pl-3 space-y-2">
                      <h4 className="font-semibold text-[16px] sm:text-[17px] text-on-surface">
                        {item.title}
                      </h4>

                      {/* Unboxed quiet metadata highlights */}
                      {item.highlights.length > 0 && (
                        <p className="text-[13px] font-medium text-on-surface-variant">
                          {item.highlights.join(" · ")}
                        </p>
                      )}

                      <p className="text-[14px] sm:text-[15px] text-neutral-700 leading-relaxed max-w-[65ch]">
                        {item.description}
                      </p>

                      <div className="pt-1 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] font-medium text-neutral-600">
                        <span className="inline-flex items-center gap-1.5 text-purple">
                          <Hotel className="h-3.5 w-3.5 shrink-0" /> {item.stay}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <Utensils className="h-3.5 w-3.5 shrink-0" /> {item.meals}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions & Exclusions */}
            <section id="pkg-included" className="scroll-mt-24 pt-10 border-t border-outline-variant">
              <h3 className="text-[20px] sm:text-[22px] font-medium tracking-tight text-on-surface/90 mb-1">
                What&apos;s included &amp; excluded
              </h3>
              <p className="text-[13px] text-on-surface-variant mb-5">
                Clear breakdown of everything covered in your package price
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Included */}
                <div className="space-y-3.5 bg-emerald-50/55 p-5 sm:p-6 rounded-2xl">
                  <div className="flex items-center gap-2 font-semibold text-emerald-950 text-[14px]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Included
                  </div>
                  <ul className="space-y-3 text-[14px] text-neutral-800 leading-snug">
                    <li className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>All luxury lodge / camp accommodation</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>All daily game drives, walking safaris &amp; river cruises</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Dedicated licensed local guide &amp; armed wildlife scout</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>All meals (Breakfast, lunch, dinners &amp; bush snacks)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Private roundtrip airport transfers &amp; park fees</span>
                    </li>
                  </ul>
                </div>

                {/* Not Included */}
                <div className="space-y-3.5 bg-rose-50/55 p-5 sm:p-6 rounded-2xl">
                  <div className="flex items-center gap-2 font-semibold text-rose-950 text-[14px]">
                    <XCircle className="h-4 w-4 text-rose-600" /> Not included
                  </div>
                  <ul className="space-y-3 text-[14px] text-neutral-800 leading-snug">
                    <li className="flex items-start gap-2.5">
                      <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>International airfare and Zambia tourist visa</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>Personal travel insurance (mandatory)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>Premium vintage imported alcoholic spirits</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>Gratuities / tips for guide and lodge staff</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Booking Sidebar */}
          <aside className="relative h-full" id="booking-section">
            <div className="bg-surface rounded-3xl shadow-card p-6 space-y-5 sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
              <div className="flex items-baseline justify-between border-b border-outline-variant pb-3.5">
                <div>
                  <div className="text-[28px] font-semibold text-neutral-900 tracking-tight tabular-nums">
                    K{packageItem.price.toLocaleString()}
                  </div>
                  <div className="text-[12px] text-neutral-500 font-normal">
                    per person all-inclusive
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-semibold text-[12px] text-on-surface-variant">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold-ink" /> Best rate
                </span>
              </div>

              {/* Form Controls */}
              <div className="space-y-3.5">
                {/* Start Date */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-neutral-700 block">
                    Tour start date
                  </label>
                  <CalendarDatePicker
                    value={travelDate}
                    min={today}
                    title="Select tour start date"
                    placeholder="Pick start date"
                    onChange={(iso) => {
                      setTravelDate(iso);
                      setAvailabilityResult("idle");
                    }}
                  />
                </div>

                {/* Room Category */}
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-on-surface-variant block mb-1.5 uppercase tracking-wide">
                    Accommodation Tier
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRoomType("standard");
                        setAvailabilityResult("idle");
                      }}
                      className={cn(
                        "py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all text-center cursor-pointer",
                        roomType === "standard"
                          ? "border-purple bg-purple/5 text-neutral-900 shadow-xs"
                          : "border-neutral-200 text-neutral-500 hover:border-neutral-300",
                      )}
                    >
                      Standard Chalet
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoomType("luxury");
                        setAvailabilityResult("idle");
                      }}
                      className={cn(
                        "py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all text-center cursor-pointer",
                        roomType === "luxury"
                          ? "border-purple bg-purple/5 text-neutral-900 shadow-xs"
                          : "border-neutral-200 text-neutral-500 hover:border-neutral-300",
                      )}
                    >
                      Luxury (+K250)
                    </button>
                  </div>
                </div>

                {/* Travelers Stepper */}
                <div className="bg-neutral-50 p-2.5 rounded-xl border border-black/[0.05] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-neutral-900 text-xs">Adults (12+)</div>
                      <div className="text-[12px] text-neutral-500">K{pricePerAdult} each</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdults(Math.max(1, adults - 1));
                          setAvailabilityResult("idle");
                        }}
                        disabled={adults <= 1}
                        className="w-6 h-6 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center font-semibold text-xs">{adults}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdults(adults + 1);
                          setAvailabilityResult("idle");
                        }}
                        className="w-6 h-6 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="h-px bg-black/[0.06]" />

                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-neutral-900 text-xs">Children (3–11)</div>
                      <div className="text-[12px] text-neutral-500">50% off (K{pricePerChild})</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setChildren(Math.max(0, children - 1));
                          setAvailabilityResult("idle");
                        }}
                        disabled={children <= 0}
                        className="w-6 h-6 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center font-semibold text-xs">{children}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setChildren(children + 1);
                          setAvailabilityResult("idle");
                        }}
                        className="w-6 h-6 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Availability Status */}
                {availabilityResult === "available" && (
                  <div className="py-1.5 px-3 bg-emerald-50 border border-emerald-200/60 rounded-lg flex items-center gap-1.5 text-emerald-800 text-[12px] font-medium">
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span>Package departure verified and ready to lock</span>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="pt-1.5 space-y-1 text-xs text-neutral-600">
                  <div className="flex justify-between">
                    <span>
                      Adults ({adults} × K{pricePerAdult})
                    </span>
                    <span className="font-semibold text-neutral-900">
                      K{(pricePerAdult * adults).toLocaleString()}
                    </span>
                  </div>
                  {children > 0 && (
                    <div className="flex justify-between">
                      <span>
                        Children ({children} × K{pricePerChild})
                      </span>
                      <span className="font-semibold text-neutral-900">
                        K{(pricePerChild * children).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-outline-variant flex items-baseline justify-between font-semibold text-sm text-neutral-900">
                    <span>Total Cost</span>
                    <span>K{totalPackageCost.toLocaleString()}</span>
                  </div>
                </div>

                {/* Main Action Button */}
                {!travelDate ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[48px] rounded-full py-3 font-semibold text-[14px] transition-all flex items-center justify-center gap-2 bg-surface-container text-neutral-500 cursor-not-allowed"
                  >
                    <span>Select Date to Check Availability</span>
                  </button>
                ) : availabilityResult === "idle" ? (
                  <button
                    type="button"
                    onClick={handleCheckAvailability}
                    disabled={checkingAvailability}
                    className="w-full min-h-[48px] bg-gold hover:bg-gold-hover text-black/85 rounded-full py-3 font-semibold text-[15px] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {checkingAvailability ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Checking Package Availability...</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        <span>Check Availability</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleProceedToBook}
                    className="w-full min-h-[48px] bg-gold hover:bg-gold-hover text-black/85 rounded-full py-3 font-semibold text-[15px] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Book Package</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <p className="text-center text-[12px] text-neutral-500">
                  Instant confirmation · Free cancellation up to 7 days
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Guest Reviews (underneath main details & booking card) */}
        <div id="pkg-reviews" className="scroll-mt-24 mt-14 bg-surface-low rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[16px] sm:text-[18px] font-medium text-on-surface/90">
                Verified Traveler Reviews
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Reviews from travelers who booked this package
              </p>
            </div>
            <button
              onClick={() => setShowReviewsModal(true)}
              className="text-xs font-semibold text-purple hover:underline cursor-pointer"
            >
              View all ({reviews.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {reviews.slice(0, 2).map((r, i) => (
              <ReviewCard key={i} review={toReviewCard(r as any, i)} />
            ))}
          </div>
        </div>
      </main>

      {/* MOBILE STICKY BOTTOM BAR (Solid white, hides when booking section is visible) */}
      <div
        className={cn(
          "lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant px-5 py-3.5 flex items-center justify-between shadow-sm z-50 transition-all duration-300",
          isBookingSectionVisible
            ? "opacity-0 pointer-events-none translate-y-full"
            : "opacity-100 translate-y-0",
        )}
      >
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-neutral-900">
              K{totalPackageCost.toLocaleString()}
            </span>{" "}
            <span className="text-xs font-medium text-neutral-500">total</span>
          </div>
          <div className="text-xs text-neutral-600 flex items-center gap-1 font-medium mt-0.5">
            <span className="text-purple font-semibold">
              {totalGuests} traveler{totalGuests > 1 ? "s" : ""}
            </span>
            {travelDate && (
              <>
                <span>·</span>
                <span className="text-neutral-500">{travelDate}</span>
              </>
            )}
          </div>
        </div>
        {availabilityResult === "available" ? (
          <button
            type="button"
            onClick={handleProceedToBook}
            className="bg-purple text-white px-6 py-2.5 rounded-full font-medium hover:bg-purple-hover transition-colors text-sm ml-4 cursor-pointer flex items-center gap-1.5"
          >
            <span>Book now</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (travelDate) {
                handleCheckAvailability();
              } else {
                const el = document.getElementById("booking-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="bg-purple text-white px-5 py-2.5 rounded-full font-medium hover:bg-purple-hover transition-colors text-sm ml-4 cursor-pointer flex items-center gap-1.5"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Check Availability</span>
          </button>
        )}
      </div>

      {/* Full-Screen Photo Lightbox Modal */}
      {showAllPhotos && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in"
          onClick={() => setShowAllPhotos(false)}
        >
          <div className="absolute top-0 inset-x-0 p-5 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">
            <span className="text-white font-semibold text-sm">
              {activeImg + 1} / {images.length} — {packageItem.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowAllPhotos(false);
              }}
              className="h-9 w-9 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative p-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImg();
              }}
              className="absolute left-4 z-10 h-12 w-12 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <img
              src={images[activeImg]}
              alt={packageItem.name}
              className="max-h-[85vh] max-w-full object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />

            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImg();
              }}
              className="absolute right-4 z-10 h-12 w-12 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* All Reviews Modal */}
      {showReviewsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowReviewsModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-title-lg font-medium text-on-surface/90">Guest Reviews</h3>
                <p className="text-xs text-neutral-500">
                  {reviews.length} verified reviews for {packageItem.name}
                </p>
              </div>
              <button
                onClick={() => setShowReviewsModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {reviews.map((r, i) => (
                <ReviewCard key={i} review={toReviewCard(r as any, i)} />
              ))}
            </div>
          </div>
        </div>
      )}

      <AuthGuardDialog
        isOpen={showAuthDialog}
        onClose={() => setShowAuthDialog(false)}
        title="Save to your wishlist"
        description="Sign in to save this holiday package and access it from any device."
      />
    </div>
  );
}
