"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  CalendarDays,
  Users,
  User,
  Phone,
  MapPin,
  Star,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Mail,
  Plus,
  Minus,
  MessageSquare,
  Ticket,
  HelpCircle,
  Check,
  CreditCard as CardIcon,
  Tag,
  ArrowRight,
  Info,
  Smartphone,
  Shield,
  Headphones,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/lib/store/authStore";
import { createPaymentToken, generateBookingRef, isDpoMockMode } from "@/lib/dpo";
import { createBooking } from "@/lib/api/bookings";
import { useBookingStore } from "@/store/bookingStore";
import { useProfileStore } from "@/store/profileStore";
import { useInventoryStore } from "@/store/inventoryStore";
import { CalendarDatePicker } from "@/components/shared/CalendarDatePicker";
import {
  AirtelMoneyIcon,
  MtnMomoIcon,
  EscrowGatewayIcon,
} from "@/components/shared/PaymentMethodIcons";

type PaymentMethod = "airtel" | "mtn" | "escrow";

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  shortLabel: string;
  helper: string;
}[] = [
  {
    id: "airtel",
    label: "Airtel Money",
    shortLabel: "Airtel",
    helper: "Approve the PIN prompt on your phone to confirm instantly.",
  },
  {
    id: "mtn",
    label: "MTN MoMo",
    shortLabel: "MTN",
    helper: "You'll receive a USSD approval prompt on your MTN line.",
  },
  {
    id: "escrow",
    label: "Escrow Gateway",
    shortLabel: "Escrow",
    helper: "Funds stay safely in escrow until your booking begins.",
  },
];

// Types

type ListingType = "stay" | "experience" | "transport";

export interface ListingData {
  type: ListingType;
  id: string;
  name: string;
  location: string;
  image: string;
  price: number;
  rating?: number;
  reviews?: number;
  duration?: string;
  guests?: number;
  beds?: number;
  baths?: number;
  isPackage?: boolean;
  from?: string;
  to?: string;
  operator?: string;
  meetingPoint?: string;
}

interface BookingFormPageProps {
  listing: ListingData;
  backHref: string;
}

function parseDateParam(val: string | null): string {
  if (!val) return "";
  if (val.includes("18 Jul")) return "2026-07-18";
  if (val.includes("20 Jul")) return "2026-07-20";
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  return "";
}

// Quantity Stepper

