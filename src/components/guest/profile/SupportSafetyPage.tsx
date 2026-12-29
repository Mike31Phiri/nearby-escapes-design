"use client";

import Link from "next/link";
import { MessageCircle, PhoneCall, HelpCircle, ShieldCheck, AlertTriangle, Mail } from "lucide-react";
import { ProfileSubpageHeader } from "./ProfileSubpageHeader";

export function SupportSafetyPage() {
  return (
    <div className="min-h-screen bg-surface-low font-sans pb-16">
      <ProfileSubpageHeader title="Support & safety" />

      <main className="max-w-2xl mx-auto w-full px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Immediate Assistance */}
        <div>
          <h2 className="text-[12px] font-medium uppercase tracking-[0.08em] text-gold-ink mb-3 px-1">
            Need immediate assistance?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <a
              href="https://wa.me/260971234567?text=Hello%20Nearby%20Escapes%20Support"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-surface rounded-2xl shadow-card p-5 flex items-center gap-3.5 hover:shadow-card-hover transition-shadow min-h-[76px]"
            >
              <div className="text-emerald-700 bg-emerald-100 p-3 rounded-xl shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-on-surface">WhatsApp support</p>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  Available 24/7 for urgent help
                </p>
              </div>
            </a>

            <a
              href="tel:+260211123456"
              className="bg-surface rounded-2xl shadow-card p-5 flex items-center gap-3.5 hover:shadow-card-hover transition-shadow min-h-[76px]"
            >
              <div className="text-rose-700 bg-rose-100 p-3 rounded-xl shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-on-surface">Emergency line</p>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  Direct safety &amp; security dispatch
                </p>
              </div>
            </a>
          </div>
        </div>

        {/* Safety Assurances */}
        <div className="bg-surface rounded-3xl p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2.5 text-on-surface font-semibold text-[17px]">
            <div className="h-9 w-9 rounded-xl bg-gold-subtle text-gold-ink flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span>Community safety standards</span>
          </div>

          <div className="space-y-3 text-[14px] text-on-surface-variant leading-relaxed">
            <div className="p-4 bg-surface-low rounded-2xl">
              <p className="font-semibold text-on-surface mb-1">Host &amp; guide verification</p>
              <p>
                Every host on Nearby Escapes verifies their national identity (NRC or passport) and
                accommodation license before publishing listings.
              </p>
            </div>

            <div className="p-4 bg-surface-low rounded-2xl">
              <p className="font-semibold text-on-surface mb-1">
                Secure escrow &amp; local currency
              </p>
              <p>
                Payments in Zambian Kwacha (ZMW) are held safely until check-in is complete and
                verified.
              </p>
            </div>
          </div>
        </div>

        {/* Report an Issue */}
        <div className="bg-purple-deep rounded-3xl p-6 shadow-card">
          <div className="flex items-center gap-2.5 mb-2 text-white">
            <AlertTriangle className="w-5 h-5 text-gold shrink-0" />
            <h3 className="text-[17px] font-medium">Report an issue or incident</h3>
          </div>
          <p className="text-[14px] text-white/80 mb-5 leading-relaxed">
            If an escape or stay did not match what was advertised, or if you faced a safety
            concern, our guest relations team is ready to step in.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:support@nearbyescapes.com?subject=Incident%20Report%20-%20Nearby%20Escapes"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-hover text-black/85 px-5 min-h-[46px] rounded-2xl text-[14px] font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Submit incident report</span>
            </a>
            <Link
              href="/help"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white px-5 min-h-[46px] rounded-2xl text-[14px] font-semibold transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Visit help center</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
