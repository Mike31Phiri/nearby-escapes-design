import { cn } from "@/lib/utils";

interface PaymentIconProps {
  className?: string;
}

/** Brand-inspired Airtel Money mark */
export function AirtelMoneyIcon({ className }: PaymentIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ED1C24] shadow-sm",
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
        <path
          d="M23.8 18.9c-.9 2.4-2.8 4.4-5.4 4.8-2.9.5-5.6-1.3-6.2-4.1-.6-2.9 1.2-5.9 4.2-6.6 3.5-.8 7.5 1.1 8.8 4.4 1.2 3.1.2 7.3-2.9 9.5-2.8 2-6.8 2-9.5-.1"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18.2" cy="17.8" r="2.2" fill="#FFFFFF" />
      </svg>
    </span>
  );
}

/** Brand-inspired MTN MoMo mark */
export function MtnMomoIcon({ className }: PaymentIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFCB05] shadow-sm",
        className,
      )}
    >
      <svg viewBox="0 0 48 28" className="h-6 w-9" fill="none">
        <ellipse cx="24" cy="14" rx="21.5" ry="11.5" stroke="#0B1F3A" strokeWidth="2.4" />
        <text
          x="24"
          y="18.2"
          textAnchor="middle"
          fill="#0B1F3A"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          letterSpacing="-0.4"
        >
          MTN
        </text>
      </svg>
    </span>
  );
}

/** Escrow Gateway protection shield mark */
export function EscrowGatewayIcon({ className }: PaymentIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1f1433] shadow-sm",
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
        <path
          d="M18 4.5L7.5 8.8v8.4c0 6.8 4.5 12.2 10.5 14.3 6-2.1 10.5-7.5 10.5-14.3V8.8L18 4.5Z"
          stroke="#f2ba0d"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <rect x="13.5" y="16.2" width="9" height="7" rx="1.8" fill="#f2ba0d" />
        <path
          d="M15.2 16.2v-2a2.8 2.8 0 0 1 5.6 0v2"
          stroke="#f2ba0d"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="18" cy="19.6" r="1.1" fill="#1f1433" />
      </svg>
    </span>
  );
}
