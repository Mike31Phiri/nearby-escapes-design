"use client";

import Link from "next/link";
import { ShieldCheck, Mail } from "lucide-react";
import { PageShell, PageShellHeader, PageShellContent } from "@/components/layout/PageShell";

const sections = [
  {
    num: "01",
    title: "Information We Collect",
    body: "When you use Nearby Escapes, we collect information you provide directly: your name, email address, phone number, payment preferences, and communication choices. We also automatically collect limited technical data such as browser type, device information, and usage patterns to keep the service reliable.",
  },
  {
    num: "02",
    title: "How We Use Your Information",
    body: "We use your information to process and confirm bookings, facilitate communication between guests and hosts, send transaction updates and receipts, personalize your experience, improve our platform, and comply with legal obligations. We never sell your personal information to third parties.",
  },
  {
    num: "03",
    title: "Information Sharing",
    body: "We share your information with hosts only as necessary to complete your bookings (name, contact details, and booking preferences). Payment details are processed by our secure payment partners and are never shared directly with hosts. We may disclose information if required by law or to protect our rights.",
  },
  {
    num: "04",
    title: "Data Security",
    body: "We implement industry-standard encryption, secure servers, and regular security reviews to protect your personal information. All payment transactions are processed through encrypted gateways. No method of transmission over the Internet is 100% secure, so we continually strengthen our safeguards.",
  },
  {
    num: "05",
    title: "Your Rights",
    body: "You have the right to access, correct, or delete your personal information at any time through your account settings. You may also request a copy of your data or withdraw consent for certain processing activities by contacting our support team.",
  },
  {
    num: "06",
    title: "Contact",
    body: "For privacy-related inquiries, contact us at privacy@nearbyescapes.com or write to: Nearby Escapes, PO Box 12345, Lusaka, Zambia.",
  },
];

export function PrivacyPage() {
  return (
    <PageShell>
      <PageShellContent size="sm">
        <PageShellHeader
          eyebrow="Legal"
          breadcrumbs={[{ label: "Help", href: "/help" }, { label: "Privacy policy" }]}
          title="Privacy policy"
          description="Last updated: May 2025. How Nearby Escapes collects, protects, and uses your data."
        />

        {/* Quick legal navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Link
            href="/legal/terms"
            className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-surface text-on-surface-variant hover:text-on-surface text-[13px] font-semibold shadow-card transition-colors"
          >
            Terms
          </Link>
          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-gold text-black/85 text-[13px] font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy policy
          </span>
          <Link
            href="/legal/cancellation-policy"
            className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-surface text-on-surface-variant hover:text-on-surface text-[13px] font-semibold shadow-card transition-colors"
          >
            Cancellation policy
          </Link>
        </div>

        <div className="bg-surface rounded-3xl shadow-card p-6 sm:p-10 space-y-8">
          {sections.map((section) => (
            <section
              key={section.num}
              className="pb-8 border-b border-outline-variant/60 last:border-b-0 last:pb-0"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold-subtle text-gold-ink text-[12px] font-semibold tabular-nums mt-0.5">
                  {section.num}
                </span>
                <div className="min-w-0">
                  <h2 className="text-[19px] sm:text-[21px] font-medium text-on-surface/90 mb-2 leading-snug">
                    {section.title}
                  </h2>
                  <p className="text-[15px] sm:text-[16px] text-on-surface-variant leading-relaxed">
                    {section.body}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 rounded-3xl bg-purple-deep p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[18px] font-medium text-white">Want to manage your data?</h3>
            <p className="text-[14px] text-white/75 mt-1">
              Contact our privacy team to request, update, or remove your information.
            </p>
          </div>
          <a
            href="mailto:privacy@nearbyescapes.com"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] shrink-0 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Email privacy team
          </a>
        </div>
      </PageShellContent>
    </PageShell>
  );
}