function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 10,
  label,
  subLabel,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label?: string;
  subLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <div>
        {label && <div className="text-sm text-neutral-900 font-bold">{label}</div>}
        {subLabel && <div className="text-xs text-neutral-500">{subLabel}</div>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:border-[#6b2bb8] hover:text-[#6b2bb8] transition-colors disabled:opacity-30 disabled:hover:border-neutral-300 disabled:hover:text-neutral-600"
          aria-label="Decrease quantity"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-6 text-center font-bold text-sm text-neutral-900">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:border-[#6b2bb8] hover:text-[#6b2bb8] transition-colors disabled:opacity-30 disabled:hover:border-neutral-300 disabled:hover:text-neutral-600"
          aria-label="Increase quantity"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// Main Component

export function BookingFormPage({ listing, backHref }: BookingFormPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { addBooking } = useBookingStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const submissionRef = useRef(false);

  const isStay = listing.type === "stay";
  const isExperience = listing.type === "experience";
  const isTransport = listing.type === "transport";

  // 10-Minute Reservation Slot Lock Countdown (600 seconds)
  const [secondsLeft, setSecondsLeft] = useState(600);
  const isExpired = secondsLeft <= 0;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const formatCountdown = useCallback((totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, []);

  const handleExtendHold = () => {
    setSecondsLeft(600);
    toast.success("We're holding your spot for another 10 minutes!");
  };

  // Parse query parameters
  const paramGuests = searchParams.get("guests");
  const paramAdults = searchParams.get("adults");
  const paramChildren = searchParams.get("children");
  const paramTransport = searchParams.get("transport");
  const paramCheckIn = searchParams.get("checkIn");
  const paramCheckOut = searchParams.get("checkOut");
  const paramDate = searchParams.get("date");
  const paramSlot = searchParams.get("slot") || searchParams.get("timeSlot");
  const paramMeetingPoint = searchParams.get("meetingPoint");

  const parsedCheckIn = useMemo(() => {
    if (paramCheckIn) return parseDateParam(paramCheckIn);
    if (paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)) return paramDate;
    return "";
  }, [paramCheckIn, paramDate]);

  const parsedCheckOut = useMemo(() => parseDateParam(paramCheckOut), [paramCheckOut]);

  const parsedAdults = useMemo(() => {
    if (paramAdults) {
      const a = parseInt(paramAdults);
      if (!isNaN(a) && a >= 1) return a;
    }
    if (paramGuests) {
      const g = parseInt(paramGuests);
      if (!isNaN(g) && g >= 1) return g;
    }
    return 2;
  }, [paramAdults, paramGuests]);

  const parsedChildren = useMemo(() => {
    if (paramChildren) {
      const c = parseInt(paramChildren);
      if (!isNaN(c) && c >= 0) return c;
    }
    return 0;
  }, [paramChildren]);

  const initialSlot = useMemo(() => {
    if (paramSlot) return paramSlot;
    return "09:00 AM";
  }, [paramSlot]);

  const meetingPointDisplay = useMemo(() => {
    if (paramMeetingPoint) return paramMeetingPoint;
    if (listing.meetingPoint) return listing.meetingPoint;
    if (listing.location) return listing.location;
    return "Lusaka Showgrounds, Great East Road";
  }, [paramMeetingPoint, listing.meetingPoint, listing.location]);

  const { saveCheckoutInfo, phone: savedPhone, homeCity: savedHomeCity } = useProfileStore();

  // Activity & Options State
  const [stayOptions, setStayOptions] = useState({
    checkIn: parsedCheckIn || "2026-07-18",
    checkOut: parsedCheckOut || "2026-07-20",
    adults: parsedAdults,
    children: parsedChildren,
    roomType: "standard",
    rooms: 1,
    addTransport: false,
    addFarmTour: false,
    addBushBraai: false,
  });

  const [expOptions, setExpOptions] = useState({
    date:
      paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)
        ? paramDate
        : parsedCheckIn || "2026-07-18",
    timeSlot: initialSlot,
    adults: parsedAdults,
    children: parsedChildren,
  });

  const [transportOptions, setTransportOptions] = useState({
    travelDate: parsedCheckIn || "2026-07-18",
    passengers: parsedAdults,
    travelClass: "standard",
    departureTime: "morning",
  });

  // Lead Traveler Details
  const [personalInfo, setPersonalInfo] = useState({
    firstName: user?.name?.split(" ")[0] || "",
    lastName: user?.name?.split(" ").slice(1).join(" ") || "",
    email: user?.email || "",
    phone: savedPhone || "",
    pickupLocation: "",
    specialRequests: "",
    receiveSms: true,
  });

  // Payment Method State
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>("airtel");
  const [momoPhone, setMomoPhone] = useState(savedPhone || "");
  const [momoPhoneEdited, setMomoPhoneEdited] = useState(false);
  const [cardName, setCardName] = useState(user?.name || "");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [dpoIframeUrl, setDpoIframeUrl] = useState<string | null>(null);
  const [dpoBookingRef, setDpoBookingRef] = useState<string | null>(null);
  const paymentSimulationEnabled = isDpoMockMode();
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [showPromoInput, setShowPromoInput] = useState(false);

  // Listen for DPO iframe postMessage events
  useEffect(() => {
    const handleDpoMessage = (event: MessageEvent) => {
      if (event.data?.type === "DPO_PAYMENT_SUCCESS") {
        const ref = event.data.ref || dpoBookingRef;
        if (ref) {
          toast.success("Payment confirmed by DPO! Finalizing booking...");
          setTimeout(() => {
            router.push(`/checkout/confirmation?ref=${encodeURIComponent(ref)}&status=success`);
          }, 500);
        }
      }
    };
    window.addEventListener("message", handleDpoMessage);
    return () => window.removeEventListener("message", handleDpoMessage);
  }, [dpoBookingRef, router]);

  // Price Calculation
  const priceBreakdown = useMemo(() => {
    if (isStay) {
      const nights =
        stayOptions.checkIn && stayOptions.checkOut
          ? Math.max(
              1,
              Math.round(
                (new Date(stayOptions.checkOut).getTime() -
                  new Date(stayOptions.checkIn).getTime()) /
                  (1000 * 60 * 60 * 24),
              ),
            )
          : 2;
      const roomCount = stayOptions.rooms;
      const stayCost = listing.price * nights * roomCount;

      const transportCost = 0;
      const adultCount = stayOptions.adults;
      const childCount = stayOptions.children;
      const farmTourCost = 0;
      const bushBraaiCost = 0;

      const discount = Math.round(stayCost * 0.1);
      const subtotal = stayCost - discount;
      const serviceFee = Math.round(stayCost * 0.05);
      const total = Math.max(0, subtotal + serviceFee - promoDiscount);

      return {
        subtotal,
        serviceFee,
        total,
        nights,
        roomCount,
        adultCount,
        childCount,
        passengerCount: 0,
        classMarkup: 0,
        stayCost,
        transportCost,
        farmTourCost,
        bushBraaiCost,
        discount,
      };
    }

    if (isExperience) {
      const adultCount = expOptions.adults;
      const childCount = expOptions.children;
      const baseCost = listing.price * adultCount;
      const childCost = Math.round(listing.price * 0.5 * childCount);
      const subtotal = baseCost + childCost;
      const tax = Math.round(subtotal * 0.05);
      const total = Math.max(0, subtotal + tax - promoDiscount);

      return {
        subtotal,
        serviceFee: tax,
        total,
        adultCount,
        childCount,
        nights: 0,
        roomCount: 1,
        passengerCount: 0,
        classMarkup: 0,
        stayCost: 0,
        transportCost: 0,
        farmTourCost: 0,
        bushBraaiCost: 0,
        discount: 0,
      };
    }

    // Transport
    const passengerCount = transportOptions.passengers;
    let classMarkup = 0;
    if (transportOptions.travelClass === "business") classMarkup = Math.round(listing.price * 0.4);
    else if (transportOptions.travelClass === "first")
      classMarkup = Math.round(listing.price * 0.8);

    const basePrice = listing.price * passengerCount;
    const additionalCost = classMarkup * passengerCount;
    const subtotal = basePrice + additionalCost;
    const serviceFee = Math.round(subtotal * 0.05);
    const total = Math.max(0, subtotal + serviceFee - promoDiscount);

    return {
      subtotal,
      serviceFee,
      total,
      passengerCount,
      classMarkup,
      nights: 0,
      roomCount: 1,
      adultCount: passengerCount,
      childCount: 0,
      stayCost: 0,
      transportCost: 0,
      farmTourCost: 0,
      bushBraaiCost: 0,
      discount: 0,
    };
  }, [
    isStay,
    isExperience,
    stayOptions,
    expOptions,
    transportOptions,
    listing.price,
    promoDiscount,
  ]);

  const guestCountLabel = useMemo(() => {
    if (isStay) {
      const g = stayOptions.adults + stayOptions.children;
      return `${g} guest${g !== 1 ? "s" : ""} (${stayOptions.adults} adult${stayOptions.adults !== 1 ? "s" : ""}${stayOptions.children > 0 ? `, ${stayOptions.children} child` : ""})`;
    }
    if (isExperience) {
      const g = expOptions.adults + expOptions.children;
      return `${g} participant${g !== 1 ? "s" : ""} (${expOptions.adults} adult${expOptions.adults !== 1 ? "s" : ""}${expOptions.children > 0 ? `, ${expOptions.children} child` : ""})`;
    }
    return `${transportOptions.passengers} passenger${transportOptions.passengers !== 1 ? "s" : ""}`;
  }, [isStay, isExperience, stayOptions, expOptions, transportOptions]);

  const activeDateLabel = useMemo(() => {
    const rawDate = isStay
      ? stayOptions.checkIn
      : isExperience
        ? expOptions.date
        : transportOptions.travelDate;
    if (!rawDate) return "Sat, 18 Jul 2026";
    try {
      return new Date(rawDate).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return rawDate;
    }
  }, [isStay, isExperience, stayOptions.checkIn, expOptions.date, transportOptions.travelDate]);

  const minDate = new Date().toISOString().split("T")[0];

  const handleApplyPromo = () => {
    if (
      promoCode.trim().toUpperCase() === "VIATOR10" ||
      promoCode.trim().toUpperCase() === "ESCAPE10"
    ) {
      const discountVal = Math.round(priceBreakdown.subtotal * 0.1);
      setPromoDiscount(discountVal);
      setPromoApplied(true);
      toast.success("Promo code applied! 10% discount subtracted.");
    } else if (promoCode.trim().toUpperCase() === "ZAMBIA50") {
      setPromoDiscount(50);
      setPromoApplied(true);
      toast.success("Promo code applied! K50 discount subtracted.");
    } else {
      toast.error("Invalid promo code. Try ESCAPE10 or ZAMBIA50.");
    }
  };

  // Submit Booking
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Prevent double submission with ref
    if (submissionRef.current) return;
    submissionRef.current = true;

    const fullName = `${personalInfo.firstName} ${personalInfo.lastName}`.trim();
    if (!personalInfo.firstName.trim() || !personalInfo.lastName.trim()) {
      toast.error("Please enter the lead traveler's first and last name.");
      submissionRef.current = false;
      return;
    }
    if (!personalInfo.email.trim() || !personalInfo.email.includes("@")) {
      toast.error("Please provide a valid email address for your confirmation.");
      submissionRef.current = false;
      return;
    }
    if (!personalInfo.phone.trim()) {
      toast.error("Please provide a contact phone number.");
      submissionRef.current = false;
      return;
    }
    if (!agreedToTerms) {
      toast.error("Please check the box to agree to the Terms & Cancellation Policy.");
      submissionRef.current = false;
      return;
    }
    const resolvedMomoPhone = (momoPhoneEdited ? momoPhone : momoPhone || personalInfo.phone).trim();
    const momoDigits = resolvedMomoPhone.replace(/\D/g, "");
    if (
      (selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") &&
      momoDigits.length < 9
    ) {
      toast.error(
        `Please enter a valid ${selectedPaymentMethod === "airtel" ? "Airtel Money" : "MTN MoMo"} phone number (at least 9 digits).`,
      );
      submissionRef.current = false;
      return;
    }

    const cardDigits = cardNumber.replace(/\D/g, "");
    const cvvDigits = cardCvv.replace(/\D/g, "");
    if (selectedPaymentMethod === "escrow") {
      if (cardName.trim().length < 2) {
        toast.error("Please enter the cardholder name for Escrow Gateway payment.");
        submissionRef.current = false;
        return;
      }
      if (cardDigits.length < 13 || cardDigits.length > 19) {
        toast.error("Please enter a valid card number (13 to 19 digits).");
        submissionRef.current = false;
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        toast.error("Please enter a valid expiry date in MM/YY format.");
        submissionRef.current = false;
        return;
      }
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        toast.error("Please enter a valid 3 or 4 digit security code (CVV).");
        submissionRef.current = false;
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const bookingRef = generateBookingRef();
      const extras: Record<string, string | number> = {};

      if (isStay) {
        extras.roomType = stayOptions.roomType;
        extras.rooms = stayOptions.rooms;
        extras.nights = priceBreakdown.nights;
        extras.transportSelected = stayOptions.addTransport ? "Yes" : "No";
        extras.farmTourSelected = stayOptions.addFarmTour ? "Yes" : "No";
        extras.bushBraaiSelected = stayOptions.addBushBraai ? "Yes" : "No";
      }
      if (isExperience) {
        extras.timeSlot = expOptions.timeSlot;
        extras.adultCount = priceBreakdown.adultCount;
        extras.childCount = priceBreakdown.childCount;
      }
      if (isTransport) {
        extras.travelClass = transportOptions.travelClass;
        extras.departureTime = transportOptions.departureTime;
        extras.passengerCount = priceBreakdown.passengerCount;
      }
      if (personalInfo.pickupLocation) {
        extras.pickupLocation = personalInfo.pickupLocation;
      }
      if (personalInfo.specialRequests) {
        extras.specialRequests = personalInfo.specialRequests;
      }
      extras.paymentMethod =
        selectedPaymentMethod === "airtel"
          ? "Airtel Money"
          : selectedPaymentMethod === "mtn"
            ? "MTN MoMo"
            : "Escrow Gateway";
      let accountLabel = "";
      if (selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") {
        const cleaned = resolvedMomoPhone.replace(/^\+?260\s*/, "").trim();
        accountLabel = `+260 ${cleaned}`;
        extras.paymentPhone = accountLabel;
        extras.paymentAccount = accountLabel;
      } else {
        const last4 = cardDigits.slice(-4);
        accountLabel = `Card •••• ${last4}`;
        extras.paymentAccount = accountLabel;
      }

      saveCheckoutInfo({
        phone: personalInfo.phone,
        homeCity: personalInfo.pickupLocation || savedHomeCity,
      });

      // 1. Dispatch real booking creation request to NestJS backend with simulated payment
      let backendBooking: any = null;
      try {
        backendBooking = await createBooking({
          listingId: listing.id,
          vertical: listing.type,
          checkIn: isStay ? stayOptions.checkIn : undefined,
          checkOut: isStay ? stayOptions.checkOut : undefined,
          date: isExperience
            ? expOptions.date
            : isTransport
              ? transportOptions.travelDate
              : undefined,
          guests: isStay
            ? stayOptions.adults + stayOptions.children
            : isExperience
              ? expOptions.adults + expOptions.children
              : transportOptions.passengers,
          totalNgwee: priceBreakdown.total * 100,
          serviceFeeNgwee: priceBreakdown.serviceFee * 100,
          customerName: fullName,
          customerPhone: personalInfo.phone,
          customerEmail: personalInfo.email,
          specialRequests: personalInfo.specialRequests,
        });
      } catch (e) {
        console.warn("Backend booking creation note, falling back smoothly:", e);
      }

      const confirmedRef = backendBooking?.bookingRef || bookingRef;
      const confirmedId = backendBooking?.id || confirmedRef;

      // 2. Add to persistent booking store for guest trips & host management
      addBooking({
        id: confirmedId,
        bookingRef: confirmedRef,
        type: listing.type,
        listingName: listing.name,
        listingId: listing.id,
        location: listing.location,
        image: listing.image,
        amount: priceBreakdown.total,
        currency: "ZMW",
        status: "pending",
        transToken: `SIM-${Date.now()}`,
        customerName: fullName,
        customerPhone: personalInfo.phone,
        customerEmail: personalInfo.email,
        hostName: "Nearby Escapes Verified Host",
        hostEmail: "support@nearbyescapes.com",
        details: {
          checkIn: isStay ? stayOptions.checkIn : undefined,
          checkOut: isStay ? stayOptions.checkOut : undefined,
          date: isExperience
            ? expOptions.date
            : isTransport
              ? transportOptions.travelDate
              : undefined,
          guests: isStay
            ? stayOptions.adults + stayOptions.children
            : isExperience
              ? expOptions.adults + expOptions.children
              : transportOptions.passengers,
          extras,
        },
        createdAt: new Date().toISOString(),
      });

      // 3. Decrement inventory in persistent store
      try {
        const inv = useInventoryStore.getState().getInventory(listing.id);
        const availableUnit = inv.units.find((u) => u.status === "available");
        if (availableUnit) {
          useInventoryStore
            .getState()
            .setUnitStatus(
              listing.id,
              availableUnit.id,
              "occupied",
              `Booked by ${fullName} · Ref ${confirmedRef}`,
            );
        }
      } catch (e) {
        console.warn("Could not decrement inventory unit:", e);
      }

      setIsSubmitting(false);

      const returnTo =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "/checkout/book";
      router.push(
        `/checkout/processing?ref=${encodeURIComponent(confirmedRef)}&method=${selectedPaymentMethod}&amount=${priceBreakdown.total}&account=${encodeURIComponent(accountLabel)}&returnTo=${encodeURIComponent(returnTo)}`,
      );
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
      submissionRef.current = false;
    }
  };

  const activePaymentMeta =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod) || PAYMENT_METHODS[0];

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      {/* Checkout Header */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={backHref}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-low hover:bg-surface-container text-on-surface transition-colors"
              aria-label="Back to listing"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-[20px] sm:text-[24px] font-bold text-on-surface tracking-tight leading-none">
                Checkout
              </h1>
              <p className="hidden sm:flex items-center gap-1.5 text-[12px] text-on-surface-variant mt-1">
                <Lock className="h-3 w-3 text-emerald-600" />
                <span>Secure booking · Instant confirmation</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!isExpired ? (
              <div className="hidden md:flex items-center gap-1.5 bg-purple-subtle px-3 py-1.5 rounded-full">
                <Clock className="h-3.5 w-3.5 text-purple shrink-0" />
                <span className="text-[12px] font-medium text-on-purple-subtle">Held for</span>
                <span className="text-[13px] font-bold text-purple tabular-nums">
                  {formatCountdown(secondsLeft)}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleExtendHold}
                className="px-3.5 py-2 rounded-full bg-gold hover:bg-gold-hover text-black text-[12px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Hold +10 min</span>
              </button>
            )}

            <a
              href="tel:+260971234567"
              className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-on-surface-variant hover:text-purple transition-colors"
            >
              <Headphones className="h-4 w-4 text-gold-ink" />
              <span className="font-semibold text-on-surface">+260 97 123 4567</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content: Two-column checkout layout */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20">
        {/* Compact Hold Banner (mobile / expired only) */}
        <div
          className={cn(
            "w-full rounded-2xl px-4 py-3 mb-6 flex items-center justify-between gap-3 transition-all",
            isExpired
              ? "bg-amber-50 text-amber-950"
              : "md:hidden bg-purple-subtle text-on-purple-subtle",
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isExpired ? (
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-purple shrink-0" />
            )}
            <span className="text-[13px] font-medium truncate">
              {isExpired ? "Your spot hold expired" : "Holding your spot during checkout"}
            </span>
          </div>
          {!isExpired ? (
            <span className="text-[14px] font-bold text-purple tabular-nums shrink-0">
              {formatCountdown(secondsLeft)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleExtendHold}
              className="px-3 py-1.5 rounded-xl bg-gold hover:bg-gold-hover text-black text-[12px] font-bold shrink-0 cursor-pointer"
            >
              Extend
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Unified Single-Page Checkout Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* SECTION 1: Contact Details (Lead Traveler) */}
            <section className="bg-surface rounded-3xl shadow-card p-5 sm:p-7">
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-8 h-8 rounded-full bg-gold text-black font-bold text-[14px] flex items-center justify-center shrink-0 tabular-nums">
                  1
                </div>
                <div>
                  <h2 className="font-bold text-[20px] sm:text-[22px] text-on-surface leading-tight">
                    Contact details
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-0.5">
                    We&apos;ll send your confirmation and booking voucher here.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-neutral-700">
                      First Name (Lead Traveler) *
                    </Label>
                    <Input
                      placeholder="e.g. Mike"
                      value={personalInfo.firstName}
                      onChange={(e) =>
                        setPersonalInfo((p) => ({ ...p, firstName: e.target.value }))
                      }
                      className="h-11 rounded-xl border-neutral-300 text-sm font-medium focus-visible:ring-[#6b2bb8]"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-neutral-700">Last Name *</Label>
                    <Input
                      placeholder="e.g. Phiri"
                      value={personalInfo.lastName}
                      onChange={(e) => setPersonalInfo((p) => ({ ...p, lastName: e.target.value }))}
                      className="h-11 rounded-xl border-neutral-300 text-sm font-medium focus-visible:ring-[#6b2bb8]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-neutral-700">Email Address *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={personalInfo.email}
                        onChange={(e) => setPersonalInfo((p) => ({ ...p, email: e.target.value }))}
                        className="pl-10 h-11 rounded-xl border-neutral-300 text-sm font-medium focus-visible:ring-[#6b2bb8]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-neutral-700">Mobile Phone *</Label>
                    <div className="flex gap-2">
                      <div className="flex items-center px-3 rounded-xl border border-neutral-300 bg-neutral-50 text-xs font-bold text-neutral-700 shrink-0">
                        +260
                      </div>
                      <Input
                        type="tel"
                        placeholder="97 123 4567"
                        value={personalInfo.phone}
                        onChange={(e) => setPersonalInfo((p) => ({ ...p, phone: e.target.value }))}
                        className="h-11 rounded-xl border-neutral-300 text-sm font-medium focus-visible:ring-[#6b2bb8]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-1 text-xs text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={personalInfo.receiveSms}
                    onChange={(e) =>
                      setPersonalInfo((p) => ({ ...p, receiveSms: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-neutral-300 text-[#6b2bb8] focus:ring-[#6b2bb8]"
                  />
                  <span>Receive booking confirmation &amp; pickup updates via SMS / WhatsApp.</span>
                </label>
              </div>
            </section>

            {/* SECTION 2: Booking Details */}
            <section className="bg-surface rounded-3xl shadow-card p-5 sm:p-7">
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-8 h-8 rounded-full bg-gold text-black font-bold text-[14px] flex items-center justify-center shrink-0 tabular-nums">
                  2
                </div>
                <div>
                  <h2 className="font-bold text-[20px] sm:text-[22px] text-on-surface leading-tight">
                    Booking details
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-0.5">
                    Confirm your dates, guests, and any special requests.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Date & Time Row */}
                {isStay && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-neutral-700">Check-in Date *</Label>
                      <CalendarDatePicker
                        min={minDate}
                        value={stayOptions.checkIn}
                        placeholder="Select check-in"
                        title="Check-in date"
                        aria-label="Check-in date"
                        onChange={(iso) =>
                          setStayOptions((s) => ({
                            ...s,
                            checkIn: iso,
                            checkOut: s.checkOut && iso && iso >= s.checkOut ? "" : s.checkOut,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-neutral-700">Check-out Date *</Label>
                      <CalendarDatePicker
                        min={stayOptions.checkIn || minDate}
                        value={stayOptions.checkOut}
                        placeholder="Select check-out"
                        title="Check-out date"
                        aria-label="Check-out date"
                        onChange={(iso) => setStayOptions((s) => ({ ...s, checkOut: iso }))}
                      />
                    </div>
                  </div>
                )}

                {isExperience && (
                  <div className="space-y-3.5">
                    {/* Preset Date & Slot Information */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-neutral-700">Date</Label>
                        <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 text-sm font-semibold text-neutral-800">
                          <CalendarDays className="h-4 w-4 text-purple shrink-0" />
                          <span>{activeDateLabel}</span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-neutral-700">Time Slot</Label>
                        <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 text-sm font-semibold text-neutral-800">
                          <Clock className="h-4 w-4 text-purple shrink-0" />
                          <span>{expOptions.timeSlot}</span>
                        </div>
                      </div>
                    </div>

                    {/* Host-set Meeting Point Display */}
                    <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3.5 sm:p-4">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-purple mt-0.5 shrink-0" />
                        <div>
                          <div className="text-xs font-bold text-neutral-900">Meeting Point</div>
                          <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                            {meetingPointDisplay}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isTransport && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-neutral-700">Travel Date *</Label>
                      <CalendarDatePicker
                        min={minDate}
                        value={transportOptions.travelDate}
                        placeholder="Select travel date"
                        title="Travel date"
                        aria-label="Travel date"
                        onChange={(iso) => setTransportOptions((s) => ({ ...s, travelDate: iso }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-neutral-700">Travel Class</Label>
                      <Select
                        value={transportOptions.travelClass}
                        onValueChange={(v) =>
                          setTransportOptions((s) => ({ ...s, travelClass: v }))
                        }
                      >
                        <SelectTrigger className="h-11 rounded-xl border-neutral-300 text-sm font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard Class</SelectItem>
                          <SelectItem value="business">Business Class (+40%)</SelectItem>
                          <SelectItem value="first">First Class VIP (+80%)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Participants Stepper Box */}
                <div className="bg-neutral-50/80 rounded-xl border border-black/[0.05] p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Travelers / Participants
                  </div>
                  {isStay && (
                    <>
                      <QuantityStepper
                        label="Adults"
                        subLabel="Age 13+"
                        value={stayOptions.adults}
                        min={1}
                        max={10}
                        onChange={(v) => setStayOptions((s) => ({ ...s, adults: v }))}
                      />
                      <div className="h-px bg-black/[0.06]" />
                      <QuantityStepper
                        label="Children"
                        subLabel="Ages 0–12"
                        value={stayOptions.children}
                        min={0}
                        max={6}
                        onChange={(v) => setStayOptions((s) => ({ ...s, children: v }))}
                      />
                      <div className="h-px bg-black/[0.06]" />
                      <QuantityStepper
                        label="Rooms / Chalets"
                        value={stayOptions.rooms}
                        min={1}
                        max={5}
                        onChange={(v) => setStayOptions((s) => ({ ...s, rooms: v }))}
                      />
                    </>
                  )}

                  {isExperience && (
                    <>
                      <QuantityStepper
                        label="Adults"
                        subLabel="Age 13+"
                        value={expOptions.adults}
                        min={1}
                        max={15}
                        onChange={(v) => setExpOptions((s) => ({ ...s, adults: v }))}
                      />
                      <div className="h-px bg-black/[0.06]" />
                      <QuantityStepper
                        label="Children"
                        subLabel="Ages 5–12 (50% off, under 5 free)"
                        value={expOptions.children}
                        min={0}
                        max={8}
                        onChange={(v) => setExpOptions((s) => ({ ...s, children: v }))}
                      />
                    </>
                  )}

                  {isTransport && (
                    <QuantityStepper
                      label="Passengers"
                      value={transportOptions.passengers}
                      min={1}
                      max={10}
                      onChange={(v) => setTransportOptions((s) => ({ ...s, passengers: v }))}
                    />
                  )}
                </div>

                {/* Pickup Location for Transport */}
                {isTransport && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                      Pickup Address / Departure Station
                    </Label>
                    <Input
                      placeholder="e.g. Hotel lobby, airport terminal, or address"
                      value={personalInfo.pickupLocation}
                      onChange={(e) =>
                        setPersonalInfo((p) => ({ ...p, pickupLocation: e.target.value }))
                      }
                      className="h-11 rounded-xl border-neutral-300 text-sm"
                    />
                  </div>
                )}

                {/* Special Requests */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-neutral-400" />
                    Special Requirements (Optional)
                  </Label>
                  <textarea
                    rows={2}
                    placeholder="Dietary requirements, accessibility assistance, celebrating an occasion, or arrival time notes..."
                    value={personalInfo.specialRequests}
                    onChange={(e) =>
                      setPersonalInfo((p) => ({ ...p, specialRequests: e.target.value }))
                    }
                    className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b2bb8]/20 focus:border-[#6b2bb8]"
                  />
                </div>
              </div>
            </section>

            {/* SECTION 3: Select Payment Method */}
            <section
              id="dpo-payment-section"
              className="bg-surface rounded-3xl shadow-card p-5 sm:p-7"
            >
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-8 h-8 rounded-full bg-gold text-black font-bold text-[14px] flex items-center justify-center shrink-0 tabular-nums">
                  3
                </div>
                <div>
                  <h2 className="font-bold text-[20px] sm:text-[22px] text-on-surface leading-tight">
                    Select payment method
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-0.5">
                    Choose how you&apos;d like to pay for this booking.
                  </p>
                </div>
              </div>

              {dpoIframeUrl ? (
                /* Active Embedded Gateway View */
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-subtle">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-purple shrink-0" />
                      <div className="text-[13px] font-semibold text-on-surface">
                        Secure Checkout · Ref: {dpoBookingRef}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDpoIframeUrl(null)}
                      className="text-[13px] font-semibold text-purple hover:underline cursor-pointer"
                    >
                      Change method
                    </button>
                  </div>

                  <div className="w-full rounded-2xl overflow-hidden bg-surface-low shadow-sm relative">
                    <iframe
                      src={dpoIframeUrl}
                      title="Secure Payment Gateway"
                      className="w-full h-[640px] border-0 bg-white"
                      allow="payment"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Payment Method Icons */}
                  <div
                    role="radiogroup"
                    aria-label="Payment method"
                    className="grid grid-cols-3 gap-2.5 sm:gap-3"
                  >
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = selectedPaymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={method.label}
                          onClick={() => setSelectedPaymentMethod(method.id)}
                          className={cn(
                            "min-h-[88px] py-3.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple",
                            isSelected
                              ? "bg-gold-subtle/60 ring-2 ring-gold text-on-surface/85 shadow-sm"
                              : "bg-surface-low hover:bg-surface-container text-on-surface/65",
                          )}
                        >
                          {method.id === "airtel" && <AirtelMoneyIcon />}
                          {method.id === "mtn" && <MtnMomoIcon />}
                          {method.id === "escrow" && <EscrowGatewayIcon />}

                          <span className="text-[13px] font-medium leading-none">
                            {method.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Contextual Details Panel */}
                  {(selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") && (
                    <div className="rounded-2xl bg-surface-low p-4 sm:p-5 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <Smartphone className="h-4 w-4 text-gold-ink mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[14px] font-semibold text-on-surface">
                            {selectedPaymentMethod === "airtel" ? "Airtel Money" : "MTN MoMo"}{" "}
                            mobile number
                          </p>
                          <p className="text-[13px] text-on-surface-variant mt-0.5">
                            {activePaymentMeta.helper}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex items-center px-3.5 rounded-xl bg-surface text-[14px] font-semibold text-on-surface shrink-0 min-h-[46px]">
                          +260
                        </div>
                        <Input
                          type="tel"
                          inputMode="tel"
                          value={momoPhoneEdited ? momoPhone : momoPhone || personalInfo.phone}
                          onChange={(e) => {
                            setMomoPhoneEdited(true);
                            setMomoPhone(e.target.value);
                          }}
                          placeholder={
                            selectedPaymentMethod === "airtel"
                              ? "97 123 4567"
                              : "96 123 4567"
                          }
                          aria-label={`${activePaymentMeta.label} phone number`}
                          className="h-[46px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium focus-visible:ring-2 focus-visible:ring-purple/25"
                        />
                      </div>
                      <p className="text-[12px] text-on-surface-variant">
                        We&apos;ll send a payment prompt to this number on the next screen.
                      </p>
                    </div>
                  )}

                  {selectedPaymentMethod === "escrow" && (
                    <div className="rounded-2xl bg-purple-subtle/60 p-4 sm:p-5 space-y-4">
                      <div className="flex items-center gap-2">
                        <CardIcon className="h-4 w-4 text-purple shrink-0" />
                        <p className="text-[14px] font-bold text-on-surface">
                          Card details for Escrow Gateway
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="escrow-card-name"
                            className="text-[13px] font-semibold text-on-surface"
                          >
                            Cardholder name
                          </Label>
                          <Input
                            id="escrow-card-name"
                            type="text"
                            autoComplete="cc-name"
                            placeholder="Full name as shown on card"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            className="h-[46px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium focus-visible:ring-2 focus-visible:ring-purple/25"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="escrow-card-number"
                            className="text-[13px] font-semibold text-on-surface"
                          >
                            Card number
                          </Label>
                          <Input
                            id="escrow-card-number"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            maxLength={23}
                            placeholder="4000 1234 5678 9010"
                            value={cardNumber}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
                              const grouped = digits.replace(/(.{4})/g, "$1 ").trim();
                              setCardNumber(grouped);
                            }}
                            className="h-[46px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium tabular-nums tracking-wide focus-visible:ring-2 focus-visible:ring-purple/25"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <Label
                              htmlFor="escrow-card-expiry"
                              className="text-[13px] font-semibold text-on-surface"
                            >
                              Expiry (MM/YY)
                            </Label>
                            <Input
                              id="escrow-card-expiry"
                              type="text"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              maxLength={5}
                              placeholder="08/28"
                              value={cardExpiry}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                                const formatted =
                                  digits.length >= 3
                                    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                                    : digits;
                                setCardExpiry(formatted);
                              }}
                              className="h-[46px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium tabular-nums focus-visible:ring-2 focus-visible:ring-purple/25"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label
                              htmlFor="escrow-card-cvv"
                              className="text-[13px] font-semibold text-on-surface"
                            >
                              CVV
                            </Label>
                            <Input
                              id="escrow-card-cvv"
                              type="password"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              maxLength={4}
                              placeholder="123"
                              value={cardCvv}
                              onChange={(e) =>
                                setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                              }
                              className="h-[46px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium tabular-nums focus-visible:ring-2 focus-visible:ring-purple/25"
                            />
                          </div>
                        </div>

                        <p className="flex items-center gap-1.5 text-[12px] text-on-surface-variant">
                          <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          Only the last 4 digits are shown on your receipt.
                        </p>
                      </div>

                      <div className="pt-2 border-t border-purple/10 space-y-3">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-purple shrink-0" />
                          <p className="text-[13px] font-semibold text-on-surface">
                            How Escrow Gateway protects your booking
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {[
                            {
                              step: "1",
                              title: "Pay into escrow",
                              desc: "Your payment is locked safely with us.",
                            },
                            {
                              step: "2",
                              title: "Host prepares",
                              desc: "Booking is confirmed right away.",
                            },
                            {
                              step: "3",
                              title: "Released on check-in",
                              desc: "Paid out once your trip begins.",
                            },
                          ].map((item) => (
                            <div key={item.step} className="rounded-xl bg-surface p-3">
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold text-black text-[12px] font-bold tabular-nums mb-1.5">
                                {item.step}
                              </span>
                              <div className="text-[13px] font-bold text-on-surface">
                                {item.title}
                              </div>
                              <p className="text-[12px] text-on-surface-variant mt-0.5 leading-snug">
                                {item.desc}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Promo Code Accordion */}
                  <div className="pt-2 border-t border-outline-variant">
                    {!showPromoInput && !promoApplied && (
                      <button
                        type="button"
                        onClick={() => setShowPromoInput(true)}
                        className="text-[13px] font-semibold text-purple hover:underline inline-flex items-center gap-1.5 cursor-pointer py-1"
                      >
                        <Tag className="h-3.5 w-3.5" /> Have a promo code?
                      </button>
                    )}

                    {showPromoInput && !promoApplied && (
                      <div className="flex gap-2 items-center pt-1">
                        <Input
                          placeholder="Enter code (e.g. ESCAPE10)"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="h-11 rounded-xl border-0 bg-surface-low text-[14px] font-semibold uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-purple/25"
                        />
                        <Button
                          type="button"
                          onClick={handleApplyPromo}
                          className="h-11 px-5 rounded-xl bg-purple text-white hover:bg-purple-hover font-semibold text-[14px] shrink-0 cursor-pointer"
                        >
                          Apply
                        </Button>
                      </div>
                    )}

                    {promoApplied && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 text-[13px] text-emerald-800 font-semibold">
                        <span>Promo code applied (-K{promoDiscount.toLocaleString()})</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPromoApplied(false);
                            setPromoDiscount(0);
                            setPromoCode("");
                          }}
                          className="text-emerald-900 hover:underline text-[12px] font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Free cancellation reassurance */}
                  <div className="p-4 bg-emerald-50/70 rounded-2xl flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[14px] text-emerald-950">
                        Free cancellation up to 24 hours before
                      </div>
                      <p className="text-[13px] text-emerald-900/80 leading-relaxed mt-0.5">
                        Cancel before {activeDateLabel} for a full refund.
                      </p>
                    </div>
                  </div>

                  {/* Terms Agreement */}
                  <label className="flex items-start gap-3 pt-1 text-[13px] text-on-surface-variant cursor-pointer leading-relaxed select-none">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-purple focus:ring-purple cursor-pointer"
                    />
                    <span>
                      I agree to Nearby Escapes&apos;{" "}
                      <Link href="/terms" className="text-purple underline font-medium">
                        Terms of Service
                      </Link>
                      ,{" "}
                      <Link href="/privacy" className="text-purple underline font-medium">
                        Privacy Policy
                      </Link>
                      , and cancellation policy.
                    </span>
                  </label>

                  {/* Primary Payment Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full min-h-[52px] rounded-2xl bg-gold hover:bg-gold-hover active:scale-[0.99] text-black font-bold text-[15px] sm:text-[16px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      {isSubmitting
                        ? "Starting payment..."
                        : `Pay K${priceBreakdown.total.toLocaleString()} with ${activePaymentMeta.label}`}
                    </Button>
                    {paymentSimulationEnabled && (
                      <p className="text-center text-[12px] text-on-surface-variant mt-2.5">
                        Test checkout enabled — no real funds are charged.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </form>

          {/* RIGHT COLUMN: Sticky booking summary card */}
          <aside className="lg:sticky lg:top-24 space-y-4">
            <div className="bg-surface rounded-3xl shadow-card overflow-hidden">
              {/* Product Thumbnail Header */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={listing.image}
                  alt={listing.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-neutral-900 text-[12px] font-semibold px-3 py-1 rounded-full shadow-sm">
                  {isStay ? "Stay" : isExperience ? "Escape" : "Transport"}
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h3 className="font-bold text-base leading-snug line-clamp-2">{listing.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{listing.location}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Ratings & Operator */}
                <div className="flex items-center justify-between text-xs pb-3 border-b border-black/[0.06]">
                  <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                    <Star className="h-3.5 w-3.5 fill-[#ffca28] text-[#ffca28]" />
                    <span>{listing.rating ? listing.rating.toFixed(1) : "4.9"}</span>
                    <span className="text-neutral-400 font-normal">
                      ({listing.reviews || 128} reviews)
                    </span>
                  </div>
                  <span className="text-[12px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Top Rated
                  </span>
                </div>

                {/* Selected Options Summary Box */}
                <div className="bg-neutral-50 rounded-xl p-3.5 space-y-2.5 text-xs text-neutral-600">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900 flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-neutral-400" /> Date
                    </span>
                    <span className="font-bold text-neutral-900">{activeDateLabel}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-neutral-400" /> Time / Duration
                    </span>
                    <span className="font-bold text-neutral-900">
                      {isStay
                        ? `${priceBreakdown.nights} nights`
                        : isExperience
                          ? expOptions.timeSlot
                          : transportOptions.departureTime === "morning"
                            ? "6:00 AM"
                            : "12:00 PM"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-neutral-400" /> Travelers
                    </span>
                    <span className="font-bold text-neutral-900 truncate max-w-[150px]">
                      {guestCountLabel}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2 pt-1 border-t border-black/[0.04]">
                    <span className="font-semibold text-neutral-900 flex items-center gap-1.5 shrink-0">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" /> Meeting Point
                    </span>
                    <span
                      className="font-bold text-neutral-900 text-right truncate max-w-[170px]"
                      title={meetingPointDisplay}
                    >
                      {meetingPointDisplay}
                    </span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 pt-2 text-[14px]">
                  <div className="text-[13px] font-semibold text-on-surface-variant">
                    Price details
                  </div>

                  <div className="flex justify-between text-on-surface-variant">
                    <span>
                      {isStay
                        ? `K${listing.price.toLocaleString()} × ${priceBreakdown.nights} night${priceBreakdown.nights !== 1 ? "s" : ""}`
                        : `K${listing.price.toLocaleString()} × ${priceBreakdown.adultCount} adult${priceBreakdown.adultCount !== 1 ? "s" : ""}`}
                    </span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      K
                      {(isStay
                        ? priceBreakdown.stayCost
                        : listing.price * priceBreakdown.adultCount
                      ).toLocaleString()}
                    </span>
                  </div>

                  {isStay && priceBreakdown.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Stay savings (10%)</span>
                      <span className="tabular-nums">−K{priceBreakdown.discount.toLocaleString()}</span>
                    </div>
                  )}

                  {isExperience && priceBreakdown.childCount > 0 && (
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Children (50% off × {priceBreakdown.childCount})</span>
                      <span className="font-semibold text-on-surface tabular-nums">
                        K{Math.round(listing.price * 0.5 * priceBreakdown.childCount).toLocaleString()}
                      </span>
                    </div>
                  )}

                  {promoApplied && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Promo discount</span>
                      <span className="tabular-nums">−K{promoDiscount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-on-surface-variant">
                    <span>Service fee (5%)</span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      K{priceBreakdown.serviceFee.toLocaleString()}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-black/[0.08] flex items-baseline justify-between">
                    <div>
                      <div className="text-sm font-bold text-neutral-900">Total Price</div>
                      <div className="text-[12px] text-neutral-400 font-medium">
                        All taxes &amp; fees included
                      </div>
                    </div>
                    <div className="text-xl font-bold text-neutral-900">
                      K{priceBreakdown.total.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Trust Badges in Sidebar */}
                <div className="pt-4 border-t border-black/[0.06] space-y-2.5 text-[12px] text-neutral-600">
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>
                      <strong>Lowest Price Guarantee</strong> • Found it cheaper? We&apos;ll match.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Ticket className="h-3.5 w-3.5 text-[#6b2bb8] shrink-0" />
                    <span>
                      <strong>Instant Mobile Ticket</strong> • Delivered right to your inbox.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-neutral-700 shrink-0" />
                    <span>
                      <strong>Free cancellation</strong> up to 24 hours prior.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
