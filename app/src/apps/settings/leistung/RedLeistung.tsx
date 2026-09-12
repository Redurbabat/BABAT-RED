import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { STORAGE_KEY } from "../../../database/store";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { leseWebVitals, vitalAmpel } from "../../../settings/webVitals";

/* ============================================================
 * 📉 RED Leistung (Blueprint ARCH-012) — Performance-/Speicher-
 * Monitor: localStorage-Belegung je Schlüssel, größte DB-Bereiche,
 * Browser-Speicher-Quota. REIN lesend, ohne KI, kein neuer State.
 * ============================================================ */

const kb = (n: number) => (n / 1024).toFixed(1) + " KB";

function localStorageGroessen(): { key: string; bytes: number }[] {
  const out: { key: string; bytes: number }[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      out.push({ key: k, bytes: (localStorage.getItem(k) ?? "").length * 2 }); // UTF-16 ≈ 2 B/Zeichen
    }
  } catch { /* egal */ }
  return out.sort((a, b) => b.bytes - a.bytes).slice(0, 12);
}

export function RedLeistung() {
  const [db] = useDB();
  const [quota, setQuota] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => {
      if (e.usage !== undefined && e.quota !== undefined) setQuota({ usage: e.usage, quota: e.quota });
    }).catch(() => {});
  }, []);

  const keys = useMemo(() => localStorageGroessen(), []);
  const dbBytes = keys.find((k) => k.key === STORAGE_KEY)?.bytes ?? 0;

  const bereiche = useMemo(() => {
    const r = leseRedOs(db);
    const groesse = (v: unknown) => { try { return JSON.stringify(v ?? null).length * 2; } catch { return 0; } };
    return [
      { label: "🧠 Notizen", anzahl: r.notizen.length, bytes: groesse(r.notizen) },
      { label: "💬 KI-Chats", anzahl: r.chats.length, bytes: groesse(r.chats) },
      { label: "🃏 Flashcards", anzahl: db.flashcards.length, bytes: groesse(db.flashcards) },
      { label: "📅 Kalender", anzahl: db.kalender.length, bytes: groesse(db.kalender) },
      { label: "💰 Finanzen", anzahl: db.finanzen?.eintraege?.length ?? 0, bytes: groesse(db.finanzen) },
      { label: "🗣 Lexis", anzahl: Object.values(r.lexis?.sprachen ?? {}).reduce((a, sp) => a + (sp?.woerter?.length ?? 0), 0), bytes: groesse(r.lexis) },
      { label: "📓 Tagebuch (nur Größe)", anzahl: db.tagebuch.length, bytes: groesse(db.tagebuch) },
    ].sort((a, b) => b.bytes - a.bytes);
  }, [db]);

  const warnung = dbBytes > 3_500_000; // localStorage-Limit ~5 MB

  // 🚦 Füllstand-Ampel (500er #430): immer sichtbar, oben, mit Balken.
  const LIMIT = 5_000_000;
  const anteil = Math.min(100, (dbBytes / LIMIT) * 100);
  const ampel = dbBytes > 3_500_000
    ? { farbe: "#f87171", ico: "🔴", text: "Kritisch — Backup machen und große Bereiche entlasten." }
    : dbBytes > 2_000_000
      ? { farbe: "#fbbf24", ico: "🟡", text: "Wird voller — im Blick behalten." }
      : { farbe: "#34d399", ico: "🟢", text: "Alles im grünen Bereich." };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#94a3b8" />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📉 Leistung &amp; Speicher</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wo dein Speicher hingeht — rein lesend, alles lokal.</div>
        </div>

        <div className="wow-card" data-e2e="speicher-ampel" style={{ padding: 14, marginBottom: 12, borderLeft: `3px solid ${ampel.farbe}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
            <b style={{ fontSize: 14 }}>{ampel.ico} Datenbank: {kb(dbBytes)} von ~5 MB</b>
            <span style={{ fontSize: 12, opacity: 0.7 }}>{anteil.toFixed(0)} %</span>
          </div>
          <div role="progressbar" aria-valuenow={Math.round(anteil)} aria-valuemin={0} aria-valuemax={100} aria-label="Speicher-Anteil" style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.09)", overflow: "hidden", marginTop: 8 }}>
            <div style={{ height: "100%", width: `${anteil}%`, background: ampel.farbe, transition: "width .3s" }} />
          </div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>{ampel.text}</div>
        </div>
        {/* Scout S-009: echte Nutzer-Messwerte statt Bauchgefühl — rein lokal */}
        {Object.keys(leseWebVitals()).length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="web-vitals">
            <b style={{ fontSize: 12.5 }}>Gefühlte Geschwindigkeit (Core Web Vitals, dieses Gerät)</b>
            <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap", fontSize: 13 }}>
              {Object.entries(leseWebVitals()).map(([name, v]) => (
                <span key={name}>
                  {vitalAmpel(name, v.wert)} <b>{name}</b>{" "}
                  {name === "CLS" ? v.wert.toFixed(3) : `${Math.round(v.wert)} ms`}
                </span>
              ))}
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 6 }}>
              LCP = größtes Element sichtbar · INP = Reaktion auf Eingaben · CLS = Layout-Springen. Nur lokal gespeichert.
            </div>
          </div>
        )}
        {/* 500er #467: Startzeit-Budget — gemessen bei jedem App-Boot (main.tsx) */}
        {(() => {
          let zeiten: { ms: number; zeit: string }[] = [];
          try { const raw = JSON.parse(localStorage.getItem("redOs.bootZeiten") ?? "[]"); if (Array.isArray(raw)) zeiten = raw; } catch { /* egal */ }
          if (!zeiten.length) return null;
          const letzte = zeiten[0];
          const schnitt = Math.round(zeiten.reduce((a, z) => a + z.ms, 0) / zeiten.length);
          return (
            <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="boot-zeit">
              <b style={{ fontSize: 12.5 }}>🚀 App-Startzeit (bis zum ersten Bild)</b>
              <div style={{ marginTop: 8, fontSize: 12.5 }}>
                Letzter Start: <b style={{ color: letzte.ms > 3000 ? "var(--red-ink-schlecht)" : letzte.ms > 1500 ? "var(--red-ink-warn)" : "var(--red-ink-gut)" }}>{letzte.ms} ms</b>
                <span style={{ opacity: 0.6 }}> · Ø der letzten {zeiten.length}: {schnitt} ms</span>
              </div>
            </div>
          );
        })()}

        {warnung && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, borderLeft: "3px solid #f87171" }}>
            <b style={{ fontSize: 13 }}>⚠️ Deine Datenbank ist {kb(dbBytes)} groß</b> — localStorage endet bei ~5 MB.
            Große Datenmengen (Bilder/Videos) gehören in Dokumente (IndexedDB).
          </div>
        )}

        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <b style={{ fontSize: 12.5 }}>Datenbank-Bereiche (größte zuerst)</b>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {bereiche.map((b) => (
              <div key={b.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                <span>{b.label} <span style={{ opacity: 0.5 }}>({b.anzahl})</span></span>
                <span style={{ opacity: 0.7 }}>{kb(b.bytes)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <b style={{ fontSize: 12.5 }}>localStorage-Schlüssel (Top 12)</b>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {keys.map((k) => (
              <div key={k.key} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontFamily: "ui-monospace, monospace" }}>
                <span style={{ opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis" }}>{k.key}</span>
                <span style={{ opacity: 0.6, whiteSpace: "nowrap", marginLeft: 8 }}>{kb(k.bytes)}</span>
              </div>
            ))}
          </div>
        </div>

        {quota && (
          <div className="wow-card" style={{ padding: 14 }}>
            <b style={{ fontSize: 12.5 }}>Browser-Speicher (inkl. IndexedDB)</b>
            <div style={{ marginTop: 8, fontSize: 12.5, opacity: 0.75 }}>
              {(quota.usage / 1048576).toFixed(1)} MB belegt von {(quota.quota / 1048576).toFixed(0)} MB verfügbar
            </div>
            <div role="progressbar" aria-valuenow={Math.round(Math.min(100, (quota.usage / quota.quota) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Speicherkontingent" style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.09)", overflow: "hidden", marginTop: 6 }}>
              <div style={{ height: "100%", width: `${Math.min(100, (quota.usage / quota.quota) * 100)}%`, background: "#94a3b8" }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
