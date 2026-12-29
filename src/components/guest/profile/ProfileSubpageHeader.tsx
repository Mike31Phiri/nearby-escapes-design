"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface ProfileSubpageHeaderProps {
  title: string;
  rightAction?: React.ReactNode;
}

export function ProfileSubpageHeader({ title, rightAction }: ProfileSubpageHeaderProps) {
  const router = useRouter();

  return (
    <div className="w-full bg-surface/95 backdrop-blur-md border-b border-outline-variant/60 px-4 py-3 sticky top-0 z-10 flex justify-between items-center">
      <button
        type="button"
        onClick={() => router.back()}
        className="h-10 w-10 flex items-center justify-center hover:bg-gold-subtle rounded-full transition text-on-surface hover:text-gold-ink cursor-pointer"
        aria-label="Go back"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <h1 className="text-[17px] font-medium text-on-surface/90">{title}</h1>
      {rightAction ? rightAction : <div className="w-10" />}
    </div>
  );
}
