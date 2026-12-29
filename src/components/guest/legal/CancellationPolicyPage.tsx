"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  RefreshCw,
  ArrowLeftRight,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { PageShell, PageShellHeader, PageShellContent } from "@/components/layout/PageShell";

const policies = [
  {
    id: "flexible",
    label: "Flexible",
    icon: RefreshCw,
    badgeClass: "bg-emerald-100 text-emerald-800",
    iconClass: "bg-emerald-100 text-emerald-700",
    refund: "Full refund",
    window: "Up to 24 hours before check-in",
    description:
      "Cancel up to 24 hours before check-in for a full refund. If you cancel within 24 hours of check-in, the first night is non-refundable.",
    details: [
      "Full refund if cancelled at least 24 hours before check-in",
      "First night non-refundable if cancelled within 24 hours",
      "No refund if you cancel after check-in",
      "Host may offer a partial refund for extenuating circumstances",
    ],
  },
  {
    id: "moderate",
    label: "Moderate",
    icon: Clock,
    badgeClass: "bg-gold-subtle text-gold-ink",
    iconClass: "bg-gold-subtle text-gold-ink",
    refund: "Full refund",
    window: "Up to 5 days before check-in",
    description:
      "Cancel up to 5 days before check-in for a full refund. If you cancel between 5 days and 24 hours before check-in, the first night is non-refundable.",
    details: [
      "Full refund if cancelled at least 5 days before check-in",
      "First night non-refundable if cancelled 5 days to 24 hours before check-in",
      "No refund if you cancel within 24 hours of check-in",
      "No refund after check-in",
    ],
  },
  {
    id: "strict",
    label: "Strict",
    icon: ShieldCheck,
    badgeClass: "bg-rose-100 text-rose-800",
    iconClass: "bg-rose-100 text-rose-700",
    refund: "50% refund",
    window: "Up to 7 days before check-in",
    description:
      "Cancel up to 7 days before check-in for a 50% refund. No refund if you cancel within 7 days of check-in or after check-in.",
    details: [
      "50% refund if cancelled at least 7 days before check-in",
      "No refund if cancelled within 7 days of check-in",
      "No refund after check-in",
      "Recommended for peak season and exclusive bookings",
    ],
  },
];

const experiencePolicies = [
  {
    scenario: "Host cancels",
    icon: AlertTriangle,
    explanation:
      "If a host cancels a confirmed booking, you will receive a full refund plus a 10% travel credit as compensation. The host's account may be subject to penalties.",
  },
  {
    scenario: "Weather or safety",
    icon: HelpCircle,
    explanation:
      "If a tour or escape is cancelled due to unsafe weather conditions or government restrictions, you'll receive a full refund or the option to reschedule at no extra cost.",
  },
  {
    scenario: "Guest cancellation",
    icon: ArrowLeftRight,
    explanation:
      "Guest cancellations for escapes follow a standard policy: full refund up to 48 hours before the start time, 50% refund up to 24 hours before, and no refund within 24 hours.",
  },
  {
    scenario: "No-show",
    icon: AlertTriangle,
    explanation:
      "If you do not show up for a booked escape without prior notice, no refund will be issued. We recommend contacting the host if you're running late.",
  },
];

const steps = [
  {
    step: 1,
    title: "Go to my trips",
    description: "Navigate to your Trips page and find the booking you'd like to cancel.",
  },
  {
    step: 2,
    title: "Select cancel",
    description:
      "Open the booking details and select Cancel. Review the policy and refund amount shown.",
  },
  {
    step: 3,
    title: "Confirm",
    description:
      "Confirm your cancellation. You'll receive an email and your refund will process within 5–7 business days.",
  },
];

