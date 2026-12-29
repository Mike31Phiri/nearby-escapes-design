"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Lock,
  ShieldCheck,
  Smartphone,
  Loader2,
  Search,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  AirtelMoneyIcon,
  MtnMomoIcon,
  EscrowGatewayIcon,
} from "@/components/shared/PaymentMethodIcons";
import { useBookingStore } from "@/store/bookingStore";
import { isDpoMockMode } from "@/lib/dpo";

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
    helper: "Approve the PIN prompt on your phone to confirm.",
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
    helper: "Enter your payment details securely on the hosted gateway window.",
  },
];

export function PaymentCheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getBookingByRef, updateBookingPayment } = useBookingStore();

  const ref = searchParams.get("ref") || "";
  const amountParam = Number(searchParams.get("amount") || "0");
  const returnTo = searchParams.get("returnTo") || "";
  const initialMethodParam = (searchParams.get("method") || "airtel").toLowerCase();
  const initialMethod: PaymentMethod =
    initialMethodParam === "mtn" || initialMethodParam === "escrow"
      ? initialMethodParam
      : "airtel";

  const booking = useMemo(() => (ref ? getBookingByRef(ref) : undefined), [ref, getBookingByRef]);

  // If booking is already confirmed, go straight to confirmation
  useEffect(() => {
    if (booking?.status === "confirmed" && ref) {
      router.replace(`/checkout/confirmation?ref=${encodeURIComponent(ref)}&status=success`);
    }
  }, [booking, ref, router]);

  const numericAmount = booking?.amount || (amountParam > 0 ? amountParam : 0);
  const displayAmount = numericAmount.toLocaleString();
  const paymentSimulationEnabled = isDpoMockMode();

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>(initialMethod);
  const [momoPhone, setMomoPhone] = useState("");
  const [momoPhoneEdited, setMomoPhoneEdited] = useState(false);
  const [isInitiating, setIsInitiating] = useState(false);
  const submittingRef = useRef(false);

  const activePaymentMeta =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod) || PAYMENT_METHODS[0];

  const resolvedMomoPhone = (
    momoPhoneEdited ? momoPhone : momoPhone || booking?.customerPhone || ""
  ).trim();

  const handleBack = () => {
    if (returnTo && returnTo.startsWith("/")) {
      router.push(returnTo);
      return;
    }
    router.back();
  };

  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const momoDigits = resolvedMomoPhone.replace(/\D/g, "");
    if (
      (selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") &&
      momoDigits.length < 9
    ) {
      toast.error(
        `Please enter a valid ${selectedPaymentMethod === "airtel" ? "Airtel Money" : "MTN MoMo"} number (at least 9 digits).`,
      );
      return;
    }

    submittingRef.current = true;
    setIsInitiating(true);

    // Gateway payments collect card/payment details strictly on the external hosted page
    let accountLabel = "";
    let paymentPhone: string | undefined;
    if (selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") {
      const cleaned = resolvedMomoPhone.replace(/^\+?260\s*/, "").trim();
      accountLabel = `+260 ${cleaned}`;
      paymentPhone = accountLabel;
    } else {
      accountLabel = "Hosted gateway";
    }

    if (booking && ref) {
      updateBookingPayment(ref, {
        paymentMethod: activePaymentMeta.label,
        paymentAccount: accountLabel,
        paymentPhone,
      });
    }

    const payReturnParams = new URLSearchParams();
    if (ref) payReturnParams.set("ref", ref);
    if (numericAmount > 0 && !booking) payReturnParams.set("amount", String(numericAmount));
    payReturnParams.set("method", selectedPaymentMethod);
    if (returnTo) payReturnParams.set("returnTo", returnTo);
    const payReturnTo = `/checkout/pay?${payReturnParams.toString()}`;

    const nextParams = new URLSearchParams({
      ref: ref || "NE-PENDING",
      method: selectedPaymentMethod,
      amount: String(numericAmount),
      returnTo: payReturnTo,
    });
    if (selectedPaymentMethod !== "escrow" && accountLabel) {
      nextParams.set("account", accountLabel);
    }

    router.push(`/checkout/processing?${nextParams.toString()}`);
  };

  if (booking?.status === "confirmed") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-low px-4 text-center">
        <div className="max-w-sm bg-surface rounded-3xl shadow-card p-8 space-y-2">
          <h1 className="text-[20px] font-medium text-on-surface/85">Booking already confirmed</h1>
          <p className="text-[14px] text-on-surface/60">Opening your confirmation receipt...</p>
        </div>
      </div>
    );
  }

  if (!ref && amountParam <= 0) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md mx-auto bg-surface rounded-3xl shadow-card p-8 space-y-4">
            <div className="h-14 w-14 rounded-full bg-surface-low flex items-center justify-center mx-auto">
              <Search className="h-6 w-6 text-on-surface/60" />
            </div>
            <h1 className="text-[22px] font-medium tracking-tight text-on-surface/85">
              No booking ready for payment
            </h1>
            <p className="text-[15px] text-on-surface/60 leading-relaxed">
              Choose a stay, escape, or ride and complete your booking details before paying.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
            >
              Explore escapes
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (ref && !booking && amountParam <= 0) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low font-sans">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md mx-auto bg-surface rounded-3xl shadow-card p-8 space-y-4">
            <div className="h-14 w-14 rounded-full bg-surface-low flex items-center justify-center mx-auto">
              <Search className="h-6 w-6 text-on-surface/60" />
            </div>
            <h1 className="text-[22px] font-medium tracking-tight text-on-surface/85">
              Booking not found
            </h1>
            <p className="text-[15px] text-on-surface/60 leading-relaxed">
              We could not locate booking{" "}
              <span className="font-mono text-on-surface/80">{ref}</span> on this device. You can
              check your trips or start a new booking.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <Link
                href="/trips"
                className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] transition-colors"
              >
                View my trips
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface/75 font-medium text-[14px] transition-colors"
              >
                Back to home
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant/60">
        <div className="max-w-lg mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-low hover:bg-surface-container text-on-surface/75 transition-colors cursor-pointer"
              aria-label="Back to booking details"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[20px] sm:text-[22px] font-medium text-on-surface/85 tracking-tight leading-none truncate">
                Payment
              </h1>
              <p className="hidden sm:flex items-center gap-1.5 text-[12px] text-on-surface/60 mt-1">
                <Lock className="h-3 w-3 text-emerald-600/80 shrink-0" />
                <span>Details</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-on-surface/85">Payment</span>
                <span aria-hidden="true">·</span>
                <span>Confirmation</span>
              </p>
            </div>
          </div>

          {ref && (
            <span className="text-[12px] sm:text-[13px] text-on-surface/60 tabular-nums whitespace-nowrap shrink-0">
              Ref {ref}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {/* Quiet mobile step trail */}
        <div className="flex sm:hidden items-center gap-2 text-[12px] text-on-surface/60 mb-4 px-1">
          <span>Details</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-on-surface/85">Payment</span>
          <span aria-hidden="true">·</span>
          <span>Confirmation</span>
        </div>

        {/* Payment Method Selection & Initiation */}
        <form onSubmit={handleInitiatePayment} className="space-y-5">
            <section className="bg-surface rounded-3xl shadow-card p-5 sm:p-7 space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-[18px] sm:text-[20px] font-medium tracking-tight text-on-surface/85 leading-tight">
                    Choose payment method
                  </h2>
                  <p className="text-[14px] text-on-surface/60">
                    Select a method below to start your payment.
                  </p>
                </div>
                <span className="text-[18px] sm:text-[20px] font-semibold text-on-surface/85 tabular-nums whitespace-nowrap shrink-0">
                  K{displayAmount}
                </span>
              </div>

              {/* Compact 3-Column Icon + Short Name Selector */}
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
                        "min-h-[92px] py-3.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple",
                        isSelected
                          ? "bg-gold-subtle/60 ring-2 ring-gold text-on-surface/85 shadow-sm"
                          : "bg-surface-low hover:bg-surface-container text-on-surface/65",
                      )}
                    >
                      {method.id === "airtel" && <AirtelMoneyIcon />}
                      {method.id === "mtn" && <MtnMomoIcon />}
                      {method.id === "escrow" && <EscrowGatewayIcon />}
                      <span className="text-[13px] font-medium leading-none whitespace-nowrap">
                        {method.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Contextual Payment Panel */}
              {(selectedPaymentMethod === "airtel" || selectedPaymentMethod === "mtn") && (
                <div className="rounded-2xl bg-surface-low p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <Smartphone className="h-4 w-4 text-gold-ink mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[14px] font-medium text-on-surface/85">
                        {activePaymentMeta.label} number
                      </p>
                      <p className="text-[13px] text-on-surface/60 mt-0.5">
                        {activePaymentMeta.helper}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3.5 rounded-xl bg-surface text-[14px] font-medium text-on-surface/75 shrink-0 min-h-[48px] tabular-nums">
                      +260
                    </div>
                    <Input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      value={resolvedMomoPhone}
                      onChange={(e) => {
                        setMomoPhoneEdited(true);
                        setMomoPhone(e.target.value);
                      }}
                      placeholder={
                        selectedPaymentMethod === "airtel" ? "97 123 4567" : "96 123 4567"
                      }
                      aria-label={`${activePaymentMeta.label} phone number`}
                      className="h-[48px] rounded-xl border-0 bg-surface text-[16px] sm:text-[15px] font-medium text-on-surface/85 tabular-nums focus-visible:ring-2 focus-visible:ring-purple/25"
                    />
                  </div>
                </div>
              )}

              {selectedPaymentMethod === "escrow" && (
                <div className="rounded-2xl bg-purple-subtle/50 p-4 sm:p-5 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <ExternalLink className="h-4 w-4 text-purple/80 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-[14px] font-medium text-on-surface/85">
                        Hosted payment gateway
                      </p>
                      <p className="text-[13px] text-on-surface/65 leading-relaxed">
                        You will be sent to a secure hosted window provided by the gateway to enter
                        your payment details. No card details are entered in this app.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-purple/10 flex items-center gap-2 text-[12px] text-on-surface/60">
                    <ShieldCheck className="h-4 w-4 text-emerald-600/80 shrink-0" />
                    <span>This page waits for confirmation after you complete payment there.</span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-1 space-y-2.5">
                <Button
                  type="submit"
                  disabled={isInitiating}
                  className="w-full min-h-[52px] rounded-2xl bg-gold hover:bg-gold-hover active:scale-[0.99] text-black/85 font-semibold text-[15px] sm:text-[16px] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isInitiating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : selectedPaymentMethod === "escrow" ? (
                    <ExternalLink className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span className="tabular-nums">
                    {isInitiating
                      ? "Preparing gateway..."
                      : selectedPaymentMethod === "escrow"
                        ? `Continue to gateway · K${displayAmount}`
                        : `Pay K${displayAmount}`}
                  </span>
                </Button>

                {paymentSimulationEnabled && (
                  <p className="text-center text-[12px] text-on-surface/55">
                    Test checkout enabled — no real funds are charged.
                  </p>
                )}
              </div>
            </section>
          </form>
      </main>
    </div>
  );
}
