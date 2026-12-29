"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  AlertCircle,
  Lock,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AirtelMoneyIcon,
  MtnMomoIcon,
  EscrowGatewayIcon,
} from "@/components/shared/PaymentMethodIcons";
import { useBookingStore } from "@/store/bookingStore";
import { createPaymentToken, verifyPayment } from "@/lib/dpo";

type PaymentPhase = "redirecting" | "verifying" | "failed" | "confirmed";
type MethodId = "airtel" | "mtn" | "escrow";

const GATEWAY_EVENT_KEY = "ne-gateway-callback";

const METHOD_META: Record<
  MethodId,
  {
    name: string;
    failReason: string;
  }
> = {
  airtel: {
    name: "Airtel Money",
    failReason: "Payment failed. No money was deducted.",
  },
  mtn: {
    name: "MTN MoMo",
    failReason: "Payment failed. No money was deducted.",
  },
  escrow: {
    name: "Escrow Gateway",
    failReason: "Payment failed. No charge was made.",
  },
};

export function PaymentProcessingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getBookingByRef, confirmBooking } = useBookingStore();

  const ref = searchParams.get("ref") || "";
  const rawMethod = (searchParams.get("method") || "airtel").toLowerCase();
  const method: MethodId =
    rawMethod === "mtn" || rawMethod === "escrow" ? rawMethod : "airtel";
  const amountParam = Number(searchParams.get("amount") || "0");
  const account = searchParams.get("account") || "";
  const backCheckout = searchParams.get("returnTo") || "";
  const isHostedWindowGateway = method === "escrow";

  // Callback query params when returning from hosted gateway (DPO / Escrow)
  const isCallback = searchParams.get("verify") === "1";
  const callbackStatus = (searchParams.get("status") || "").toLowerCase();
  const callbackTokenParam = searchParams.get("token") || "";

  const booking = useMemo(() => (ref ? getBookingByRef(ref) : undefined), [ref, getBookingByRef]);
  const numericAmount = amountParam > 0 ? amountParam : booking?.amount || 0;
  const displayAmount = useMemo(() => numericAmount.toLocaleString(), [numericAmount]);

  const meta = METHOD_META[method];

  const initialPhase: PaymentPhase = isCallback
    ? callbackStatus === "failed" || callbackStatus === "cancelled"
      ? "failed"
      : "verifying"
    : "redirecting";

  const [phase, setPhase] = useState<PaymentPhase>(initialPhase);
  const [resolvedToken, setResolvedToken] = useState<string>(callbackTokenParam);
  const [gatewayUrl, setGatewayUrl] = useState<string>("");
  const [attempt, setAttempt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(isHostedWindowGateway ? 300 : 90);
  const [failMessage, setFailMessage] = useState(
    callbackStatus === "cancelled"
      ? "Payment cancelled. No charge was made."
      : meta.failReason,
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initiatedAttemptRef = useRef<number>(-1);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleGatewayCallback = useCallback(
    (status: string, token?: string) => {
      clearTimer();
      const normalized = status.toLowerCase();
      if (token) setResolvedToken(token);
      if (normalized === "cancelled") {
        setFailMessage("Payment cancelled. No charge was made.");
        setPhase("failed");
        return;
      }
      if (normalized === "failed") {
        setFailMessage(meta.failReason);
        setPhase("failed");
        return;
      }
      setPhase("verifying");
    },
    [clearTimer, meta.failReason],
  );

  // Listen for callback from the hosted gateway window (postMessage + cross-tab storage event)
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (typeof window === "undefined") return;
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; ref?: string; token?: string; status?: string }
        | undefined;
      if (!data?.type) return;
      if (data.ref && ref && data.ref !== ref) return;

      if (data.type === "DPO_PAYMENT_SUCCESS") {
        handleGatewayCallback("success", data.token);
      } else if (data.type === "DPO_PAYMENT_FAILED") {
        handleGatewayCallback(data.status || "failed", data.token);
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== GATEWAY_EVENT_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as {
          ref?: string;
          token?: string;
          status?: string;
        };
        if (parsed.ref && ref && parsed.ref !== ref) return;
        handleGatewayCallback(parsed.status || "failed", parsed.token);
      } catch {
        // Ignore malformed storage payload
      }
    };

    window.addEventListener("message", onMessage);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("storage", onStorage);
    };
  }, [ref, handleGatewayCallback]);

  // Sync phase when query params transition from waiting -> callback verification
  useEffect(() => {
    if (isCallback) {
      if (callbackTokenParam) setResolvedToken(callbackTokenParam);
      if (callbackStatus === "failed" || callbackStatus === "cancelled") {
        setFailMessage(
          callbackStatus === "cancelled"
            ? "Payment cancelled. No charge was made."
            : meta.failReason,
        );
        setPhase("failed");
      } else {
        setPhase("verifying");
      }
    }
  }, [isCallback, callbackStatus, callbackTokenParam, meta.failReason]);

  // Background countdown timer while waiting or verifying
  useEffect(() => {
    if (phase !== "redirecting" && phase !== "verifying") return;
    if (secondsLeft <= 0) {
      setFailMessage(meta.failReason);
      setPhase("failed");
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, secondsLeft, meta.failReason]);

  // Phase 1: Request hosted gateway URL from backend
  useEffect(() => {
    if (phase !== "redirecting") return;
    if (initiatedAttemptRef.current === attempt) return;
    initiatedAttemptRef.current = attempt;

    let cancelled = false;
    setGatewayUrl("");

    async function startGatewaySession() {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000";

      // Gateway returns back to our processing page for system verification first
      const returnParams = new URLSearchParams({
        ref,
        method,
        amount: String(numericAmount),
        verify: "1",
      });
      if (account) returnParams.set("account", account);
      if (backCheckout) returnParams.set("returnTo", backCheckout);

      const callbackUrl = `${origin}/checkout/processing?${returnParams.toString()}`;

      const result = await createPaymentToken({
        bookingRef: ref || "NE-PENDING",
        amount: numericAmount,
        currency: "ZMW",
        customer: {
          name: booking?.customerName || "Guest",
          phone: booking?.customerPhone || account || "+260970000000",
          email: booking?.customerEmail,
        },
        listing: {
          id: booking?.listingId || "listing",
          name: booking?.listingName || "Nearby Escapes Booking",
          type: booking?.type || "stay",
        },
        details: {
          checkIn: booking?.details.checkIn,
          checkOut: booking?.details.checkOut,
          date: booking?.details.date,
          guests: booking?.details.guests || 1,
        },
        callbackUrl,
      });

      if (cancelled) return;

      if (!result.success || !result.paymentUrl) {
        setFailMessage(result.message || meta.failReason);
        setPhase("failed");
        return;
      }

      if (result.transToken) {
        setResolvedToken(result.transToken);
      }

      let finalUrl = result.paymentUrl;
      if (finalUrl.startsWith("/checkout/dpo-paypage")) {
        const u = new URL(finalUrl, origin);
        u.searchParams.set("method", method);
        if (account) u.searchParams.set("account", account);
        if (backCheckout) u.searchParams.set("returnTo", backCheckout);
        finalUrl = `${u.pathname}${u.search}`;
      }

      setGatewayUrl(finalUrl);

      // For hosted gateway payments, keep this waiting window open and let the user
      // open the backend-provided link in a new window (target="_blank") where they enter details.
      if (!isHostedWindowGateway) {
        timerRef.current = setTimeout(() => {
          if (!cancelled) {
            if (/^https?:\/\//i.test(finalUrl)) {
              window.location.href = finalUrl;
            } else {
              router.push(finalUrl);
            }
          }
        }, 900);
      }
    }

    void startGatewaySession();

    return () => {
      cancelled = true;
      clearTimer();
    };
  }, [
    phase,
    attempt,
    ref,
    method,
    numericAmount,
    account,
    backCheckout,
    booking,
    isHostedWindowGateway,
    meta.failReason,
    router,
    clearTimer,
  ]);

  // Phase 2: Callback received from hosted gateway -> verify strictly through our system before confirming
  useEffect(() => {
    if (phase !== "verifying") return;

    let cancelled = false;
    const tokenToVerify = resolvedToken || callbackTokenParam || `TOKEN-${ref}`;

    async function verifyGatewayCallback() {
      const verification = await verifyPayment(tokenToVerify);
      if (cancelled) return;

      if (!verification.success || verification.status !== "paid") {
        setFailMessage(meta.failReason);
        setPhase("failed");
        return;
      }

      if (ref) {
        confirmBooking(ref);
      }

      timerRef.current = setTimeout(() => {
        if (cancelled) return;
        setPhase("confirmed");
        timerRef.current = setTimeout(() => {
          const confirmUrl = `/checkout/confirmation?ref=${encodeURIComponent(ref)}&status=success${
            tokenToVerify ? `&token=${encodeURIComponent(tokenToVerify)}` : ""
          }`;
          router.replace(confirmUrl);
        }, 850);
      }, 800);
    }

    void verifyGatewayCallback();

    return () => {
      cancelled = true;
      clearTimer();
    };
  }, [
    phase,
    resolvedToken,
    callbackTokenParam,
    ref,
    confirmBooking,
    router,
    meta.failReason,
    clearTimer,
  ]);

  const handleRetry = () => {
    clearTimer();
    setFailMessage(meta.failReason);
    setSecondsLeft(isHostedWindowGateway ? 300 : 90);
    setPhase("redirecting");
    setAttempt((a) => a + 1);
  };

  const handleCancelPayment = () => {
    clearTimer();
    setFailMessage("Payment cancelled. No charge was made.");
    setPhase("failed");
  };

  const handleChangeMethod = () => {
    if (backCheckout) {
      router.push(backCheckout);
      return;
    }
    router.back();
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <header className="bg-surface/90 backdrop-blur-md border-b border-outline-variant/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[14px] font-medium text-on-surface/75">
            <Lock className="h-4 w-4 text-emerald-600/80" />
            <span>Secure payment</span>
          </div>
          {ref && (
            <span className="text-[12px] sm:text-[13px] font-normal text-on-surface/60 tabular-nums">
              Ref {ref}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-[400px] bg-surface rounded-3xl shadow-card p-7 sm:p-9 text-center">
          {/* Branded Spinner / Status Icon */}
          <div className="flex justify-center mb-6">
            {(phase === "redirecting" || phase === "verifying") && (
              <div className="relative flex items-center justify-center h-24 w-24">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-gold/25 animate-ping"
                  style={{ animationDuration: "2s" }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border-2 border-transparent border-t-gold border-r-purple/75 animate-spin"
                  style={{ animationDuration: "1.4s" }}
                />
                <div className="relative z-10 flex items-center justify-center">
                  {method === "airtel" && <AirtelMoneyIcon className="h-14 w-14 rounded-2xl" />}
                  {method === "mtn" && <MtnMomoIcon className="h-14 w-14 rounded-2xl" />}
                  {method === "escrow" && (
                    <EscrowGatewayIcon className="h-14 w-14 rounded-2xl" />
                  )}
                </div>
              </div>
            )}

            {phase === "failed" && (
              <div className="h-20 w-20 rounded-full bg-rose-100/80 flex items-center justify-center">
                <AlertCircle className="h-10 w-10 text-rose-600/85" />
              </div>
            )}

            {phase === "confirmed" && (
              <div className="h-20 w-20 rounded-full bg-emerald-100/80 flex items-center justify-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-700/85" />
              </div>
            )}
          </div>

          {/* WAITING: OPEN HOSTED GATEWAY WINDOW OR VERIFY BACKEND CONFIRMATION */}
          {(phase === "redirecting" || phase === "verifying") && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-on-surface/85 leading-tight">
                  Waiting for confirmation
                </h1>
                <p className="text-[14px] font-normal text-on-surface/60 tabular-nums">
                  {meta.name} · K{displayAmount}
                </p>
              </div>

              {phase === "redirecting" && gatewayUrl && (
                <a
                  href={gatewayUrl}
                  target={isHostedWindowGateway ? "_blank" : undefined}
                  rel={isHostedWindowGateway ? "noopener noreferrer" : undefined}
                  className="w-full min-h-[48px] px-5 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{isHostedWindowGateway ? "Open gateway window" : "Continue to gateway"}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}

              <button
                type="button"
                onClick={handleCancelPayment}
                className="text-[13px] font-medium text-on-surface/60 hover:text-on-surface/85 transition-colors cursor-pointer min-h-[44px] px-4"
              >
                Cancel
              </button>
            </div>
          )}

          {/* FAILED / CANCELLED */}
          {phase === "failed" && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-on-surface/85 leading-tight">
                  {callbackStatus === "cancelled" || failMessage.toLowerCase().includes("cancelled")
                    ? "Payment cancelled"
                    : "Payment failed"}
                </h1>
                <p className="text-[14px] font-normal text-on-surface/65">{failMessage}</p>
              </div>

              <div className="space-y-2.5 pt-1">
                <Button
                  type="button"
                  onClick={handleRetry}
                  className="w-full min-h-[48px] rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry payment
                </Button>

                <button
                  type="button"
                  onClick={handleChangeMethod}
                  className="w-full min-h-[44px] rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface/75 font-medium text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Change method
                </button>
              </div>
            </div>
          )}

          {/* CONFIRMED */}
          {phase === "confirmed" && (
            <div className="space-y-4">
              <h1 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-on-surface/85 leading-tight">
                Payment confirmed
              </h1>
              <Link
                href={`/checkout/confirmation?ref=${encodeURIComponent(ref)}&status=success${
                  resolvedToken ? `&token=${encodeURIComponent(resolvedToken)}` : ""
                }`}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px]"
              >
                View confirmation <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
