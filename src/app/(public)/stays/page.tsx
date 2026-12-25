import { Suspense } from "react";
import { StaysPage } from "@/components/guest/stays/StaysPage";
import { SearchListingSkeleton } from "@/components/shared/SearchListingSkeleton";

export default function StaysRoute() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SearchListingSkeleton count={6} />
        </div>
      }
    >
      <StaysPage />
    </Suspense>
  );
}
