"use client";

import { useState, useEffect } from "react";
import { Package, Loader2 } from "lucide-react";
import { fetchPackages } from "@/lib/api/discovery-packages";
import type { Package as PackageCardItem } from "@/types/entities";
import { PackageCard } from "@/components/shared/cards";

export function PackagesPage() {
  const [packages, setPackages] = useState<PackageCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetchPackages({ limit: 20 })
      .then((items) => {
        if (isMounted) {
          setPackages(items);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <main className="flex-1">
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div>
            <h1 className="text-headline-md font-semibold tracking-tight text-on-surface">
              Travel packages
            </h1>
            <p className="mt-0.5 text-sm text-on-surface-variant">
              Curated multi-day escapes combining stays, transport and experiences.
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-on-surface-variant">
              <Loader2 className="h-5 w-5 animate-spin text-purple" />
              <span className="text-sm">Loading packages...</span>
            </div>
          ) : packages.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface-low px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-tint text-on-purple-tint">
                <Package className="h-6 w-6" />
              </span>
              <div className="space-y-1">
                <h2 className="text-title-lg font-semibold text-on-surface">
                  No travel packages yet
                </h2>
                <p className="mx-auto max-w-md text-sm text-on-surface-variant">
                  New curated bundles are added often. Check again soon.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
