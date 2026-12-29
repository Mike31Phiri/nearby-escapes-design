"use client";

import { ReviewCard, toReviewCard } from "@/components/guest/reviews/ReviewCard";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Waves,
  Sparkles,
  Coffee,
  UtensilsCrossed,
  CheckCircle2,
  X,
  ShowerHead,
  Car,
  Bed,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  Navigation,
  Star,
  Wind,
  Droplets,
  Laptop,
  Tv,
  Shirt,
  Sun,
  Flame,
  Eye,
  Anchor,
  ShieldCheck,
  Lock,
  HeartPulse,
  Bell,
  Key,
  Zap,
  Home,
  Search,
  Loader2,
} from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAuth } from "@/lib/store/authStore";
import { AuthGuardDialog } from "@/components/guest/auth/AuthGuardDialog";
import { ReviewSection } from "@/components/guest/reviews/ReviewSection";
import { cn } from "@/lib/utils";
import type { StayListing } from "@/types/listing";
import { mockListingReviews } from "@/lib/mock-listing-reviews";
import { mockStayHosts, type StayHost } from "@/lib/mock-profile-data";
import { useInventoryStore } from "@/store/inventoryStore";
import { inventoryCounts } from "@/lib/mock-inventory";
import { fetchStays } from "@/lib/api/discovery";
import { mockStays } from "@/lib/mock-data";
import { CalendarDatePicker } from "@/components/shared/CalendarDatePicker";
const STAY_SUBTYPES: { id: string; title: string }[] = [
  { id: "lodge", title: "Lodge" },
  { id: "hotel", title: "Hotel" },
  { id: "guesthouse", title: "Guesthouse" },
  { id: "apartment", title: "Apartment" },
  { id: "camp", title: "Safari Camp" },
  { id: "villa", title: "Villa" },
  { id: "chalet", title: "Chalet" },
  { id: "cottage", title: "Cottage" },
  { id: "houseboat", title: "Houseboat" },
  { id: "farm_stay", title: "Farm Stay" },
];

// Icon lookup for standard and host-created amenities
const ALL_STAY_AMENITY_SPECS: Record<
  string,
  { label: string; icon: React.ReactNode; category: "favourites" | "standouts" | "safety" }