export function CancellationPolicyPage() {
  return (
    <PageShell>
      <PageShellContent size="sm">
        <PageShellHeader
          eyebrow="Legal"
          breadcrumbs={[
            { label: "Help", href: "/help" },
            { label: "Cancellation & refund policy" },
          ]}
          title="Cancellation & refund policy"
          description="Last updated: June 2025. Clear, fair guidelines for every booking."
        />

        {/* Quick legal navigation */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Link
            href="/legal/terms"
            className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-surface text-on-surface-variant hover:text-on-surface text-[13px] font-semibold shadow-card transition-colors"
          >
            Terms
          </Link>
          <Link
            href="/legal/privacy"
            className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-surface text-on-surface-variant hover:text-on-surface text-[13px] font-semibold shadow-card transition-colors"
          >
            Privacy policy
          </Link>
          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-gold text-black/85 text-[13px] font-semibold">
            <RefreshCw className="h-3.5 w-3.5" /> Cancellation policy
          </span>
        </div>

        {/* Intro */}
        <section className="mb-10 bg-surface rounded-3xl shadow-card p-6 sm:p-8">
          <p className="text-on-surface-variant text-[16px] leading-relaxed">
            At Nearby Escapes, we understand that plans can change. Our cancellation policies are
            designed to be fair to both guests and hosts while giving clarity on what to expect.
            Each listing displays its cancellation policy before you book, so you can choose with
            confidence.
          </p>
        </section>

        {/* Accommodation Policies */}
        <section className="mb-12">
          <h2 className="text-[24px] sm:text-[28px] font-medium text-on-surface/90 mb-2 tracking-tight">
            Accommodation policies
          </h2>
          <p className="text-[15px] sm:text-[16px] text-on-surface-variant mb-6 leading-relaxed">
            Hosts choose from three standard cancellation policies for their property. The policy is
            clearly shown on each listing page before you book.
          </p>
          <div className="space-y-4">
            {policies.map((policy) => {
              const Icon = policy.icon;
              return (
                <div
                  key={policy.id}
                  className="rounded-3xl bg-surface shadow-card p-6"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${policy.iconClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-medium text-[20px] text-on-surface/90">{policy.label}</h3>
                        <span
                          className={`text-[12px] font-semibold px-3 py-1 rounded-full ${policy.badgeClass}`}
                        >
                          {policy.refund}
                        </span>
                      </div>
                      <p className="text-[14px] text-on-surface-variant mt-1">
                        Cancel {policy.window}
                      </p>
                    </div>
                  </div>
                  <p className="text-[15px] text-on-surface-variant leading-relaxed mb-4">
                    {policy.description}
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-outline-variant/60">
                    {policy.details.map((detail, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-on-surface-variant"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Escape & Tour Policies */}
        <section className="mb-12">
          <h2 className="text-[24px] sm:text-[28px] font-medium text-on-surface/90 mb-2 tracking-tight">
            Escape &amp; tour policies
          </h2>
          <p className="text-[15px] sm:text-[16px] text-on-surface-variant mb-6 leading-relaxed">
            For booked escapes, tours, and activities, the following terms apply:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiencePolicies.map(({ scenario, icon: Icon, explanation }) => (
              <div key={scenario} className="rounded-3xl bg-surface p-6 shadow-card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-subtle text-gold-ink shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-medium text-[18px] text-on-surface/90">{scenario}</h3>
                </div>
                <p className="text-[15px] text-on-surface-variant leading-relaxed">{explanation}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Transport Policies */}
        <section className="mb-12">
          <h2 className="text-[24px] sm:text-[28px] font-medium text-on-surface/90 mb-2 tracking-tight">
            Transport policies
          </h2>
          <p className="text-[15px] sm:text-[16px] text-on-surface-variant mb-4 leading-relaxed">
            For bus, shuttle, and transfer bookings, general operator guidelines are:
          </p>
          <div className="rounded-3xl bg-surface p-6 shadow-card">
            <ul className="space-y-3.5 text-[15px] text-on-surface-variant">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-on-surface">100% refund</strong> if cancelled at least 24
                  hours before departure
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-gold-ink mt-0.5 shrink-0" />
                <span>
                  <strong className="text-on-surface">50% refund</strong> if cancelled between 24
                  hours and 2 hours before departure
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-on-surface">No refund</strong> within 2 hours of departure
                  or for no-shows
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* How to Cancel */}
        <section className="mb-12">
          <h2 className="text-[24px] sm:text-[28px] font-medium text-on-surface/90 mb-2 tracking-tight">
            How to cancel a booking
          </h2>
          <p className="text-[15px] sm:text-[16px] text-on-surface-variant mb-6 leading-relaxed">
            Cancelling a booking is quick and can be done directly from your account:
          </p>
          <div className="space-y-3">
            {steps.map(({ step, title, description }) => (
              <div key={step} className="flex gap-4 p-5 rounded-3xl bg-surface shadow-card">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-black/85 font-semibold text-[14px] tabular-nums">
                  {step}
                </div>
                <div>
                  <h3 className="font-medium text-[17px] text-on-surface/90">{title}</h3>
                  <p className="text-[15px] text-on-surface-variant mt-1 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Exceptions */}
        <section className="mb-8 bg-surface rounded-3xl shadow-card p-6 sm:p-8">
          <h2 className="text-[22px] sm:text-[24px] font-medium text-on-surface/90 mb-2 tracking-tight">
            Exceptions &amp; extenuating circumstances
          </h2>
          <p className="text-[15px] sm:text-[16px] text-on-surface-variant leading-relaxed">
            In certain situations beyond anyone&apos;s control, our Extenuating Circumstances policy
            may apply — including serious illness or injury, travel restrictions, natural disasters,
            or government-mandated closures. Contact our support team with supporting documentation
            and we&apos;ll review your case within 48 hours.
          </p>
        </section>

        {/* Footer CTA */}
        <div className="rounded-3xl bg-purple-deep p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[18px] font-medium text-white">Have questions about a refund?</h3>
            <p className="text-[14px] text-white/75 mt-1">
              Visit our Help Center or reach out directly to our team.
            </p>
          </div>
          <Link
            href="/help"
            className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] shrink-0 transition-colors"
          >
            Visit help center
          </Link>
        </div>
      </PageShellContent>
    </PageShell>
  );
}
