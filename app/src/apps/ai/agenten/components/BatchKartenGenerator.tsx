import type React from "react";
import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { kiVorschlaege, type KartenVorschlag } from "../../../learning/lernen/services/KartenVorschlagService";
import { addFlashcard, istKartenDuplikat } from "../../../learning/flashcards/services/FlashcardsService";
import { KiFehler } from "../services/OllamaService";
import { KiOfflineHinweis } from "./KiOfflineHinweis";

/* ============================================================
 * 🎴 Batch-Karten-Generator (500er #391)
 * „Notiz → Karteikarten-VORSCHLÄGE": Nutzer wählt eine Notiz,
 * RED erzeugt via kiChat (→ kiVorschlaege, robuste JSON/Text-
 * Extraktion) ~10 Frage/Antwort-Entwürfe. Jeder Vorschlag ist
 * klar als „Entwurf" markiert und wird EINZELN übernommen
 * (echte Lernkarte via addFlashcard, duplikatsicher) oder
 * verworfen. Nichts wird automatisch gespeichert.
 * Ohne KI: einheitlicher KiOfflineHinweis.
 * Wiederverwendung: kiVorschlaege · addFlashcard · istKartenDuplikat.
 * ============================================================ */

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

type Status = "entwurf" | "uebernommen" | "verworfen" | "duplikat";
interface Eintrag extends KartenVorschlag { status: Status; }

/** Verbindungs-/Auth-Probleme → einheitlicher Offline-Hinweis; alles andere
 * (Modell leer, keine verwertbaren Karten) als konkrete Fehlermeldung zeigen. */
function istOffline(e: unknown): boolean {
  return e instanceof KiFehler && (e.art === "netzwerk" || e.art === "auth");
}

