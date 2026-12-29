"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ExternalLink, Inbox, Trash2 } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { useNotificationStore, type AppNotification } from "@/store/notificationStore";

function NotificationCard({
  notification: n,
  onMarkRead,
  onDismiss,
  onOpen,
}: {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
  onOpen: (n: AppNotification) => void;
}) {
  const isUnread = !n.read;

  return (
    <article
      className={cn(
        "flex items-start gap-3.5 rounded-2xl bg-surface p-5 transition-shadow",
        n.read ? "shadow-card/70 text-on-surface-variant" : "shadow-card ring-2 ring-gold/60 text-on-surface",
      )}
    >
      {/* Unread indicator */}
      <div className="pt-1.5 shrink-0" aria-hidden="true">
        <div
          className={cn(
            "h-2.5 w-2.5 rounded-full transition-colors",
            isUnread ? "bg-gold ring-4 ring-gold/20" : "bg-surface-container-high",
          )}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h4
            className={cn(
              "text-[15px] leading-snug",
              n.read ? "font-medium text-on-surface" : "font-semibold text-on-surface",
            )}
          >
            {n.title}
          </h4>
          <span className="text-[12px] text-on-surface-variant shrink-0 whitespace-nowrap font-medium">
            {timeAgo(n.timestamp)}
          </span>
        </div>
        <p className="text-[14px] text-on-surface-variant leading-relaxed mt-1">
          {n.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-3">
          {n.actionUrl && (
            <button
              type="button"
              onClick={() => onOpen(n)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold hover:bg-gold-hover px-3.5 min-h-[36px] text-[13px] font-semibold text-black/85 transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {n.actionLabel || "View"}
            </button>
          )}
          {isUnread && (
            <button
              type="button"
              onClick={() => onMarkRead(n.id)}
              className="text-[13px] font-semibold text-purple hover:underline transition-colors cursor-pointer min-h-[36px]"
            >
              Mark as read
            </button>
          )}
          <button
            type="button"
            onClick={() => onDismiss(n.id)}
            aria-label={`Dismiss ${n.title}`}
            className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-low hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function NotificationsPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const {
    notifications,
    isLoading,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    fetchNotifications,
  } = useNotificationStore();

  useEffect(() => {
    setMounted(true);
    void fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = mounted ? getUnreadCount() : 0;
  const list = mounted ? notifications : [];

  const handleOpen = (n: AppNotification) => {
    if (!n.read) markAsRead(n.id);
    const url = n.actionUrl;
    if (!url) return;
    if (/^https?:\/\//i.test(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      router.push(url);
    }
  };

  return (
    <div className="min-h-screen bg-surface-low font-sans">
      <main className="mx-auto max-w-2xl px-4 sm:px-6 pt-8 sm:pt-12 pb-16">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gold flex items-center justify-center text-black/85 shrink-0">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[26px] sm:text-[32px] font-medium text-on-surface/90 tracking-tight leading-tight">
                Notifications
              </h1>
              <p className="text-[14px] text-on-surface-variant mt-0.5">
                {unreadCount > 0
                  ? `${unreadCount} unread update${unreadCount !== 1 ? "s" : ""}`
                  : "You're all caught up"}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-surface shadow-card text-[13px] font-semibold text-purple hover:bg-purple-subtle transition-colors cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark all read
            </button>
          )}
        </header>

        {/* List */}
        {!mounted || isLoading ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading notifications">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-surface rounded-2xl shadow-card animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-surface rounded-3xl p-8 shadow-card">
            <div className="h-14 w-14 rounded-2xl bg-gold-subtle flex items-center justify-center mb-4 text-gold-ink">
              <Inbox className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-[20px] font-medium text-on-surface/90">No notifications yet</h2>
            <p className="text-[15px] text-on-surface-variant mt-1.5 max-w-xs leading-relaxed">
              Updates about your bookings, messages, and activity will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((n) => (
              <NotificationCard
                key={n.id}
                notification={n}
                onMarkRead={markAsRead}
                onDismiss={dismissNotification}
                onOpen={handleOpen}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
