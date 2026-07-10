import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { Flashcard } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { berechneGami } from "../lernen/services/GamificationService";
import { zaehleKartenLernung } from "../lernen/services/LernAktivitaetService";
import {
  fsrsBewerte,
  fsrsFaellige,
  recallStatistik,
  recallWahrscheinlichkeit,
  warumJetzt,
  type RecallBewertung,
} from "./services/FsrsService";

/* ============================================================
 * RED Recall — der Review-Kern des Learning Space.
 *
 * Fächerübergreifende Wiederholung ALLER Karteikarten (db.flashcards)
 * mit einem echten FSRS-4.5-Scheduler (FsrsService). Zeigt transparent,
 * WARUM eine Karte jetzt dran ist („Recall 62 % · seit 3 Tagen fällig").
 * Additiv: schreibt nur in die FSRS-Felder, lässt SM-2 unberührt.
 * ============================================================ */

const BEWERTUNGEN: { b: RecallBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "✖ Nochmal", farbe: "#e5534b" },
  { b: 1, label: "😅 Schwer", farbe: "#e8b339" },
  { b: 2, label: "👍 Gut", farbe: "#3fb950" },
  { b: 3, label: "⚡ Einfach", farbe: "#38bdf8" },
];

function Kennzahl({ wert, label, sub, farbe }: { wert: string; label: string; sub?: string; farbe: string }) {
  return (
    <div className="wow-card" style={{ padding: 14, minWidth: 120, flex: 1 }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: farbe, lineHeight: 1 }}>{wert}</div>
      <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

export function RedRecall({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [fachFilter, setFachFilter] = useState<string>("");
  const [zeigeAntwort, setZeigeAntwort] = useState(false);
  const [gelernt, setGelernt] = useState(0);

  const alleKarten: Flashcard[] = db.flashcards || [];
  const faecher = db.faecher || [];
  const fachName = (id: string) => faecher.find((f) => f.id === id)?.name || "Ohne Fach";

  // 🔧 Debug-Handle (Muster wie __uniGraph) — nur für E2E/FSRS-Sanity.
  useEffect(() => {
    (window as unknown as { __redRecall?: unknown }).__redRecall = {
      fsrsBewerte, recallWahrscheinlichkeit, warumJetzt, recallStatistik, fsrsFaellige,
    };
  }, []);

  const stat = useMemo(() => recallStatistik(db.flashcards || []), [db.flashcards]);
  const gami = useMemo(() => berechneGami(db), [db]);

  // Fächer, die überhaupt Karten haben (für die Filter-Chips)
  const fachChips = useMemo(() => {
    const map = new Map<string, number>();
    for (const k of db.flashcards || []) map.set(k.fachId, (map.get(k.fachId) ?? 0) + 1);
    return [...map.entries()].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);
  }, [db.flashcards]);

  const gefiltert = fachFilter ? alleKarten.filter((k) => k.fachId === fachFilter) : alleKarten;
  const faellig = fsrsFaellige(gefiltert);
  const karte: Flashcard | undefined = faellig[0];

  const bewerte = (b: RecallBewertung) => {
    if (!karte) return;
    const patch = fsrsBewerte(karte, b);
    update((d) => {
      d.flashcards = (d.flashcards || []).map((k) => (k.id === karte.id ? { ...k, ...patch } : k));
      zaehleKartenLernung(d);
    });
    setZeigeAntwort(false);
    setGelernt((g) => g + 1);
    if (faellig.length === 1) showToast("🎉 Alle fälligen Karten wiederholt!");
  };

  const leer = alleKarten.length === 0;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground />
      <div style={{ position: "relative", maxWidth: 780, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <GlowRing value={stat.masteryProzent} size={54} color="#a78bfa" />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🧠 RED Recall</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Fächerübergreifende Wiederholung mit FSRS — dein Gehirn zur richtigen Zeit.
            </div>
          </div>
        </div>

        {/* Progress-Core */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "14px 0 18px" }}>
          <Kennzahl wert={String(stat.faellig)} label="heute fällig" sub={`von ${stat.gesamt} Karten`} farbe="#38bdf8" />
          <Kennzahl wert={`${stat.masteryProzent} %`} label="gefestigt" sub="Stabilität ≥ 21 Tage" farbe="#3fb950" />
          <Kennzahl wert={`${stat.oRecall} %`} label="Ø Recall-Stärke" sub={`${stat.geuebt} geübt`} farbe="#a78bfa" />
          <Kennzahl wert={`${gami.streak}🔥`} label="Lern-Streak" sub={`Level ${gami.level} · ${gami.titel}`} farbe="#e8b339" />
        </div>

        {leer ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center" }}>
            <div style={{ fontSize: 40 }}>📇</div>
            <h2 style={{ marginTop: 8 }}>Noch keine Karten</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              RED Recall wiederholt deine Karteikarten aus allen Fächern. Lege oder importiere zuerst Karten an.
            </p>
            <button onClick={() => onNavigate("flashcards")} style={{ fontWeight: 600 }}>📇 Zu den Karteikarten</button>
          </div>
        ) : (
          <>
            {/* Fach-Filter */}
            {fachChips.length > 1 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                <button onClick={() => { setFachFilter(""); setZeigeAntwort(false); }}
                  className="wow-chip" aria-pressed={!fachFilter}
                  style={{ fontSize: 12.5, opacity: fachFilter ? 0.55 : 1 }}>
                  Alle ({alleKarten.length})
                </button>
                {fachChips.map(({ id, n }) => (
                  <button key={id} onClick={() => { setFachFilter(id); setZeigeAntwort(false); }}
                    className="wow-chip" aria-pressed={fachFilter === id}
                    style={{ fontSize: 12.5, opacity: fachFilter === id ? 1 : 0.55 }}>
                    {fachName(id)} ({n})
                  </button>
                ))}
              </div>
            )}

            {!karte ? (
              <div className="wow-card" style={{ padding: 28, textAlign: "center" }}>
                <div style={{ fontSize: 40 }}>🎉</div>
                <h2 style={{ marginTop: 8 }}>Fertig für heute!</h2>
                <p style={{ opacity: 0.7, fontSize: 14 }}>
                  {gelernt > 0 ? `${gelernt} Karte${gelernt === 1 ? "" : "n"} wiederholt. ` : ""}
                  {fachFilter ? "In diesem Fach ist nichts mehr fällig." : "Alle fälligen Karten sind durch."}
                </p>
                {fachFilter && (
                  <button onClick={() => setFachFilter("")} style={{ marginTop: 6 }}>Alle Fächer zeigen</button>
                )}
              </div>
            ) : (
              <div className="wow-card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <span className="wow-chip" style={{ fontSize: 11.5 }}>{fachName(karte.fachId)}</span>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>
                    Karte {gelernt + 1} · {faellig.length} fällig
                  </span>
                </div>

                {/* „Warum jetzt?" */}
                <div style={{ fontSize: 11.5, opacity: 0.7, marginBottom: 10 }} data-testid="warum-jetzt">
                  🔎 {warumJetzt(karte)}
                </div>

                <div style={{
                  minHeight: 150, display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center", fontSize: 19, padding: 24, borderRadius: 14, background: "var(--panel-2, rgba(255,255,255,.04))",
                }}>
                  <div>
                    <div>{karte.front}</div>
                    {zeigeAntwort && (
                      <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-c)", color: "var(--accent-c, #38bdf8)", fontWeight: 600 }}>
                        {karte.back}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16, flexWrap: "wrap" }}>
                  {!zeigeAntwort ? (
                    <button onClick={() => setZeigeAntwort(true)} style={{ fontWeight: 600, padding: "10px 26px" }}>
                      Antwort zeigen
                    </button>
                  ) : (
                    BEWERTUNGEN.map(({ b, label, farbe }) => (
                      <button key={b} onClick={() => bewerte(b)} style={{ borderColor: farbe, color: farbe }}>
                        {label}
                      </button>
                    ))
                  )}
                </div>

                <div style={{ fontSize: 10.5, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
                  Aktueller Recall ≈ {Math.round(recallWahrscheinlichkeit(karte) * 100)} % · FSRS plant die nächste Fälligkeit automatisch.
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
