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
  ChevronDown,
  Compass,
  Check,
  CheckCircle2,
  XCircle,
  X,
  AlertCircle,
  Info,
  Loader2,
  ArrowRight,
  Navigation,
  Star,
  Clock,
  Users,
  CalendarCheck,
  Wallet,
  Backpack,
  Ban,
  MessageSquare,
  LayoutGrid,
  ArrowUp,
} from "lucide-react";
import { ReviewSection } from "@/components/guest/reviews/ReviewSection";
import { cn } from "@/lib/utils";
import type { Experience, Package } from "@/types/entities";
import { fetchExperiences } from "@/lib/api/discovery";
import { mockExperiences, mockGems, mockPackages } from "@/lib/mock-data";
import { mockListingReviews } from "@/lib/mock-listing-reviews";
import { useInventoryStore } from "@/store/inventoryStore";
import { inventoryCounts } from "@/lib/mock-inventory";
import { useAuth } from "@/lib/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { AuthGuardDialog } from "@/components/guest/auth/AuthGuardDialog";
import { CalendarDatePicker } from "@/components/shared/CalendarDatePicker";
const EXPERIENCE_SUBTYPES: { id: string; title: string }[] = [
  { id: "wildlife", title: "Wildlife & Safari" },
  { id: "water", title: "Water & River" },
  { id: "adventure", title: "Adventure & Tours" },
  { id: "cultural", title: "Cultural & Community" },
  { id: "farm", title: "Farm Visits & Agri-Tourism" },
  { id: "industrial", title: "Industrial Heritage" },
  { id: "general", title: "Guided Escape" },
];

// Rich fallback descriptions if not provided in listing
const richDescriptions: Record<string, string> = {
  e1: "Witness the sheer scale and raw power of the Victoria Falls from above in a thrilling helicopter flight! Known locally as 'Mosi-oa-Tunya' (The Smoke That Thunders), you will soar directly over the falls, the Zambezi River, and the surrounding national park. Marvel at the dramatic, deep basalt gorges and capture once-in-a-lifetime aerial photographs from custom panoramic view windows. A professional pilot provides complete narration throughout the flight.",
  e2: "Step off the safari vehicle and immerse yourself directly in the African wilderness. South Luangwa is widely celebrated as the birthplace of the walking safari. Accompanied by a highly trained, armed wildlife scout and an expert naturalist guide, you will track animal footprints, learn about medicinal bush plants, and experience direct, thrilling close encounters with giraffes, elephants, and abundant birdlife in their natural habitat.",
  e3: "Plunge into the pristine, crystal-clear turquoise waters of Lake Tanganyika—the longest freshwater lake in the world! Home to over 250 species of vibrant cichlid fish found nowhere else on earth, this snorkeling safari offers unmatched aquatic viewing. Relax on secluded sandy beaches, swim alongside colorful schools of fish, and enjoy a freshly prepared lakeside lunch on the shore.",
  e4: "Embark on an unforgettable game drive through Kafue National Park, Zambia's oldest and largest national park. Traverse diverse habitats, from riverine forests and marshlands to open dambos. Our professional tracking guide will lead you in search of lions, leopards, wild dogs, cheetahs, and massive herds of buffalo. Enjoy a classic African sundowner cocktail drink as the sun sets over the Kafue River.",
};

interface ExperienceDetailPageProps {
  item: Experience | Package | any;
  backHref?: string;
}

