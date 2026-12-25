import { Suspense } from "react";
import { PaymentProcessingPage } from "@/components/guest/checkout/PaymentProcessingPage";

export const metadata = {
  title: "Processing Payment — Nearby Escapes",
  description: "Complete and verify your booking payment securely.",
};

export default function ProcessingPaymentRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-low text-[14px] text-on-surface-variant">
          Preparing payment verification...
        </div>
      }
    >
      <PaymentProcessingPage />
    </Suspense>
  );
}
