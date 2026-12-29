"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  ChevronDown,
  Search,
  Mail,
  BookOpen,
  Shield,
  CreditCard,
  User,
  Building2,
  MessageSquare,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "How do I make a booking?",
    answer:
      "Browse listings, select your preferred dates and guests, then proceed to checkout. You'll receive a confirmation email once your payment is verified.",
    category: "bookings",
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "We accept Airtel Money, MTN MoMo, and card payments through our protected Escrow Gateway. All transactions are encrypted and verified securely.",
    category: "payments",
  },
  {
    question: "Can I cancel a booking?",
    answer:
      "Yes, you can cancel from your Trips page. Refunds depend on the host's cancellation policy, which is clearly displayed before you book.",
    category: "bookings",
  },
  {
    question: "How do I become a host?",
    answer:
      "Select 'Become a host' in your account menu, fill in your details, and create your first listing. Our onboarding flow will guide you through each step.",
    category: "hosts",
  },
  {
    question: "How do I contact my host?",
    answer:
      "After booking, you can message the host directly through the platform. Look for the contact options in your booking details or on the listing page.",
    category: "bookings",
  },
  {
    question: "Is my personal information safe?",
    answer:
      "Yes. We use industry-standard encryption and security practices to protect your data. We never share your personal information with third parties without your consent.",
    category: "account",
  },
  {
    question: "How do I leave a review?",
    answer:
      "After your stay or escape is completed, you'll find a 'Review' button on your Trips page and on your booking confirmation receipt.",
    category: "bookings",
  },
  {
    question: "Can I modify a booking after confirmation?",
    answer:
      "Modifications depend on the host's policy. We recommend contacting the host directly through the platform to discuss any changes to your booking.",
    category: "bookings",
  },
  {
    question: "How do I reset my password?",
    answer:
      "On the login page, select 'Forgot password' and follow the instructions sent to your email. You'll be able to set a new password securely.",
    category: "account",
  },
  {
    question: "What fees does Nearby Escapes charge?",
    answer:
      "We charge a small service fee on each booking, clearly displayed before you confirm. This fee covers platform support, verification, and payment processing.",
    category: "payments",
  },
];

const categories = [
  { id: "all", label: "All", icon: HelpCircle },
  { id: "bookings", label: "Bookings", icon: BookOpen },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "account", label: "Account", icon: User },
  { id: "hosts", label: "Hosting", icon: Building2 },
];

export function HelpPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const filtered = faqs.filter((faq) => {
    const matchesCategory = activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1">
        {/* Hero Header */}
        <section className="bg-purple-deep pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-black/85 mb-5">
              <HelpCircle className="h-6 w-6" />
            </div>
            <h1 className="text-[30px] sm:text-[42px] font-medium tracking-tight text-white leading-[1.15] mb-3">
              Help center
            </h1>
            <p className="text-[16px] text-white/80 max-w-lg mx-auto mb-8 leading-relaxed">
              Find answers to common questions or reach out to our local support team.
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for help..."
                className="h-12 pl-11 rounded-2xl border-0 bg-surface shadow-card text-[16px] sm:text-[15px] text-on-surface placeholder:text-on-surface-variant focus-visible:ring-2 focus-visible:ring-gold"
              />
            </div>
          </div>
        </section>

        {/* Content */}
        <div className="mx-auto max-w-3xl px-4 sm:px-6 -mt-6 pb-16">
          {/* Category filters */}
          <div className="bg-surface rounded-3xl shadow-card p-3 sm:p-4 mb-8 flex flex-wrap gap-2 justify-center">
            {categories.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCategory(id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full min-h-[44px] px-4 text-[13px] font-semibold transition-all cursor-pointer",
                  activeCategory === id
                    ? "bg-gold text-black/85 shadow-sm"
                    : "bg-surface-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* FAQ List */}
          {filtered.length === 0 ? (
            <div className="bg-surface rounded-3xl shadow-card flex flex-col items-center py-14 px-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-gold-subtle flex items-center justify-center mb-4">
                <HelpCircle className="h-7 w-7 text-gold-ink" />
              </div>
              <h3 className="text-[18px] font-medium text-on-surface/90 mb-1">No results found</h3>
              <p className="text-[15px] text-on-surface-variant max-w-sm">
                Try different keywords or browse by category above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((faq) => {
                const isOpen = openFaq === faq.question;
                return (
                  <div
                    key={faq.question}
                    className={cn(
                      "rounded-2xl bg-surface shadow-card overflow-hidden transition-all",
                      isOpen && "ring-2 ring-gold/60",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.question)}
                      className="w-full min-h-[56px] flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-[15px] sm:text-[16px] font-semibold text-on-surface leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 shrink-0 text-gold-ink transition-transform duration-200",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5">
                        <p className="text-[15px] text-on-surface-variant leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Contact section */}
          <div className="mt-12 rounded-3xl bg-surface shadow-card p-7 sm:p-10 text-center">
            <div className="h-12 w-12 rounded-2xl bg-gold-subtle flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-6 w-6 text-gold-ink" />
            </div>
            <h2 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 mb-2">
              Still need help?
            </h2>
            <p className="text-[15px] text-on-surface-variant max-w-md mx-auto mb-6 leading-relaxed">
              Our support team is available Monday to Friday, 8am–6pm, and Saturday 9am–4pm.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <a
                href="mailto:support@nearbyescapes.com"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-gold hover:bg-gold-hover text-black/85 font-semibold text-[15px] transition-colors"
              >
                <Mail className="h-4 w-4" />
                Email support
              </a>
              <Link
                href="/legal/privacy"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface font-semibold text-[15px] transition-colors"
              >
                <Shield className="h-4 w-4 text-purple" />
                Privacy policy
              </Link>
            </div>
          </div>

          {/* Quick legal links */}
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-[13px] font-semibold">
            <Link href="/legal/terms" className="text-purple hover:underline py-2">
              Terms of service
            </Link>
            <Link href="/legal/cancellation-policy" className="text-purple hover:underline py-2">
              Cancellation policy
            </Link>
            <Link href="/safety" className="text-purple hover:underline py-2">
              Safety &amp; trust
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
