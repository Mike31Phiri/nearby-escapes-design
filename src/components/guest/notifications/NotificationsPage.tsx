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
        "flex items-start gap-3.5 rounded-xl border p-4 transition-all duration-150",
        n.read
          ? "bg-white border-neutral-200/80 text-neutral-600"
          : "bg-white border-purple/30 shadow-xs text-neutral-900",
      )}
    >
      {/* Unread indicator */}
      <div className="pt-1.5 shrink-0" aria-hidden="true">
        <div
          className={cn(
            "h-2 w-2 rounded-full transition-colors",
            isUnread ? "bg-purple ring-2 ring-purple/20" : "bg-neutral-200",
          )}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h4
            className={cn(
              "text-[13px] sm:text-sm leading-snug",
              n.read ? "font-medium text-neutral-700" : "font-bold text-neutral-900",
            )}
          >
            {n.title}
          </h4>
          <span className="text-[11px] text-neutral-400 shrink-0 whitespace-nowrap font-medium">
            {timeAgo(n.timestamp)}
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-neutral-500 leading-relaxed mt-1">
          {n.description}
        </p>

        <div className="flex items-center gap-3 mt-2.5">
          {n.actionUrl && (
            <button
              type="button"
              onClick={() => onOpen(n)}
              className="inline-flex items-center gap-1 rounded-full bg-purple/10 px-2.5 py-1 text-[11px] font-semibold text-purple hover:bg-purple/15 transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              {n.actionLabel || "View"}
            </button>
          )}
          {isUnread && (
            <button
              type="button"
              onClick={() => onMarkRead(n.id)}
              className="text-[11px] font-medium text-neutral-500 hover:text-purple transition-colors cursor-pointer"
            >
              Mark as read
            </button>
          )}
          <button
            type="button"
            onClick={() => onDismiss(n.id)}
            aria-label={`Dismiss ${n.title}`}
            className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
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
    <div className="min-h-screen bg-[#faf8f4] font-sans">
      <main className="mx-auto max-w-2xl px-4 md:px-6 pt-8 md:pt-12 pb-16">
        {/* Header */}
        <header className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-200/80">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-purple/10 flex items-center justify-center text-purple">
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-neutral-900">Notifications</h1>
              <p className="text-xs text-neutral-500 mt-0.5 font-medium">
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
              className="flex items-center gap-1.5 text-xs font-semibold text-purple hover:underline cursor-pointer py-1 px-2"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </button>
          )}
        </header>

        {/* List */}
        {!mounted || isLoading ? (
          <div className="space-y-2.5" aria-busy="true" aria-label="Loading notifications">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-white rounded-xl border border-neutral-100 animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-neutral-200/60 p-8 shadow-2xs">
            <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center mb-3 text-neutral-400">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-neutral-800">No notifications yet</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs leading-relaxed">
              Updates about your bookings, messages, and activity will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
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
