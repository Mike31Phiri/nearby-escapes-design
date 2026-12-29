import { Suspense } from "react";
import { PaymentCheckoutPage } from "@/components/guest/checkout/PaymentCheckoutPage";

export const metadata = {
  title: "Payment — Nearby Escapes",
  description: "Choose your payment method and complete your Nearby Escapes booking.",
};

export default function PaymentCheckoutRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-low text-[14px] text-on-surface/60">
          Loading payment options...
        </div>
      }
    >
      <PaymentCheckoutPage />
    </Suspense>
  );
}
