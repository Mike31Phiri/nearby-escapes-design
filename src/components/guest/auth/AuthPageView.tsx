"use client";

import { useState, useEffect, Fragment, useId } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/authStore";
import * as authApi from "@/lib/api/auth";
import { cn } from "@/lib/utils";

interface AuthPageViewProps {
  defaultTab?: "login" | "register" | "otp" | "reset" | "verify-email";
}

// Password strength meter (calm, accessible)
function PasswordStrength({ password }: { password: string }) {
  const getStrength = (val: string) => {
    if (!val)
      return {
        score: 0,
        label: "At least 6 characters",
        color: "text-on-surface/55",
        bar: "bg-outline-variant/60",
      };
    if (val.length < 6)
      return { score: 1, label: "Too short", color: "text-rose-600/85", bar: "bg-rose-500/80" };
    if (val.length < 8)
      return { score: 2, label: "Weak", color: "text-gold-ink/90", bar: "bg-gold" };
    if (val.length < 12)
      return { score: 3, label: "Good", color: "text-purple/85", bar: "bg-purple/80" };
    return { score: 4, label: "Strong", color: "text-emerald-700/85", bar: "bg-emerald-600/80" };
  };
  const strength = getStrength(password);
  return (
    <div className="pt-1.5" aria-live="polite">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-150",
              i <= strength.score ? strength.bar : "bg-surface-container-high",
            )}
          />
        ))}
      </div>
      <p className={cn("text-[12px] font-medium", strength.color)}>{strength.label}</p>
    </div>
  );
}

// Accessible 6-digit code input with paste & SMS/email autofill support
function OtpInputs({
  value,
  onChange,
  onKeyDown,
  onPasteCode,
  fieldId,
}: {
  value: string[];
  onChange: (index: number, val: string) => void;
  onKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPasteCode: (code: string) => void;
  fieldId: string;
}) {
  return (
    <div
      className="grid grid-cols-6 gap-2 sm:gap-2.5 w-full max-w-[340px] mx-auto"
      role="group"
      aria-label="6-digit verification code"
    >
      {value.map((digit, idx) => (
        <input
          key={idx}
          id={`${fieldId}-${idx}`}
          className={cn(
            "h-12 sm:h-14 w-full rounded-xl border text-center text-[20px] font-medium text-on-surface/90 tabular-nums outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-purple/20",
            digit
              ? "border-purple/60 bg-purple-subtle/30"
              : "border-outline-variant/80 bg-surface focus:border-purple",
          )}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "");
            if (raw.length > 1) {
              onPasteCode(raw.slice(0, 6));
              return;
            }
            onChange(idx, raw.slice(-1));
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (pasted.length > 1) {
              e.preventDefault();
              onPasteCode(pasted);
            }
          }}
          onKeyDown={(e) => onKeyDown(idx, e)}
          aria-label={`Digit ${idx + 1} of 6`}
        />
      ))}
    </div>
  );
}

// Primary submit button
function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full min-h-[48px] py-3 px-5 bg-gold hover:bg-gold-hover active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-black/85 text-[15px] font-semibold rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2"
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

// Grounded flat input field
function InputField({
  id,
  icon: Icon,
  rightSlot,
  className,
  ...props
}: {
  id?: string;
  icon?: React.ElementType;
  rightSlot?: React.ReactNode;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-on-surface/40 pointer-events-none"
          aria-hidden="true"
        />
      )}
      <input
        id={id}
        className={cn(
          "w-full min-h-[48px] py-2.5 rounded-xl border border-outline-variant/80 bg-surface text-[16px] sm:text-[15px] font-normal text-on-surface/90 outline-none transition-colors duration-150 focus:border-purple focus:ring-2 focus:ring-purple/15 placeholder:text-on-surface/40",
          Icon ? "pl-11" : "pl-3.5",
          rightSlot ? "pr-12" : "pr-3.5",
          className,
        )}
        {...props}
      />
      {rightSlot && <div className="absolute right-1 top-1/2 -translate-y-1/2">{rightSlot}</div>}
    </div>
  );
}

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[13px] font-medium text-on-surface/75 leading-snug"
    >
      {children}
    </label>
  );
}

