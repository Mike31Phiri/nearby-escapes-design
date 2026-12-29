"use client";

import { useRouter } from "next/navigation";
import {
  UserCircle,
  History,
  ShieldQuestion,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/store/authStore";

export function AccountSettingsMenu() {
  const router = useRouter();
  const { isAuthenticated, logout } = useAuth();

  const settingsItems = [
    {
      id: "info",
      icon: UserCircle,
      title: "Personal info",
      description: "Update your name, email, and phone number",
      href: "/settings/info",
    },
    {
      id: "history",
      icon: History,
      title: "Trip history",
      description: "View all past stays, escapes, and transfers",
      href: "/settings/history",
    },
    {
      id: "support",
      icon: ShieldQuestion,
      title: "Support & safety",
      description: "Get help, report an issue, or contact team",
      href: "/settings/support",
    },
  ];

  return (
    <div className="space-y-1.5">
      {settingsItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => router.push(item.href)}
            className="group w-full text-left flex items-center justify-between p-3.5 min-h-[60px] rounded-2xl hover:bg-surface-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gold-subtle text-gold-ink flex items-center justify-center shrink-0 group-hover:bg-gold group-hover:text-black/85 transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-on-surface truncate">{item.title}</p>
                <p className="text-[13px] text-on-surface-variant truncate mt-0.5">
                  {item.description}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-on-surface-variant group-hover:text-on-surface group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
          </button>
        );
      })}

      {isAuthenticated && (
        <div className="pt-2 mt-2 border-t border-outline-variant/60">
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="group w-full text-left flex items-center justify-between p-3.5 min-h-[60px] rounded-2xl hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-rose-700">Sign out</p>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  Log out of your account
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-400 group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
}
