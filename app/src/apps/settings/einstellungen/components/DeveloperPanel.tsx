import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useRedLook } from "../../../../settings/redLook";
import { KERNEL_EVENTS, letzteEvents, on, type KernelEvent } from "../../../../core/kernel";

/* ============================================================
 * 🛠️ Developer-Panel (RED OS Control Center, S10) — read-only:
 * Live-FPS, Speicherbelegung (localStorage), DB-Statistik (Einträge
 * je Bereich), aktueller Look + Umgebung, KI-Anbieter-Status.
 * SICHERHEIT: zeigt NIE Schlüssel/Geheimnisse (openaiKey,
 * ollamaSecret, Tresor-Inhalte werden nicht einmal angefasst).
 * ============================================================ */

function fmtKb(bytes: number): string {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

/** Live-FPS: zählt rAF-Frames pro Sekunde — nur solange gemountet. */
function useFps(): number {
  const [fps, setFps] = useState(0);
  useEffect(() => {
    let raf = 0, frames = 0, start = performance.now();
    const loop = (t: number) => {
      frames++;
      if (t - start >= 1000) {
        setFps(Math.round((frames * 1000) / (t - start)));
        frames = 0;
        start = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return fps;
}

export function DeveloperPanel() {
  const [db] = useDB();
  const look = useRedLook();
  const fps = useFps();
  const [inspektor, setInspektor] = useState<string>("");
  const startZeit = useRef(performance.now());

  const speicher = useMemo(() => {
    const eintraege: { key: string; groesse: number }[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        eintraege.push({ key, groesse: (localStorage.getItem(key) || "").length * 2 });
      }
    } catch { /* blockiert — dann eben leer */ }
    eintraege.sort((a, b) => b.groesse - a.groesse);
    return { eintraege: eintraege.slice(0, 6), gesamt: eintraege.reduce((s, e) => s + e.groesse, 0) };
  }, [db]); // eslint-disable-line react-hooks/exhaustive-deps -- neu rechnen, wenn sich Daten ändern

  const statistik = useMemo(() => {
    const z = (n: unknown[] | undefined) => n?.length ?? 0;
    return [
      ["Notizen", z(db.redOs?.notizen)], ["Karteikarten", z(db.flashcards)],
      ["Fächer", z(db.faecher)], ["Ziele", z(db.ziele)],
      ["Gewohnheiten", z(db.gewohnheiten)], ["Bücher", z(db.buecher)],
      ["Rezepte", z(db.rezepte)], ["Kontakte", z(db.kontakte)],
      ["Finanz-Buchungen", z(db.finanzen?.eintraege)], ["Hausaufgaben", z(db.hausaufgaben)],
      ["Chats", z(db.redOs?.chats)], ["Atlas-Orte", z(db.atlas?.orte)],
    ] as [string, number][];
  }, [db]);

  // DB-Inspektor: Top-Level-Bereiche read-only als gekürztes JSON.
  // Sensible Bereiche sind KOMPLETT ausgeschlossen.
  const GESPERRT = new Set(["passwoerter", "tagebuch", "pwHash", "pinHash"]);
  const bereiche = Object.keys(db as unknown as Record<string, unknown>)
    .filter((k) => !GESPERRT.has(k))
    .sort();
  const inspektorText = useMemo(() => {
    if (!inspektor) return "";
    try {
      const wert = (db as unknown as Record<string, unknown>)[inspektor];
      // Rekursive Redaktion statt Einzel-Allowlist: JEDES Feld, dessen Name nach
      // Geheimnis riecht (key/token/secret/hash/passwort), wird maskiert — auch tief
      // verschachtelt (anthropicKey, git.token, sidecars, music). Private Bereiche
      // (intima) werden komplett ausgeblendet. „Zeigt NIE Schlüssel" gilt damit echt.
      const GEHEIM = /key|token|secret|hash|passwor/i;
      const PRIVAT = new Set(["intima", "tagebuch", "passwoerter"]);
      const redigiere = (v: unknown): unknown => {
        if (v === null || typeof v !== "object") return v;
        if (Array.isArray(v)) return v.map(redigiere);
        const out: Record<string, unknown> = {};
        for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
          if (PRIVAT.has(k)) { out[k] = "(privat — ausgeblendet)"; continue; }
          out[k] = GEHEIM.test(k) && x != null && typeof x !== "object" ? "•••" : redigiere(x);
        }
        return out;
      };
      const text = JSON.stringify(redigiere(wert), null, 1) ?? "undefined";
      return text.length > 4000 ? text.slice(0, 4000) + "\n… (gekürzt)" : text;
    } catch {
      return "(nicht lesbar)";
    }
  }, [inspektor, db]);

  // 📟 500er #419: Kernel-Event-Live-Ticker (Debug light) — Ring-Puffer + Live-Abo.
  const [events, setEvents] = useState<KernelEvent[]>(() => letzteEvents());
  useEffect(() => on("*", () => setEvents([...letzteEvents()])), []);

  const laufzeit = Math.round((performance.now() - startZeit.current) / 1000);
  const zeile = { display: "flex", justifyContent: "space-between", gap: 10, padding: "5px 0", fontSize: 13, borderBottom: "1px solid rgba(148,163,184,0.12)" } as const;

  return (
    <div style={{ display: "grid", gap: 14, fontFamily: "ui-monospace, monospace" }}>
      {/* FPS + Umgebung */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <span className="wow-chip" data-testid="dev-fps">🎞 {fps} FPS</span>
        <span className="wow-chip">⏱ Session {laufzeit}s</span>
        <span className="wow-chip">🖥 {window.innerWidth}×{window.innerHeight} @{Math.round((window.devicePixelRatio || 1) * 100) / 100}x</span>
        <span className="wow-chip">🎨 {look.mode} · anim {look.anim} · 3D {look.three} · {look.nav}</span>
      </div>

      {/* 📟 500er #419: Kernel-Event-Live-Ticker — was die Module gerade melden */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginBottom: 6 }}>📟 Kernel-Ereignisse (live, nur Speicher)</div>
        {events.length === 0 ? (
          <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine Ereignisse in dieser Session — Module melden hier z. B. notiz.neu oder buchung.neu.</div>
        ) : (
          <div style={{ display: "grid", gap: 3, maxHeight: 180, overflowY: "auto" }} data-e2e="kernel-ticker">
            {[...events].reverse().slice(0, 15).map((ev, i) => (
              <div key={`${ev.zeit}-${i}`} style={{ fontSize: 11.5, display: "flex", gap: 8, alignItems: "baseline" }}>
                <span style={{ opacity: 0.45, minWidth: 56 }}>{ev.zeit.slice(11, 19)}</span>
                <span>{KERNEL_EVENTS[ev.name]?.ico ?? "•"} {KERNEL_EVENTS[ev.name]?.label ?? ev.name}</span>
                {ev.detail && <span style={{ opacity: 0.55, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.detail}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Speicher */}
      <div>
        <strong style={{ fontSize: 13 }}>💾 localStorage — gesamt {fmtKb(speicher.gesamt)}</strong>
        {speicher.eintraege.map((e) => (
          <div key={e.key} style={zeile}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{e.key}</span>
            <span>{fmtKb(e.groesse)}</span>
          </div>
        ))}
      </div>

      {/* DB-Statistik */}
      <div>
        <strong style={{ fontSize: 13 }}>🗃 Datenbank (Einträge je Bereich)</strong>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "2px 16px" }}>
          {statistik.map(([name, anzahl]) => (
            <div key={name} style={zeile}>
              <span>{name}</span>
              <span data-testid={`dev-stat-${name}`}>{anzahl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KI-Anbieter (nie Schlüssel!) */}
      <div>
        <strong style={{ fontSize: 13 }}>🤖 KI-Anbieter</strong>
        <div style={zeile}><span>Provider</span><span>{db.redOs?.kiProvider ?? "ollama"}</span></div>
        <div style={zeile}><span>Modell</span><span>{db.redOs?.kiProvider === "openai" ? (db.redOs?.openaiModel || "—") : (db.redOs?.ollamaModel || "—")}</span></div>
        <div style={zeile}><span>Schlüssel</span><span>{db.redOs?.openaiKey ? "gesetzt (•••)" : "keiner"}</span></div>
      </div>

      {/* DB-Inspektor (read-only) */}
      <div>
        <strong style={{ fontSize: 13 }}>🔍 DB-Inspektor (nur lesen — Tresor & Tagebuch ausgeschlossen)</strong>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "8px 0" }}>
          {bereiche.map((b) => (
            <button key={b} className="wow-chip" style={inspektor === b ? { outline: "2px solid var(--wow-accent)" } : undefined}
              onClick={() => setInspektor(inspektor === b ? "" : b)}>
              {b}
            </button>
          ))}
        </div>
        {inspektor && (
          <pre style={{
            maxHeight: 260, overflow: "auto", fontSize: 11.5, lineHeight: 1.5,
            background: "rgba(0,0,0,0.35)", borderRadius: 12, padding: 12,
            border: "1px solid rgba(148,163,184,0.2)", whiteSpace: "pre-wrap", wordBreak: "break-word",
          }}>{inspektorText}</pre>
        )}
      </div>
    </div>
  );
}
