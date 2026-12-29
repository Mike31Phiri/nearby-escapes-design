import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react", "lucide-react", "date-fns"],
  },
  // Direct API calls are enabled: browser hits backend directly
  async redirects() {
    return [
      {
        source: "/host/dashboard",
        destination: "/host",
        permanent: true,
      },
      {
        source: "/host/earnings",
        destination: "/host/finances",
        permanent: true,
      },
      {
        source: "/listings/create/:path*",
        destination: "/host/create",
        permanent: false,
      },
      {
        source: "/explore",
        destination: "/experiences",
        permanent: true,
      },
      {
        source: "/explore/:path*",
        destination: "/experiences",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;