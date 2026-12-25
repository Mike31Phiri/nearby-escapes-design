"use client";

import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  ChevronDown,
  Loader2,
  Phone,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  MailCheck,
} from "lucide-react";
import { EnvelopeSimple as MessageSquare } from "@phosphor-icons/react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/authStore";
import * as authApi from "@/lib/api/auth";
import { cn } from "@/lib/utils";

interface AuthPageViewProps {
  defaultTab?: "login" | "register" | "otp" | "reset" | "verify-email";
}

// Password strength
function PasswordStrength({ password }: { password: string }) {
  const getStrength = (val: string) => {
    if (!val)
      return {
        score: 0,
        label: "Enter a password",
        color: "text-neutral-600",
        bar: "bg-surface-container-high",
      };
    if (val.length < 6)
      return { score: 1, label: "Too short", color: "text-red-600", bar: "bg-red-500" };
    if (val.length < 8)
      return { score: 2, label: "Weak", color: "text-gold-ink", bar: "bg-gold" };
    if (val.length < 12) return { score: 3, label: "Good", color: "text-purple", bar: "bg-purple" };
    return { score: 4, label: "Strong", color: "text-emerald-700", bar: "bg-emerald-600" };
  };
  const strength = getStrength(password);
  return (
    <div className="mt-2">
      <div className="flex gap-1.5 mb-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-200",
              i <= strength.score ? strength.bar : "bg-surface-container-high",
            )}
          />
        ))}
      </div>
      <p className={cn("text-[12px] font-medium", strength.color)}>{strength.label}</p>
    </div>
  );
}