export function BatchKartenGenerator({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const notizen = useMemo(
    () =>
      leseRedOs(db)
        .notizen.filter((n) => !n.vorlage && n.ordner !== "archive" && n.inhalt.trim().length >= 20)
        .sort((a, b) => (b.geaendert || "").localeCompare(a.geaendert || "")),
    [db],
  );
  const [notizId, setNotizId] = useState<string>(() => notizen[0]?.id ?? "");
  const [laedt, setLaedt] = useState(false);
  const [offline, setOffline] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [vorschlaege, setVorschlaege] = useState<Eintrag[]>([]);

  const gewaehlt = notizen.find((n) => n.id === notizId) || null;

  const erzeugen = async () => {
    if (!gewaehlt || laedt) return;
    setLaedt(true);
    setOffline(false);
    setFehler(null);
    setVorschlaege([]);
    try {
      const karten = await kiVorschlaege(dbStore.getSnapshot(), gewaehlt.titel, gewaehlt.inhalt, 10);
      setVorschlaege(karten.map((k) => ({ ...k, status: "entwurf" as Status })));
      showToast(`🎴 ${karten.length} Karten-Vorschläge erzeugt.`);
    } catch (e) {
      if (istOffline(e)) setOffline(true);
      else setFehler(e instanceof Error ? e.message : "Unbekannter Fehler.");
    } finally {
      setLaedt(false);
    }
  };

  // Seiteneffekte (update/Toast) bewusst VOR dem setState — Updater müssen pure
  // bleiben, sonst legt der StrictMode-Doppelaufruf die Karte doppelt an.
  const uebernehmen = (i: number) => {
    const v = vorschlaege[i];
    if (!v || v.status !== "entwurf") return;
    if (istKartenDuplikat(dbStore.getSnapshot(), v.front)) {
      showToast("ℹ️ Diese Karte gibt es schon.");
      setVorschlaege((vs) => vs.map((x, j) => (j === i ? { ...x, status: "duplikat" } : x)));
      return;
    }
    update(addFlashcard(v.front, v.back, "", ["ki"]));
    showToast("✓ Karteikarte angelegt.");
    setVorschlaege((vs) => vs.map((x, j) => (j === i ? { ...x, status: "uebernommen" } : x)));
  };

  const verwerfen = (i: number) =>
    setVorschlaege((vs) => vs.map((x, j) => (j === i && x.status === "entwurf" ? { ...x, status: "verworfen" } : x)));

  const offen = vorschlaege.filter((v) => v.status === "entwurf").length;

  return (
    <div style={panel} data-e2e="batch-karten">
      <div style={panelTitle}>🎴 Notiz → Karten-Vorschläge</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 10, lineHeight: 1.5 }}>
        Wähle eine Notiz — RED erzeugt daraus ~10 Karteikarten-<b>Entwürfe</b>. Du übernimmst jeden einzeln als echte Lernkarte.
      </div>

      {notizen.length === 0 ? (
        <div style={{ fontSize: 13, color: "var(--muted-c)" }}>
          Noch keine passenden Notizen. Lege im Bereich <b>Wissen</b> eine Notiz mit etwas Inhalt an.
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select
            value={notizId}
            onChange={(e) => {
              setNotizId(e.target.value);
              setVorschlaege([]);
              setOffline(false);
              setFehler(null);
            }}
            aria-label="Notiz für Karten-Vorschläge wählen"
            style={{ flex: 1, minWidth: 180 }}
          >
            {notizen.map((n) => (
              <option key={n.id} value={n.id}>
                {n.titel || "Ohne Titel"}
              </option>
            ))}
          </select>
          <button onClick={erzeugen} disabled={!gewaehlt || laedt} style={{ background: "var(--accent-c)", color: "#fff", whiteSpace: "nowrap" }}>
            {laedt ? "⏳ erzeugt…" : "🎴 Vorschläge erzeugen"}
          </button>
        </div>
      )}

      {vorschlaege.length > 0 && (
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }} data-e2e="karten-vorschlaege">
          <div style={{ fontSize: 11.5, color: "var(--muted-c)" }}>
            {offen > 0 ? `${offen} offene Entwürfe — einzeln übernehmen oder verwerfen.` : "Alle Vorschläge bearbeitet."}
          </div>
          {vorschlaege.map((v, i) => (
            <div
              key={i}
              style={{
                border: "1px solid var(--border-c)",
                borderRadius: 10,
                padding: "9px 11px",
                background: "var(--panel-2)",
                opacity: v.status === "verworfen" ? 0.45 : 1,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{v.front}</div>
              <div style={{ fontSize: 12.5, color: "var(--muted-c)", lineHeight: 1.5 }}>{v.back}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 7, alignItems: "center", flexWrap: "wrap" }}>
                {v.status === "entwurf" ? (
                  <>
                    <span
                      style={{
                        fontSize: 10.5,
                        padding: "1px 8px",
                        borderRadius: 999,
                        border: "1px solid var(--border-c)",
                        color: "var(--muted-c)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ✎ Entwurf – noch nicht übernommen
                    </span>
                    <button
                      onClick={() => uebernehmen(i)}
                      title="Als echte Lernkarte übernehmen"
                      style={{ fontSize: 11.5, padding: "3px 9px", background: "rgba(201,167,106,0.16)", border: "1px solid rgba(201,167,106,0.5)", color: "#c9a76a" }}
                    >
                      ✓ Übernehmen
                    </button>
                    <button onClick={() => verwerfen(i)} title="Vorschlag verwerfen" style={{ fontSize: 11.5, padding: "3px 9px" }}>
                      ✕ Verwerfen
                    </button>
                  </>
                ) : v.status === "uebernommen" ? (
                  <span style={{ fontSize: 10.5, padding: "1px 8px", borderRadius: 999, border: "1px solid rgba(201,167,106,0.5)", background: "rgba(201,167,106,0.12)", color: "#c9a76a", whiteSpace: "nowrap" }}>
                    ✓ als Karte übernommen
                  </span>
                ) : v.status === "duplikat" ? (
                  <span style={{ fontSize: 10.5, padding: "1px 8px", borderRadius: 999, border: "1px solid var(--border-c)", color: "var(--muted-c)", whiteSpace: "nowrap" }}>
                    • gibt es schon
                  </span>
                ) : (
                  <span style={{ fontSize: 10.5, padding: "1px 8px", borderRadius: 999, border: "1px solid var(--border-c)", color: "var(--muted-c)", whiteSpace: "nowrap" }}>
                    ✕ verworfen
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {fehler && (
        <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(181,103,95,0.5)", background: "rgba(181,103,95,0.1)", fontSize: 12.5 }}>
          ❌ {fehler}
        </div>
      )}
      {offline && !laedt && <KiOfflineHinweis kompakt />}
    </div>
  );
}