function EyeToggle({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-on-surface/50 hover:text-on-surface/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/30"
    >
      {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
    </button>
  );
}

// Main component
export function AuthPageView({ defaultTab = "login" }: AuthPageViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const idPrefix = useId();

  const activeTab = defaultTab;
  // Only allow internal paths (blocks open-redirects) and never loop back into /auth.
  const redirectTarget = (() => {
    const raw = searchParams.get("next") || searchParams.get("redirect") || "";
    if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/auth")) return "/";
    return raw;
  })();
  const nextQuery = redirectTarget !== "/" ? `?next=${encodeURIComponent(redirectTarget)}` : "";

  const destinationFor = (user?: { role?: string; roles?: string[] } | null) => {
    const roles = user?.roles ?? (user?.role ? [user.role] : []);
    if (roles.includes("admin")) return "/admin";
    if (roles.includes("host")) return "/host";
    return redirectTarget;
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // OTP state
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [secs, setSecs] = useState(59);

  // Reset state
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Email verification state
  const queryEmail = searchParams.get("email") || "";
  const queryToken = searchParams.get("token") || "";
  const queryCode = searchParams.get("code") || "";
  const [verifyEmailAddress, setVerifyEmailAddress] = useState(queryEmail);
  const [verifyOtp, setVerifyOtp] = useState(["", "", "", "", "", ""]);
  const [verifySecs, setVerifySecs] = useState(59);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailEditValue, setEmailEditValue] = useState(queryEmail);

  useEffect(() => {
    if (queryEmail) {
      setVerifyEmailAddress(queryEmail);
      setEmailEditValue(queryEmail);
    }
  }, [queryEmail]);

  useEffect(() => {
    if (activeTab === "otp" && secs > 0) {
      const timer = setInterval(() => setSecs((s) => s - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [activeTab, secs]);

  useEffect(() => {
    if (activeTab === "verify-email" && verifySecs > 0) {
      const timer = setInterval(() => setVerifySecs((s) => s - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [activeTab, verifySecs]);

  const getErrorMessage = (err: any, fallback: string): string => {
    const data = err.response?.data;
    if (data?.message) {
      if (Array.isArray(data.message)) {
        return data.message.join(". ");
      }
      if (typeof data.message === "string" && data.message.trim()) {
        return data.message;
      }
    }
    return fallback;
  };

  // Auto-verify if 6-digit code (or token) is provided in query params
  useEffect(() => {
    if (activeTab === "verify-email") {
      const codeParam = queryCode || queryToken;
      if (codeParam && codeParam.length === 6) {
        setVerifyOtp(codeParam.split(""));
        handleVerifyEmailSubmit(undefined, codeParam);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, queryToken, queryCode]);

  const handleOtpChange = (index: number, val: string, fieldId: string) => {
    if (fieldId === "verifyEmail") {
      const current = [...verifyOtp];
      current[index] = val;
      setVerifyOtp(current);
      if (val && index === 5 && current.every((d) => d !== "")) {
        setTimeout(() => {
          handleVerifyEmailSubmit(undefined, current.join(""));
        }, 150);
      }
    } else if (fieldId === "otp") {
      const current = [...otp];
      current[index] = val;
      setOtp(current);
    } else {
      const current = [...resetOtp];
      current[index] = val;
      setResetOtp(current);
    }

    if (val && index < 5) {
      document.getElementById(`${fieldId}-${index + 1}`)?.focus();
    }
  };

  const handleOtpPaste = (rawCode: string, fieldId: "verifyEmail" | "otp" | "resetOtp") => {
    const digits = rawCode.replace(/\D/g, "").slice(0, 6).split("");
    const padded = [...digits, "", "", "", "", "", ""].slice(0, 6);
    if (fieldId === "verifyEmail") {
      setVerifyOtp(padded);
      if (digits.length === 6) {
        setTimeout(() => {
          handleVerifyEmailSubmit(undefined, padded.join(""));
        }, 150);
      }
    } else if (fieldId === "otp") {
      setOtp(padded);
    } else {
      setResetOtp(padded);
    }
    const focusIdx = Math.min(digits.length, 5);
    document.getElementById(`${fieldId}-${focusIdx}`)?.focus();
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    fieldId: string,
  ) => {
    const current =
      fieldId === "verifyEmail" ? verifyOtp : fieldId === "otp" ? otp : resetOtp;

    if (e.key === "Backspace" && !current[index] && index > 0) {
      document.getElementById(`${fieldId}-${index - 1}`)?.focus();
    }
  };

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const { user } = await authApi.login({ email: email.trim(), password });
      setUser(user);

      if (!user.isVerified || user.verificationStatus === "PENDING") {
        toast.info("Please verify your email address to continue.");
        const nextParam =
          redirectTarget !== "/" ? `&next=${encodeURIComponent(redirectTarget)}` : "";
        router.push(`/auth/verify-email?email=${encodeURIComponent(user.email)}${nextParam}`);
        return;
      }

      toast.success(`Welcome back, ${user.name.split(" ")[0]}.`);
      router.replace(destinationFor(user));
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      toast.error("Please enter your first and last name.");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    if (!password.trim() || password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (!agreeTerms) {
      toast.error("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      const cleanedPhone = phone.trim()
        ? phone.trim().startsWith("+")
          ? phone.trim()
          : `+260${phone.trim().replace(/^0/, "").replace(/\s/g, "")}`
        : undefined;

      const res = await authApi.register({
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email: email.trim(),
        password,
        phone: cleanedPhone,
      });

      if (res.user) {
        setUser(res.user);
      }
      toast.success(
        res.message || "Account created. A 6-digit code has been sent to your email.",
      );
      const nextParam =
        redirectTarget !== "/" ? `&next=${encodeURIComponent(redirectTarget)}` : "";
      router.push(`/auth/verify-email?email=${encodeURIComponent(email.trim())}${nextParam}`);
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetStep === 1) {
      if (!resetEmail.trim()) {
        toast.error("Please enter your email.");
        return;
      }
      setLoading(true);
      try {
        await authApi.forgotPassword(resetEmail.trim());
        toast.success("Reset code sent. Check your inbox.");
        setResetStep(2);
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Something went wrong."));
      } finally {
        setLoading(false);
      }
    } else if (resetStep === 2) {
      const code = resetOtp.join("");
      if (code.length < 6) {
        toast.error("Please enter the 6-digit code.");
        return;
      }
      setLoading(true);
      try {
        await authApi.verifyOtp({ email: resetEmail.trim(), otp: code });
        toast.success("Code verified. Set your new password.");
        setResetStep(3);
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Invalid or expired code."));
      } finally {
        setLoading(false);
      }
    } else {
      if (!newPassword || newPassword.length < 6) {
        toast.error("Password must be at least 6 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
      setLoading(true);
      try {
        await authApi.resetPassword({
          email: resetEmail.trim(),
          otp: resetOtp.join(""),
          newPassword,
        });
        toast.success("Password updated. Please sign in.");
        setTimeout(() => router.push(`/auth/login${nextQuery}`), 800);
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to reset password."));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyEmailSubmit = async (e?: React.FormEvent, customCode?: string) => {
    if (e) e.preventDefault();
    const codeToUse = customCode || verifyOtp.join("") || undefined;

    if (!codeToUse || codeToUse.length < 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }
    if (!verifyEmailAddress.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.verifyEmail({
        email: verifyEmailAddress.trim(),
        code: codeToUse,
      });

      if (res.user) {
        setUser(res.user);
      }
      toast.success(res.message || "Email verified. Welcome to Nearby Escapes.");
      router.replace(destinationFor(res.user));
    } catch (err: any) {
      toast.error(
        getErrorMessage(err, "Verification failed. The code may be invalid or expired."),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verifyEmailAddress.trim()) {
      toast.error("Please provide an email address.");
      return;
    }
    try {
      const res = await authApi.resendVerificationEmail({ email: verifyEmailAddress.trim() });
      setVerifySecs(59);
      toast.success(res.message || "A new verification code has been sent.");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Could not resend verification code. Please try again."));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      {/* Minimal left-aligned brand header */}
      <header className="w-full max-w-[440px] mx-auto px-5 sm:px-6 pt-5 sm:pt-7 pb-1 flex items-center justify-start">
        <Link
          href="/"
          className="inline-flex items-baseline gap-1 no-underline whitespace-nowrap shrink-0"
        >
          <span className="text-[15px] sm:text-[17px] font-semibold text-on-surface/85 tracking-tight">
            Nearby
          </span>
          <span className="font-script text-purple text-[20px] sm:text-[24px] leading-none">
            Escapes
          </span>
        </Link>
      </header>

      {/* Open, cardless centered form area */}
      <main className="flex-1 w-full max-w-[440px] mx-auto px-5 sm:px-6 pt-4 sm:pt-10 pb-10">
        {/* Clean underline tabs for Sign in / Create account */}
        {(activeTab === "login" || activeTab === "register") && (
          <nav
            aria-label="Account access"
            className="flex border-b border-outline-variant/60 mb-7"
          >
            <button
              type="button"
              onClick={() => router.push(`/auth/login${nextQuery}`)}
              aria-current={activeTab === "login" ? "page" : undefined}
              className={cn(
                "flex-1 min-h-[46px] text-[14px] font-medium border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap",
                activeTab === "login"
                  ? "border-purple text-on-surface/90 font-semibold"
                  : "border-transparent text-on-surface/55 hover:text-on-surface/80",
              )}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => router.push(`/auth/register${nextQuery}`)}
              aria-current={activeTab === "register" ? "page" : undefined}
              className={cn(
                "flex-1 min-h-[46px] text-[14px] font-medium border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap",
                activeTab === "register"
                  ? "border-purple text-on-surface/90 font-semibold"
                  : "border-transparent text-on-surface/55 hover:text-on-surface/80",
              )}
            >
              Create account
            </button>
          </nav>
        )}

        {/* 1. LOGIN */}
        {activeTab === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <h1 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 tracking-tight leading-snug">
              Welcome back
            </h1>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <FieldLabel htmlFor={`${idPrefix}-login-email`}>Email</FieldLabel>
                <InputField
                  id={`${idPrefix}-login-email`}
                  icon={Mail}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor={`${idPrefix}-login-password`}>Password</FieldLabel>
                  <Link
                    href="/auth/reset"
                    className="text-[13px] font-medium text-purple/90 hover:underline whitespace-nowrap py-1"
                  >
                    Forgot password?
                  </Link>
                </div>
                <InputField
                  id={`${idPrefix}-login-password`}
                  icon={Lock}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  rightSlot={
                    <EyeToggle
                      show={showPassword}
                      onToggle={() => setShowPassword(!showPassword)}
                    />
                  }
                />
              </div>
            </div>

            <div className="pt-1">
              <SubmitButton loading={loading}>Sign in</SubmitButton>
            </div>
          </form>
        )}

        {/* 2. REGISTER */}
        {activeTab === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-5">
            <h1 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 tracking-tight leading-snug">
              Create your account
            </h1>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <FieldLabel htmlFor={`${idPrefix}-first-name`}>First name</FieldLabel>
                  <InputField
                    id={`${idPrefix}-first-name`}
                    type="text"
                    placeholder="Thandeka"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <FieldLabel htmlFor={`${idPrefix}-last-name`}>Last name</FieldLabel>
                  <InputField
                    id={`${idPrefix}-last-name`}
                    type="text"
                    placeholder="Mwale"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <FieldLabel htmlFor={`${idPrefix}-reg-email`}>Email</FieldLabel>
                <InputField
                  id={`${idPrefix}-reg-email`}
                  icon={Mail}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <FieldLabel htmlFor={`${idPrefix}-reg-phone`}>
                  Phone <span className="text-on-surface/45 font-normal">(optional)</span>
                </FieldLabel>
                <div className="flex items-center rounded-xl border border-outline-variant/80 bg-surface focus-within:border-purple focus-within:ring-2 focus-within:ring-purple/15 transition-colors">
                  <span className="pl-3.5 pr-2.5 text-[14px] font-medium text-on-surface/65 tabular-nums select-none border-r border-outline-variant/60 py-2.5 shrink-0">
                    +260
                  </span>
                  <input
                    id={`${idPrefix}-reg-phone`}
                    type="tel"
                    inputMode="tel"
                    placeholder="97 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel-national"
                    className="flex-1 min-w-0 min-h-[48px] px-3 py-2.5 bg-transparent text-[16px] sm:text-[15px] text-on-surface/90 outline-none placeholder:text-on-surface/40 tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <FieldLabel htmlFor={`${idPrefix}-reg-password`}>Password</FieldLabel>
                <InputField
                  id={`${idPrefix}-reg-password`}
                  icon={Lock}
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  rightSlot={
                    <EyeToggle
                      show={showPassword}
                      onToggle={() => setShowPassword(!showPassword)}
                    />
                  }
                />
                {password && <PasswordStrength password={password} />}
              </div>

              <label
                htmlFor={`${idPrefix}-terms`}
                className="flex items-start gap-3 pt-1 min-h-[44px] cursor-pointer select-none"
              >
                <Checkbox
                  id={`${idPrefix}-terms`}
                  checked={agreeTerms}
                  onCheckedChange={(v) => setAgreeTerms(!!v)}
                  className="mt-0.5"
                />
                <span className="text-[13px] text-on-surface/65 leading-relaxed">
                  I agree to the{" "}
                  <Link href="/terms" className="text-purple underline font-medium">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-purple underline font-medium">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
            </div>

            <SubmitButton loading={loading}>Create account</SubmitButton>
          </form>
        )}

        {/* 3. PHONE OTP */}
        {activeTab === "otp" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const code = otp.join("");
              if (code.length < 6) {
                toast.error("Please enter the complete 6-digit code.");
                return;
              }
              setLoading(true);
              try {
                const fullPhone = phone.startsWith("+260")
                  ? phone
                  : `+260${phone.replace(/\s/g, "")}`;
                const res = await authApi.verifyOtp({ phone: fullPhone, otp: code });
                if (res.user) {
                  setUser(res.user);
                }
                toast.success("Number verified.");
                router.replace(destinationFor(res.user));
              } catch (err: any) {
                toast.error(err.response?.data?.message || "Invalid or expired verification code.");
              } finally {
                setLoading(false);
              }
            }}
            className="space-y-6 pt-4 text-center"
          >
            <div className="space-y-1.5">
              <h1 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 tracking-tight leading-snug">
                Verify your phone
              </h1>
              <p className="text-[14px] sm:text-[15px] text-on-surface/60 leading-relaxed max-w-xs mx-auto">
                Enter the 6-digit code sent to{" "}
                <span className="font-medium text-on-surface/85 tabular-nums">
                  +260 {phone || "97 ••• ••34"}
                </span>
                .
              </p>
            </div>

            <OtpInputs
              value={otp}
              onChange={(i, v) => handleOtpChange(i, v, "otp")}
              onKeyDown={(i, e) => handleOtpKeyDown(i, e, "otp")}
              onPasteCode={(code) => handleOtpPaste(code, "otp")}
              fieldId="otp"
            />

            <p className="text-[13px] text-on-surface/60">
              {secs > 0 ? (
                <>
                  Resend code in{" "}
                  <span className="font-medium text-on-surface/85 tabular-nums">
                    {formatTimer(secs)}
                  </span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const fullPhone = phone.startsWith("+260")
                        ? phone
                        : `+260${phone.replace(/\s/g, "")}`;
                      await authApi.sendOtp({ phone: fullPhone });
                      setSecs(59);
                      toast.success("Verification code sent.");
                    } catch {
                      toast.error("Could not resend code. Please try again.");
                    }
                  }}
                  className="font-medium text-purple hover:underline cursor-pointer min-h-[44px] px-2"
                >
                  Resend code
                </button>
              )}
            </p>

            <SubmitButton loading={loading}>Verify &amp; continue</SubmitButton>

            <button
              type="button"
              onClick={() => router.push(`/auth/register${nextQuery}`)}
              className="text-[13px] text-on-surface/60 hover:text-on-surface/90 font-medium inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Change phone number</span>
            </button>
          </form>
        )}

        {/* 4. RESET PASSWORD */}
        {activeTab === "reset" && (
          <form onSubmit={handleResetSubmit} className="space-y-6 pt-2">
            <div className="space-y-1.5">
              <h1 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 tracking-tight leading-snug">
                Reset password
              </h1>
              <p className="text-[14px] sm:text-[15px] text-on-surface/60 leading-relaxed">
                {resetStep === 1
                  ? "We'll send a 6-digit code to your email."
                  : resetStep === 2
                    ? `Enter the code sent to ${resetEmail}.`
                    : "Choose a new password for your account."}
              </p>
            </div>

            {/* Quiet inline step indicator */}
            <div className="flex items-center gap-2 text-[12px]" aria-label="Reset progress">
              {[
                { num: 1, label: "Email" },
                { num: 2, label: "Code" },
                { num: 3, label: "Password" },
              ].map((step, i) => {
                const done = resetStep > step.num;
                const active = resetStep === step.num;
                return (
                  <Fragment key={step.num}>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap",
                        done
                          ? "text-purple/85 font-medium"
                          : active
                            ? "text-on-surface/85 font-semibold"
                            : "text-on-surface/45",
                      )}
                    >
                      {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {step.label}
                    </span>
                    {i < 2 && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-px flex-1",
                          done ? "bg-purple/50" : "bg-outline-variant/60",
                        )}
                      />
                    )}
                  </Fragment>
                );
              })}
            </div>

            {resetStep === 1 && (
              <div className="space-y-1.5">
                <FieldLabel htmlFor={`${idPrefix}-reset-email`}>Email</FieldLabel>
                <InputField
                  id={`${idPrefix}-reset-email`}
                  icon={Mail}
                  type="email"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            )}

            {resetStep === 2 && (
              <OtpInputs
                value={resetOtp}
                onChange={(i, v) => handleOtpChange(i, v, "resetOtp")}
                onKeyDown={(i, e) => handleOtpKeyDown(i, e, "resetOtp")}
                onPasteCode={(code) => handleOtpPaste(code, "resetOtp")}
                fieldId="resetOtp"
              />
            )}

            {resetStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <FieldLabel htmlFor={`${idPrefix}-new-pass`}>New password</FieldLabel>
                  <InputField
                    id={`${idPrefix}-new-pass`}
                    icon={Lock}
                    type={showNewPassword ? "text" : "password"}
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    rightSlot={
                      <EyeToggle
                        show={showNewPassword}
                        onToggle={() => setShowNewPassword(!showNewPassword)}
                      />
                    }
                  />
                  {newPassword && <PasswordStrength password={newPassword} />}
                </div>
                <div className="space-y-1.5">
                  <FieldLabel htmlFor={`${idPrefix}-confirm-pass`}>Confirm password</FieldLabel>
                  <InputField
                    id={`${idPrefix}-confirm-pass`}
                    icon={Lock}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    rightSlot={
                      <EyeToggle
                        show={showConfirmPassword}
                        onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                    }
                  />
                </div>
              </div>
            )}

            <SubmitButton loading={loading}>
              {resetStep === 1
                ? "Send reset code"
                : resetStep === 2
                  ? "Verify code"
                  : "Save password"}
            </SubmitButton>

            <div className="text-center">
              <button
                type="button"
                onClick={() => router.push(`/auth/login${nextQuery}`)}
                className="text-[13px] text-on-surface/60 hover:text-on-surface/90 font-medium inline-flex items-center gap-1.5 min-h-[44px] px-3 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to sign in</span>
              </button>
            </div>
          </form>
        )}

        {/* 5. VERIFY EMAIL */}
        {activeTab === "verify-email" && (
          <form onSubmit={handleVerifyEmailSubmit} className="space-y-6 pt-4 text-center">
            <div className="space-y-2">
              <h1 className="text-[22px] sm:text-[26px] font-medium text-on-surface/90 tracking-tight leading-snug">
                Check your email
              </h1>
              <p className="text-[14px] sm:text-[15px] text-on-surface/60 leading-relaxed">
                Enter the 6-digit code sent to
              </p>

              {isEditingEmail ? (
                <div className="pt-1 flex items-center gap-2 max-w-[340px] mx-auto">
                  <div className="flex-1 min-w-0 text-left">
                    <InputField
                      type="email"
                      value={emailEditValue}
                      onChange={(e) => setEmailEditValue(e.target.value)}
                      placeholder="you@example.com"
                      aria-label="Email address"
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (emailEditValue.trim()) {
                        setVerifyEmailAddress(emailEditValue.trim());
                        setIsEditingEmail(false);
                        toast.success("Email updated.");
                      }
                    }}
                    className="min-h-[48px] px-4 bg-gold hover:bg-gold-hover text-black/85 rounded-xl text-[14px] font-semibold shrink-0 transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 flex-wrap text-[14px]">
                  <span className="font-medium text-on-surface/85">
                    {verifyEmailAddress || "your email"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingEmail(true)}
                    className="font-medium text-purple hover:underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              )}
            </div>

            <OtpInputs
              value={verifyOtp}
              onChange={(i, v) => handleOtpChange(i, v, "verifyEmail")}
              onKeyDown={(i, e) => handleOtpKeyDown(i, e, "verifyEmail")}
              onPasteCode={(code) => handleOtpPaste(code, "verifyEmail")}
              fieldId="verifyEmail"
            />

            <p className="text-[13px] text-on-surface/60">
              {verifySecs > 0 ? (
                <>
                  Resend code in{" "}
                  <span className="font-medium text-on-surface/85 tabular-nums">
                    {formatTimer(verifySecs)}
                  </span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="font-medium text-purple hover:underline cursor-pointer inline-flex items-center gap-1.5 min-h-[44px] px-2"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Resend code</span>
                </button>
              )}
            </p>

            <SubmitButton loading={loading}>Verify email</SubmitButton>

            <div className="flex items-center justify-center gap-4 text-[13px] text-on-surface/55 pt-1">
              <button
                type="button"
                onClick={() => router.push(`/auth/login${nextQuery}`)}
                className="hover:text-on-surface/85 font-medium cursor-pointer min-h-[44px]"
              >
                Back to sign in
              </button>
              <span aria-hidden="true">·</span>
              <Link href="/help" className="hover:text-on-surface/85 font-medium min-h-[44px] inline-flex items-center">
                Need help?
              </Link>
            </div>
          </form>
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="w-full max-w-[440px] mx-auto px-5 sm:px-6 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center text-[12px] text-on-surface/50">
        <div className="flex items-center justify-center gap-3">
          <Link href="/terms" className="hover:text-on-surface/80 transition-colors py-1">
            Terms
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className="hover:text-on-surface/80 transition-colors py-1">
            Privacy
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/help" className="hover:text-on-surface/80 transition-colors py-1">
            Help
          </Link>
        </div>
      </footer>
    </div>
  );
}
