"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/store/authStore";
import { BackButton } from "@/components/shared/BackButton";
import { ROUTES } from "@/lib/constants/routes";
import { submitHostOnboarding } from "@/lib/api/host";

import { StepIndicator } from "./wizard/StepIndicator";
import { BusinessBasicsStep } from "./steps/BusinessBasicsStep";
import { ProofOfOwnershipStep } from "./steps/ProofOfOwnershipStep";
import { SuccessStep } from "./wizard/SuccessStep";
import {
  INITIAL_ONBOARDING_DATA,
  WIZARD_STEP_COUNT,
} from "./wizard/onboarding";
import type { OnboardingData, ValidationErrors } from "./wizard/onboarding";

const TOTAL_STEPS = WIZARD_STEP_COUNT; // 2 steps: Business Basics & Verification Docs

export function BecomeHostPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();

  const [step, setStep] = useState(0);
  const [success, setSuccess] = useState(false);
  const [data, setData] = useState<OnboardingData>(INITIAL_ONBOARDING_DATA);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    router.prefetch(ROUTES.host.dashboard);
    router.prefetch(ROUTES.host.create);
    if (!success && user && (user.roles?.includes("host") || user.roles?.includes("admin"))) {
      router.replace(ROUTES.host.dashboard);
    }
  }, [user, router, success]);

  const updateField = useCallback(
    <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [],
  );

  const validateStep = useCallback((): boolean => {
    const errs: ValidationErrors = {};

    switch (step) {
      case 0:
        if (!data.businessName.trim()) errs.businessName = "Business name is required";
        if (!data.operatingSince) errs.operatingSince = "Select the year you started operating";
        if (!data.province) errs.province = "Select your province";
        if (!data.town.trim()) errs.town = "Town / city is required";
        if (!data.businessEmail.trim()) errs.businessEmail = "Business email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.businessEmail))
          errs.businessEmail = "Enter a valid email address";
        if (!data.businessPhone.trim()) errs.businessPhone = "Business phone is required";
        else if (!/^[+()\d\s-]{7,20}$/.test(data.businessPhone))
          errs.businessPhone = "Enter a valid phone number";
        break;
      case 1:
        if (data.pacraDocs.length === 0)
          errs.pacraDocs = "Please upload your PACRA registration document";
        if (data.ownershipDocs.length === 0)
          errs.ownershipDocs = "Please upload at least one proof of ownership document";
        if (data.operationDocs.length === 0)
          errs.operationDocs = "Please upload at least one proof of operation document";
        break;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [step, data]);

  const goNext = useCallback(() => {
    if (validateStep()) {
      setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [validateStep]);

  const goBack = useCallback(() => {
    setStep((s) => Math.max(s - 1, 0));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!validateStep()) return;
    setSubmitting(true);

    try {
      await submitHostOnboarding({
        businessName: data.businessName,
        operatingSince: data.operatingSince,
        province: data.province,
        town: data.town,
        businessEmail: data.businessEmail,
        businessPhone: data.businessPhone,
        pacraDocs: data.pacraDocs.map((d) => ({ id: d.id, name: d.name, url: `/uploads/${d.name}`, size: d.size })),
        ownershipDocs: data.ownershipDocs.map((d) => ({ id: d.id, name: d.name, url: `/uploads/${d.name}`, size: d.size })),
        operationDocs: data.operationDocs.map((d) => ({ id: d.id, name: d.name, url: `/uploads/${d.name}`, size: d.size })),
      });

      if (user) {
        setUser({
          ...user,
          roles: [...(user.roles || []), "host"],
          name: data.businessName,
          isHostVerified: true,
        });
      }

      toast.success("Application submitted", {
        description:
          "Our team will review your business documents and get back to you within 1–3 business days.",
      });

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Failed to submit application. Please check your network and try again.");
    } finally {
      setSubmitting(false);
    }
  }, [validateStep, user, setUser, data]);

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return <BusinessBasicsStep data={data} errors={errors} onChange={updateField} />;
      case 1:
        return <ProofOfOwnershipStep data={data} errors={errors} onChange={updateField} />;
      default:
        return null;
    }
  };

  const isLastStep = step === TOTAL_STEPS - 1;

  return (
    <div className="min-h-screen flex flex-col bg-surface-low font-sans">
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 pb-20">
          {/* Header navigation bar */}
          {!success && (
            <div className="flex items-center justify-between mb-6">
              {step === 0 ? (
                <BackButton fallback={ROUTES.home} ariaLabel="Back to home" />
              ) : (
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 min-h-[44px] text-[14px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              )}

              {/* Clean 2-step indicator pill */}
              <StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} />
            </div>
          )}

          {/* Form Container */}
          <div className="bg-surface rounded-3xl shadow-card p-6 sm:p-10">
            {success ? (
              <SuccessStep
                businessName={data.businessName}
                onFinish={() => router.push(ROUTES.host.dashboard)}
              />
            ) : (
              <>
                {renderStepContent()}

                {/* Footer Navigation Controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-8 border-t border-outline-variant/60">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      className="w-full sm:w-auto min-h-[48px] px-6 rounded-2xl bg-surface-low hover:bg-surface-container text-on-surface text-[14px] font-semibold transition-all cursor-pointer"
                    >
                      Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {isLastStep ? (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[50px] px-8 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm bg-gold text-black/85 hover:bg-gold-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Submit application</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={goNext}
                      className="w-full sm:w-auto min-h-[50px] px-8 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm bg-gold text-black/85 hover:bg-gold-hover active:scale-[0.99]"
                    >
                      <span>Continue</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
