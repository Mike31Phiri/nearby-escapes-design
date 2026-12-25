"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { WIZARD_STEP_COUNT } from "./onboarding";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps?: number;
  className?: string;
}

export function StepIndicator({
  currentStep,
  totalSteps = WIZARD_STEP_COUNT,
  className,
}: StepIndicatorProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider tabular-nums">
        Step {currentStep + 1} of {totalSteps}
      </span>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: totalSteps }).map((_, stepNum) => (
          <div
            key={stepNum}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              stepNum === currentStep
                ? "w-7 bg-gold"
                : stepNum < currentStep
                  ? "w-3 bg-gold/50"
                  : "w-3 bg-surface-container-high",
            )}
          />
        ))}
      </div>
    </div>
  );
}
