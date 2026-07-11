import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { Flashcard } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { berechneGami } from "../lernen/services/GamificationService";
import { zaehleKartenLernung } from "../lernen/services/LernAktivitaetService";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { iso } from "../../../utils/date";
import {
  fsrsBewerte,
  fsrsFaellige,
  recallStatistik,
  recallWahrscheinlichkeit,
  warumJetzt,
  type RecallBewertung,
} from "./services/FsrsService";
import { KartenText, hatCloze } from "../flashcards/components/KartenText";
import { LernHeatmap } from "../lernen/components/LernHeatmap";
import { getSoundStil, spieleErfolg, spieleWechsel } from "../../../settings/redSound";
import { sprich, ttsVerfuegbar } from "../lexis/services/AudioService";
import { hash } from "../../../utils/canvas";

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
  const [limit, setLimit] = useState(0); // 500er #184: 0 = alle
  const [spaeter, setSpaeter] = useState<string[]>([]); // 500er #198
  const [zufall, setZufall] = useState(false); // 500er #195: deterministisch je Tag gemischt
  const [partner, setPartner] = useState(false); // 500er #191: Karte wird vorgelesen
  const [fachStats, setFachStats] = useState(false); // 500er #194
  const [fokus, setFokus] = useState(false); // TL-Feature: ablenkungsfreier Vollbild-Fokusmodus
  const [sessionBew, setSessionBew] = useState<{ b: RecallBewertung; fachId: string }[]>([]); // Fokus-Sitzungsprotokoll
  const [fokusStartZeit, setFokusStartZeit] = useState(0);

  const alleKarten: Flashcard[] = db.flashcards || [];
  const faecher = db.faecher || [];
  const fachName = (id: string) => faecher.find((f) => f.id === id)?.name || "Ohne Fach";

  // 🔧 Debug-Handle (Muster wie __uniGraph) — nur für E2E/FSRS-Sanity.
  useEffect(() => {
    (window as unknown as { __redRecall?: unknown }).__redRecall = {
      fsrsBewerte, recallWahrscheinlichkeit, warumJetzt, recallStatistik, fsrsFaellige,
    };
  }, []);

  // Dep [db] statt [db.flashcards]: der Store mutiert flashcards IN PLACE
  // (stabile Referenz) → sonst blieben Mastery-%/„heute fällig"/Ø-Recall stale.
  const stat = useMemo(() => recallStatistik(db.flashcards || []), [db]);
  const gami = useMemo(() => berechneGami(db), [db]);

  // Fächer, die überhaupt Karten haben (für die Filter-Chips)
  const fachChips = useMemo(() => {
    const map = new Map<string, number>();
    for (const k of db.flashcards || []) map.set(k.fachId, (map.get(k.fachId) ?? 0) + 1);
    return [...map.entries()].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);
  }, [db]); // [db], nicht [db.flashcards]: in-place-mutiertes Array (siehe oben)

  const gefiltert = fachFilter ? alleKarten.filter((k) => k.fachId === fachFilter) : alleKarten;
  const faelligRoh = fsrsFaellige(gefiltert);
  const heuteIso = iso(new Date());
  // 500er #195: Zufalls-Reihenfolge — deterministisch je Tag (hash), kein Flakern
  const basis = zufall ? [...faelligRoh].sort((a, b) => hash(a.id + heuteIso) - hash(b.id + heuteIso)) : faelligRoh;
  // 500er #198: „später"-Karten ans Session-Ende schieben; #184: Session-Limit.
  const sortiert = [...basis.filter((k) => !spaeter.includes(k.id)), ...basis.filter((k) => spaeter.includes(k.id))];
  const faellig = limit > 0 ? sortiert.slice(0, limit) : sortiert;
  const karte: Flashcard | undefined = faellig[0];

  // 500er #191: Lernpartner-Modus — RED liest vor, du antwortest mündlich
  useEffect(() => {
    if (!partner || !karte) return;
    sprich(zeigeAntwort ? karte.back : karte.front, "de");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner, karte?.id, zeigeAntwort]);

  // 500er #181: „Heute geschafft" aus der Lern-Aktivität (Phase 4).
  const heuteGeschafft = leseRedOs(db).lernAktivitaet?.[iso(new Date())] ?? 0;
  const ringProzent = heuteGeschafft + faelligRoh.length > 0
    ? Math.round((heuteGeschafft / (heuteGeschafft + faelligRoh.length)) * 100) : 100;

  // 500er #187: schwerste geübte Karten (niedrigste FSRS-Stabilität).
  const schwerste = alleKarten
    .filter((k) => (k.fsrsWdh ?? 0) > 0)
    .sort((a, b) => (a.fsrsS ?? 99) - (b.fsrsS ?? 99))
    .slice(0, 5);

  const bewerte = (b: RecallBewertung) => {
    if (!karte) return;
    const patch = fsrsBewerte(karte, b);
    update((d) => {
      d.flashcards = (d.flashcards || []).map((k) => (k.id === karte.id ? { ...k, ...patch } : k));
      zaehleKartenLernung(d);
    });
    // 500er #185: Ton-Feedback über den globalen Sound-Stil (Standard AUS)
    if (getSoundStil() !== "aus") (b >= 2 ? spieleErfolg : spieleWechsel)();
    // TL-Feature: im Fokusmodus die Bewertung fürs Sitzungs-Fazit mitschreiben
    if (fokus) setSessionBew((s) => [...s, { b, fachId: karte.fachId }]);
    setZeigeAntwort(false);
    setGelernt((g) => g + 1);
    if (faellig.length === 1) showToast("🎉 Alle fälligen Karten wiederholt!");
  };

  const leer = alleKarten.length === 0;

  // TL-Feature: Tastatursteuerung NUR im Fokusmodus — Leertaste deckt auf,
  // 1–4 bewerten, Esc verlässt. Reuse von bewerte()/zeigeAntwort/karte.
  useEffect(() => {
    if (!fokus) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setFokus(false); return; }
      if (!karte) return;
      if (!zeigeAntwort) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); setZeigeAntwort(true); }
        return;
      }
      if (["1", "2", "3", "4"].includes(e.key)) { e.preventDefault(); bewerte((Number(e.key) - 1) as RecallBewertung); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fokus, zeigeAntwort, karte?.id]);

  // Fokus automatisch beenden, wenn die Warteschlange leer ist und alles erledigt.
  const fokusFertig = fokus && !karte;

  // TL-Feature: Sitzungs-Fazit aus dem mitgeschriebenen Protokoll ableiten.
  const sessionDauerMin = fokusStartZeit ? Math.max(1, Math.round((Date.now() - fokusStartZeit) / 60000)) : 0;
  const bewCount = [0, 1, 2, 3].map((b) => sessionBew.filter((x) => x.b === b).length);
  const fachFazit = (() => {
    const m = new Map<string, number>();
    for (const x of sessionBew) m.set(x.fachId, (m.get(x.fachId) ?? 0) + 1);
    return [...m.entries()].map(([id, n]) => ({ name: fachName(id), n })).sort((a, b) => b.n - a.n).slice(0, 4);
  })();

  if (fokus) {
    return (
      <div data-e2e="fokus-overlay" role="dialog" aria-label="Fokus-Wiederholung"
        style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#0b0d12",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
        <button onClick={() => setFokus(false)} aria-label="Fokus verlassen (Esc)" data-e2e="fokus-exit"
          style={{ position: "absolute", top: 16, right: 16, background: "none", border: "1px solid rgba(255,255,255,0.2)", color: "inherit", borderRadius: 10, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>
          ✕ Esc
        </button>
        {/* Fortschritt: erledigt / verbleibend */}
        <div style={{ position: "absolute", top: 20, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, fontSize: 12.5, opacity: 0.7 }}>
          <span data-e2e="fokus-fortschritt">✅ {gelernt} erledigt</span>
          <span>· {faellig.length} übrig</span>
        </div>
        <div style={{ height: 4, width: "min(560px, 90vw)", background: "rgba(255,255,255,0.1)", borderRadius: 2, position: "absolute", top: 48, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${gelernt + faellig.length > 0 ? Math.round((gelernt / (gelernt + faellig.length)) * 100) : 100}%`, background: "#a78bfa", transition: "width .3s" }} />
        </div>

        {fokusFertig ? (
          <div style={{ textAlign: "center", maxWidth: 520 }} data-e2e="fokus-fazit">
            <div style={{ fontSize: 54 }}>🎉</div>
            <h2 style={{ margin: "8px 0" }}>Fokus-Session fertig</h2>
            <p style={{ opacity: 0.7, margin: "0 0 4px" }}>
              <b>{gelernt}</b> {gelernt === 1 ? "Karte" : "Karten"} wiederholt{sessionDauerMin > 0 ? ` · ${sessionDauerMin} Min` : ""}. Stark durchgezogen.
            </p>
            {/* Bewertungs-Verteilung dieser Sitzung */}
            {gelernt > 0 && (
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", margin: "14px 0" }} data-e2e="fokus-fazit-bew">
                {BEWERTUNGEN.map((x, i) => (
                  <div key={x.b} style={{ minWidth: 66, padding: "8px 10px", borderRadius: 10, border: `1px solid ${x.farbe}55` }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: x.farbe, lineHeight: 1 }}>{bewCount[i]}</div>
                    <div style={{ fontSize: 10.5, opacity: 0.7, marginTop: 3 }}>{x.label}</div>
                  </div>
                ))}
              </div>
            )}
            {/* Fächer-Aufschlüsselung */}
            {fachFazit.length > 0 && (
              <div style={{ fontSize: 12.5, opacity: 0.75, marginBottom: 10 }}>
                {fachFazit.map((f) => `${f.name} (${f.n})`).join(" · ")}
              </div>
            )}
            {/* Ausblick: was noch fällig ist */}
            <p style={{ fontSize: 12.5, opacity: 0.65, marginBottom: 12 }}>
              {faelligRoh.length > 0
                ? `Noch ${faelligRoh.length} ${faelligRoh.length === 1 ? "Karte" : "Karten"} fällig — nochmal Fokus?`
                : "Alles Fällige ist durch. 🌙"}
            </p>
            <button onClick={() => setFokus(false)} style={{ fontWeight: 600 }} data-e2e="fokus-fertig-exit">Zurück zur Übersicht</button>
          </div>
        ) : karte ? (
          <>
            <div className="wow-card" onClick={() => !zeigeAntwort && setZeigeAntwort(true)}
              style={{ width: "min(640px, 92vw)", minHeight: 240, padding: "32px 28px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", cursor: zeigeAntwort ? "default" : "pointer" }}>
              <div style={{ fontSize: 12, opacity: 0.5, marginBottom: 14 }}>{fachName(karte.fachId)}</div>
              <div style={{ fontSize: 22, lineHeight: 1.5 }}>
                <KartenText text={karte.front} clozeVerdeckt={!zeigeAntwort} />
              </div>
              {zeigeAntwort && (
                <div style={{ fontSize: 20, lineHeight: 1.5, marginTop: 20, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.12)", opacity: 0.92 }}>
                  {hatCloze(karte.front) && !karte.back ? null : <KartenText text={karte.back} />}
                </div>
              )}
            </div>
            <div style={{ marginTop: 22, width: "min(640px, 92vw)" }}>
              {!zeigeAntwort ? (
                <button onClick={() => setZeigeAntwort(true)} data-e2e="fokus-aufdecken"
                  style={{ width: "100%", padding: "14px 0", fontWeight: 700, fontSize: 15 }}>
                  Aufdecken <span style={{ opacity: 0.55, fontWeight: 400, fontSize: 12.5 }}>(Leertaste)</span>
                </button>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                  {BEWERTUNGEN.map((x, i) => (
                    <button key={x.b} onClick={() => bewerte(x.b)} data-e2e="fokus-bewerte"
                      style={{ padding: "14px 4px", fontWeight: 600, fontSize: 13, borderColor: x.farbe, color: x.farbe }}>
                      <span style={{ opacity: 0.5, fontSize: 11 }}>{i + 1}</span><br />{x.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    );
  }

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
          <div className="wow-card" style={{ padding: 14, minWidth: 120, flex: 1, display: "flex", alignItems: "center", gap: 10 }} data-e2e="heute-ring">
            <GlowRing value={ringProzent} size={44} color="#3fb950" />
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#3fb950", lineHeight: 1 }}>{heuteGeschafft}</div>
              <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>heute geschafft</div>
            </div>
          </div>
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

            {/* 500er #184: Session-Limit */}
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 14, fontSize: 12.5 }}>
              <span style={{ opacity: 0.6 }}>Session:</span>
              {[[20, "20 Karten"], [50, "50 Karten"], [0, "Alle"]].map(([n, l]) => (
                <button key={n} className="wow-chip" aria-pressed={limit === n} data-e2e={`limit-${n}`}
                  onClick={() => setLimit(n as number)}
                  style={{ cursor: "pointer", ...(limit === n ? { outline: "2px solid #a78bfa", fontWeight: 700 } : {}) }}>
                  {l}
                </button>
              ))}
              {/* 500er #195: Zufalls-Reihenfolge (deterministisch je Tag) */}
              <button className="wow-chip" aria-pressed={zufall} data-e2e="zufall-toggle"
                onClick={() => { setZufall(!zufall); setZeigeAntwort(false); }}
                style={{ cursor: "pointer", ...(zufall ? { outline: "2px solid #a78bfa", fontWeight: 700 } : {}) }}>
                🔀 Zufall
              </button>
              {/* 500er #191: Lernpartner — RED liest vor, du antwortest mündlich */}
              {ttsVerfuegbar() && (
                <button className="wow-chip" aria-pressed={partner} data-e2e="partner-toggle"
                  title="RED liest die Karte vor — antworte laut und bewerte dich selbst"
                  onClick={() => setPartner(!partner)}
                  style={{ cursor: "pointer", ...(partner ? { outline: "2px solid #a78bfa", fontWeight: 700 } : {}) }}>
                  🗣 Lernpartner
                </button>
              )}
              {/* 500er #194: ehrliche Statistik je Fach */}
              <button className="wow-chip" aria-pressed={fachStats} data-e2e="fachstats-toggle"
                onClick={() => setFachStats(!fachStats)}
                style={{ cursor: "pointer", ...(fachStats ? { outline: "2px solid #a78bfa", fontWeight: 700 } : {}) }}>
                📊 je Fach
              </button>
            </div>

            {/* 500er #200: wo brennt es am meisten? */}
            {!fachFilter && fachChips.length > 1 && (() => {
              const mitFaellig = fachChips
                .map(({ id }) => ({ id, f: fsrsFaellige(alleKarten.filter((k) => k.fachId === id)).length }))
                .filter((x) => x.f > 0)
                .sort((a, b) => b.f - a.f);
              if (!mitFaellig.length) return null;
              return (
                <div style={{ fontSize: 12.5, opacity: 0.75, marginBottom: 12 }} data-e2e="naechstes-fach">
                  🔥 Am dringendsten: <button style={{ background: "none", border: "none", color: "#a78bfa", cursor: "pointer", padding: 0, font: "inherit", fontWeight: 700 }}
                    onClick={() => setFachFilter(mitFaellig[0].id)}>{fachName(mitFaellig[0].id)}</button> ({mitFaellig[0].f} fällig)
                </div>
              );
            })()}

            {/* 500er #194: Retention-Statistik je Fach — ehrlich aus den FSRS-Daten */}
            {fachStats && (
              <div className="wow-card" style={{ padding: 14, marginBottom: 14 }} data-e2e="fach-statistik">
                <strong style={{ fontSize: 13.5 }}>📊 Karten-Statistik je Fach</strong>
                <div style={{ display: "grid", gap: 5, fontSize: 12.5, marginTop: 8 }}>
                  {fachChips.map(({ id, n }) => {
                    const st = recallStatistik(alleKarten.filter((k) => k.fachId === id));
                    return (
                      <div key={id} style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
                        <span style={{ flex: 1, minWidth: 120 }}>{fachName(id)}</span>
                        <span style={{ opacity: 0.7 }}>{n} Karten</span>
                        <span style={{ color: "#3fb950" }}>✅ {st.masteryProzent} % gefestigt</span>
                        <span style={{ color: "#a78bfa" }}>Ø Recall {st.oRecall} %</span>
                        <span style={{ opacity: 0.6 }}>{st.geuebt} geübt</span>
                      </div>
                    );
                  })}
                </div>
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
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {/* TL-Feature: ablenkungsfreier Vollbild-Fokusmodus über dieselbe Fällig-Queue */}
                    <button className="wow-chip" data-e2e="fokus-start" onClick={() => { setZeigeAntwort(false); setSessionBew([]); setFokusStartZeit(Date.now()); setFokus(true); }}
                      title="Ablenkungsfrei im Vollbild — Leertaste aufdecken, 1–4 bewerten, Esc verlassen"
                      style={{ fontSize: 11.5, cursor: "pointer", borderColor: "#a78bfa", color: "#a78bfa" }}>🎯 Fokus</button>
                    <span style={{ fontSize: 12, opacity: 0.6 }}>
                      Karte {gelernt + 1} · {faellig.length} fällig
                    </span>
                  </div>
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
                    {/* 500er #177 Emoji-Anker · #179 Cloze-Lücken · #196 Markdown light */}
                    <div>{karte.emoji ? karte.emoji + " " : ""}<KartenText text={karte.front} clozeVerdeckt={!zeigeAntwort} /></div>
                    {zeigeAntwort && (
                      <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-c)", color: "var(--accent-c, #38bdf8)", fontWeight: 600 }}>
                        {hatCloze(karte.front) && !karte.back ? null : <KartenText text={karte.back} />}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16, flexWrap: "wrap" }}>
                  {!zeigeAntwort ? (
                    <>
                      <button onClick={() => setZeigeAntwort(true)} style={{ fontWeight: 600, padding: "10px 26px" }}>
                        Antwort zeigen
                      </button>
                      {faellig.length > 1 && !spaeter.includes(karte.id) && (
                        <button onClick={() => { setSpaeter((s) => [...s, karte.id]); setZeigeAntwort(false); }}
                          title="Diese Karte ans Ende der Session schieben" data-e2e="karte-spaeter" style={{ opacity: 0.8 }}>
                          ⏭ Später
                        </button>
                      )}
                    </>
                  ) : (
                    BEWERTUNGEN.map(({ b, label, farbe }) => (
                      <button key={b} onClick={() => bewerte(b)} style={{ borderColor: farbe, color: farbe }}>
                        {label}
                      </button>
                    ))
                  )}
                </div>

                <div style={{ fontSize: 10.5, opacity: 0.45, textAlign: "center", marginTop: 14 }} data-e2e="fsrs-detail">
                  Aktueller Recall ≈ {Math.round(recallWahrscheinlichkeit(karte) * 100)} % · FSRS plant die nächste Fälligkeit automatisch.
                  {/* 500er #186: ehrliche FSRS-Parameter je Karte */}
                  {(karte.fsrsWdh ?? 0) > 0 && (
                    <> · S {(karte.fsrsS ?? 0).toFixed(1)} T · D {(karte.fsrsD ?? 0).toFixed(1)} · {karte.fsrsWdh} Wdh.</>
                  )}
                </div>
              </div>
            )}

            {/* 500er #187: schwerste Karten (niedrigste Stabilität) */}
            {schwerste.length > 0 && (
              <div className="wow-card" style={{ padding: 14, marginTop: 16 }} data-e2e="schwerste-karten">
                <strong style={{ fontSize: 14 }}>🪨 Deine schwersten Karten</strong>
                <div style={{ fontSize: 11.5, opacity: 0.6, margin: "2px 0 10px" }}>Niedrigste FSRS-Stabilität — die vergisst du am schnellsten.</div>
                <div style={{ display: "grid", gap: 5, fontSize: 12.5 }}>
                  {schwerste.map((k) => (
                    <div key={k.id} style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.front}</span>
                      <span className="wow-chip" style={{ fontSize: 10.5 }}>{fachName(k.fachId)}</span>
                      <span style={{ opacity: 0.55, whiteSpace: "nowrap" }}>S ≈ {(k.fsrsS ?? 0).toFixed(1)} T</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 500er #182: Lern-Heatmap auch im Recall (EINE Quelle: lernAktivitaet) */}
            <div className="wow-card" style={{ padding: 14, marginTop: 16 }} data-e2e="recall-heatmap">
              <strong style={{ fontSize: 14 }}>🔥 Deine Lern-Aktivität</strong>
              <div style={{ marginTop: 8 }}>
                <LernHeatmap db={db} onLeer={() => onNavigate("flashcards")} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
