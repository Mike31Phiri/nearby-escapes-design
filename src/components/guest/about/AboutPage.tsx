"use client";

import Link from "next/link";
import { Heart, Users, Trees, ArrowRight, Quote, HandHelping, ChevronLeft } from "lucide-react";

const stats = [
  { value: "500+", label: "Listings across Zambia" },
  { value: "10,000+", label: "Happy guests" },
  { value: "98%", label: "Response rate" },
  { value: "4.8", label: "Average rating", sub: "out of 5" },
];

const values = [
  {
    icon: Heart,
    title: "Authenticity first",
    desc: "We only list places and escapes we believe in. Every escape on our platform is vetted for quality, character, and genuine Zambian hospitality.",
  },
  {
    icon: Users,
    title: "Community powered",
    desc: "We're built for local hosts — from family-run lodges to village guides. When you book with us, you're supporting Zambian entrepreneurs directly.",
  },
  {
    icon: Trees,
    title: "Responsible travel",
    desc: "We promote low-impact tourism that celebrates Zambia's natural heritage. Many of our partners contribute to conservation and community development.",
  },
  {
    icon: HandHelping,
    title: "Fair for everyone",
    desc: "Transparent pricing, fair commissions, and clear policies. Guests know what they're paying, and hosts keep more of what they earn.",
  },
];

const timeline = [
  {
    year: "2022",
    title: "The idea takes root",
    desc: "Founded in Lusaka with a simple vision: make it easy for Zambians to discover authentic local escapes without relying on international booking platforms.",
  },
  {
    year: "2023",
    title: "First 50 listings",
    desc: "Reached 50 listings across 6 provinces. Launched escapes and transport booking. Welcomed our 1,000th guest.",
  },
  {
    year: "2024",
    title: "Growing the community",
    desc: "Expanded to 200+ listings. Introduced packages, hidden gems, and bus booking. Partnered with local conservation programmes.",
  },
  {
    year: "2025",
    title: "The platform matures",
    desc: "500+ listings covering all provinces. Full marketplace with stays, escapes, transport, and curated packages. Serving thousands of guests monthly.",
  },
];

const team = [
  { name: "Mulenga Banda", role: "Founder & CEO", initials: "MB" },
  { name: "Chanda Mwila", role: "Head of Operations", initials: "CM" },
  { name: "Thandiwe Phiri", role: "Community Manager", initials: "TP" },
  { name: "James Kasonde", role: "Head of Partnerships", initials: "JK" },
];

