"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Lock,
  ShieldCheck,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import {
  AirtelMoneyIcon,
  MtnMomoIcon,
  EscrowGatewayIcon,
} from "@/components/shared/PaymentMethodIcons";

type GatewayMethod = "airtel" | "mtn" | "escrow";

const GATEWAY_EVENT_KEY = "ne-gateway-callback";

function DPOPayPageContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "DEMO-TOKEN-123";
  const ref = searchParams.get("ref") || "NE-2026-DEMO";
  const amount = searchParams.get("amount") || "750";
  const currency = searchParams.get("currency") || "ZMW";
  const rawMethod = (searchParams.get("method") || "escrow").toLowerCase();
  const initialMethod: GatewayMethod =
    rawMethod === "airtel" || rawMethod === "mtn" ? rawMethod : "escrow";
  const account = searchParams.get("account") || "";
  const returnTo = searchParams.get("returnTo") || "";

  // Always return through our processing verification route (never straight to confirmation)
  const buildCallbackUrl = (status: "success" | "failed" | "cancelled") => {
    const rawCallback = searchParams.get("callback");
    if (rawCallback) {
      try {
        const u = new URL(rawCallback, window.location.origin);
        u.searchParams.set("status", status);
        u.searchParams.set("token", token);
        u.searchParams.set("verify", "1");
        return u.toString();
      } catch {
        // Fallback below
      }
    }
    const p = new URLSearchParams({
      ref,
      method: selectedMethod,
      amount,
      verify: "1",
      status,
      token,
    });
    if (account) p.set("account", account);
    if (returnTo) p.set("returnTo", returnTo);
    return `/checkout/processing?${p.toString()}`;
  };

  const [selectedMethod, setSelectedMethod] = useState<GatewayMethod>(initialMethod);
  const [processing, setProcessing] = useState(false);
  const [outcome, setOutcome] = useState<"idle" | "approved" | "declined" | "sent">("idle");
  const [returnHref, setReturnHref] = useState("");
  const [formError, setFormError] = useState("");

  // Hosted-gateway payment details (never sent back to or stored by the main app)
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [momoNumber, setMomoNumber] = useState(
    account.startsWith("+260") ? account.replace(/^\+260\s*/, "") : account || "97 123 4567",
  );

  const isEscrow = selectedMethod === "escrow";
  const gatewayTitle = isEscrow ? "Escrow Gateway" : "DPO PayPage";
  const gatewaySubtitle = isEscrow
    ? "Nearby Escapes Protected Escrow"
    : "Direct Pay Online · Zambia";

  const notifyAndReturn = (status: "success" | "failed" | "cancelled") => {
    const target = buildCallbackUrl(status);
    setReturnHref(target);

    const payload = {
      type: status === "success" ? "DPO_PAYMENT_SUCCESS" : "DPO_PAYMENT_FAILED",
      token,
      ref,
      amount,
      currency,
      status,
    };

    try {
      localStorage.setItem(
        GATEWAY_EVENT_KEY,
        JSON.stringify({ ref, token, status, ts: Date.now() }),
      );
    } catch {
      // Ignore storage access errors
    }

    let notifiedOpener = false;
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(payload, window.location.origin);
        notifiedOpener = true;
      }
    } catch {
      // Ignore cross-window messaging errors
    }

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, window.location.origin);
      }
    } catch {
      // Ignore cross-frame messaging issues
    }

    if (notifiedOpener) {
      setOutcome("sent");
      return;
    }

    if (window.top && window.top !== window) {
      window.top.location.href = target;
    } else {
      window.location.href = target;
    }
  };

  const handleApprove = () => {
    setFormError("");
    if (isEscrow) {
      const digits = cardNumber.replace(/\D/g, "");
      const cvvDigits = cardCvv.replace(/\D/g, "");
      if (cardName.trim().length < 2) {
        setFormError("Enter the cardholder name.");
        return;
      }
      if (digits.length < 13 || digits.length > 19) {
        setFormError("Enter a valid card number.");
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        setFormError("Enter a valid expiry (MM/YY).");
        return;
      }
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        setFormError("Enter a valid 3 or 4 digit CVV.");
        return;
      }
    }

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setOutcome("approved");
      setTimeout(() => notifyAndReturn("success"), 900);
    }, 1200);
  };

  const handleDecline = () => {
    setFormError("");
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setOutcome("declined");
      setTimeout(() => notifyAndReturn("failed"), 900);
    }, 700);
  };

  const handleCancel = () => {
    notifyAndReturn("cancelled");
  };

  return (
    <div className="min-h-screen bg-surface-low flex flex-col justify-between font-sans text-on-surface p-4 sm:p-6">
      <div className="max-w-md mx-auto w-full my-auto bg-surface rounded-3xl shadow-card-lg overflow-hidden">
        {/* Hosted Gateway Header */}
        <div className="bg-purple-deep text-white p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0">
              {selectedMethod === "airtel" && <AirtelMoneyIcon className="h-10 w-10 rounded-xl" />}
              {selectedMethod === "mtn" && <MtnMomoIcon className="h-10 w-10 rounded-xl" />}
              {selectedMethod === "escrow" && (
                <EscrowGatewayIcon className="h-10 w-10 rounded-xl" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-gold flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" />
                <span>{gatewayTitle}</span>
              </div>
              <div className="text-[14px] font-bold text-white truncate">{gatewaySubtitle}</div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[12px] text-white/65">Total due</div>
            <div className="text-[18px] font-semibold text-white/90 tabular-nums">
              {currency} {Number(amount).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Transaction Reference strip */}
        <div className="bg-surface-low px-5 py-3 flex items-center justify-between text-[13px] text-on-surface/65">
          <span>Booking reference</span>
          <span className="font-mono font-semibold text-on-surface/80">{ref}</span>
        </div>

        {outcome === "sent" ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100/80 text-emerald-700/85 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-[22px] font-medium text-on-surface/85">Sent for verification</h1>
            <p className="text-[14px] text-on-surface/65 max-w-xs mx-auto leading-relaxed">
              Your result was sent back to Nearby Escapes. You can close this window or continue
              below.
            </p>
            {returnHref && (
              <a
                href={returnHref}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px]"
              >
                Return to booking
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        ) : outcome === "approved" ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100/80 text-emerald-700/85 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-[22px] font-medium text-on-surface/85">Authorized at gateway</h1>
            <p className="text-[14px] text-on-surface/65 max-w-xs mx-auto leading-relaxed">
              Returning you to Nearby Escapes to verify your transaction and issue your receipt.
            </p>
            <div className="flex items-center justify-center gap-2 text-[13px] text-purple/80 font-medium pt-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Returning for verification...</span>
            </div>
          </div>
        ) : outcome === "declined" ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-rose-100/80 text-rose-600/85 mx-auto flex items-center justify-center">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h1 className="text-[22px] font-medium text-on-surface/85">Authorization declined</h1>
            <p className="text-[14px] text-on-surface/65 max-w-xs mx-auto leading-relaxed">
              Returning you to Nearby Escapes so you can retry or choose another payment method.
            </p>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-5">
            {/* Hosted method display / switcher */}
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-on-surface/60">Payment channel</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "airtel" as const, name: "Airtel", Icon: AirtelMoneyIcon },
                  { id: "mtn" as const, name: "MTN", Icon: MtnMomoIcon },
                  { id: "escrow" as const, name: "Escrow", Icon: EscrowGatewayIcon },
                ].map(({ id, name, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedMethod(id);
                      setFormError("");
                    }}
                    className={`py-2.5 px-2 rounded-2xl text-[12px] font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      selectedMethod === id
                        ? "bg-gold-subtle text-on-surface/85 ring-2 ring-gold"
                        : "bg-surface-low text-on-surface/60 hover:bg-surface-container"
                    }`}
                  >
                    <Icon className="h-8 w-8 rounded-lg" />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedMethod === "escrow" ? (
              <div className="rounded-2xl bg-surface-low p-4 space-y-3.5">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-on-surface/85">
                  <CreditCard className="h-4 w-4 text-purple/80" />
                  <span>Enter card details here</span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="gw-card-name"
                      className="text-[12px] font-medium text-on-surface/65"
                    >
                      Cardholder name
                    </label>
                    <input
                      id="gw-card-name"
                      type="text"
                      autoComplete="cc-name"
                      placeholder="Full name on card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-surface text-[15px] text-on-surface/85 focus:outline-none focus:ring-2 focus:ring-gold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="gw-card-number"
                      className="text-[12px] font-medium text-on-surface/65"
                    >
                      Card number
                    </label>
                    <input
                      id="gw-card-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      maxLength={23}
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
                        setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
                      }}
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-surface text-[15px] text-on-surface/85 tabular-nums tracking-wide focus:outline-none focus:ring-2 focus:ring-gold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="gw-card-expiry"
                        className="text-[12px] font-medium text-on-surface/65"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="gw-card-expiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        maxLength={5}
                        placeholder="08/28"
                        value={cardExpiry}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                          setCardExpiry(
                            digits.length >= 3
                              ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                              : digits,
                          );
                        }}
                        className="w-full min-h-[46px] px-3.5 rounded-xl bg-surface text-[15px] text-on-surface/85 tabular-nums focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="gw-card-cvv"
                        className="text-[12px] font-medium text-on-surface/65"
                      >
                        CVV
                      </label>
                      <input
                        id="gw-card-cvv"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={4}
                        placeholder="123"
                        value={cardCvv}
                        onChange={(e) =>
                          setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                        }
                        className="w-full min-h-[46px] px-3.5 rounded-xl bg-surface text-[15px] text-on-surface/85 tabular-nums focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <p className="text-[12px] font-medium text-rose-600">{formError}</p>
                )}

                <p className="text-[12px] text-on-surface/55 leading-relaxed">
                  Entered on the hosted gateway only — never stored or sent back to Nearby Escapes.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-on-surface/75 flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-purple/80" />
                  <span>
                    {selectedMethod === "airtel" ? "Airtel Money" : "MTN MoMo"} wallet number
                  </span>
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3.5 rounded-xl bg-surface-low text-[14px] font-medium text-on-surface/75 min-h-[46px]">
                    +260
                  </div>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={momoNumber}
                    onChange={(e) => setMomoNumber(e.target.value)}
                    className="flex-1 min-h-[46px] px-3.5 rounded-xl bg-surface-low text-[15px] font-normal text-on-surface/85 focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </div>
                <p className="text-[12px] text-on-surface/60 leading-relaxed">
                  Approve the prompt below to simulate your mobile money PIN confirmation.
                </p>
              </div>
            )}

            {/* Gateway Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={processing}
                onClick={handleApprove}
                className="w-full min-h-[50px] rounded-2xl bg-gold hover:bg-gold-hover active:scale-[0.99] text-black/85 font-semibold text-[15px] flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-70"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Authorizing with {gatewayTitle}...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>
                      Authorize {currency} {Number(amount).toLocaleString()}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleCancel}
                  className="min-h-[44px] rounded-xl bg-surface-low hover:bg-surface-container text-on-surface/75 text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleDecline}
                  className="min-h-[44px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  Simulate decline
                </button>
              </div>
            </div>

            {/* Security footer */}
            <div className="pt-1 text-center text-[12px] text-on-surface/55 flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600/80 shrink-0" />
              <span>Hosted checkout · Verified callback return</span>
            </div>
          </div>
        )}
      </div>

      <div className="text-center text-[12px] text-on-surface/55 mt-6">
        Confirmation is issued by Nearby Escapes only after gateway verification succeeds.
      </div>
    </div>
  );
}

export default function DPOPayPageRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-low text-[14px] text-on-surface/60">
          Loading secure payment gateway...
        </div>
      }
    >
      <DPOPayPageContent />
    </Suspense>
  );
}
