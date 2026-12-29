"use client";

import { useEffect } from "react";
import Link from "next/link";

function isChunkLoadError(error: Error): boolean {
  const msg = `${error?.name || ""} ${error?.message || ""}`;
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(msg);
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const chunkError = isChunkLoadError(error);

  useEffect(() => {
    if (!chunkError || typeof window === "undefined") return;
    const key = "ne_chunk_reload_once";
    if (!window.sessionStorage.getItem(key)) {
      window.sessionStorage.setItem(key, "1");
      window.location.reload();
    } else {
      window.sessionStorage.removeItem(key);
    }
  }, [chunkError]);

  const handleRetry = () => {
    if (chunkError && typeof window !== "undefined") {
      window.location.reload();
      return;
    }
    reset();
  };

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-destructive"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {chunkError ? "Refreshing app version" : "Something went wrong"}
            </h1>
            <p className="mt-2 text-base text-muted-foreground">
              {chunkError
                ? "The page took too long to load a script. Reload to fetch the latest version."
                : "An unexpected error occurred. Please try again."}
            </p>
            {process.env.NODE_ENV === "development" && error.message && (
              <pre className="mt-4 max-h-40 overflow-auto rounded-md bg-muted p-3 text-left font-mono text-sm text-destructive">
                {error.message}
              </pre>
            )}
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={handleRetry}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer"
              >
                {chunkError ? "Reload page" : "Try again"}
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-base font-medium text-foreground transition-colors hover:bg-accent"
              >
                Go home
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
