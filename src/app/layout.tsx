import { Dancing_Script, Poppins, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { AuthProvider } from "@/components/guest/auth/AuthProvider";

const fontScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-script",
});

const fontPoppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

const fontInstrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

const fontInstrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-instrument-serif",
});

import type { Metadata } from "next";
import "../styles.css";
import { Toaster } from "@/components/ui/sonner";
import { RouteProgressBar } from "@/components/ui/RouteProgressBar";
import { ClientModals } from "./ClientModals";
import { Suspense } from "react";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Nearby Escapes — Stay, travel, explore Zambia",
  description:
    "Discover stays, bus tickets and hidden gems across Zambia. Book trusted lodges, hotels and tour packages with Nearby Escapes.",
  keywords: [
    "Zambia",
    "travel",
    "booking",
    "lodges",
    "bus tickets",
    "tours",
    "Nearby Escapes",
    "vacation",
  ],
  authors: [{ name: "Nearby Escapes" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nearbyescapes.com",
    title: "Nearby Escapes — Stay, travel, explore Zambia",
    description:
      "Discover stays, bus tickets and hidden gems across Zambia. Book trusted lodges, hotels and tour packages with Nearby Escapes.",
    siteName: "Nearby Escapes",
    images: [
      {
        url: "https://images.pexels.com/photos/2166936/pexels-photo-2166936.jpeg",
        width: 1200,
        height: 630,
        alt: "Nearby Escapes Zambia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nearby Escapes — Stay, travel, explore Zambia",
    description:
      "Discover stays, bus tickets and hidden gems across Zambia. Book trusted lodges, hotels and tour packages with Nearby Escapes.",
    images: ["https://images.pexels.com/photos/2166936/pexels-photo-2166936.jpeg"],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Nearby Escapes",
  },
  formatDetection: {
    telephone: false,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const hasToken = cookieStore.has("access_token");

  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/jpeg" href="/favicon.jpg" />
        <link rel="apple-touch-icon" href="/favicon.jpg" />
        <meta name="theme-color" content="#1f1433" />
      </head>
      <body
        suppressHydrationWarning
        className={`${fontScript.variable} ${fontPoppins.variable} ${fontInstrumentSans.variable} ${fontInstrumentSerif.variable} font-sans antialiased bg-white-warm text-black`}
      >
        <AuthProvider initialIsAuthenticated={hasToken}>
          <Suspense fallback={null}>
            <RouteProgressBar />
          </Suspense>
          <ClientModals />
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
