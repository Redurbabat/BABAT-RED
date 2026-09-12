import { Bell, BellRing, Check, Inbox } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { TabId } from "../redOsSpaces";
import { useUnreadNotifications } from "../../kernel/database/hooks/useKernelQueries";
import { NotificationService } from "../../kernel/notifications/NotificationService";
import { tabForCanonicalPath } from "../../kernel/routing/canonicalRoutes";
import { BottomSheet } from "../../shared/ui/BottomSheet";
import { BRAND_SLOT_NOTIFICATIONS, TOPBAR_SLOT_NOTIFICATIONS, useTopbarSlot } from "./shellSlots";
import "./red-notification-center.css";

interface RedNotificationCenterProps {
  onNavigate: (tab: TabId) => void;
}

const notificationService = new NotificationService();

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function RedNotificationCenter({ onNavigate }: RedNotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const notifications = useUnreadNotifications();
  const topbarSlot = useTopbarSlot(TOPBAR_SLOT_NOTIFICATIONS);
  const brandSlot = useTopbarSlot(BRAND_SLOT_NOTIFICATIONS);

  const openNotification = async (id: string, route?: string) => {
    await notificationService.markRead(id);
    if (route) {
      const canonical = tabForCanonicalPath(route);
      onNavigate(canonical?.tab ?? (route as TabId));
    }
    setOpen(false);
  };

  const markAllRead = async () => {
    await Promise.all(notifications.map((notification) => notificationService.markRead(notification.id)));
  };

  /* Ein Auslöser je Umgebung: in der Topbar (Desktop) oder schwebend (Mobile).
   * Immer nur einer davon ist sichtbar — die Topbar ist unter 841px ausgeblendet. */
  const trigger = (platzierung: "topbar" | "brand" | "floating") => (
    <button
      type="button"
      className="red-notification-trigger"
      data-placement={platzierung}
      onClick={() => setOpen(true)}
      aria-label={notifications.length ? `${notifications.length} ungelesene Hinweise` : "Benachrichtigungen"}
      aria-haspopup="dialog"
    >
      {notifications.length ? <BellRing size={17} /> : <Bell size={17} />}
      {notifications.length > 0 && <span aria-hidden="true">{Math.min(notifications.length, 99)}</span>}
    </button>
  );

  return (
    <>
      {topbarSlot ? createPortal(trigger("topbar"), topbarSlot) : null}
      {brandSlot ? createPortal(trigger("brand"), brandSlot) : trigger("floating")}
      <BottomSheet
        open={open}
        title="Benachrichtigungen"
        description="Erinnerungen, Warnungen und Systemmeldungen an einem Ort."
        onClose={() => setOpen(false)}
        className="red-notification-sheet"
      >
        {notifications.length > 0 ? (
          <>
            <button type="button" className="red-notification-read-all" onClick={() => void markAllRead()}>
              <Check size={16} /> Alle als gelesen markieren
            </button>
            <div className="red-notification-list">
              {notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  data-notification-type={notification.type}
                  onClick={() => void openNotification(notification.id, notification.route)}
                >
                  <span className="red-notification-dot" aria-hidden="true" />
                  <span>
                    <strong>{notification.title}</strong>
                    {notification.message && <small>{notification.message}</small>}
                    <time dateTime={notification.createdAt}>{formatTime(notification.createdAt)}</time>
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="red-notification-empty">
            <Inbox size={28} />
            <strong>Alles erledigt</strong>
            <p>Neue Erinnerungen und Systemmeldungen erscheinen hier.</p>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
