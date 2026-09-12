import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { DB } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { iso } from "../../../utils/date";
import { ros, leseRedOs } from "../../brain/wissen/services/WissenService";
import { fsrsFaellige } from "../../learning/recall/services/FsrsService";
import { sammleFokus } from "../../projects/fokus/services/FokusService";

/* ============================================================
 * 🔔 RED Erinnerungen — lokale Benachrichtigungen (opt-in, ohne Server).
 * Web Notification API: solange die App offen ist, meldet RED einmal pro Tag
 * fällige Karten & offene Aufgaben. Nichts verlässt das Gerät.
 * ============================================================ */

const AKZENT = "#e0404d";

function setzeAktiv(aktiv: boolean) {
  return (db: DB) => { const r = ros(db); r.pings = { ...(r.pings ?? { aktiv: false }), aktiv }; };
}
function markiereTag(tag: string) {
  return (db: DB) => { const r = ros(db); r.pings = { ...(r.pings ?? { aktiv: true }), letzteFuerTag: tag }; };
}

function unterstuetzt(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function RedPings({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const pings = leseRedOs(db).pings ?? { aktiv: false };
  const [perm, setPerm] = useState<NotificationPermission>(unterstuetzt() ? Notification.permission : "denied");

  const faellig = useMemo(() => fsrsFaellige(db.flashcards || [], iso(new Date())).length, [db]);
  const offen = useMemo(() => sammleFokus(db).length, [db]);

  // Einmal pro Tag melden, wenn aktiv + erlaubt (nur solange App offen)
  useEffect(() => {
    if (!pings.aktiv || !unterstuetzt() || Notification.permission !== "granted") return;
    const heute = iso(new Date());
    if (pings.letzteFuerTag === heute) return;
    const teile: string[] = [];
    if (faellig > 0) teile.push(`${faellig} Karte(n) fällig`);
    if (offen > 0) teile.push(`${offen} offene Aufgabe(n)`);
    if (!teile.length) return;
    try {
      new Notification("RED erinnert dich", { body: teile.join(" · "), tag: "red-daily" });
      update(markiereTag(heute));
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pings.aktiv, faellig, offen]);

  const aktivieren = async () => {
    if (!unterstuetzt()) { showToast("Dieser Browser kann keine Benachrichtigungen"); return; }
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") { update(setzeAktiv(true)); showToast("Benachrichtigungen aktiviert"); }
    else showToast("Im Browser nicht erlaubt");
  };

  const test = () => {
    if (!unterstuetzt() || Notification.permission !== "granted") { showToast("Erst aktivieren"); return; }
    try { new Notification("RED Test 🔔", { body: "So sehen deine Erinnerungen aus." }); showToast("Test gesendet"); }
    catch { showToast("Konnte nicht senden"); }
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔔 RED Erinnerungen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Lokale Benachrichtigungen — opt-in, nichts verlässt dein Gerät.</div>
        </div>

        <div className="wow-card" style={{ padding: 18, marginBottom: 14 }}>
          {!unterstuetzt() ? (
            <div style={{ opacity: 0.75 }}>Dieser Browser unterstützt keine Benachrichtigungen.</div>
          ) : perm !== "granted" ? (
            <>
              <div style={{ fontSize: 14, marginBottom: 10 }}>Erlaube Benachrichtigungen, damit RED dich an Fälliges erinnert.</div>
              <button className="wow-btn" style={{ fontWeight: 600 }} onClick={aktivieren}>🔔 Benachrichtigungen aktivieren</button>
              {perm === "denied" && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>Im Browser blockiert — bitte in den Seiten-Einstellungen erlauben.</div>}
            </>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>Tägliche Erinnerung</div>
                <div style={{ fontSize: 12, opacity: 0.65 }}>Einmal pro Tag: fällige Karten & offene Aufgaben (solange RED offen ist).</div>
              </div>
              <Toggle on={pings.aktiv} onChange={(v) => { update(setzeAktiv(v)); showToast(v ? "An" : "Aus"); }} label="Erinnerungen" />
            </div>
          )}
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Das würde RED heute melden</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span className="wow-chip">🧠 {faellig} Karten fällig</span>
            <span className="wow-chip">✅ {offen} offene Aufgaben</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            {perm === "granted" && <button className="wow-chip" onClick={test}>🔔 Test-Benachrichtigung</button>}
            <button className="wow-chip" onClick={() => onNavigate("recall")}>Zu Recall →</button>
            <button className="wow-chip" onClick={() => onNavigate("fokus")}>Zu Fokus →</button>
          </div>
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center" }}>
          Hinweis: Browser-Benachrichtigungen erscheinen nur, solange RED geöffnet ist (keine Server-Pushes).
        </div>
      </div>
    </div>
  );
}
