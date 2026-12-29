"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { User, Check, Loader2, Camera, Lock, Info } from "lucide-react";
import { toast } from "sonner";
import { ProfileSubpageHeader } from "./ProfileSubpageHeader";
import { useAuth, useAuthStore } from "@/lib/store/authStore";
import { updateMyProfile, uploadAvatar } from "@/lib/api/users";

export function YourInfoPage() {
  const router = useRouter();
  const { user, isAuthenticated, isHydrating } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.email) setEmail(user.email);
      if (user.phone) setPhone(user.phone);
      if (user.avatar) setAvatar(user.avatar);
    }
  }, [user]);

  useEffect(() => {
    if (!isHydrating && !isAuthenticated) {
      router.replace("/auth/login?next=/settings/info");
    }
  }, [isHydrating, isAuthenticated, router]);

  if (!isHydrating && !isAuthenticated) {
    return null;
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Avatar image must be less than 5MB");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const res = await uploadAvatar(file);
      const newAvatarUrl = res.avatarUrl;
      if (newAvatarUrl) {
        setAvatar(newAvatarUrl);
        if (user) {
          useAuthStore.getState().setUser({
            ...user,
            avatar: newAvatarUrl,
          });
        }
        toast.success("Avatar photo updated successfully!");
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to upload photo. Please try again.",
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please provide your name.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateMyProfile({
        name: name.trim(),
        phone: phone.trim() || undefined,
      });

      if (user) {
        useAuthStore.getState().setUser({
          ...user,
          name: updated.name || name.trim(),
          phone: updated.phone || phone.trim(),
          avatar: updated.avatar || user.avatar,
        });
      }

      setIsSaved(true);
      toast.success("Profile information updated successfully!");
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to update profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-low font-sans pb-16">
      <ProfileSubpageHeader title="Personal info" />

      <main className="max-w-2xl mx-auto w-full px-4 sm:px-6 pt-6 sm:pt-8 space-y-5">
        {/* Tip Banner */}
        <div className="bg-gold-subtle/70 rounded-2xl p-4 flex items-start gap-3">
          <div className="h-8 w-8 rounded-xl bg-gold text-black/85 flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-on-surface">Keep your details up to date</p>
            <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">
              Accurate contact details ensure smooth host communication and booking confirmations.
            </p>
          </div>
        </div>

        {/* Profile Card / Form */}
        <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card">
          {/* Avatar Row */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-outline-variant/60">
            <div className="relative w-16 h-16 rounded-2xl bg-surface-low overflow-hidden flex items-center justify-center shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  className="w-full h-full object-cover"
                  alt={name || "User avatar"}
                />
              ) : (
                <User className="w-7 h-7 text-on-surface-variant" />
              )}

              {isUploadingAvatar && (
                <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                </div>
              )}
            </div>

            <div>
              <p className="text-[15px] font-semibold text-on-surface">Profile photo</p>
              <p className="text-[13px] text-on-surface-variant mt-0.5">PNG, JPG or WEBP up to 5MB</p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />

              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 text-[13px] font-semibold text-purple hover:underline cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                <span>{isUploadingAvatar ? "Uploading..." : "Change photo"}</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Kondwani Banda"
                className="w-full min-h-[48px] rounded-2xl bg-surface-low px-4 text-[16px] sm:text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-gold transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[13px] font-semibold text-on-surface">
                  Email address
                </label>
                <span className="text-[12px] text-on-surface-variant flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Primary account ID
                </span>
              </div>
              <input
                type="email"
                value={email}
                disabled
                readOnly
                className="w-full min-h-[48px] rounded-2xl bg-surface-container px-4 text-[15px] text-on-surface-variant cursor-not-allowed select-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-on-surface mb-1.5">
                Phone number (WhatsApp)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+260 97 123 4567"
                className="w-full min-h-[48px] rounded-2xl bg-surface-low px-4 text-[16px] sm:text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-gold transition"
              />
              <p className="text-[12px] text-on-surface-variant mt-1.5">
                Used for instant booking confirmation alerts and host coordination.
              </p>
            </div>

            <div className="pt-5 border-t border-outline-variant/60 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-[14px] font-semibold text-on-surface-variant hover:text-on-surface min-h-[46px] px-5 rounded-2xl bg-surface-low hover:bg-surface-container transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="bg-gold hover:bg-gold-hover text-black/85 rounded-2xl px-6 min-h-[48px] text-[14px] font-semibold transition shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : isSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save changes</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
