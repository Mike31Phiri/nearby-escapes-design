"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Menu,
  User,
  Heart,
  LogOut,
  CalendarDays,
  Bell,
  HelpCircle,
  DollarSign,
  Shield,
  Search,
  MapPin,
  Ticket,
  Building2,
  ChevronRight,
} from "lucide-react";
import { EnvelopeSimple as MessageSquare } from "@phosphor-icons/react";
import { useAuth, useAuthStore } from "@/lib/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useBookingStore } from "@/store/bookingStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { WishlistPopover } from "@/components/guest/wishlist/WishlistPopover";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { DateRangePicker, serializeDates, type DateRange } from "@/components/ui/DateRangePicker";

export function Navbar() {
  const { isAuthenticated, isHydrating, user, logout } = useAuth();
  const notifications = useNotificationStore((state) => state.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const router = useRouter();
  const pathname = usePathname();
  // Return the user to this page after they log in / sign up
  const authNext =
    pathname && pathname !== "/" && !pathname.startsWith("/auth")
      ? `?next=${encodeURIComponent(pathname)}`
      : "";

  // Show compact header search only on search results pages (NOT individual listing detail pages)
  const isSearchPage = Boolean(
    pathname &&
    // /stays (exact or with query string)
    (pathname === "/stays" ||
      // /experiences (exact or with query string)
      pathname === "/experiences" ||
      // /transport (exact or with query string)
      pathname === "/transport" ||
      // /[location]/stays  e.g. /lusaka/stays
      /^\/[^/]+\/stays$/.test(pathname) ||
      // /[location]/experiences
      /^\/[^/]+\/experiences$/.test(pathname) ||
      // /[location]/transport
      /^\/[^/]+\/transport$/.test(pathname)),
  );

  const [showCompactSearch, setShowCompactSearch] = useState(false);
  const [headerWhere, setHeaderWhere] = useState("");
  const [headerDates, setHeaderDates] = useState<DateRange>({ checkIn: null, checkOut: null });
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Automatically close sheet and release any stuck pointer locks on route transition
  useEffect(() => {
    setIsSheetOpen(false);
    if (typeof document !== "undefined") {
      document.body.style.pointerEvents = "";
    }
  }, [pathname]);

  useEffect(() => {
    if (!isSearchPage) {
      setShowCompactSearch(false);
      return;
    }
    const handleScroll = () => {
      setShowCompactSearch(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isSearchPage, pathname]);

  const headerDateLabel = headerDates.checkIn
    ? `${headerDates.checkIn.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}${
        headerDates.checkOut
          ? `–${headerDates.checkOut.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
          : ""
      }`
    : "";

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    const term = headerWhere.trim();
    if (term) params.set("q", term);
    else params.delete("q");

    if (headerDates.checkIn) {
      const datesStr = serializeDates(headerDates);
      if (datesStr) params.set("dates", datesStr);
    } else {
      params.delete("dates");
    }

    const targetPath = pathname === "/" ? "/stays" : pathname;
    router.push(`${targetPath}?${params.toString()}`);
  };

  return (
    <header
      className="sticky top-0 z-50 bg-white border-b border-neutral-100 shadow-xs"
      style={{ height: 64 }}
    >
      <div className="w-full h-full flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 no-underline outline-none focus-visible:outline-none shrink-0"
        >
          <span className="text-[18px] sm:text-[22px] font-semibold text-black tracking-tight">
            Nearby
          </span>
          <span className="font-script text-purple font-normal text-[1.35em] leading-none">
            Escapes
          </span>
        </Link>

        {/* Compact Interactive Header Search Bar (Appears on scroll on stays/experiences/transport pages) */}
        {isSearchPage && showCompactSearch && (
          <form
            onSubmit={handleHeaderSearch}
            className="hidden md:flex items-center border border-neutral-300 rounded-full bg-white shadow-xs hover:shadow-md transition-all duration-200 pl-3.5 pr-1.5 py-1 gap-2.5 animate-in fade-in slide-in-from-top-2"
          >
            {/* Where input */}
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="h-3.5 w-3.5 text-purple shrink-0" />
              <input
                type="text"
                value={headerWhere}
                onChange={(e) => setHeaderWhere(e.target.value)}
                placeholder="Where to?"
                className="bg-transparent text-xs font-semibold text-neutral-800 placeholder:text-neutral-400 focus:outline-none w-24 lg:w-32 truncate"
              />
            </div>

            <span className="h-3.5 w-px bg-neutral-200 shrink-0" />

            {/* When date picker */}
            <div className="flex items-center gap-1.5 min-w-0">
              <DateRangePicker value={headerDates} onChange={setHeaderDates} variant="compact">
                <span
                  className={cn(
                    "text-xs font-semibold whitespace-nowrap cursor-pointer hover:text-purple transition-colors",
                    headerDateLabel ? "text-neutral-800 font-semibold" : "text-neutral-400",
                  )}
                >
                  {headerDateLabel || "When?"}
                </span>
              </DateRangePicker>
            </div>

            {/* Search submit button */}
            <button
              type="submit"
              className="bg-purple text-white p-1.5 rounded-full hover:bg-purple-hover transition-colors shrink-0 flex items-center justify-center shadow-xs cursor-pointer"
              aria-label="Search"
              title="Search"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </form>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Help Center Icon */}
          <Link
            href="/help"
            className="flex items-center justify-center text-neutral-700 hover:text-purple hover:bg-neutral-100 h-9 w-9 rounded-full transition-colors"
            title="Help & Support"
            aria-label="Help & Support"
          >
            <HelpCircle className="h-5 w-5" strokeWidth={1.8} />
          </Link>

          {/* Saved / Wishlist Popover (shows for all users including authenticated) */}
          <WishlistPopover />

          {/* Notifications bell icon — authenticated users (desktop & mobile) */}
          {isAuthenticated && (
            <Link
              href="/notifications"
              onClick={() => {
                useNotificationStore.getState().fetchNotifications();
              }}
              className="flex items-center justify-center text-purple cursor-pointer relative h-9 w-9 rounded-full hover:bg-purple/10 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white shadow-2xs" />
              )}
            </Link>
          )}

          {/* Auth links (unauthenticated only) */}
          {!isAuthenticated && (
            <div className="hidden md:flex items-center gap-2 ml-1 border-l border-neutral-200 pl-3">
              <Link
                href={`/auth/login${authNext}`}
                className="text-[13px] font-semibold text-neutral-800 hover:text-purple hover:bg-neutral-100 px-3.5 py-1.5 rounded-full transition-colors"
              >
                Log in
              </Link>
              <Link
                href={`/auth/register${authNext}`}
                className="text-[13px] font-semibold text-neutral-900 bg-gold hover:bg-gold-hover px-4 py-1.5 rounded-full transition-colors shadow-xs"
              >
                Sign up
              </Link>
            </div>
          )}

          {/* Profile Dropdown / Nav Menu */}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <button
                className="flex items-center md:gap-2 p-1.5 rounded-lg text-neutral-800 hover:text-purple hover:bg-neutral-100 transition-colors cursor-pointer outline-none focus-visible:outline-none"
                aria-label="Menu"
              >
                <Menu className="h-6 w-6 shrink-0" strokeWidth={2.2} />
                {isAuthenticated &&
                  (user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name ?? ""}
                      className="hidden md:block h-7 w-7 rounded-full object-cover border border-purple/50"
                    />
                  ) : (
                    <div className="hidden md:flex h-7 w-7 rounded-full bg-gold items-center justify-center">
                      <User className="h-4 w-4 text-black" strokeWidth={2} />
                    </div>
                  ))}
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[336px] sm:w-[380px] p-0 flex flex-col bg-surface border-l border-outline-variant shadow-xl"
            >
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>

              {/* Sheet Header */}
              <div className="flex items-center justify-between px-5 h-16 border-b border-outline-variant pr-12">
                <Link
                  href="/"
                  onClick={() => setIsSheetOpen(false)}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="text-[19px] font-semibold text-on-surface tracking-tight">Nearby</span>
                  <span className="font-script text-purple font-normal text-[1.25em] leading-none">
                    Escapes
                  </span>
                </Link>
              </div>

              {/* Sheet Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-7">
                {isAuthenticated ? (
                  <Link
                    href="/profile"
                    onClick={() => {
                      setIsSheetOpen(false);
                      useAuthStore.getState().fetchProfile();
                    }}
                    className="flex items-center gap-3 rounded-2xl bg-surface-low border border-outline-variant p-3.5 hover:border-neutral-300 transition-colors duration-150 cursor-pointer"
                  >
                    <div className="h-10 w-10 rounded-full bg-surface-container flex items-center justify-center overflow-hidden shrink-0">
                      {user?.avatar ? (
                        <img src={user.avatar} alt={user.name ?? ""} className="h-full w-full object-cover" />
                      ) : (
                        <User className="h-4 w-4 text-on-surface-variant" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {user?.name ?? "My Account"}
                      </p>
                      {user?.email && (
                        <p className="text-xs text-on-surface-variant truncate">{user.email}</p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-on-surface-variant shrink-0" />
                  </Link>
                ) : (
                  <div className="rounded-2xl bg-surface-low border border-outline-variant p-4">
                    <p className="text-sm font-medium text-on-surface">Welcome</p>
                    <p className="mt-1 text-xs text-on-surface-variant leading-relaxed">
                      Sign in to book stays, tours and transfers across Zambia.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/auth/login${authNext}`}
                        onClick={() => setIsSheetOpen(false)}
                        className="flex-1 rounded-full border border-outline-variant bg-surface py-2 text-center text-xs font-medium text-on-surface hover:border-neutral-400 transition-colors duration-150 cursor-pointer"
                      >
                        Log in
                      </Link>
                      <Link
                        href={`/auth/register${authNext}`}
                        onClick={() => setIsSheetOpen(false)}
                        className="flex-1 rounded-full bg-purple py-2 text-center text-xs font-medium text-white hover:bg-purple-hover transition-colors duration-150 cursor-pointer"
                      >
                        Sign up
                      </Link>
                    </div>
                  </div>
                )}

                {isAuthenticated && (
                  <div>
                    <p className="px-1 mb-2 text-xs font-medium text-on-surface-variant/70">Account</p>
                    <div className="space-y-0.5">
                      <Link
                        href="/profile"
                        onClick={() => {
                          setIsSheetOpen(false);
                          useAuthStore.getState().fetchProfile();
                        }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                      >
                        <User className="h-4 w-4 shrink-0" />
                        <span>Profile</span>
                      </Link>

                      {user?.roles?.includes("host") && (
                        <Link
                          href="/host/listings"
                          onClick={() => setIsSheetOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                        >
                          <Building2 className="h-4 w-4 shrink-0" />
                          <span>My Listings</span>
                        </Link>
                      )}

                      <Link
                        href="/trips"
                        onClick={() => {
                          setIsSheetOpen(false);
                          useBookingStore.getState().fetchMyBookings();
                        }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                      >
                        <CalendarDays className="h-4 w-4 shrink-0" />
                        <span>Bookings &amp; Trips</span>
                      </Link>

                      <Link
                        href="/wishlist"
                        onClick={() => {
                          setIsSheetOpen(false);
                          useWishlistStore.getState().fetchFromBackend();
                        }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                      >
                        <Heart className="h-4 w-4 shrink-0" />
                        <span>Wishlist</span>
                      </Link>

                      <Link
                        href="/notifications"
                        onClick={() => {
                          setIsSheetOpen(false);
                          useNotificationStore.getState().fetchNotifications();
                        }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                      >
                        <Bell className="h-4 w-4 shrink-0" />
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple" />
                        )}
                      </Link>

                      <button
                        onClick={async () => {
                          setIsSheetOpen(false);
                          await logout();
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer text-left"
                      >
                        <LogOut className="h-4 w-4 shrink-0" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}

                {!isAuthenticated && (
                  <div>
                    <p className="px-1 mb-2 text-xs font-medium text-on-surface-variant/70">Hosting</p>
                    <Link
                      href="/become-host"
                      onClick={() => setIsSheetOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 group cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 shrink-0" />
                        <span>List your listing</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                )}

                <div>
                  <p className="px-1 mb-2 text-xs font-medium text-on-surface-variant/70">Support</p>
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-on-surface-variant">
                      <span className="flex items-center gap-3">
                        <DollarSign className="h-4 w-4 shrink-0" />
                        <span>Currency</span>
                      </span>
                      <span className="text-xs text-on-surface-variant">ZMW (K)</span>
                    </div>

                    <Link
                      href="/help"
                      onClick={() => setIsSheetOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                    >
                      <HelpCircle className="h-4 w-4 shrink-0" />
                      <span>Help Center</span>
                    </Link>

                    <Link
                      href="/help#contact"
                      onClick={() => setIsSheetOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" />
                      <span>Contact Support</span>
                    </Link>

                    <Link
                      href="/legal/privacy"
                      onClick={() => setIsSheetOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150 cursor-pointer"
                    >
                      <Shield className="h-4 w-4 shrink-0" />
                      <span>Privacy &amp; Terms</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Sheet Footer */}
              <div className="px-5 py-4 border-t border-outline-variant">
                <p className="text-xs text-on-surface-variant">
                  © {new Date().getFullYear()} Nearby Escapes · Zambia
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
