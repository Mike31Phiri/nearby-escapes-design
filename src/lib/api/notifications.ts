import apiClient from "./client";
import type { AppNotification, NotificationType } from "@/store/notificationStore";

/**
 * Notifications API — matches the NestJS notifications controller.
 *
 *   GET    /api/notifications                → { success, meta, data: [...] }
 *   GET    /api/notifications/unread-count   → { success, unreadCount }
 *   PATCH  /api/notifications/:id/read       → { success, data: { id, read, unreadCount } }
 *   POST   /api/notifications/read-all       → { success, data: { markedCount, unreadCount } }
 *   DELETE /api/notifications/:id            → { success, data: { deletedId } }
 *
 * All routes require the signed-in user's JWT cookie/Bearer token.
 */

export interface BackendNotification {
  id: string;
  userId?: string;
  /** Lowercase NotificationType from the DB enum, e.g. "booking_confirmed". */
  type?: string;
  title?: string;
  description?: string;
  timestamp?: string;
  createdAt?: string;
  read?: boolean;
  isRead?: boolean;
  actionUrl?: string | null;
  actionLabel?: string | null;
  metadata?: Record<string, unknown>;
}

export interface NotificationsMeta {
  total: number;
  unreadCount: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface NotificationsResponse {
  success: boolean;
  meta: NotificationsMeta;
  data: BackendNotification[];
}

export interface NotificationsQuery {
  page?: number;
  limit?: number;
  type?: NotificationType | "all" | string;
  unreadOnly?: boolean;
}

/** Types the frontends know how to style. Anything else falls back to "system". */
const KNOWN_TYPES: NotificationType[] = [
  "booking_confirmed",
  "booking_cancelled",
  "booking_request",
  "checked_in",
  "checked_out",
  "review_received",
  "message",
  "system",
  "listing_approved",
  "listing_rejected",
  "property_approved",
  "property_rejected",
  "payout",
  "promotion",
];

/** Map a backend notification row into the frontend notification model. */
export function mapNotification(n: BackendNotification): AppNotification {
  const rawType = String(n.type || "system").toLowerCase();
  const type = (KNOWN_TYPES.includes(rawType as NotificationType)
    ? rawType
    : "system") as NotificationType;
  const metadata = (n.metadata ?? undefined) as AppNotification["metadata"];
  const meta = (n.metadata ?? {}) as Record<string, any>;
  return {
    id: String(n.id),
    userId: n.userId,
    type,
    title: n.title || "Notification",
    description: n.description || "",
    timestamp: n.timestamp || n.createdAt || new Date().toISOString(),
    read: Boolean(n.read ?? n.isRead),
    actionUrl: n.actionUrl || undefined,
    actionLabel: n.actionLabel || "View",
    guestId: meta.guestId || meta.guestUserId,
    hostId: meta.hostId || meta.hostUserId,
    metadata,
  };
}

/**
 * Fetch notifications for the signed-in user.
 * Returns `null` when the request fails, so the store can keep its local list.
 */
export async function getNotifications(
  query?: NotificationsQuery,
): Promise<AppNotification[] | null> {
  try {
    const params: Record<string, unknown> = {};
    if (query?.page) params.page = query.page;
    if (query?.limit) params.limit = query.limit;
    if (query?.unreadOnly) params.unreadOnly = true;
    if (query?.type && query.type !== "all") params.type = String(query.type).toLowerCase();

    const { data } = await apiClient.get<NotificationsResponse | BackendNotification[]>(
      "/notifications",
      { params: Object.keys(params).length ? params : undefined },
    );
    const rawList = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
    return rawList.map(mapNotification);
  } catch (err) {
    console.error("getNotifications API error:", err);
    return null;
  }
}

/** Unread badge count. Returns `null` on failure. */
export async function getUnreadNotificationCount(): Promise<number | null> {
  try {
    const { data } = await apiClient.get<{ unreadCount?: number }>(
      "/notifications/unread-count",
    );
    return typeof data?.unreadCount === "number" ? data.unreadCount : null;
  } catch (err) {
    console.error("getUnreadNotificationCount API error:", err);
    return null;
  }
}

/** PATCH /notifications/:id/read */
export async function markNotificationAsRead(id: string): Promise<boolean> {
  try {
    await apiClient.patch(`/notifications/${id}/read`);
    return true;
  } catch (err) {
    console.error(`markNotificationAsRead(${id}) API error:`, err);
    return false;
  }
}

/** POST /notifications/read-all */
export async function markAllNotificationsAsRead(): Promise<boolean> {
  try {
    await apiClient.post("/notifications/read-all");
    return true;
  } catch (err) {
    console.error("markAllNotificationsAsRead API error:", err);
    return false;
  }
}

/** DELETE /notifications/:id */
export async function dismissNotification(id: string): Promise<boolean> {
  try {
    await apiClient.delete(`/notifications/${id}`);
    return true;
  } catch (err) {
    console.error(`dismissNotification(${id}) API error:`, err);
    return false;
  }
}