// OTP inputs
function OtpInputs({
  value,
  onChange,
  onKeyDown,
  fieldId,
}: {
  value: string[];
  onChange: (index: number, val: string) => void;
  onKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  fieldId: string;
}) {
  return (
    <div className="flex gap-2 sm:gap-2.5 justify-center">
      {value.map((digit, idx) => (
        <input
          key={idx}
          id={`${fieldId}-${idx}`}
          className={cn(
            "w-11 h-12 sm:w-12 sm:h-14 rounded-xl border text-center text-[20px] sm:text-[22px] font-bold text-neutral-900 font-sans tabular-nums outline-none transition-colors duration-150",
            digit
              ? "border-purple bg-purple-subtle/60"
              : "border-transparent bg-surface-low focus:bg-surface focus:border-purple focus:ring-2 focus:ring-purple/15",
          )}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => {
            const clean = e.target.value.replace(/[^0-9]/g, "").slice(-1);
            onChange(idx, clean);
          }}
          onKeyDown={(e) => onKeyDown(idx, e)}
          placeholder="–"
          aria-label={`Digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}

// Submit button
function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full min-h-[48px] py-3 px-6 bg-gold hover:bg-gold-hover active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-black text-[15px] font-bold rounded-full transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

// Reusable input
function InputField({
  icon: Icon,
  rightSlot,
  className,
  ...props
}: {
  icon?: React.ElementType;
  rightSlot?: React.ReactNode;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-neutral-500 pointer-events-none"
          aria-hidden="true"
        />
      )}
      <input
        className={cn(
          "w-full min-h-[46px] py-2.5 rounded-xl border border-transparent bg-surface-low text-[16px] sm:text-[15px] font-normal text-neutral-900 outline-none transition-colors duration-150 focus:bg-surface focus:border-purple focus:ring-2 focus:ring-purple/15 placeholder:text-neutral-500",
          Icon ? "pl-11" : "pl-4",
          rightSlot ? "pr-12" : "pr-4",
          className,
        )}
        {...props}
      />
      {rightSlot && <div className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</div>}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Label className="text-[13px] sm:text-[14px] font-medium text-neutral-800 tracking-normal">
      {children}
    </Label>
  );
}

// Eye toggle
function EyeToggle({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-neutral-600 hover:text-neutral-900 hover:bg-surface-container transition-colors cursor-pointer"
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

  const activeTab = defaultTab;
  // Where to send the user after auth: the page they came from, else home.
  // Only allow internal paths (blocks open-redirects) and never loop back into /auth.
  const redirectTarget = (() => {
    const raw = searchParams.get("next") || searchParams.get("redirect") || "";
    if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/auth")) return "/";
    return raw;
  })();
  const nextQuery = redirectTarget !== "/" ? `?next=${encodeURIComponent(redirectTarget)}` : "";

  // Role-based landing page after sign-in:
  //   admin → admin home, host → host home, guest → last page (or home)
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

  // Helper for extracting clean NestJS / class-validator error messages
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
  }, [activeTab, queryToken, queryCode]);

  const handleOtpChange = (index: number, val: string, fieldId: string) => {
    if (fieldId === "verifyEmail") {
      const current = [...verifyOtp];
      current[index] = val;
      setVerifyOtp(current);
      // Auto submit when 6th digit entered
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
      const nextInput = document.getElementById(`${fieldId}-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    fieldId: string,
  ) => {
    const current =
      fieldId === "verifyEmail"
        ? verifyOtp
        : fieldId === "otp"
          ? otp
          : resetOtp;

    if (e.key === "Backspace" && !current[index] && index > 0) {
      const prevInput = document.getElementById(`${fieldId}-${index - 1}`);
      prevInput?.focus();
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

      // Prompt guest if email is pending verification
      if (!user.isVerified || user.verificationStatus === "PENDING") {
        toast.info("Please verify your email address to continue.");
        const nextParam = redirectTarget !== "/" ? `&next=${encodeURIComponent(redirectTarget)}` : "";
        router.push(`/auth/verify-email?email=${encodeURIComponent(user.email)}${nextParam}`);
        return;
      }

      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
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
      toast.error("You must agree to the Terms of Service.");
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
        res.message || "Registration successful! A 6-digit verification code has been sent to your email.",
      );
      const nextParam = redirectTarget !== "/" ? `&next=${encodeURIComponent(redirectTarget)}` : "";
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
      if (!resetEmail) {
        toast.error("Please enter your email.");
        return;
      }
      setLoading(true);
      try {
        await authApi.forgotPassword(resetEmail);
        toast.success("Reset link sent! Check your inbox.");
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
        await authApi.verifyOtp({ email: resetEmail, otp: code });
        toast.success("Code verified! Set your new password.");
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
          email: resetEmail,
          otp: resetOtp.join(""),
          newPassword,
        });
        toast.success("Password reset! Please sign in.");
        setTimeout(() => router.push(`/auth/login${nextQuery}`), 800);
      } catch (err: any) {
        toast.error(getErrorMessage(err, "Failed to reset password."));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyEmailSubmit = async (
    e?: React.FormEvent,
    customCode?: string,
  ) => {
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
      toast.success(res.message || "Email verified successfully! Welcome to Nearby Escapes.");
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
      toast.success(res.message || "A new verification code has been sent to your email.");
    } catch (err: any) {
      toast.error(
        getErrorMessage(err, "Could not resend verification code. Please try again."),
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white-warm font-sans">
      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-6 pt-7 pb-4 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-1.5 no-underline group whitespace-nowrap">
          <span className="text-[24px] font-bold text-neutral-900 tracking-tight">Nearby</span>
          <span className="font-script text-purple text-[32px] leading-none">
            Escapes
          </span>
        </Link>
      </header>

      {/* Centered Unified Card Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
        <div className="w-full max-w-[460px]">
          {/* Main Card (single soft elevation, no heavy border) */}
          <div className="bg-surface rounded-3xl shadow-card p-6 sm:p-9">
            {/* Quick Segment Switcher (Login / Register) */}
            {(activeTab === "login" || activeTab === "register") && (
              <div className="grid grid-cols-2 p-1 bg-surface-container rounded-2xl mb-7 gap-1">
                <button
                  type="button"
                  onClick={() => router.push(`/auth/login${nextQuery}`)}
                  className={cn(
                    "min-h-[44px] px-3 py-2 text-[14px] rounded-xl transition-all duration-150 whitespace-nowrap cursor-pointer",
                    activeTab === "login"
                      ? "bg-surface text-neutral-900 font-bold shadow-sm"
                      : "text-neutral-600 font-medium hover:text-neutral-900",
                  )}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/auth/register${nextQuery}`)}
                  className={cn(
                    "min-h-[44px] px-3 py-2 text-[14px] rounded-xl transition-all duration-150 whitespace-nowrap cursor-pointer",
                    activeTab === "register"
                      ? "bg-surface text-neutral-900 font-bold shadow-sm"
                      : "text-neutral-600 font-medium hover:text-neutral-900",
                  )}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* 1. LOGIN TAB */}
            {activeTab === "login" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="mb-6">
                  <h1 className="text-[28px] sm:text-[32px] font-bold text-neutral-900 tracking-tight leading-tight text-balance">
                    Welcome back
                  </h1>
                  <p className="text-[16px] text-neutral-600 mt-1.5 leading-relaxed">
                    Sign in to manage your bookings and saved escapes
                  </p>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel>Email address</FieldLabel>
                  <InputField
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
                    <FieldLabel>Password</FieldLabel>
                    <Link
                      href="/auth/reset"
                      className="text-[13px] font-semibold text-purple hover:underline whitespace-nowrap"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <InputField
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

                <div className="pt-2">
                  <SubmitButton loading={loading}>Sign In</SubmitButton>
                </div>

                <div className="pt-2 text-center text-[13px] sm:text-[14px] text-neutral-600">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => router.push(`/auth/register${nextQuery}`)}
                    className="font-semibold text-purple hover:underline cursor-pointer"
                  >
                    Sign up now
                  </button>
                </div>
              </form>
            )}

            {/* 2. REGISTER TAB */}
            {activeTab === "register" && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="mb-5">
                  <h1 className="text-[28px] sm:text-[32px] font-bold text-neutral-900 tracking-tight leading-tight text-balance">
                    Join Nearby Escapes
                  </h1>
                  <p className="text-[14px] sm:text-[15px] text-neutral-600 mt-1.5 leading-relaxed">
                    Create an account to book stays, tours &amp; transfers across Zambia
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel>First name</FieldLabel>
                    <InputField
                      type="text"
                      placeholder="Thandeka"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Last name</FieldLabel>
                    <InputField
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
                  <FieldLabel>Email address</FieldLabel>
                  <InputField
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
                  <FieldLabel>Phone number (optional)</FieldLabel>
                  <div className="flex gap-2">
                    <div className="min-h-[46px] flex items-center gap-1.5 px-3.5 rounded-xl bg-surface-low text-[14px] font-semibold text-neutral-900 shrink-0 tabular-nums">
                      🇿🇲 +260
                    </div>
                    <div className="flex-1 min-w-0">
                      <InputField
                        icon={Phone}
                        type="tel"
                        placeholder="97 123 4567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel>Create password</FieldLabel>
                  <InputField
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

                <div className="flex items-start gap-2.5 pt-1">
                  <Checkbox
                    id="terms"
                    checked={agreeTerms}
                    onCheckedChange={(v) => setAgreeTerms(!!v)}
                    className="mt-1"
                  />
                  <Label
                    htmlFor="terms"
                    className="text-[13px] text-neutral-600 font-normal leading-relaxed cursor-pointer"
                  >
                    I agree to the{" "}
                    <Link href="/terms" className="text-purple underline font-medium">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-purple underline font-medium">
                      Privacy Policy
                    </Link>
                  </Label>
                </div>

                <div className="pt-2">
                  <SubmitButton loading={loading}>Create Account</SubmitButton>
                </div>

                <div className="pt-1 text-center text-[13px] sm:text-[14px] text-neutral-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => router.push(`/auth/login${nextQuery}`)}
                    className="font-semibold text-purple hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>

                <div className="pt-4 text-center text-[13px] text-neutral-600 border-t border-outline-variant/60 mt-2">
                  Looking to list your property, tour, or transfer?{" "}
                  <Link
                    href="/become-host"
                    className="font-semibold text-purple hover:underline inline-flex items-center gap-0.5"
                  >
                    Become a Host
                  </Link>
                </div>
              </form>
            )}

            {/* 3. OTP TAB */}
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
                    const fullPhone = phone.startsWith("+260") ? phone : `+260${phone.replace(/\s/g, "")}`;
                    const res = await authApi.verifyOtp({ phone: fullPhone, otp: code });
                    if (res.user) {
                      setUser(res.user);
                    }
                    toast.success("Verification successful! Logging you in...");
                    router.replace(destinationFor(res.user));
                  } catch (err: any) {
                    toast.error(err.response?.data?.message || "Invalid or expired verification code.");
                  } finally {
                    setLoading(false);
                  }
                }}
                className="space-y-6 text-center"
              >
                <div>
                  <div className="h-14 w-14 rounded-2xl bg-gold-muted flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="h-7 w-7 text-gold-ink" weight="regular" />
                  </div>
                  <h1 className="text-[28px] sm:text-[32px] font-bold text-neutral-900 tracking-tight leading-tight">
                    Verify phone number
                  </h1>
                  <p className="text-[14px] text-neutral-600 mt-2 leading-relaxed max-w-xs mx-auto">
                    We sent a 6-digit code to{" "}
                    <strong className="text-neutral-900 font-semibold tabular-nums">
                      +260 {phone || "97 ••• ••34"}
                    </strong>
                    . Expires in 10 minutes.
                  </p>
                </div>

                <OtpInputs
                  value={otp}
                  onChange={(i, v) => handleOtpChange(i, v, "otp")}
                  onKeyDown={(i, e) => handleOtpKeyDown(i, e, "otp")}
                  fieldId="otp"
                />

                <div className="text-[13px] sm:text-[14px] text-neutral-600">
                  Didn&apos;t receive the code?{" "}
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const fullPhone = phone.startsWith("+260") ? phone : `+260${phone.replace(/\s/g, "")}`;
                        await authApi.sendOtp({ phone: fullPhone });
                        setSecs(59);
                        toast.success("Verification code re-sent.");
                      } catch {
                        toast.error("Could not resend code. Please try again.");
                      }
                    }}
                    className="font-semibold text-purple hover:underline cursor-pointer"
                  >
                    Resend code
                  </button>{" "}
                  · <span className="font-semibold text-neutral-800 tabular-nums">{formatTimer(secs)}</span>
                </div>

                <SubmitButton loading={loading}>Verify &amp; Continue</SubmitButton>

                <button
                  type="button"
                  onClick={() => router.push(`/auth/register${nextQuery}`)}
                  className="text-[13px] text-neutral-600 hover:text-neutral-900 font-medium inline-flex items-center justify-center gap-1.5 mx-auto transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Change phone number
                </button>
              </form>
            )}

            {/* 4. RESET TAB */}
            {activeTab === "reset" && (
              <form onSubmit={handleResetSubmit} className="space-y-5">
                <div>
                  <h1 className="text-[28px] sm:text-[32px] font-bold text-neutral-900 tracking-tight leading-tight">
                    Reset password
                  </h1>
                  <p className="text-[14px] sm:text-[15px] text-neutral-600 mt-1.5 leading-relaxed">
                    Follow the steps below to regain access to your account
                  </p>
                </div>

                {/* Step indicator */}
                <div className="flex items-center gap-2">
                  {[
                    { num: 1, label: "Email", done: resetStep > 1, active: resetStep === 1 },
                    { num: 2, label: "Verify", done: resetStep > 2, active: resetStep === 2 },
                    { num: 3, label: "New pass", done: false, active: resetStep === 3 },
                  ].map((step, i) => (
                    <Fragment key={step.num}>
                      <div
                        className={cn(
                          "flex items-center gap-1.5 text-[12px] sm:text-[13px] font-medium transition-colors whitespace-nowrap",
                          step.done
                            ? "text-purple font-semibold"
                            : step.active
                              ? "text-neutral-900 font-semibold"
                              : "text-neutral-600",
                        )}
                      >
                        <div
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold tabular-nums transition-colors",
                            step.done
                              ? "bg-purple text-white"
                              : step.active
                                ? "bg-gold text-black"
                                : "bg-surface-container text-neutral-600",
                          )}
                        >
                          {step.done ? <Check className="h-3.5 w-3.5" /> : step.num}
                        </div>
                        <span>{step.label}</span>
                      </div>
                      {i < 2 && (
                        <div
                          className={cn(
                            "flex-1 h-0.5 rounded-full transition-colors",
                            step.done ? "bg-purple" : "bg-surface-container-high",
                          )}
                        />
                      )}
                    </Fragment>
                  ))}
                </div>

                {resetStep === 1 && (
                  <div className="space-y-1.5">
                    <FieldLabel>Enter your registered email</FieldLabel>
                    <InputField
                      icon={Mail}
                      type="email"
                      placeholder="you@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                {resetStep === 2 && (
                  <div className="space-y-3">
                    <FieldLabel>Verification code</FieldLabel>
                    <p className="text-[14px] text-neutral-600 leading-relaxed">
                      We sent a 6-digit code to{" "}
                      <strong className="text-neutral-900 font-semibold">{resetEmail}</strong>
                    </p>
                    <OtpInputs
                      value={resetOtp}
                      onChange={(i, v) => handleOtpChange(i, v, "resetOtp")}
                      onKeyDown={(i, e) => handleOtpKeyDown(i, e, "resetOtp")}
                      fieldId="resetOtp"
                    />
                  </div>
                )}

                {resetStep === 3 && (
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <FieldLabel>New password</FieldLabel>
                      <InputField
                        icon={Lock}
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Create new password"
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
                    </div>
                    <div className="space-y-1.5">
                      <FieldLabel>Confirm new password</FieldLabel>
                      <InputField
                        icon={Lock}
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter new password"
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
                    ? "Send Reset Code"
                    : resetStep === 2
                      ? "Verify Code"
                      : "Save New Password"}
                </SubmitButton>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => router.push(`/auth/login${nextQuery}`)}
                    className="text-[13px] text-neutral-600 hover:text-neutral-900 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                  </button>
                </div>
              </form>
            )}

            {/* 5. VERIFY EMAIL TAB */}
            {activeTab === "verify-email" && (
              <form onSubmit={handleVerifyEmailSubmit} className="space-y-6 text-center">
                <div>
                  <div className="h-14 w-14 rounded-2xl bg-gold-muted text-gold-ink flex items-center justify-center mx-auto mb-4">
                    <MailCheck className="h-7 w-7" />
                  </div>
                  <h1 className="text-[28px] sm:text-[32px] font-bold text-neutral-900 tracking-tight leading-tight">
                    Verify your email
                  </h1>
                  <p className="text-[14px] text-neutral-600 mt-2 leading-relaxed max-w-sm mx-auto">
                    We sent a 6-digit confirmation code to:
                  </p>

                  {isEditingEmail ? (
                    <div className="mt-3 flex items-center gap-2 max-w-xs mx-auto">
                      <div className="flex-1 min-w-0">
                        <InputField
                          type="email"
                          value={emailEditValue}
                          onChange={(e) => setEmailEditValue(e.target.value)}
                          placeholder="you@example.com"
                          className="text-[14px]"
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
                        className="min-h-[46px] px-4 bg-gold hover:bg-gold-hover text-black rounded-xl text-[13px] font-bold shrink-0 transition-colors cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="mt-1.5 flex items-center justify-center gap-2 flex-wrap">
                      <span className="font-semibold text-neutral-900 text-[14px]">
                        {verifyEmailAddress || "your email"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsEditingEmail(true)}
                        className="text-[13px] font-semibold text-purple hover:underline cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <FieldLabel>Enter 6-digit code</FieldLabel>
                  <OtpInputs
                    value={verifyOtp}
                    onChange={(i, v) => handleOtpChange(i, v, "verifyEmail")}
                    onKeyDown={(i, e) => handleOtpKeyDown(i, e, "verifyEmail")}
                    fieldId="verifyEmail"
                  />
                </div>

                <div className="text-[13px] sm:text-[14px] text-neutral-600">
                  Didn&apos;t receive the code?{" "}
                  {verifySecs > 0 ? (
                    <span className="font-medium text-neutral-600">
                      Resend in{" "}
                      <span className="font-semibold text-neutral-900 tabular-nums">
                        {formatTimer(verifySecs)}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      className="font-semibold text-purple hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Resend code
                    </button>
                  )}
                </div>

                <SubmitButton loading={loading}>Verify Email</SubmitButton>

                <div className="pt-2 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => router.push(`/auth/login${nextQuery}`)}
                    className="text-[13px] text-neutral-600 hover:text-neutral-900 font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Return to Sign In
                  </button>
                  <p className="text-[13px] text-neutral-600">
                    Need help?{" "}
                    <Link href="/help" className="text-purple font-medium hover:underline">
                      Contact Support
                    </Link>
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Global Bottom Footer */}
      <footer className="w-full py-6 px-4 text-center text-[13px] text-neutral-600">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-2 font-medium">
          <Link href="/terms" className="hover:text-neutral-900 transition-colors">
            Terms of Service
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className="hover:text-neutral-900 transition-colors">
            Privacy Policy
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/help" className="hover:text-neutral-900 transition-colors">
            Help Center
          </Link>
        </div>
        <p>© 2026 Nearby Escapes Zambia. All rights reserved.</p>
      </footer>
    </div>
  );
}
