"use client";

import Link from "next/link";
import {
  ShieldCheck,
  BadgeCheck,
  Users,
  MessageSquare,
  AlertTriangle,
  ChevronLeft,
  Lock,
  Search,
  Star,
  Heart,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const trustPillars = [
  {
    icon: BadgeCheck,
    title: "Verified hosts & listings",
    desc: "Every host undergoes identity verification before their first listing goes live. We review listing details, photos, and accuracy to ensure what you see is what you get.",
    items: [
      "Government ID or passport verification",
      "In-person or video call confirmation for new hosts",
      "Regular listing quality reviews",
      "Misrepresentation penalties for hosts",
    ],
  },
  {
    icon: Lock,
    title: "Secure payments",
    desc: "All transactions are processed securely with Airtel Money, MTN MoMo, and Escrow Gateway protection. Your payment details are encrypted and never shared with hosts.",
    items: [
      "256-bit SSL encryption on all transactions",
      "Payment held safely until check-in via escrow",
      "Airtel Money, MTN MoMo, and card payments accepted",
      "Clear fee breakdown before you confirm",
    ],
  },
  {
    icon: Users,
    title: "Guest protections",
    desc: "We stand behind every booking. If something goes wrong, we'll help make it right — from rebooking assistance to refunds when things can't be resolved.",
    items: [
      "Booking Guarantee — full refund if listing is cancelled by host",
      "24/7 support for urgent issues during your stay",
      "Dispute resolution process for fair outcomes",
      "Secure messaging to keep all communication on record",
    ],
  },
  {
    icon: Heart,
    title: "Host protections",
    desc: "Hosts are covered too. Our platform provides tools and safeguards to ensure a secure hosting experience.",
    items: [
      "Damage claim process for listing incidents",
      "Identity verification of all guests",
      "Secure payment release after check-in",
      "Host guarantee programme for eligible listings",
    ],
  },
];

const guidelines = [
  {
    icon: Star,
    title: "Respectful behaviour",
    desc: "Treat others as you'd like to be treated. Harassment, discrimination, or disruptive behaviour is not tolerated.",
  },
  {
    icon: MessageSquare,
    title: "Honest communication",
    desc: "Be truthful in listings, reviews, and messages. Misrepresentation undermines trust in our community.",
  },
  {
    icon: Search,
    title: "Accuracy matters",
    desc: "Hosts must keep listings accurate and up to date. Guests should provide correct information about their group and plans.",
  },
  {
    icon: ShieldCheck,
    title: "Safety first",
    desc: "Follow safety guidelines provided by hosts. Report any safety concerns immediately through our platform.",
  },
];

const safetyTips = [
  {
    title: "Communicate on-platform",
    desc: "Keep all messages within Nearby Escapes. This ensures we can support you if issues arise.",
  },
  {
    title: "Review listings carefully",
    desc: "Read descriptions, amenities, cancellation policies, and recent reviews before booking.",
  },
  {
    title: "Know what's included",
    desc: "Check what's included in your booking — meals, transport, guides, entrance fees — so there are no surprises.",
  },
  {
    title: "Save emergency contacts",
    desc: "Save your host's contact details and our support number before you travel.",
  },
];

export function SafetyTrustPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      {/* Hero */}
      <section className="relative overflow-hidden bg-purple-deep pt-14 pb-20 md:pt-20 md:pb-24">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1600&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-purple-deep/85 to-purple-deep" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white/75 hover:text-gold transition-colors mb-8 min-h-[44px]"
          >
            <ChevronLeft className="h-4 w-4" />
            Home
          </Link>
          <div className="max-w-3xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-black/85 mb-5">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="text-gold text-[12px] font-semibold uppercase tracking-[0.08em] mb-3">
              Trust &amp; safety
            </p>
            <h1 className="text-[30px] sm:text-[42px] lg:text-[48px] font-medium text-white leading-[1.12] tracking-tight mb-4">
              Your safety is our promise
            </h1>
            <p className="text-white/85 text-[16px] sm:text-[18px] leading-relaxed max-w-xl">
              We work hard to keep Nearby Escapes secure for everyone — guests and hosts alike. From
              verified profiles to secure payments, trust is built into everything we do.
            </p>
          </div>
        </div>
      </section>

      {/* Trust Pillars */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <div className="text-center mb-10 md:mb-12">
          <p className="text-gold-ink text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
            How we keep you safe
          </p>
          <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight">
            Our trust framework
          </h2>
        </div>

        <div className="space-y-5">
          {trustPillars.map(({ icon: Icon, title, desc, items }) => (
            <div
              key={title}
              className="bg-surface rounded-3xl p-6 md:p-8 shadow-card"
            >
              <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-subtle text-gold-ink">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-[20px] text-on-surface/90 mb-1.5">{title}</h3>
                  <p className="text-[15px] sm:text-[16px] text-on-surface-variant leading-relaxed mb-5">
                    {desc}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {items.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-on-surface-variant"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Community Guidelines */}
        <section className="mt-16 md:mt-20">
          <div className="text-center mb-10">
            <p className="text-gold-ink text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
              Together we thrive
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight mb-2">
              Community guidelines
            </h2>
            <p className="text-[15px] sm:text-[16px] text-on-surface-variant max-w-lg mx-auto leading-relaxed">
              A few simple principles that help keep Nearby Escapes welcoming, safe, and fair for
              everyone.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {guidelines.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-surface rounded-3xl p-6 text-center shadow-card"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-subtle text-gold-ink mx-auto mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-medium text-[16px] text-on-surface/90 mb-1.5">{title}</h3>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Tips */}
        <section className="mt-16 md:mt-20">
          <div className="bg-surface rounded-3xl p-6 md:p-10 shadow-card">
            <p className="text-gold-ink text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
              For guests
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight mb-2">
              Stay safe while travelling
            </h2>
            <p className="text-[15px] sm:text-[16px] text-on-surface-variant mb-8 max-w-lg leading-relaxed">
              A few practical tips to help you have a smooth and safe escape.
            </p>
            <div className="grid sm:grid-cols-2 gap-6">
              {safetyTips.map(({ title, desc }) => (
                <div key={title} className="flex gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-black/85 mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-medium text-[16px] text-on-surface/90">{title}</h3>
                    <p className="text-[15px] text-on-surface-variant mt-1 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Report an Issue */}
        <section className="mt-16 md:mt-20 bg-purple-deep rounded-3xl p-8 md:p-12 text-center shadow-card-lg">
          <div className="h-12 w-12 rounded-2xl bg-gold text-black/85 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-[24px] sm:text-[30px] font-medium text-white mb-2">Report a concern</h2>
          <p className="text-white/80 text-[16px] max-w-md mx-auto mb-7 leading-relaxed">
            If you encounter an issue that needs our attention — whether it&apos;s a safety concern,
            a dispute, or a policy violation — our team is ready to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/help"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
            >
              <MessageSquare className="h-4 w-4" /> Contact support
            </Link>
            <a
              href="mailto:safety@nearbyescapes.com"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-[15px] transition-colors"
            >
              <Mail className="h-4 w-4" /> Email safety team
            </a>
          </div>
        </section>

        {/* Contact Strip */}
        <div className="mt-8 rounded-3xl bg-surface shadow-card p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] sm:text-[15px]">
            <div className="flex items-center gap-2.5 text-on-surface-variant">
              <Phone className="h-4 w-4 text-gold-ink shrink-0" />
              <span>
                Emergency support:{" "}
                <a
                  href="tel:+260970000000"
                  className="text-on-surface font-semibold hover:underline tabular-nums"
                >
                  +260 97 000 0000
                </a>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-on-surface-variant">
              <Mail className="h-4 w-4 text-gold-ink shrink-0" />
              <span>
                General inquiries:{" "}
                <a
                  href="mailto:support@nearbyescapes.com"
                  className="text-on-surface font-semibold hover:underline"
                >
                  support@nearbyescapes.com
                </a>
              </span>
            </div>
            <Link
              href="/legal/privacy"
              className="font-semibold text-purple hover:underline inline-flex items-center gap-1 min-h-[44px]"
            >
              Privacy policy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
