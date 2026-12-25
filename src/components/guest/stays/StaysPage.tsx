"use client";

import { SearchResultsView } from "@/components/guest/search/SearchResultsView";
import type { ResolvedLocation } from "@/lib/utils/locationSlug";

interface StaysPageProps {
  location?: ResolvedLocation;
}

export function StaysPage({ location }: StaysPageProps) {
  return <SearchResultsView category="stays" location={location} />;
}