export function ExperienceDetailPage({
  item,
  backHref = "/experiences",
}: ExperienceDetailPageProps) {
  const router = useRouter();

  const [activeImg, setActiveImg] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [showInclusionsModal, setShowInclusionsModal] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [showHostContactModal, setShowHostContactModal] = useState(false);
  const [hostQuestion, setHostQuestion] = useState("");
  const [hostQuestionSent, setHostQuestionSent] = useState(false);
  const [expandDescription, setExpandDescription] = useState(false);
  const [expandImportant, setExpandImportant] = useState(false);
  const [showMapPreview, setShowMapPreview] = useState(false);
  const [isGuestMenuOpen, setIsGuestMenuOpen] = useState(false);
  const [inlineQuestion, setInlineQuestion] = useState("");
  const [inlineQuestionSent, setInlineQuestionSent] = useState(false);

  const images = useMemo(() => {
    if (item.images && item.images.length > 0) return item.images;
    if (item.image) return [item.image, item.image, item.image, item.image, item.image];
    return [
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=1200",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1200",
    ];
  }, [item]);
  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Escape link copied to clipboard!");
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

  // Single Listing Time Slots & Inventory
  const inventories = useInventoryStore((s) => s.inventories);
  const getInventory = useInventoryStore((s) => s.getInventory);
  const listingInventory = useMemo(
    () => getInventory(item.id),
    [item.id, inventories, getInventory],
  );
  const inventoryStats = useMemo(() => inventoryCounts(listingInventory), [listingInventory]);
  const availableSlotsCount = inventoryStats.available;
  const isSoldOut = availableSlotsCount === 0;

  // Time Slots
  const timeSlots = useMemo(() => listingInventory.units, [listingInventory]);
  const defaultSlot = useMemo(() => {
    const firstAvail = timeSlots.find((u) => u.status === "available");
    return firstAvail?.timeSlot || timeSlots[0]?.timeSlot || "08:00 AM";
  }, [timeSlots]);
  const [selectedSlot, setSelectedSlot] = useState(defaultSlot);
  const [isSlotDropdownOpen, setIsSlotDropdownOpen] = useState(false);
  const [similarExperiences, setSimilarExperiences] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetchExperiences({ limit: 8 })
      .then((items) => {
        if (isMounted && items && items.length > 0) {
          setSimilarExperiences(items);
        }
      })
      .catch((err) => console.error("Failed to load similar experiences:", err));
    return () => {
      isMounted = false;
    };
  }, []);

  // Availability & Booking state
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<
    "idle" | "available" | "unavailable"
  >("idle");

  const totalGuests = adults + children;
  const pricePerPerson = Number(item.price) || 850;
  const priceDisplay = `K${pricePerPerson.toLocaleString()}`;

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    if (!newDate) {
      setAvailabilityResult("idle");
      return;
    }
    setCheckingAvailability(true);
    setAvailabilityResult("idle");
    setTimeout(() => {
      setCheckingAvailability(false);
      if (isSoldOut) {
        setAvailabilityResult("unavailable");
        toast.error("No times available for this date");
      } else {
        setAvailabilityResult("available");
        const currentSlotObj = timeSlots.find((s) => (s.timeSlot || s.label) === selectedSlot);
        if (!currentSlotObj || currentSlotObj.status !== "available") {
          const firstAvail = timeSlots.find((s) => s.status === "available");
          if (firstAvail) {
            setSelectedSlot(firstAvail.timeSlot || firstAvail.label || "08:00 AM");
          }
        }
      }
    }, 350);
  };

  const handleCheckAvailability = () => {
    if (!selectedDate) {
      toast.error("Please pick a date for your adventure first.");
      const el = document.getElementById("booking-date-input");
      if (el) el.focus();
      return;
    }
    handleDateChange(selectedDate);
  };

  const handleProceedToBook = () => {
    if (!selectedDate) {
      toast.error("Please select a date for your escape first.");
      const el = document.getElementById("booking-date-input");
      if (el) el.focus();
      return;
    }
    if (!selectedSlot) {
      toast.error("Please select a time for this escape.");
      return;
    }
    const currentSlotObj = timeSlots.find((s) => (s.timeSlot || s.label) === selectedSlot);
    if (currentSlotObj && currentSlotObj.status !== "available") {
      toast.error("The selected time is unavailable. Please choose another time.");
      return;
    }
    if (isSoldOut || availabilityResult === "unavailable") {
      toast.error("No times available for this date.");
      return;
    }
    const params = new URLSearchParams({ type: "experience", id: item.id });
    params.set("date", selectedDate);
    params.set("slot", selectedSlot);
    params.set("guests", String(totalGuests));
    params.set("adults", String(adults));
    params.set("children", String(children));
    params.set("price", String(pricePerPerson));
    const hostMeetingPoint =
      item.meetingPoint ||
      item.address ||
      (typeof item.location === "object"
        ? `${item.location.city}, ${item.location.province}`
        : item.location) ||
      "Lusaka Showgrounds, Great East Road";
    params.set("meetingPoint", hostMeetingPoint);
    router.push(`/checkout/book?${params.toString()}`);
  };

  const { isAuthenticated } = useAuth();
  const { isSaved, addItem, removeItem } = useWishlistStore();
  const isFavorited = isSaved(item.id);

  const reviews = mockListingReviews[item.id] || [];
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : item.rating || 4.9;
  const reviewCount = reviews.length || item.reviews || 84;

  const handleToggleFavorite = async () => {
    try {
      if (isFavorited) {
        await removeItem(item.id);
        toast.success("Removed from collections");
      } else {
        await addItem({
          id: item.id,
          name: item.name,
          image: item.image || images[0],
          price: pricePerPerson,
          location: item.location || "Zambia",
          rating: avgRating,
          reviews: reviewCount,
          type: "Escape",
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

  const title = item.name || item.title || "Zambezi Wildlife & River Adventure";
  const locationString =
    typeof item.location === "object"
      ? `${item.location.city}, ${item.location.province}`
      : item.location || "Livingstone, Zambia";

  // Subtype tag for search/discovery
  const matchedSubtype = EXPERIENCE_SUBTYPES.find(
    (s) =>
      s.id === item.subtype ||
      s.id === item.category ||
      s.id === item.activityType ||
      s.title.toLowerCase().includes((item.category || "").toLowerCase()),
  );
  const subtypeLabel = matchedSubtype?.title || item.category || "Escape";

  const descriptionText =
    item.description ||
    richDescriptions[item.id] ||
    "Immerse yourself in this unforgettable guided Zambian escape. Accompanied by experienced guides and certified experts, enjoy unique perspectives of our wilderness, rich culture, and pristine natural landmarks.";
  const isLongDescription = descriptionText.length > 220;

  // Itinerary Stops
  // Itinerary Stops
  const itineraryStops = useMemo(() => {
    if (Array.isArray(item.itinerary) && item.itinerary.length > 0) {
      return item.itinerary;
    }
    if (
      Array.isArray(item.experienceDetails?.itinerary) &&
      item.experienceDetails.itinerary.length > 0
    ) {
      return item.experienceDetails.itinerary;
    }
    const lowerTitle = title.toLowerCase();
    const lowerCategory = (item.category || "").toLowerCase();
    if (
      lowerTitle.includes("flight") ||
      lowerTitle.includes("helicopter") ||
      lowerTitle.includes("falls") ||
      lowerCategory.includes("vic_falls")
    ) {
      return [
        {
          time: "08:00 AM",
          title: "Hotel Pick-up & Helipad Welcome",
          description:
            "Convenient pick-up from your lodge followed by safety orientation, flight headset fitting, and pilot briefing.",
        },
        {
          time: "08:45 AM",
          title: "Scenic Flight Over Victoria Falls & Gorge",
          description:
            "Take to the skies directly over the Batoka Gorge and Victoria Falls. Enjoy continuous 360-degree panoramic viewpoints and aerial photography.",
        },
        {
          time: "09:45 AM",
          title: "Zambezi National Park Low-Level Sweep",
          description:
            "Low-altitude pass along the upper Zambezi River spotting elephants, hippos, and buffalo herds in their natural habitat.",
        },
        {
          time: "10:30 AM",
          title: "Touchdown, Route Certificate & Refreshments",
          description:
            "Land back at the helipad, receive your personalized flight route certificate, enjoy chilled drinks, and return transfer to your hotel.",
        },
      ];
    }
    if (
      lowerTitle.includes("boat") ||
      lowerTitle.includes("cruise") ||
      lowerTitle.includes("river") ||
      lowerCategory.includes("water")
    ) {
      return [
        {
          time: "15:30 PM",
          title: "Boarding & Welcome Refreshment",
          description:
            "Board our spacious river vessel with comfortable seating and safety life jackets. Introduction to the river captain.",
        },
        {
          time: "16:00 PM",
          title: "Zambezi Islands & Hippo Pods Cruise",
          description:
            "Navigate upstream along palm-fringed islands observing hippo pods, sunbathing crocodiles, and exotic water birds.",
        },
        {
          time: "17:30 PM",
          title: "African Sunset & Gourmet Canapés",
          description:
            "Anchor in quiet calm waters to witness the legendary golden African sunset over the water while enjoying drinks and local snacks.",
        },
        {
          time: "18:30 PM",
          title: "Disembarkation & Transfer",
          description:
            "Return to the jetty as twilight settles. Transfer back to your accommodation.",
        },
      ];
    }
    if (
      lowerTitle.includes("village") ||
      lowerTitle.includes("cultural") ||
      lowerTitle.includes("art")
    ) {
      return [
        {
          time: "09:00 AM",
          title: "Village Welcome & Chief Greeting",
          description:
            "Arrive at the community gates, welcome greetings with local community elders, and historical background of the area.",
        },
        {
          time: "10:00 AM",
          title: "Traditional Crafts & Artisan Demonstrations",
          description:
            "Hands-on participation in authentic basket weaving, pottery shaping, and traditional tool making.",
        },
        {
          time: "11:15 AM",
          title: "Community Tour & Folk Music",
          description:
            "Experience community traditions, local instruments, folk songs, and educational projects.",
        },
        {
          time: "12:15 PM",
          title: "Traditional Feast & Farewell",
          description:
            "Taste authentic Zambian Nshima, seasonal vegetables, and wild relish before concluding the cultural tour.",
        },
      ];
    }
    if (lowerTitle.includes("farm") || lowerCategory.includes("farm")) {
      return [
        {
          time: "08:30 AM",
          title: "Farm Welcome & Dairy Barn Tour",
          description:
            "Arrival at the farmhouse, morning orientation, and hands-on participation in organic dairy care and milking.",
        },
        {
          time: "09:45 AM",
          title: "Orchard & Crop Fields Walk",
          description:
            "Walk through seasonal organic vegetable gardens and fruit orchards with tips on sustainable Zambian farming.",
        },
        {
          time: "11:00 AM",
          title: "Harvesting & Farm-to-Table Workshop",
          description:
            "Pick fresh produce and learn traditional bread baking and cheese making techniques in the outdoor kitchen.",
        },
        {
          time: "12:15 PM",
          title: "Country Lunch & Tasting",
          description:
            "Relaxed family-style farm lunch with ingredients picked fresh from the fields, fresh juice, and local honey.",
        },
      ];
    }
    // Default Wildlife Safari & General Adventure
    return [
      {
        time: "06:00 AM",
        title: "Sunrise Bush Departure & Gate Entry",
        description:
          "Meet your licensed safari ranger in a custom open 4x4 vehicle. Enter the park as the morning light activates wildlife.",
      },
      {
        time: "07:00 AM",
        title: "Predator & Big Game Tracking",
        description:
          "Navigate river loops and waterholes tracking lions, leopards, and large elephant herds during peak activity hours.",
      },
      {
        time: "09:30 AM",
        title: "Bush Coffee & Traditional Snacks Break",
        description:
          "Scenic stop along the riverbank for fresh Zambian coffee, tea, homemade rusks, and bird identification.",
      },
      {
        time: "10:30 AM",
        title: "Late Morning Wildlife Circuit & Return",
        description:
          "Secondary wildlife circuit focusing on plains game and raptors before returning to the safari base camp.",
      },
    ];
  }, [item, title]);

  // Inclusions & Rules parsing
  const whatsIncludedList: string[] = useMemo(() => {
    if (Array.isArray(item.whatsIncluded) && item.whatsIncluded.length > 0)
      return item.whatsIncluded;
    if (Array.isArray(item.inclusions) && item.inclusions.length > 0) return item.inclusions;
    if (
      Array.isArray(item.experienceDetails?.whatsIncluded) &&
      item.experienceDetails.whatsIncluded.length > 0
    )
      return item.experienceDetails.whatsIncluded;
    return [
      "National Park Entry & Conservation Fees",
      "Professional Certified Safari Guide",
      "Open 4x4 Safari Vehicle Transport",
      "Complimentary Chilled Water & Snacks",
      "Safety Equipment & First Aid Coverage",
      "Hotel Pick-up & Drop-off (Within 10km)",
    ];
  }, [item]);

  const whatsNotIncludedList: string[] = useMemo(() => {
    if (Array.isArray(item.whatsNotIncluded) && item.whatsNotIncluded.length > 0)
      return item.whatsNotIncluded;
    if (Array.isArray(item.exclusions) && item.exclusions.length > 0) return item.exclusions;
    if (
      Array.isArray(item.experienceDetails?.whatsNotIncluded) &&
      item.experienceDetails.whatsNotIncluded.length > 0
    )
      return item.experienceDetails.whatsNotIncluded;
    return [
      "Gratuities & tips for guides and drivers (discretionary)",
      "Alcoholic beverages & premium wine selections",
      "Personal travel, medical, or evacuation insurance",
      "Souvenirs, artisan crafts, and personal shopping expenses",
      "Specialized camera gear and lens rental fees",
    ];
  }, [item]);

  const whatToBringList: string[] = useMemo(() => {
    if (Array.isArray(item.whatToBring) && item.whatToBring.length > 0) return item.whatToBring;
    if (Array.isArray(item.whatToCarry) && item.whatToCarry.length > 0) return item.whatToCarry;
    if (
      Array.isArray(item.experienceDetails?.whatToBring) &&
      item.experienceDetails.whatToBring.length > 0
    )
      return item.experienceDetails.whatToBring;
    return [
      "Valid ID or Passport for Gate Clearance",
      "Comfortable Closed Walking or Hiking Shoes",
      "Sunscreen, UV Sunglasses, and Safari Hat",
      "Camera or Smartphone with Extra Battery",
      "Insect Repellent Spray or Cream",
      "Warm Fleece or Light Jacket for Early Mornings",
    ];
  }, [item]);

  const whatNotToBringList: string[] = useMemo(() => {
    if (Array.isArray(item.whatNotToBring) && item.whatNotToBring.length > 0)
      return item.whatNotToBring;
    if (
      Array.isArray(item.experienceDetails?.whatNotToBring) &&
      item.experienceDetails.whatNotToBring.length > 0
    )
      return item.experienceDetails.whatNotToBring;
    return [
      "Drones (Strictly Prohibited in National Parks)",
      "Single-Use Plastic Bags & Wrappers",
      "Bright Red / Neon Colored Clothes (Spooks Wildlife)",
      "Domestic Pets or Companion Animals",
      "Firearms, Hunting Knives, or Weapons",
      "Hard-shell or Oversized Heavy Luggage",
    ];
  }, [item]);

  const importantInformationList: string[] = useMemo(() => {
    if (Array.isArray(item.importantInformation) && item.importantInformation.length > 0) {
      return item.importantInformation;
    }
    if (Array.isArray(item.guidelines) && item.guidelines.length > 0) {
      return item.guidelines;
    }
    if (
      Array.isArray(item.experienceDetails?.importantInformation) &&
      item.experienceDetails.importantInformation.length > 0
    ) {
      return item.experienceDetails.importantInformation;
    }
    return [
      "Please arrive 15 minutes before scheduled start time at meeting point",
      "A valid physical government ID or passport is required for park clearance",
      "Wear neutral-colored, comfortable clothing and sturdy walking shoes",
      "Certified Wilderness First Responder and first aid emergency kit on site",
      "Free cancellation up to 24 hours before the experience start time",
    ];
  }, [item]);

  const notSuitableForList: string[] = useMemo(() => {
    if (Array.isArray(item.notSuitableFor) && item.notSuitableFor.length > 0) {
      return item.notSuitableFor;
    }
    if (Array.isArray(item.suitability) && item.suitability.length > 0) {
      return item.suitability;
    }
    if (
      Array.isArray(item.experienceDetails?.notSuitableFor) &&
      item.experienceDetails.notSuitableFor.length > 0
    ) {
      return item.experienceDetails.notSuitableFor;
    }
    return [
      "Wheelchair users (due to unpaved natural tracks and high step-up vehicle chassis)",
      "People with mobility impairments or back problems",
      "Pregnant women past second trimester",
      "Children under 6 years of age",
    ];
  }, [item]);

  const totalInclusionsCount =
    whatsIncludedList.length +
    whatsNotIncludedList.length +
    whatToBringList.length +
    whatNotToBringList.length;

  const highlightsList: string[] = useMemo(() => {
    if (Array.isArray(item.highlights) && item.highlights.length > 0) {
      return item.highlights.slice(0, 6);
    }
    const fromStops = itineraryStops.slice(0, 3).map((s: any) => s.title).filter(Boolean);
    const fromIncluded = whatsIncludedList.slice(0, 2);
    return [...fromStops, ...fromIncluded].slice(0, 5);
  }, [item, itineraryStops, whatsIncludedList]);

  const leadSummary = useMemo(() => {
    const firstSentence = descriptionText.split(/(?<=[.!?])\s+/)[0] || descriptionText;
    return firstSentence.length > 180 ? `${firstSentence.slice(0, 177).trim()}...` : firstSentence;
  }, [descriptionText]);

  const meetingPointText =
    item.meetingPoint ||
    item.experienceDetails?.meetingPoint ||
    item.meetingPointAddress ||
    item.address ||
    locationString ||
    "Lusaka Showgrounds, Great East Road";

  // Coordinates
  const lat = typeof item.lat === "number" ? item.lat : -17.8419;
  const lng = typeof item.lng === "number" ? item.lng : 25.8543;

  const hostName = item.hostName || item.guideName || "Certified Safari Guide";

  return (
    <div className="bg-surface text-on-surface/85 font-sans min-h-screen">
      <main className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-14">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-[12px] sm:text-[13px] text-on-surface/55 mb-4">
          <Link href="/" className="hover:text-purple transition-colors">
            Home
          </Link>
          <span aria-hidden="true">·</span>
          <Link href={backHref} className="hover:text-purple transition-colors">
            Escapes
          </Link>
          <span aria-hidden="true">·</span>
          <span className="text-on-surface/75 truncate max-w-[260px] sm:max-w-md">{title}</span>
        </nav>

        {/* Header Row: Title + Wishlist/Share links */}
        <header className="mb-5">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
            <h1 className="text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-tight text-on-surface/90 leading-[1.15] min-w-0">
              {title}
            </h1>

            <div className="flex items-center gap-5 shrink-0 md:pt-2">
              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={isFavorited ? "Remove from wishlist" : "Add to wishlist"}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-on-surface/75 hover:text-on-surface transition-colors cursor-pointer min-h-[36px]"
              >
                <Heart
                  className={cn(
                    "h-[18px] w-[18px]",
                    isFavorited ? "fill-gold text-gold" : "text-on-surface/65",
                  )}
                />
                <span className="underline underline-offset-4 decoration-on-surface/30">
                  {isFavorited ? "Saved" : "Add to wishlist"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share escape"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-on-surface/75 hover:text-on-surface transition-colors cursor-pointer min-h-[36px]"
              >
                <Share2 className="h-[18px] w-[18px] text-on-surface/65" />
                <span className="underline underline-offset-4 decoration-on-surface/30">Share</span>
              </button>
            </div>
          </div>

          {/* Tag + Provider + Rating Meta Line */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-on-surface/65">
            <span className="inline-flex items-center rounded-md bg-surface-low px-2.5 py-0.5 text-[12px] font-medium text-on-surface/75">
              {subtypeLabel}
            </span>
            <span>
              Hosted by <span className="text-on-surface/85 font-medium">{hostName}</span>
            </span>
            <span aria-hidden="true" className="text-on-surface/30">
              ·
            </span>
            <button
              type="button"
              onClick={() => setShowReviewsModal(true)}
              className="inline-flex items-center gap-1 hover:text-on-surface transition-colors cursor-pointer"
            >
              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
              <span className="font-medium text-on-surface/85 tabular-nums">
                {avgRating.toFixed(1)}
              </span>
              <span className="underline underline-offset-2 decoration-on-surface/30">
                ({reviewCount} reviews)
              </span>
            </button>
          </div>
        </header>

        {/* 5-Photo Bento Gallery */}
        <section aria-label="Photos" className="relative mb-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-6 aspect-[16/10] md:aspect-auto md:h-[380px] lg:h-[410px] rounded-xl overflow-hidden bg-surface-container group/main">
              <button
                type="button"
                onClick={() => setShowAllPhotos(true)}
                className="w-full h-full block cursor-pointer"
              >
                <img
                  src={images[activeImg]}
                  alt={title}
                  className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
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
                    aria-label="Next photo"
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

            <div className="hidden md:grid md:col-span-6 grid-cols-2 grid-rows-2 gap-2.5 md:h-[380px] lg:h-[410px]">
              {images.slice(1, 5).map((img: string, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveImg(idx + 1);
                    setShowAllPhotos(true);
                  }}
                  className={cn(
                    "relative w-full h-full rounded-xl overflow-hidden bg-surface-container cursor-pointer",
                    idx === 2 && images.length < 5 && "col-span-2",
                  )}
                >
                  <img
                    src={img}
                    alt={`${title} ${idx + 2}`}
                    className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                  />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllPhotos(true)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 hover:bg-black/80 backdrop-blur-sm px-3 py-1.5 text-[12px] font-medium text-white transition-colors cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>View all</span>
          </button>
        </section>

        {/* Short Lead Summary */}
        <p className="text-[15px] sm:text-[16px] text-on-surface/80 leading-relaxed max-w-[78ch] mb-8">
          {leadSummary}
        </p>

        {/* MAIN 2-COLUMN SPLIT: Editorial Left + Sticky Booking Right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px] gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN */}
          <div className="min-w-0 divide-y divide-outline-variant/60">
            {/* 2x2 Key Features */}
            <section aria-label="At a glance" className="pb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-full bg-surface-low flex items-center justify-center shrink-0 text-on-surface/65">
                    <CalendarCheck className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold text-on-surface/85">
                      Free cancellation
                    </h2>
                    <p className="text-[13px] text-on-surface/60 mt-0.5 leading-snug">
                      Cancel up to 24 hours in advance for a full refund
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-full bg-surface-low flex items-center justify-center shrink-0 text-on-surface/65">
                    <Wallet className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold text-on-surface/85">
                      Escrow protected
                    </h2>
                    <p className="text-[13px] text-on-surface/60 mt-0.5 leading-snug">
                      Your payment is held safely until your escape begins
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-full bg-surface-low flex items-center justify-center shrink-0 text-on-surface/65">
                    <Clock className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold text-on-surface/85">
                      Check-in 15 min early
                    </h2>
                    <p className="text-[13px] text-on-surface/60 mt-0.5 leading-snug">
                      Select a date to see available starting times
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-full bg-surface-low flex items-center justify-center shrink-0 text-on-surface/65">
                    <Compass className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold text-on-surface/85">
                      Guided escape
                    </h2>
                    <p className="text-[13px] text-on-surface/60 mt-0.5 leading-snug">
                      {itineraryStops.length} planned stop{itineraryStops.length !== 1 ? "s" : ""} ·
                      Hosted by {hostName}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Highlights */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85">Highlights</h2>
              <ul className="space-y-2 text-[14px] sm:text-[15px] text-on-surface/75 list-disc pl-5 marker:text-on-surface/40">
                {highlightsList.map((point, idx) => (
                  <li key={`hl-${idx}`} className="leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </section>

            {/* Full description */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85">Full description</h2>
              <div>
                <p
                  className={cn(
                    "text-[14px] sm:text-[15px] text-on-surface/75 leading-[1.7] whitespace-pre-wrap",
                    !expandDescription && isLongDescription && "line-clamp-4",
                  )}
                >
                  {descriptionText}
                </p>
                {isLongDescription && (
                  <button
                    type="button"
                    onClick={() => setExpandDescription((v) => !v)}
                    className="mt-2.5 text-[14px] font-medium text-on-surface/80 underline underline-offset-4 decoration-on-surface/40 hover:text-purple transition-colors cursor-pointer"
                  >
                    {expandDescription ? "See less" : "See more"}
                  </button>
                )}
              </div>
            </section>

            {/* Itinerary */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85">Itinerary</h2>
              <div className="relative pl-6 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-gold/50">
                {itineraryStops.map((stop: any, idx: number) => (
                  <div key={`stop-${idx}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-6 top-1.5 h-3.5 w-3.5 rounded-full bg-gold ring-4 ring-surface"
                    />
                    <div className="text-[12px] font-medium text-gold-ink tabular-nums">
                      {stop.time}
                    </div>
                    <h3 className="text-[15px] font-medium text-on-surface/85 mt-0.5">
                      {stop.title}
                    </h3>
                    <p className="text-[13px] sm:text-[14px] text-on-surface/65 mt-0.5 leading-relaxed">
                      {stop.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Includes (Single Stacked List: Green checks + Red X's) */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85">Includes</h2>
              <ul className="space-y-2.5 text-[14px] sm:text-[15px] text-on-surface/75">
                {whatsIncludedList.map((inc, idx) => (
                  <li key={`inc-${idx}`} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                    <span className="leading-snug">{inc}</span>
                  </li>
                ))}
                {whatsNotIncludedList.map((notInc, idx) => (
                  <li key={`not-inc-${idx}`} className="flex items-start gap-2.5 text-on-surface/60">
                    <X className="h-4 w-4 text-rose-500 mt-1 shrink-0" />
                    <span className="leading-snug">{notInc}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Location */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85">Location</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-[14px] sm:text-[15px] text-on-surface/80 leading-snug">
                    {meetingPointText}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setShowMapPreview((v) => !v)}
                      className="text-[14px] font-medium text-on-surface/80 underline underline-offset-4 decoration-on-surface/40 hover:text-purple transition-colors cursor-pointer"
                    >
                      {showMapPreview ? "Hide map" : "View details"}
                    </button>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-purple/85 hover:underline"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Open in Google Maps</span>
                    </a>
                  </div>
                </div>

                {showMapPreview && (
                  <div className="w-full h-60 sm:h-72 bg-surface-container rounded-xl overflow-hidden mt-2">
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
                )}
              </div>
            </section>

            {/* Important information */}
            <section className="py-8 grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 md:gap-8">
              <h2 className="text-[16px] font-semibold text-on-surface/85 leading-snug">
                Important information
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-[14px] font-semibold text-on-surface/85 mb-2 flex items-center gap-2">
                    <Backpack className="h-4 w-4 text-on-surface/55" />
                    <span>What to bring</span>
                  </h3>
                  <ul className="space-y-1.5 text-[14px] text-on-surface/70 list-disc pl-5 marker:text-on-surface/35">
                    {(expandImportant ? whatToBringList : whatToBringList.slice(0, 3)).map(
                      (bring, idx) => (
                        <li key={`bring-${idx}`} className="leading-snug">
                          {bring}
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[14px] font-semibold text-on-surface/85 mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4 text-on-surface/55" />
                    <span>Know before you go</span>
                  </h3>
                  <ul className="space-y-1.5 text-[14px] text-on-surface/70 list-disc pl-5 marker:text-on-surface/35">
                    {(expandImportant
                      ? importantInformationList
                      : importantInformationList.slice(0, 3)
                    ).map((info, idx) => (
                      <li key={`info-${idx}`} className="leading-snug">
                        {info}
                      </li>
                    ))}
                  </ul>
                </div>

                {expandImportant && (
                  <>
                    <div>
                      <h3 className="text-[14px] font-semibold text-on-surface/85 mb-2 flex items-center gap-2">
                        <Ban className="h-4 w-4 text-rose-500/80" />
                        <span>Not allowed</span>
                      </h3>
                      <ul className="space-y-1.5 text-[14px] text-on-surface/70 list-disc pl-5 marker:text-on-surface/35">
                        {whatNotToBringList.map((nobring, idx) => (
                          <li key={`nobring-${idx}`} className="leading-snug">
                            {nobring}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-[14px] font-semibold text-on-surface/85 mb-2">
                        Not suitable for
                      </h3>
                      <ul className="space-y-1.5 text-[14px] text-on-surface/70 list-disc pl-5 marker:text-on-surface/35">
                        {notSuitableForList.map((itemStr, idx) => (
                          <li key={`ns-${idx}`} className="leading-snug">
                            {itemStr}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setExpandImportant((v) => !v)}
                  className="text-[14px] font-medium text-on-surface/80 underline underline-offset-4 decoration-on-surface/40 hover:text-purple transition-colors cursor-pointer"
                >
                  {expandImportant ? "See less" : "See more"}
                </button>
              </div>
            </section>

            {/* Got a question about this escape? (Direct message to host) */}
            <section className="py-8 space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-on-surface/85">
                <MessageSquare className="h-4 w-4 text-on-surface/60" />
                <h2>Got a question about this escape?</h2>
              </div>

              {inlineQuestionSent ? (
                <div className="max-w-md rounded-xl bg-emerald-50/70 px-4 py-3 text-[13px] text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Message sent to {hostName}. They usually reply within 30 minutes.</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inlineQuestion.trim()) {
                      toast.error("Please type your question first.");
                      return;
                    }
                    setInlineQuestionSent(true);
                    setInlineQuestion("");
                    toast.success(`Question sent to ${hostName}`);
                  }}
                  className="max-w-sm space-y-2.5"
                >
                  <textarea
                    rows={2}
                    value={inlineQuestion}
                    onChange={(e) => setInlineQuestion(e.target.value)}
                    placeholder={`Message ${hostName}...`}
                    className="w-full rounded-xl bg-surface-low border border-outline-variant/70 px-3.5 py-2.5 text-[14px] text-on-surface/85 placeholder:text-on-surface/45 focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold resize-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send question to host"
                    className="h-9 w-9 rounded-full bg-gold hover:bg-gold-hover text-black/85 inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </form>
              )}

              <div className="pt-3 text-[12px] text-on-surface/55 space-y-0.5">
                <p>Escape ID: {item.id}</p>
                <p>
                  Hosted by:{" "}
                  <button
                    type="button"
                    onClick={() => setShowHostContactModal(true)}
                    className="underline underline-offset-2 text-on-surface/75 hover:text-purple cursor-pointer"
                  >
                    {hostName}
                  </button>
                </p>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Compact Sticky Booking Card */}
          <aside className="relative" id="booking-section">
            <div className="bg-surface rounded-2xl shadow-card border border-outline-variant/60 p-5 sm:p-6 sticky top-24 space-y-4">
              {/* Price Header */}
              <div>
                <p className="text-[12px] text-on-surface/55">From</p>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-[26px] font-semibold text-on-surface/90 tracking-tight tabular-nums">
                    {priceDisplay}
                  </span>
                  <span className="text-[13px] text-on-surface/60">per person</span>
                </div>
              </div>

              {/* Stacked Controls */}
              <div className="space-y-2.5">
                {/* 1. Guests selector (pill button with popover) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsGuestMenuOpen((v) => !v)}
                    className="w-full min-h-[46px] rounded-full bg-surface-low hover:bg-surface-container px-4 flex items-center justify-between gap-2 text-[14px] text-on-surface/80 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 truncate">
                      <Users className="h-4 w-4 text-on-surface/55 shrink-0" />
                      <span className="font-medium">
                        Adult x{adults}
                        {children > 0 ? `, Child x${children}` : ""}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-on-surface/50 shrink-0 transition-transform",
                        isGuestMenuOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {isGuestMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setIsGuestMenuOpen(false)}
                      />
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface rounded-2xl shadow-lg border border-outline-variant/60 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-medium text-on-surface/80">Adults</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setAdults((a) => Math.max(1, a - 1));
                                setAvailabilityResult("idle");
                              }}
                              className="h-8 w-8 rounded-full bg-surface-low hover:bg-surface-container text-on-surface/80 font-medium cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-[14px] font-medium tabular-nums">
                              {adults}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setAdults((a) => Math.min(15, a + 1));
                                setAvailabilityResult("idle");
                              }}
                              className="h-8 w-8 rounded-full bg-surface-low hover:bg-surface-container text-on-surface/80 font-medium cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-medium text-on-surface/80">
                            Children
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setChildren((c) => Math.max(0, c - 1));
                                setAvailabilityResult("idle");
                              }}
                              className="h-8 w-8 rounded-full bg-surface-low hover:bg-surface-container text-on-surface/80 font-medium cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-[14px] font-medium tabular-nums">
                              {children}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setChildren((c) => Math.min(10, c + 1));
                                setAvailabilityResult("idle");
                              }}
                              className="h-8 w-8 rounded-full bg-surface-low hover:bg-surface-container text-on-surface/80 font-medium cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* 2. Date Selector (Calendar UI) */}
                <div id="booking-date-input" tabIndex={-1} className="focus:outline-none">
                  <CalendarDatePicker
                    value={selectedDate}
                    min={today}
                    placeholder="Select date"
                    title="Escape date"
                    aria-label="Escape date"
                    onChange={(iso) => handleDateChange(iso)}
                  />
                </div>

                {/* 3. Time Slot Selector */}
                <div className="relative">
                  <button
                    type="button"
                    disabled={!selectedDate || checkingAvailability || isSoldOut}
                    onClick={() => setIsSlotDropdownOpen((prev) => !prev)}
                    className={cn(
                      "w-full min-h-[46px] rounded-full px-4 text-[14px] text-left flex items-center justify-between transition-all",
                      !selectedDate || isSoldOut
                        ? "bg-surface-low/60 text-on-surface/40 cursor-not-allowed"
                        : isSlotDropdownOpen
                          ? "bg-surface ring-2 ring-gold text-on-surface/85 cursor-pointer"
                          : "bg-surface-low hover:bg-surface-container text-on-surface/80 cursor-pointer",
                    )}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Clock className="h-4 w-4 text-on-surface/50 shrink-0" />
                      <span className="truncate font-medium">
                        {checkingAvailability
                          ? "Checking times..."
                          : !selectedDate
                            ? "Select time"
                            : selectedSlot
                              ? selectedSlot
                              : "Select time"}
                      </span>
                    </div>
                    {checkingAvailability ? (
                      <Loader2 className="h-4 w-4 text-on-surface/50 animate-spin" />
                    ) : (
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-on-surface/50 transition-transform",
                          isSlotDropdownOpen && "rotate-180",
                        )}
                      />
                    )}
                  </button>

                  {isSlotDropdownOpen && !checkingAvailability && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setIsSlotDropdownOpen(false)}
                      />
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface border border-outline-variant/60 rounded-2xl shadow-lg p-1.5 space-y-0.5 max-h-52 overflow-y-auto">
                        {(timeSlots.length > 0
                          ? timeSlots
                          : [
                              {
                                id: "slot-default",
                                label: "08:00 AM",
                                timeSlot: "08:00 AM",
                                status: "available" as const,
                                capacity: 6,
                              },
                            ]
                        ).map((slot) => {
                          const timeText = slot.timeSlot || slot.label || "08:00 AM";
                          const isAvail = slot.status === "available";
                          const isSelected = selectedSlot === timeText;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={!isAvail}
                              onClick={() => {
                                if (isAvail) {
                                  setSelectedSlot(timeText);
                                  setIsSlotDropdownOpen(false);
                                }
                              }}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-xl text-[13px] font-medium transition-all flex items-center justify-between",
                                !isAvail
                                  ? "opacity-35 text-on-surface/40 cursor-not-allowed line-through"
                                  : isSelected
                                    ? "bg-gold-subtle/70 text-on-surface/85"
                                    : "text-on-surface/75 hover:bg-surface-low cursor-pointer",
                              )}
                            >
                              <span>{timeText}</span>
                              {isSelected && isAvail && (
                                <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {availabilityResult === "unavailable" && (
                  <div className="py-2 px-3 bg-rose-50/80 rounded-xl flex items-center gap-1.5 text-rose-800 text-[12px] font-medium">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>No times available for this date.</span>
                  </div>
                )}

                {selectedDate && availabilityResult !== "unavailable" && (
                  <div className="pt-2 border-t border-outline-variant/60 space-y-1 text-[13px]">
                    <div className="flex justify-between text-on-surface/60">
                      <span>
                        {totalGuests} guest{totalGuests !== 1 ? "s" : ""} × K
                        {pricePerPerson.toLocaleString()}
                      </span>
                      <span className="tabular-nums text-on-surface/80">
                        K{(pricePerPerson * totalGuests).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-on-surface/90 text-[14px] pt-1">
                      <span>Total</span>
                      <span className="tabular-nums">
                        K{(pricePerPerson * totalGuests).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary CTA Button */}
              {!selectedDate ? (
                <button
                  type="button"
                  onClick={handleCheckAvailability}
                  className="w-full min-h-[48px] rounded-full bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Check availability</span>
                </button>
              ) : checkingAvailability ? (
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[48px] rounded-full bg-gold/70 text-black/70 font-semibold text-[15px] flex items-center justify-center gap-2 cursor-wait"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking...</span>
                </button>
              ) : availabilityResult === "unavailable" || isSoldOut ? (
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[48px] rounded-full bg-surface-container text-on-surface/40 font-semibold text-[15px] cursor-not-allowed"
                >
                  <span>Sold out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleProceedToBook}
                  className="w-full min-h-[48px] rounded-full bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Book {selectedSlot}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {/* Reassurance Rows */}
              <div className="pt-2 space-y-3 text-[13px]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600/85 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-on-surface/80">Free cancellation</p>
                    <p className="text-[12px] text-on-surface/55 leading-snug">
                      Cancel up to 24 hours in advance for a full refund
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600/85 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-on-surface/80">Escrow protected</p>
                    <p className="text-[12px] text-on-surface/55 leading-snug">
                      Funds stay safe until your escape begins
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Reviews Section */}
        <div id="exp-reviews" className="scroll-mt-24 mt-14 pt-10 border-t border-outline-variant/60">
          <ReviewSection
            listingId={item.id}
            listingName={title}
            listingType="Escape"
            reviews={reviews.map((r: any) => ({
              id: r.id,
              author: r.author || r.userName || "Guest",
              rating: r.rating || 5,
              content: r.content || r.comment || "",
              date: r.date || "Recent",
              authorLocation: r.authorLocation || "Verified Traveler",
              avatar: r.avatar,
            }))}
            avgRating={avgRating}
            reviewCount={reviewCount}
            onViewAllReviews={() => setShowReviewsModal(true)}
          />
        </div>

        {/* Similar Escapes */}
        <section className="mt-14 pt-8 border-t border-outline-variant/60">
          <div className="flex items-baseline justify-between mb-5">
            <div>
              <h2 className="text-[20px] sm:text-[22px] font-semibold text-on-surface/85">
                Similar escapes
              </h2>
              <p className="text-[13px] text-on-surface/55 mt-0.5">
                More adventures across Zambia
              </p>
            </div>
            <Link
              href="/experiences"
              className="text-[13px] font-medium text-purple/85 hover:underline inline-flex items-center gap-1"
            >
              See all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(similarExperiences.length > 0 ? similarExperiences : mockExperiences)
              .filter((e) => e.id !== item.id)
              .slice(0, 4)
              .map((exp) => {
                const img =
                  exp.images?.[0] ||
                  exp.image ||
                  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=70";
                const expTitle = exp.title || exp.name || "Escape";
                const ratingNum = typeof exp.rating === "number" ? exp.rating : 5.0;

                return (
                  <Link
                    key={exp.id}
                    href={`/experiences/${exp.id}`}
                    className="group block bg-surface rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover p-2 transition-shadow"
                  >
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden mb-3 bg-surface-container">
                      <img
                        src={img}
                        alt={expTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="font-medium text-sm text-on-surface/85 group-hover:text-purple transition-colors truncate">
                        {expTitle}
                      </h3>
                      <div className="flex items-center gap-0.5 text-xs font-medium text-on-surface/70 shrink-0">
                        <Star className="h-3 w-3 fill-gold text-gold" />
                        <span>{ratingNum}</span>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface/55 mt-0.5">{exp.location}</p>
                    <p className="text-sm font-semibold text-on-surface/85 mt-1">
                      K{exp.price}{" "}
                      <span className="font-normal text-xs text-on-surface/55">/ person</span>
                    </p>
                  </Link>
                );
              })}
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <div
        className={cn(
          "lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant/60 px-5 py-3 flex items-center justify-between shadow-sm z-50 transition-all duration-300",
          isBookingSectionVisible
            ? "opacity-0 pointer-events-none translate-y-full"
            : "opacity-100 translate-y-0",
        )}
      >
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-semibold text-on-surface/90 tabular-nums">
              {priceDisplay}
            </span>
            <span className="text-[12px] text-on-surface/55">/ person</span>
          </div>
          <p className="text-[12px] text-on-surface/60">
            {selectedDate ? `${totalGuests} guest${totalGuests !== 1 ? "s" : ""}` : subtypeLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={
            availabilityResult === "available" ? handleProceedToBook : handleCheckAvailability
          }
          disabled={isSoldOut || (Boolean(selectedDate) && availabilityResult === "unavailable")}
          className={cn(
            "min-h-[44px] px-5 rounded-full font-semibold text-[14px] cursor-pointer transition-colors",
            isSoldOut || (Boolean(selectedDate) && availabilityResult === "unavailable")
              ? "bg-surface-container text-on-surface/40 cursor-not-allowed"
              : "bg-gold hover:bg-gold-hover text-black/85 shadow-sm",
          )}
        >
          {isSoldOut || (Boolean(selectedDate) && availabilityResult === "unavailable")
            ? "Sold out"
            : !selectedDate
              ? "Check availability"
              : selectedSlot
                ? `Book ${selectedSlot}`
                : "Book now"}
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
                <h3 className="text-title-lg font-semibold text-on-surface">About</h3>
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

      {/* Full Inclusions & Guidelines Modal */}
      {showInclusionsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowInclusionsModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-title-lg font-semibold text-on-surface">Inclusions &amp; Guidelines</h3>
                <p className="text-xs text-neutral-500 mt-0.5">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowInclusionsModal(false)}
                className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm text-neutral-800">
              {/* What's Included */}
              {whatsIncludedList.length > 0 && (
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>What&apos;s Included</span>
                  </h4>
                  <div className="space-y-2.5">
                    {whatsIncludedList.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What to Bring */}
              {whatToBringList.length > 0 && (
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-purple mb-3 flex items-center gap-1.5">
                    <Backpack className="h-4 w-4 text-purple" />
                    <span>What to Bring / Packing Suggestions</span>
                  </h4>
                  <div className="space-y-2.5">
                    {whatToBringList.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <Backpack className="h-4 w-4 text-purple shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What NOT to Bring */}
              {whatNotToBringList.length > 0 && (
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-rose-700 mb-3 flex items-center gap-1.5">
                    <Ban className="h-4 w-4 text-rose-600" />
                    <span>What NOT to Bring / Restrictions</span>
                  </h4>
                  <div className="space-y-2.5">
                    {whatNotToBringList.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-neutral-700">
                        <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                        <span>{item}</span>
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
                <h3 className="text-title-lg font-semibold text-on-surface">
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
                <h3 className="text-title-lg font-semibold text-on-surface">Message {hostName}</h3>
                <p className="text-xs text-neutral-500">Typical response time: within 30 mins</p>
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
                <h4 className="text-base font-bold text-neutral-900">Message Sent!</h4>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  {hostName} has received your inquiry and will reply to your registered
                  email/phone.
                </p>
                <button
                  type="button"
                  onClick={() => setShowHostContactModal(false)}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-purple text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="py-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Quick question</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Can you pick up from our hotel?",
                      "Is this suitable for young children?",
                      "Are dietary requests accommodated?",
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
                  <label className="text-xs font-bold text-neutral-700">Your message</label>
                  <textarea
                    rows={4}
                    value={hostQuestion}
                    onChange={(e) => setHostQuestion(e.target.value)}
                    placeholder="Hi! I have a question about this tour..."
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
                  className="w-full py-3 bg-purple hover:bg-purple-hover text-white rounded-xl font-bold text-xs transition-colors cursor-pointer"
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
        description="Sign in to save this escape and access it from any device."
      />
    </div>
  );
}
