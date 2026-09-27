import { Bell, BellRing, Check, Inbox } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { TabId } from "../redOsSpaces";
import { useUnreadNotifications } from "../../kernel/database/hooks/useKernelQueries";
import { NotificationService } from "../../kernel/notifications/NotificationService";
import type { NotificationRecord } from "../../kernel/database/models/platform";
import { tabForCanonicalPath } from "../../kernel/routing/canonicalRoutes";
import { BottomSheet } from "../../shared/ui/BottomSheet";
import { BRAND_SLOT_NOTIFICATIONS, TOPBAR_SLOT_NOTIFICATIONS, useTopbarSlot } from "./shellSlots";
import "./red-notification-center.css";

interface RedNotificationCenterProps {
  onNavigate: (tab: TabId) => void;
}

const notificationService = new NotificationService();
const typeLabels: Record<NotificationRecord["type"], string> = {
  reminder: "Erinnerung", warning: "Warnung", success: "Erfolg", aiSuggestion: "Vorschlag", sync: "Synchronisierung", system: "System",
};

function formatTime(value: string): string {
  if (!Number.isFinite(new Date(value).getTime())) return "Zeitpunkt unbekannt";
  return new Intl.DateTimeFormat("de-CH", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function RedNotificationCenter({ onNavigate }: RedNotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [warningsOnly, setWarningsOnly] = useState(false);
  const [limit, setLimit] = useState(8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const notifications = useUnreadNotifications();
  const warnings = notifications.filter((notification) => notification.type === "warning");
  const filtered = warningsOnly ? warnings : notifications;
  const topbarSlot = useTopbarSlot(TOPBAR_SLOT_NOTIFICATIONS);
  const brandSlot = useTopbarSlot(BRAND_SLOT_NOTIFICATIONS);

  const openNotification = async (id: string, route?: string) => {
    if (busy) return;
    setBusy(true); setError("");
    try {
      await notificationService.markRead(id);
      if (route) {
        const canonical = tabForCanonicalPath(route);
        onNavigate(canonical?.tab ?? (route as TabId));
      }
      setOpen(false);
    } catch {
      setError("Der Hinweis konnte nicht als gelesen gespeichert werden. Bitte erneut versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const markAllRead = async () => {
    if (busy) return;
    setBusy(true); setError("");
    try {
      await Promise.all(notifications.map((notification) => notificationService.markRead(notification.id)));
    } catch {
      setError("Nicht alle Hinweise konnten als gelesen gespeichert werden. Bitte erneut versuchen.");
    } finally {
      setBusy(false);
    }
  };

  /* Ein Auslöser je Umgebung: in der Topbar (Desktop) oder schwebend (Mobile).
   * Immer nur einer davon ist sichtbar — die Topbar ist unter 841px ausgeblendet. */
  const trigger = (platzierung: "topbar" | "brand" | "floating") => (
    <button
      type="button"
      className="red-notification-trigger"
      data-placement={platzierung}
      onClick={() => { setLimit(8); setWarningsOnly(false); setError(""); setOpen(true); }}
      aria-label={notifications.length ? `${notifications.length} ungelesene Hinweise` : "Benachrichtigungen"}
      aria-haspopup="dialog"
    >
      {notifications.length ? <BellRing size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
      {notifications.length > 0 && <span aria-hidden="true">{notifications.length > 99 ? "99+" : notifications.length}</span>}
    </button>
  );

  return (
    <>
      {topbarSlot ? createPortal(trigger("topbar"), topbarSlot) : null}
      {brandSlot ? createPortal(trigger("brand"), brandSlot) : trigger("floating")}
      <BottomSheet
        open={open}
        title="Benachrichtigungen"
        description={notifications.length ? `${notifications.length} ungelesene Hinweise · lokal auf diesem Gerät` : "Erinnerungen und Systemmeldungen an einem Ort."}
        onClose={() => setOpen(false)}
        className="red-notification-sheet"
      >
        {error && <p className="red-notification-error" role="alert">{error}</p>}
        {notifications.length > 0 ? (
          <>
            <div className="red-notification-filter" role="group" aria-label="Hinweise filtern" data-warnings={warningsOnly}>
              <button type="button" aria-pressed={!warningsOnly} onClick={() => { setWarningsOnly(false); setLimit(8); }}>Alle <span>{notifications.length}</span></button>
              <button type="button" aria-pressed={warningsOnly} onClick={() => { setWarningsOnly(true); setLimit(8); }}>Warnungen <span>{warnings.length}</span></button>
            </div>
            <div className="red-notification-list" key={String(warningsOnly)} aria-busy={busy}>
              {filtered.slice(0, limit).map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  data-notification-type={notification.type}
                  disabled={busy}
                  onClick={() => void openNotification(notification.id, notification.route)}
                >
                  <span className="red-notification-dot" aria-hidden="true" />
                  <span>
                    <span className="red-notification-meta">{typeLabels[notification.type]} · Ungelesen</span>
                    <strong>{notification.title}</strong>
                    {notification.message && <small>{notification.message}</small>}
                    <time dateTime={notification.createdAt}>{formatTime(notification.createdAt)}</time>
                  </span>
                </button>
              ))}
              {!filtered.length && <p className="red-notification-filter-empty" role="status">Keine ungelesenen Warnungen.</p>}
            </div>
            {filtered.length > limit && <button type="button" className="red-notification-more" onClick={() => setLimit((value) => value + 8)}>Weitere {Math.min(8, filtered.length - limit)} anzeigen</button>}
            <div className="red-notification-footer">
              <button type="button" disabled={busy} className="red-notification-read-all" onClick={() => void markAllRead()}>
                <Check size={16} aria-hidden="true" /> {busy ? "Speichert …" : "Alle als gelesen markieren"}
              </button>
              {warningsOnly && <small>Gilt für alle {notifications.length} ungelesenen Hinweise.</small>}
            </div>
          </>
        ) : (
          <div className="red-notification-empty">
            <Inbox size={28} aria-hidden="true" />
            <strong>Keine ungelesenen Hinweise</strong>
            <p>Neue Erinnerungen und Systemmeldungen erscheinen hier.</p>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