> = {
  // Guest favourites
  wifi: {
    label: "Fast Wi-Fi",
    icon: <Wifi className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  air_conditioning: {
    label: "Air Conditioning",
    icon: <Wind className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  kitchen: {
    label: "Kitchen",
    icon: <UtensilsCrossed className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  parking: {
    label: "Free Parking",
    icon: <Car className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  hot_water: {
    label: "Hot Water",
    icon: <Droplets className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  workspace: {
    label: "Dedicated Workspace",
    icon: <Laptop className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  tv: { label: "TV / DStv", icon: <Tv className="h-4 w-4 text-gold-ink" />, category: "favourites" },
  swimming_pool: {
    label: "Swimming Pool",
    icon: <Waves className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  laundry: {
    label: "Laundry Service",
    icon: <Shirt className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },
  housekeeping: {
    label: "Daily Housekeeping",
    icon: <Sparkles className="h-4 w-4 text-gold-ink" />,
    category: "favourites",
  },

  // Standouts
  solar_power: {
    label: "Solar Backup Power",
    icon: <Sun className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  borehole_water: {
    label: "Borehole Water",
    icon: <Droplets className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  private_pool: {
    label: "Private Pool",
    icon: <Waves className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  fire_pit: {
    label: "Fire Pit / Boma",
    icon: <Flame className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  viewing_deck: {
    label: "Wildlife Viewing Deck",
    icon: <Eye className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  braai_area: {
    label: "Braai / BBQ Grill",
    icon: <Flame className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  river_front: {
    label: "River / Lake Frontage",
    icon: <Anchor className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  private_chef: {
    label: "Private Chef Service",
    icon: <Coffee className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  patio_balcony: {
    label: "Patio / Balcony",
    icon: <Home className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },
  outdoor_shower: {
    label: "Outdoor Safari Shower",
    icon: <ShowerHead className="h-4 w-4 text-gold-ink" />,
    category: "standouts",
  },

  // Safety
  security_guard: {
    label: "24/7 Security Guard",
    icon: <ShieldCheck className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  electric_fence: {
    label: "Electric Perimeter Fence",
    icon: <Lock className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  first_aid: {
    label: "First Aid Kit",
    icon: <HeartPulse className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  fire_extinguisher: {
    label: "Fire Extinguisher",
    icon: <Flame className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  smoke_detector: {
    label: "Smoke Detector",
    icon: <Bell className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  safe_box: {
    label: "In-room Digital Safe",
    icon: <Key className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
  backup_lighting: {
    label: "Emergency LED Lights",
    icon: <Zap className="h-4 w-4 text-gold-ink" />,
    category: "safety",
  },
};

interface StayDetailPageProps {
  stay: StayListing & any;
  backHref?: string;
}

export function StayDetailPage({ stay, backHref = "/stays" }: StayDetailPageProps) {
  const router = useRouter();
  const images =
    stay.images && stay.images.length > 0
      ? stay.images
      : [stay.image, stay.image, stay.image, stay.image, stay.image];
  const host: StayHost | undefined = mockStayHosts[stay.id] || mockStayHosts["1"];
  const hostName = (stay as any).host?.name || host?.name || "The Chisanga Family";

  const [activeImg, setActiveImg] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [showAmenitiesModal, setShowAmenitiesModal] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [showHostContactModal, setShowHostContactModal] = useState(false);
  const [hostQuestion, setHostQuestion] = useState("");
  const [hostQuestionSent, setHostQuestionSent] = useState(false);
  const [similarStays, setSimilarStays] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetchStays({ limit: 8 })
      .then((items) => {
        if (isMounted && items && items.length > 0) {
          setSimilarStays(items);
        }
      })
      .catch((err) => console.error("Failed to load similar stays:", err));
    return () => {
      isMounted = false;
    };
  }, []);
  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Stay link copied to clipboard!");
    } else {
      toast.success("Link copied!");
    }
  };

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

  // Single Listing Room/Chalet Inventory
  const inventories = useInventoryStore((s) => s.inventories);
  const getInventory = useInventoryStore((s) => s.getInventory);
  const listingInventory = useMemo(
    () => getInventory(stay.id),
    [stay.id, inventories, getInventory],
  );
  const inventoryStats = useMemo(() => inventoryCounts(listingInventory), [listingInventory]);
  const availableRoomsCount = inventoryStats.available;
  const isSoldOut = availableRoomsCount === 0;

  // Availability state
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const diff = Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
    );
    return Math.max(0, diff);
  }, [checkIn, checkOut]);

  const totalGuests = adults + children;

  // Single standard nightly price — room types inventory selector removed per instruction
  const nightlyRate = stay.price || (stay.baseRateNgwee ? stay.baseRateNgwee / 100 : 450);
  const priceDisplay = `K${nightlyRate.toLocaleString()}`;

  const handleProceedToBook = () => {
    if (!checkIn || !checkOut) {
      toast.error("Please select your check-in and check-out dates first.");
      const el = document.getElementById("booking-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (checkIn >= checkOut) {
      toast.error("Check-out date must be after check-in date.");
      return;
    }
    if (isSoldOut) {
      toast.error("This listing is currently sold out with 0 available units.");
      return;
    }
    const params = new URLSearchParams({ type: "stay", id: stay.id });
    params.set("checkIn", checkIn);
    params.set("checkOut", checkOut);
    params.set("guests", String(totalGuests));
    params.set("price", String(nightlyRate));
    router.push(`/checkout/book?${params.toString()}`);
  };

  const { isAuthenticated } = useAuth();
  const { isSaved, addItem, removeItem } = useWishlistStore();
  const isFavorited = isSaved(stay.id);

  const reviews = mockListingReviews[stay.id] || [];
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : stay.rating || 4.8;
  const reviewCount = reviews.length || stay.reviews || 134;

  const handleToggleFavorite = async () => {
    try {
      if (isFavorited) {
        await removeItem(stay.id);
        toast.success("Removed from collections");
      } else {
        await addItem({
          id: stay.id,
          name: title,
          image: images[0] || "",
          price: nightlyRate,
          location: locationString,
          rating: avgRating,
          reviews: reviewCount,
          type: "stay",
        });
        toast.success("Saved to collections", {
          icon: <Heart className="h-4 w-4 fill-gold text-gold" />,
        });
      }
    } catch {
      toast.error("Could not update saved collection. Please try again.");
    }
  };

  const prevImg = () => setActiveImg((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImg = () => setActiveImg((i) => (i === images.length - 1 ? 0 : i + 1));

  const title = stay.title || stay.name || "Chisanga's Lakeside Lodge";
  const locationString =
    typeof stay.location === "object"
      ? `${stay.location.city}, ${stay.location.province}`
      : stay.location || "Livingstone, Zambia";

  // Subtype tag for search/discovery
  const matchedSubtype = STAY_SUBTYPES.find(
    (s) =>
      s.id === stay.subtype ||
      s.id === stay.propertyType ||
      s.title.toLowerCase() === (stay.propertyType || "").toLowerCase(),
  );
  const subtypeLabel = matchedSubtype?.title || stay.propertyType || stay.type || "Stay";

  const descriptionText =
    stay.description ||
    "Located just a short walk from local spots and attractions, this listing offers clean, comfortable rooms and warm Zambian hospitality. Enjoy peaceful surroundings, comfortable furnishings, and tranquil settings perfect for relaxing after exploring.";
  const isLongDescription = descriptionText.length > 220;

  // Compile full amenities list categorized
  const rawAmenitiesList: string[] = useMemo(() => {
    if (Array.isArray(stay.amenities) && stay.amenities.length > 0) return stay.amenities;
    if (stay.guestFavourites || stay.standoutAmenities || stay.safetyAmenities) {
      return [
        ...(stay.guestFavourites || []),
        ...(stay.standoutAmenities || []),
        ...(stay.safetyAmenities || []),
      ];
    }
    return [
      "Fast Wi-Fi",
      "Air Conditioning",
      "Free Parking",
      "Hot Water",
      "Swimming Pool",
      "Solar Backup Power",
      "24/7 Security Guard",
      "Fire Pit / Boma",
    ];
  }, [stay]);

  const parsedAmenities = useMemo(() => {
    const favourites: { label: string; icon: React.ReactNode }[] = [];
    const standouts: { label: string; icon: React.ReactNode }[] = [];
    const safety: { label: string; icon: React.ReactNode }[] = [];
    const other: { label: string; icon: React.ReactNode }[] = [];

    rawAmenitiesList.forEach((item) => {
      // Find matching key by ID or label
      const lower = item.toLowerCase().replace(/[\s/-]+/g, "_");
      const matchedKey = Object.keys(ALL_STAY_AMENITY_SPECS).find(
        (k) =>
          k === lower ||
          ALL_STAY_AMENITY_SPECS[k].label.toLowerCase() === item.toLowerCase() ||
          item.toLowerCase().includes(k.replace(/_/g, " ")),
      );

      if (matchedKey) {
        const spec = ALL_STAY_AMENITY_SPECS[matchedKey];
        if (spec.category === "favourites") favourites.push({ label: spec.label, icon: spec.icon });
        else if (spec.category === "standouts")
          standouts.push({ label: spec.label, icon: spec.icon });
        else safety.push({ label: spec.label, icon: spec.icon });
      } else {
        other.push({ label: item, icon: <Sparkles className="h-4 w-4 text-purple" /> });
      }
    });

    const allFlat = [...favourites, ...standouts, ...safety, ...other];
    return { favourites, standouts, safety, other, allFlat };
  }, [rawAmenitiesList]);

  // Coordinates
  const lat = typeof stay.lat === "number" ? stay.lat : -15.3875;
  const lng = typeof stay.lng === "number" ? stay.lng : 28.3228;

  return (
    <div className="bg-surface text-on-surface font-sans min-h-screen">
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex flex-wrap items-center text-xs text-on-surface-variant mb-5">
          <Link href="/" className="hover:text-purple transition-colors">
            Home
          </Link>{" "}
          <span className="mx-1.5 text-neutral-300">›</span>
          <Link href={backHref} className="hover:text-purple transition-colors">
            Stays
          </Link>{" "}
          <span className="mx-1.5 text-neutral-300">›</span>
          <span className="text-on-surface font-medium truncate max-w-xs">{title}</span>
        </nav>

        {/* Title Row */}
        <section className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <h1 className="text-[24px] leading-[1.2] sm:text-[34px] lg:text-[40px] font-medium tracking-tight text-on-surface/90 min-w-0 flex-1">
              {title}
            </h1>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={isFavorited ? "Remove from saved" : "Save stay"}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-low sm:w-auto sm:h-auto sm:bg-transparent sm:gap-1.5 text-label-md font-medium text-on-surface hover:text-gold-ink transition-colors duration-150 cursor-pointer"
                title="Save stay"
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
                aria-label="Share stay"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-low sm:w-auto sm:h-auto sm:bg-transparent sm:gap-1.5 text-label-md font-medium text-on-surface hover:text-gold-ink transition-colors duration-150 cursor-pointer"
              >
                <Share2 className="h-[18px] w-[18px] text-gold-ink" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </div>
          </div>

          {/* Location & Rating */}
          <div>
            <p className="text-[13px] sm:text-sm font-medium text-on-surface-variant">
              {locationString}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] sm:text-sm text-on-surface-variant">
              <span className="flex items-center gap-1 font-semibold text-on-surface tabular-nums">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                {avgRating.toFixed(1)}
              </span>
              <span className="text-neutral-300">·</span>
              <button
                type="button"
                onClick={() => setShowReviewsModal(true)}
                className="font-medium text-on-surface-variant hover:text-on-surface underline underline-offset-2 transition-colors cursor-pointer"
              >
                {reviewCount} reviews
              </button>
              <span className="text-neutral-300">·</span>
              <span>
                Hosted by <span className="font-semibold text-on-surface">{hostName}</span>
              </span>
            </div>
          </div>

          {/* Photo Bento Grid */}
          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-7 aspect-[16/10] md:aspect-auto md:h-[400px] rounded-2xl overflow-hidden bg-surface-container group/main">
              <div className="w-full h-full cursor-pointer" onClick={() => setShowAllPhotos(true)}>
                <img
                  src={images[activeImg]}
                  className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                  alt={title}
                />
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImg();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 backdrop-blur-sm text-on-surface flex items-center justify-center hover:bg-white transition-colors shadow-sm opacity-100 md:opacity-0 md:group-hover/main:opacity-100 z-10 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImg();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 backdrop-blur-sm text-on-surface flex items-center justify-center hover:bg-white transition-colors shadow-sm opacity-100 md:opacity-0 md:group-hover/main:opacity-100 z-10 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            <div className="hidden md:grid md:col-span-5 grid-cols-2 grid-rows-2 gap-3 md:h-[400px]">
              {images.slice(1, 5).map((img: string, idx: number) => (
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
                    className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                    alt={`${title} ${idx + 2}`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAllPhotos(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white border border-black/15 px-3 py-1.5 text-xs font-semibold text-black shadow-sm hover:bg-white transition-colors duration-150 cursor-pointer"
            >
              {images.length} photos
            </button>
          </div>
        </section>

        {/* Quick-Glance Facts Strip */}
        <section
          aria-label="Stay highlights"
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5"
        >
          <div className="rounded-2xl bg-surface-low px-4 py-3.5">
            <span className="text-[12px] font-medium text-on-surface-variant block">Check-in</span>
            <span className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5 block truncate">
              {stay.checkInRules?.[0] || "2:00 PM"}
            </span>
          </div>
          <div className="rounded-2xl bg-surface-low px-4 py-3.5">
            <span className="text-[12px] font-medium text-on-surface-variant block">Check-out</span>
            <span className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5 block truncate">
              {stay.checkOutRules?.[0] || "10:30 AM"}
            </span>
          </div>
          <div className="rounded-2xl bg-surface-low px-4 py-3.5">
            <span className="text-[12px] font-medium text-on-surface-variant block">Amenities</span>
            <span className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5 block">
              {parsedAmenities.allFlat.length} included
            </span>
          </div>
          <div className="rounded-2xl bg-surface-low px-4 py-3.5">
            <span className="text-[12px] font-medium text-on-surface-variant block">Rating</span>
            <span className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-gold text-gold shrink-0" />
              {avgRating.toFixed(1)}
              <span className="font-normal text-on-surface-variant text-[13px]">
                ({reviewCount})
              </span>
            </span>
          </div>
        </section>

        {/* Quiet Section Jump Nav */}
        <nav
          aria-label="Jump to section"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto scrollbar-hide border-b border-outline-variant pb-3 mb-8 text-[13px] sm:text-[14px] font-medium text-on-surface-variant"
        >
          <a href="#stay-about" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
            About
          </a>
          <a href="#stay-amenities" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
            Offers
          </a>
          <a href="#stay-rules" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
            House rules
          </a>
          <a href="#stay-location" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
            Location
          </a>
          <a href="#stay-reviews" className="hover:text-on-surface whitespace-nowrap shrink-0 transition-colors">
            Reviews
          </a>
        </nav>

        {/* Main Info + Booking Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_400px] gap-8 lg:gap-12">
          {/* LEFT COLUMN: Editorial Information Flow */}
          <div className="space-y-10 min-w-0">
            {/* About */}
            <section id="stay-about" className="scroll-mt-24">
              <h2 className="text-[19px] sm:text-[22px] font-medium tracking-tight text-on-surface/90">
                About
              </h2>
              <p
                className={cn(
                  "text-[15px] sm:text-[16px] font-normal text-neutral-700 leading-[1.7] mt-3 max-w-[65ch] whitespace-pre-wrap",
                  isLongDescription && "line-clamp-5",
                )}
              >
                {descriptionText}
              </p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setShowDescriptionModal(true)}
                  className="mt-3 text-[14px] font-semibold text-purple hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Read full description</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </section>

            {/* Amenities Preview + Show All Modal */}
            <section id="stay-amenities" className="scroll-mt-24 pt-10 border-t border-outline-variant">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-[19px] sm:text-[22px] font-medium tracking-tight text-on-surface/90">
                    What this place offers
                  </h2>
                  <p className="text-[13px] text-on-surface-variant mt-1">
                    Comforts and essentials prepared for your stay
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                {parsedAmenities.allFlat.slice(0, 8).map((amenity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl bg-surface-low px-4 py-3.5 text-[14px] font-medium text-on-surface"
                  >
                    <span className="text-gold-ink shrink-0">{amenity.icon}</span>
                    <span className="truncate">{amenity.label}</span>
                  </div>
                ))}
              </div>

              {parsedAmenities.allFlat.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAmenitiesModal(true)}
                  className="mt-5 px-5 py-2.5 rounded-full bg-surface-container hover:bg-surface-container-high text-[13px] font-semibold text-on-surface transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Show all {parsedAmenities.allFlat.length} amenities</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </section>

            {/* Things to know / House Rules */}
            <section id="stay-rules" className="scroll-mt-24 pt-10 border-t border-outline-variant">
              <h2 className="text-[19px] sm:text-[22px] font-medium tracking-tight text-on-surface/90">
                Things to know
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Key arrival times and stay guidelines
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                <div className="rounded-2xl bg-surface-low p-4 sm:p-5">
                  <p className="text-[12px] font-medium text-on-surface-variant">Check-in</p>
                  <p className="text-[15px] sm:text-[16px] font-semibold text-on-surface tabular-nums mt-1">
                    {stay.checkInRules?.[0] || "2:00 PM - 10:00 PM"}
                  </p>
                </div>
                <div className="rounded-2xl bg-surface-low p-4 sm:p-5">
                  <p className="text-[12px] font-medium text-on-surface-variant">Check-out</p>
                  <p className="text-[15px] sm:text-[16px] font-semibold text-on-surface tabular-nums mt-1">
                    {stay.checkOutRules?.[0] || "10:30 AM"}
                  </p>
                </div>
                <div className="rounded-2xl bg-surface-low p-4 sm:p-5">
                  <p className="text-[12px] font-medium text-on-surface-variant">Quiet hours</p>
                  <p className="text-[15px] sm:text-[16px] font-semibold text-on-surface tabular-nums mt-1">
                    10:00 PM - 6:00 AM
                  </p>
                </div>
              </div>

              {(stay.customPolicies || stay.customCancellationPolicy) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {stay.customCancellationPolicy && (
                    <div className="rounded-2xl bg-purple-subtle/50 p-4 sm:p-5">
                      <p className="text-[13px] font-semibold text-on-surface">Cancellation policy</p>
                      <p className="text-[14px] font-normal text-neutral-700 leading-relaxed mt-1.5 whitespace-pre-wrap">
                        {stay.customCancellationPolicy}
                      </p>
                    </div>
                  )}
                  {stay.customPolicies && (
                    <div className="rounded-2xl bg-surface-low p-4 sm:p-5">
                      <p className="text-[13px] font-semibold text-on-surface">Good to know</p>
                      <p className="text-[14px] font-normal text-neutral-700 leading-relaxed mt-1.5 whitespace-pre-wrap">
                        {stay.customPolicies}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Where you'll be with Google Maps */}
            <section id="stay-location" className="scroll-mt-24 pt-10 border-t border-outline-variant">
              <h2 className="text-[19px] sm:text-[22px] font-medium tracking-tight text-on-surface/90">
                Where you&apos;ll be
              </h2>
              <p className="text-[14px] font-normal text-on-surface-variant leading-relaxed mt-1.5">
                {stay.address ? `${stay.address}, ` : ""}
                {locationString}
              </p>

              <div className="w-full h-64 sm:h-80 bg-surface-container rounded-2xl mt-4 overflow-hidden relative">
                <iframe
                  title={`Google Map for ${title}`}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${lat},${lng}&t=m&z=14&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                />
              </div>

              <div className="mt-3 rounded-2xl bg-surface-low px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-on-surface truncate">
                    {stay.address || locationString}
                  </p>
                  <p className="text-[12px] text-on-surface-variant tabular-nums">
                    {locationString}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-surface px-4 py-2 text-[13px] font-semibold text-purple shadow-sm hover:bg-purple-subtle transition-colors"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Elevated Booking Card */}
          <div className="relative h-full" id="booking-section">
            <div className="bg-surface shadow-card rounded-3xl p-6 sticky top-20 space-y-5 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
              {/* Clear Nightly Pricing */}
              <div className="flex items-baseline justify-between border-b border-outline-variant pb-3.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-[28px] font-semibold text-on-surface tracking-tight tabular-nums">
                    {priceDisplay}
                  </span>
                  <span className="text-xs font-normal text-neutral-500">/ night</span>
                </div>
                <div className="text-xs font-medium text-neutral-700 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                  <span>{avgRating.toFixed(1)}</span>
                  <span className="text-neutral-400 font-normal">({reviewCount})</span>
                </div>
              </div>

              <div className="space-y-2.5">
                {/* Check-In and Check-Out Side-by-Side */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Check-in
                    </label>
                    <CalendarDatePicker
                      value={checkIn}
                      min={today}
                      placeholder="Add date"
                      title="Check-in date"
                      aria-label="Check-in date"
                      onChange={(iso) => {
                        setCheckIn(iso);
                        if (checkOut && iso && iso >= checkOut) setCheckOut("");
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Check-out
                    </label>
                    <CalendarDatePicker
                      value={checkOut}
                      min={checkIn || today}
                      placeholder="Add date"
                      title="Check-out date"
                      aria-label="Check-out date"
                      onChange={(iso) => {
                        setCheckOut(iso);
                      }}
                    />
                  </div>
                </div>

                {/* Guest Selector */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Adults
                    </label>
                    <select
                      value={adults}
                      onChange={(e) => {
                        setAdults(Number(e.target.value));
                      }}
                      className="w-full min-h-[44px] bg-surface-low rounded-xl py-2 px-3 border border-transparent focus:border-purple focus:bg-surface text-[14px] font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-purple/15 cursor-pointer"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} adult{n !== 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-neutral-700 block mb-1.5">
                      Children
                    </label>
                    <select
                      value={children}
                      onChange={(e) => {
                        setChildren(Number(e.target.value));
                      }}
                      className="w-full min-h-[44px] bg-surface-low rounded-xl py-2 px-3 border border-transparent focus:border-purple focus:bg-surface text-[14px] font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-purple/15 cursor-pointer"
                    >
                      {[0, 1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} child{n !== 1 ? "ren" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Availability Status */}
                {isSoldOut && (
                  <div className="py-2 px-3 bg-rose-50 rounded-xl flex items-center gap-2 text-rose-800 text-[12px] font-medium">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>All units currently booked for this lodge.</span>
                  </div>
                )}

                {/* Price Breakdown */}
                {nights > 0 ? (
                  <div className="pt-3 border-t border-outline-variant space-y-1.5 text-[13px]">
                    <div className="flex justify-between text-neutral-600 font-normal">
                      <span>
                        {nights} night{nights !== 1 ? "s" : ""} x K{nightlyRate.toLocaleString()}
                      </span>
                      <span className="text-neutral-900 font-medium tabular-nums">
                        K{(nightlyRate * nights).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-neutral-600 font-normal">
                      <span>Breakfast &amp; Wi-Fi</span>
                      <span className="text-emerald-700 font-semibold">Included</span>
                    </div>
                    <div className="flex justify-between text-neutral-900 font-semibold border-t border-outline-variant pt-2.5 text-[15px] tabular-nums">
                      <span>Total</span>
                      <span>K{(nightlyRate * nights).toLocaleString()}</span>
                    </div>
                    <p className="text-[12px] text-neutral-500 font-normal text-center pt-0.5">
                      No surprise fees · Taxes included
                    </p>
                  </div>
                ) : (
                  <div className="pt-1 text-[13px] font-normal text-neutral-500 text-center">
                    Select dates to see your total
                  </div>
                )}
              </div>

              {/* Main Booking Action Button */}
              <button
                type="button"
                onClick={handleProceedToBook}
                disabled={isSoldOut}
                className={cn(
                  "w-full min-h-[48px] rounded-full py-3 font-semibold text-[15px] transition-all flex items-center justify-center gap-2 cursor-pointer",
                  isSoldOut
                    ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                    : "bg-gold hover:bg-gold-hover text-black/85 shadow-sm",
                )}
              >
                <span>{isSoldOut ? "Sold Out" : "Book Now"}</span>
                {!isSoldOut && <ArrowRight className="h-4 w-4" />}
              </button>

              {/* Cross-sell */}
              <div className="pt-3 border-t border-outline-variant flex items-center justify-between text-[13px]">
                <span className="text-neutral-600 font-normal">Need transport or tours?</span>
                <Link href="/experiences" className="text-purple font-semibold hover:underline">
                  Explore activities →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section (underneath main details & booking card) */}
        <div id="stay-reviews" className="scroll-mt-24 mt-14 pt-10 border-t border-outline-variant">
          <ReviewSection
            listingId={stay.id}
            listingName={title}
            listingType="Stay"
            reviews={reviews.map((r: any) => ({
              id: r.id,
              author: r.author || r.userName || "Guest",
              rating: r.rating || 5,
              content: r.content || r.comment || "",
              date: r.date || "Recent",
              authorLocation: r.authorLocation || "Verified Guest",
              avatar: r.avatar,
            }))}
            avgRating={avgRating}
            reviewCount={reviewCount}
            onViewAllReviews={() => setShowReviewsModal(true)}
          />
        </div>

        {/* Similar Places Section */}
        <section className="mt-16 pt-8 border-t border-outline-variant">
          <div className="flex items-baseline justify-between mb-5">
            <div>
              <h2 className="text-[19px] sm:text-[22px] font-medium text-on-surface/90">
                Similar stays in {locationString.split(",")[0]}
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">Explore popular alternative lodges</p>
            </div>
            <Link
              href="/stays"
              className="text-xs font-medium text-purple hover:underline inline-flex items-center gap-1"
            >
              See all stays →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(similarStays.length > 0 ? similarStays : mockStays)
              .filter((s) => s.id !== stay.id)
              .slice(0, 4)
              .map((item) => {
                const img =
                  item.images?.[0] ||
                  item.image ||
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=70";
                const title = item.name || item.title || "Stay";
                const ratingNum = typeof item.rating === "number" ? item.rating : 5.0;

                return (
                  <Link
                    key={item.id}
                    href={`/stays/${item.id}`}
                    className="group block bg-surface rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover p-2 transition-shadow"
                  >
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden mb-3 bg-surface-container">
                      <img
                        src={img}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="font-medium text-sm text-neutral-900 group-hover:text-purple transition-colors truncate">
                        {title}
                      </h3>
                      <div className="flex items-center gap-0.5 text-xs font-medium text-neutral-700 shrink-0">
                        <Star className="h-3 w-3 fill-gold text-gold" />
                        <span>{ratingNum}</span>
                      </div>
                    </div>
                    <p className="text-xs font-normal text-neutral-500 mt-0.5">{item.location}</p>
                    <p className="text-sm font-semibold text-neutral-900 mt-1">
                      K{item.price}{" "}
                      <span className="font-normal text-xs text-neutral-500">/ night</span>
                    </p>
                  </Link>
                );
              })}
          </div>
        </section>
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
            <span className="text-2xl font-semibold text-neutral-900">{priceDisplay}</span>{" "}
            <span className="text-xs font-medium text-neutral-500">/ night</span>
          </div>
          <div className="text-xs text-neutral-600 flex items-center gap-1 font-medium mt-0.5">
            <span className="text-purple font-semibold">{subtypeLabel}</span>
            {nights > 0 && (
              <>
                <span>·</span>
                <span className="text-neutral-500">
                  {nights} night{nights !== 1 ? "s" : ""}
                </span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleProceedToBook}
          disabled={isSoldOut}
          className={cn(
            "px-6 py-2.5 rounded-full font-medium text-sm ml-4 cursor-pointer transition-colors flex items-center gap-1.5 shadow-md",
            isSoldOut
              ? "bg-neutral-200 text-neutral-400 cursor-not-allowed"
              : "bg-purple text-white hover:bg-purple-hover",
          )}
        >
          <span>{isSoldOut ? "Sold Out" : "Book Now"}</span>
          {!isSoldOut && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>

      {/* Full-screen Photo Lightbox */}
      {showAllPhotos && (
        <div
          className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in"
          onClick={() => setShowAllPhotos(false)}
        >
          <div className="absolute top-0 inset-x-0 p-4 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent pb-10">
            <span className="text-white font-medium text-sm px-2">
              {activeImg + 1} / {images.length}
            </span>
            <button
              type="button"
              className="h-10 w-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setShowAllPhotos(false);
              }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative w-full h-full">
            <button
              type="button"
              className="absolute left-2 md:left-6 z-10 h-12 w-12 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-white/20 backdrop-blur-sm transition-colors cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                prevImg();
              }}
            >
              <ChevronLeft className="h-8 w-8" />
            </button>

            <img
              src={images[activeImg]}
              alt={title}
              className="w-full max-h-screen object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <button
              type="button"
              className="absolute right-2 md:right-6 z-10 h-12 w-12 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-white/20 backdrop-blur-sm transition-colors cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                nextImg();
              }}
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          </div>
        </div>
      )}

      {/* Full Description Modal */}
      {showDescriptionModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowDescriptionModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-title-lg font-medium text-on-surface/90">About</h3>
                <p className="text-xs text-neutral-500 mt-0.5">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowDescriptionModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <p className="text-sm font-normal text-neutral-700 leading-relaxed whitespace-pre-wrap">
                {descriptionText}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Categorized All Amenities Modal */}
      {showAmenitiesModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowAmenitiesModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-title-lg font-medium text-on-surface/90">What this stay offers</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {parsedAmenities.allFlat.length} amenities available for guests
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAmenitiesModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm text-neutral-800">
              {parsedAmenities.favourites.length > 0 && (
                <div>
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-neutral-400 mb-3">
                    Guest Favourites
                  </h4>
                  <div className="space-y-2.5">
                    {parsedAmenities.favourites.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="shrink-0">{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {parsedAmenities.standouts.length > 0 && (
                <div>
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-neutral-400 mb-3">
                    Standouts &amp; Surroundings
                  </h4>
                  <div className="space-y-2.5">
                    {parsedAmenities.standouts.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="shrink-0">{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {parsedAmenities.safety.length > 0 && (
                <div>
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-neutral-400 mb-3">
                    Safety &amp; Security
                  </h4>
                  <div className="space-y-2.5">
                    {parsedAmenities.safety.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="shrink-0">{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {parsedAmenities.other.length > 0 && (
                <div>
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-neutral-400 mb-3">
                    Additional Amenities
                  </h4>
                  <div className="space-y-2.5">
                    {parsedAmenities.other.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="shrink-0">{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Reviews Modal */}
      {showReviewsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowReviewsModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-outline-variant flex items-center justify-between">
              <div>
                <h3 className="text-title-lg font-medium text-on-surface/90">
                  <span className="text-purple">{avgRating.toFixed(1)}</span>{" "}
                  <span className="text-neutral-500 font-normal text-sm">
                    ({reviewCount} reviews)
                  </span>
                </h3>
                <p className="text-xs text-neutral-500">Verified guest reviews for {title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewsModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {reviews.map((r: any, idx: number) => (
                <ReviewCard key={r.id ?? idx} review={toReviewCard(r, idx)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contact Host Modal */}
      {showHostContactModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowHostContactModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.08]">
              <div>
                <h3 className="text-title-lg font-medium text-on-surface/90">Message {hostName}</h3>
                <p className="text-xs text-neutral-500">Typical response time: within 20 mins</p>
              </div>
              <button
                type="button"
                onClick={() => setShowHostContactModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {hostQuestionSent ? (
              <div className="py-8 text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="text-base font-semibold text-neutral-900">Message Sent!</h4>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  {hostName} has received your inquiry and will reply to your registered
                  email/phone.
                </p>
                <button
                  type="button"
                  onClick={() => setShowHostContactModal(false)}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-purple text-white text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="py-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700">Quick question</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Is early check-in possible?",
                      "Can you arrange airport pickup?",
                      "Do you have vegan meal options?",
                    ].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setHostQuestion(q)}
                        className="text-[12px] bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-700">Your message</label>
                  <textarea
                    rows={4}
                    value={hostQuestion}
                    onChange={(e) => setHostQuestion(e.target.value)}
                    placeholder="Hi! I have a question about booking this stay..."
                    className="w-full rounded-xl border border-neutral-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple/20 focus:border-purple"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!hostQuestion.trim()) {
                      toast.error("Please type a message first");
                      return;
                    }
                    setHostQuestionSent(true);
                  }}
                  className="w-full py-3 bg-purple hover:bg-purple-hover text-white rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                >
                  Send Message
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <AuthGuardDialog
        isOpen={showAuthDialog}
        onClose={() => setShowAuthDialog(false)}
        title="Save to your collections"
        description="Sign in to save this listing and access it from any device."
      />
    </div>
  );
}