export function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      {/* Hero */}
      <section className="relative overflow-hidden bg-purple-deep pt-14 pb-24 md:pt-20 md:pb-28">
        <div className="absolute inset-0 opacity-25">
          <img
            src="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1600&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-purple-deep/85 via-purple-deep/70 to-purple-deep" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white/75 hover:text-gold transition-colors mb-8 min-h-[44px]"
          >
            <ChevronLeft className="h-4 w-4" />
            Home
          </Link>
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-gold text-[12px] font-semibold uppercase tracking-[0.08em] mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              Our story
            </p>
            <h1 className="text-[30px] sm:text-[42px] lg:text-[48px] font-medium text-white leading-[1.12] tracking-tight mb-5">
              Connecting guests with the real Zambia
            </h1>
            <p className="text-white/85 text-[16px] sm:text-[18px] leading-relaxed max-w-xl">
              Nearby Escapes is a Zambian-built marketplace that helps you discover stays,
              escapes, and transport — all curated by locals who know Zambia best.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <div className="relative z-20 -mt-12 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="bg-surface rounded-3xl shadow-card grid grid-cols-2 md:grid-cols-4 overflow-hidden">
          {stats.map(({ value, label, sub }, idx) => (
            <div
              key={label}
              className={`py-6 px-4 text-center ${
                idx % 2 === 1 ? "border-l border-outline-variant/60" : ""
              } ${idx >= 2 ? "border-t md:border-t-0 md:border-l border-outline-variant/60" : ""}`}
            >
              <p className="text-[24px] sm:text-[30px] font-semibold text-on-surface tracking-tight tabular-nums">
                {value}
              </p>
              <p className="text-[13px] text-on-surface-variant mt-1">{label}</p>
              {sub && <p className="text-[12px] text-on-surface-variant/75">{sub}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Mission Statement */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Quote className="h-4 w-4 text-gold-ink" />
                <span className="text-[12px] font-semibold text-gold-ink uppercase tracking-[0.08em]">
                  Our mission
                </span>
              </div>
              <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight leading-[1.2] mb-5">
                Zambia is full of hidden escapes.{" "}
                <span className="text-on-surface-variant">We make them easy to find.</span>
              </h2>
              <div className="space-y-4 text-[16px] text-on-surface-variant leading-relaxed">
                <p>
                  Nearby Escapes was born from a simple observation: Zambia has some of the most
                  incredible places to stay and things to do in Africa, yet finding and booking them
                  was surprisingly difficult. International platforms dominated, local gems were
                  overlooked, and hosts struggled to reach guests.
                </p>
                <p>
                  We built Nearby Escapes to change that. Our platform connects you with verified
                  local hosts — lodge owners, safari guides, farmstead families, and transport
                  operators — who make Zambia extraordinary. Every booking supports a local
                  entrepreneur and helps grow Zambia&apos;s travel economy.
                </p>
                <p>
                  Whether you&apos;re after a luxury safari lodge, a working farm stay, or a guided
                  tour through the Copperbelt&apos;s industrial heritage, we&apos;ve got you
                  covered. And because we&apos;re Zambian-built, we know the places that matter.
                </p>
              </div>
            </div>
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-surface-container shadow-card-lg">
              <img
                src="https://images.unsplash.com/photo-1523800503107-5bc3ba2a6f81?w=800&q=80"
                alt="Zambian landscape"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 sm:p-7">
                <span className="block h-1 w-10 rounded-full bg-gold mb-3" aria-hidden="true" />
                <p className="text-white text-[15px] sm:text-[16px] font-semibold leading-relaxed">
                  &ldquo;Zambia is Africa&rsquo;s best-kept secret — and we&rsquo;re here to share
                  it with the world.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-purple-deep">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="text-center mb-10 md:mb-12">
              <p className="text-gold text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
                What we stand for
              </p>
              <h2 className="text-[24px] sm:text-[30px] font-medium text-white tracking-tight">
                Our values
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {values.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-white/[0.06] rounded-3xl p-6 hover:bg-white/[0.1] transition-colors"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold text-black/85 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-white font-medium text-[18px] mb-2">{title}</h3>
                  <p className="text-white/80 text-[15px] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="text-center mb-10 md:mb-12">
            <p className="text-gold-ink text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
              Our journey
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight">
              How we got here
            </h2>
          </div>
          <div className="relative max-w-4xl mx-auto">
            <div
              className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-outline-variant md:-translate-x-1/2"
              aria-hidden="true"
            />
            <div className="space-y-8 md:space-y-10">
              {timeline.map(({ year, title, desc }, i) => (
                <div
                  key={year}
                  className={`relative flex flex-col md:flex-row gap-6 md:gap-8 items-start ${
                    i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  <div
                    className={`flex-1 pl-12 md:pl-0 ${
                      i % 2 === 0 ? "md:text-right md:pr-10" : "md:pl-10"
                    }`}
                  >
                    <div className="bg-surface rounded-3xl shadow-card p-6 inline-block text-left w-full">
                      <span className="inline-flex items-center rounded-full bg-gold-subtle px-3 py-0.5 text-gold-ink text-[12px] font-semibold tabular-nums mb-2">
                        {year}
                      </span>
                      <h3 className="text-[18px] font-medium text-on-surface/90 mb-1.5">{title}</h3>
                      <p className="text-[15px] text-on-surface-variant leading-relaxed">{desc}</p>
                    </div>
                  </div>
                  <div
                    className="absolute left-4 md:left-1/2 top-7 w-4 h-4 rounded-full bg-gold ring-4 ring-surface-low -translate-x-1/2 z-10"
                    aria-hidden="true"
                  />
                  <div className="flex-1 hidden md:block" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="bg-surface py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-gold-ink text-[12px] font-semibold uppercase tracking-[0.08em] mb-2">
                The people behind it
              </p>
              <h2 className="text-[24px] sm:text-[30px] font-medium text-on-surface/90 tracking-tight">
                Meet the team
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-4xl mx-auto">
              {team.map(({ name, role, initials }) => (
                <div
                  key={name}
                  className="bg-surface-low rounded-3xl p-6 text-center"
                >
                  <div className="mx-auto h-14 w-14 rounded-2xl bg-gold-subtle text-gold-ink flex items-center justify-center font-semibold text-[16px] mb-3">
                    {initials}
                  </div>
                  <h3 className="font-medium text-[15px] text-on-surface/90">{name}</h3>
                  <p className="text-[13px] text-on-surface-variant mt-0.5">{role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="bg-purple-deep rounded-3xl shadow-card-lg overflow-hidden">
            <div className="px-6 sm:px-12 py-12 md:py-16 text-center max-w-2xl mx-auto">
              <h2 className="text-[24px] sm:text-[32px] font-medium text-white tracking-tight mb-3">
                Ready to explore Zambia?
              </h2>
              <p className="text-white/80 text-[16px] leading-relaxed mb-8">
                Whether you&apos;re planning a weekend escape or a once-in-a-lifetime safari, Nearby
                Escapes makes it easy to discover, book, and enjoy the best of Zambia.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/experiences"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
                >
                  Start exploring <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/become-host"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-[15px] transition-colors"
                >
                  Become a host
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
