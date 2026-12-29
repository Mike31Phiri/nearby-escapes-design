"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, ShieldCheck, Clock, Loader2, ArrowRight } from "lucide-react";
import { ROUTES } from "@/lib/constants/routes";

interface SuccessStepProps {
  businessName: string;
  onFinish?: () => void;
}

export function SuccessStep({ businessName, onFinish }: SuccessStepProps) {
  const [isNavigating, setIsNavigating] = useState(false);

  const handleDashboardClick = () => {
    setIsNavigating(true);
    if (onFinish) {
      onFinish();
    }
  };

  return (
    <div className="text-center py-6">
      <div className="inline-flex h-16 w-16 rounded-full bg-emerald-100 items-center justify-center mb-5 text-emerald-700">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-gold-ink mb-2 block">
        Application received
      </span>
      <h1 className="text-[26px] sm:text-[32px] font-medium tracking-tight text-on-surface/90 mb-2">
        You&apos;re almost there
      </h1>
      <p className="text-[15px] text-on-surface-variant max-w-md mx-auto leading-relaxed mb-7">
        Thanks, <span className="font-semibold text-on-surface">{businessName}</span>. Your business
        verification documents have been submitted for review.
      </p>

      <div className="max-w-md mx-auto text-left mb-8 rounded-2xl bg-surface-low divide-y divide-outline-variant/60">
        {[
          {
            icon: ShieldCheck,
            text: "Our compliance team verifies your PACRA & ownership documents within 1–3 business days",
          },
          {
            icon: Mail,
            text: "You'll receive an email notification as soon as your host account is approved",
          },
          {
            icon: Clock,
            text: "Once approved, you can immediately begin creating listings across Stays, Escapes, and Transport",
          },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-start gap-3 p-4">
            <Icon className="h-4 w-4 text-gold-ink shrink-0 mt-0.5" />
            <p className="text-[14px] text-on-surface-variant leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center">
        <Link
          href={ROUTES.host.dashboard}
          prefetch={true}
          onClick={handleDashboardClick}
          className="w-full sm:w-auto min-h-[50px] px-8 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm bg-gold text-black/85 hover:bg-gold-hover"
        >
          {isNavigating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Opening dashboard...</span>
            </>
          ) : (
            <>
              <span>Go to host dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Link>
      </div>
    </div>
  );
}
