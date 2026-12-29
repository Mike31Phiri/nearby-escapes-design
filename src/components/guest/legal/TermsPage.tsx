"use client";

import Link from "next/link";
import { Mail, FileText } from "lucide-react";
import { PageShell, PageShellHeader, PageShellContent } from "@/components/layout/PageShell";

const sections = [
  {
    num: "01",
    title: "Acceptance of Terms",
    body: "By accessing or using Nearby Escapes, you agree to be bound by these Terms of Service. If you do not agree, please do not use our platform. We reserve the right to update these terms at any time; continued use constitutes acceptance of changes.",
  },
  {
    num: "02",
    title: "User Responsibilities",
    body: "You agree to provide accurate information when creating an account and making bookings. You are responsible for maintaining the confidentiality of your account credentials. You may not use the platform for any unlawful purpose or in violation of any applicable laws or regulations.",
  },
  {
    num: "03",
    title: "Bookings & Payments",
    body: "All bookings are subject to availability and host confirmation. Prices are displayed in Zambian Kwacha (K) and include applicable taxes unless otherwise stated. Cancellation policies vary by host and are displayed before booking. We process payments securely via Airtel Money, MTN MoMo, and Escrow Gateway.",
  },
  {
    num: "04",
    title: "Host Obligations",
    body: "Hosts agree to maintain accurate listings, honor confirmed bookings, respond promptly to guest inquiries, and provide services as described. Failure to meet these obligations may result in account suspension or removal from the platform.",
  },
  {
    num: "05",
    title: "Limitation of Liability",
    body: "Nearby Escapes acts as a marketplace connecting guests and hosts. We are not responsible for the actual condition of listings, the conduct of guests or hosts, or any damages arising from bookings made through our platform. Our liability is limited to the maximum extent permitted by law.",
  },
  {
    num: "06",
    title: "Contact",
    body: "For questions about these terms, reach out to our legal team at legal@nearbyescapes.com.",
  },
];

export function TermsPage() {
  return (
    <PageShell>
      <PageShellContent size="sm">
        <PageShellHeader
          eyebrow="Legal"
          breadcrumbs={[{ label: "Help", href: "/help" }, { label: "Terms of service" }]}
          title="Terms of service"
          description="Last updated: May 2025. Please read these terms carefully before using Nearby Escapes."
        />

        {/* Quick legal navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-gold text-black/85 text-[13px] font-semibold">
            <FileText className="h-3.5 w-3.5" /> Terms
          </span>
          <Link
            href="/legal/privacy"
            className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-surface text-on-surface-variant hover:text-on-surface text-[13px] font-semibold shadow-card transition-colors"
          >
            Privacy policy
          </Link>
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
            <h3 className="text-[18px] font-medium text-white">Questions about these terms?</h3>
            <p className="text-[14px] text-white/75 mt-1">
              Our team is happy to clarify any part of our agreement.
            </p>
          </div>
          <a
            href="mailto:legal@nearbyescapes.com"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[14px] shrink-0 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Contact legal
          </a>
        </div>
      </PageShellContent>
    </PageShell>
  );
}
