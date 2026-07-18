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
import { setzeFrageAktiv } from "../../home/music/services/SoundEngine";
import {
  fsrsBewerte,
  fsrsFaellige,
  recallStatistik,
  recallWahrscheinlichkeit,
  warumJetzt,
  type RecallBewertung,
} from "./services/FsrsService";
import { mischeSchwierigkeit } from "./services/QueueMixService";
import {
  filtereNachReife, zaehleReifeGruppen, kartenSeiten,
  REIFE_GRUPPEN, RICHTUNGEN, type ReifeGruppe, type Richtung,
} from "./services/UebungsModusService";
import { RecallAnalytikPanel } from "./RecallAnalytikPanel";

/* ============================================================
 * RED Recall — der Review-Kern des Learning Space.
 *
 * Fächerübergreifende Wiederholung ALLER Karteikarten (db.flashcards)
 * mit einem echten FSRS-4.5-Scheduler (FsrsService). Zeigt transparent,
 * WARUM eine Karte jetzt dran ist („Recall 62 % · seit 3 Tagen fällig").
 * Additiv: schreibt nur in die FSRS-Felder, lässt SM-2 unberührt.
 * ============================================================ */

/* Kleiner, stabiler Hash für die Session-Zufallsreihenfolge (500er #195). */
function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

const BEWERTUNGEN: { b: RecallBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "✖ Nochmal", farbe: "#e5534b" },
  { b: 1, label: "😅 Schwer", farbe: "#e8b339" },
  { b: 2, label: "👍 Gut", farbe: "#3fb950" },
  { b: 3, label: "⚡ Einfach", farbe: "#8fa5ae" },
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
  const [zeigeAnalyse, setZeigeAnalyse] = useState(false); // Lernwerk W5: Analyse-Panel
  const [reife, setReife] = useState<ReifeGruppe>("alle"); // Lernwerk: Reifegrad-Filter
  const [richtung, setRichtung] = useState<Richtung>("vorn"); // Lernwerk: Abfrage-Richtung
  const [richtungSeed] = useState(() => Math.floor(Math.random() * 1e9));

  const alleKarten: Flashcard[] = db.flashcards || [];
  const faecher = db.faecher || [];
  const fachName = (id: string) => faecher.find((f) => f.id === id)?.name || "Ohne Fach";

  // 500er #157: von einer Prüfung aus gestartet? → Fach-Filter vorbelegen.
  useEffect(() => {
    try {
      const f = sessionStorage.getItem("redOs.recallFach");
      if (f) { setFachFilter(f); sessionStorage.removeItem("redOs.recallFach"); }
    } catch { /* egal */ }
  }, []);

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

  // Lernwerk: fällige Karten je Reifegrad (für die Filter-Chips), fach-abhängig.
  const reifeCounts = useMemo(() => {
    const basis = fachFilter ? (db.flashcards || []).filter((k) => k.fachId === fachFilter) : (db.flashcards || []);
    return zaehleReifeGruppen(fsrsFaellige(basis));
  }, [db.flashcards, fachFilter]);
  const zeigeReifeFilter = [reifeCounts.neu, reifeCounts.lernend, reifeCounts.gefestigt].filter((n) => n > 0).length > 1;

  const gefiltert = fachFilter ? alleKarten.filter((k) => k.fachId === fachFilter) : alleKarten;
  // Lernwerk: erst fällig, dann auf den gewählten Reifegrad einschränken.
  const faelligRoh = filtereNachReife(fsrsFaellige(gefiltert), reife);
  // 500er #195: Zufalls-Reihenfolge (Session-fest über einen simplen id-Hash)
  const [zufall, setZufall] = useState(false);
  const [zufallSeed] = useState(() => Math.floor(Math.random() * 1e9));
  // 500er #83: Schwierigkeits-Mix (70 % fällig · 20 % schwach · 10 % Zufall) —
  // reine Auswahl-Reihenfolge, gemerkt geräte-lokal. Standard = aus (bisheriges Verhalten).
  const [mixAn, setMixAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.recallMix") === "1"; } catch { return false; }
  });
  const toggleMix = () => {
    setMixAn((v) => {
      const n = !v;
      try { localStorage.setItem("redOs.recallMix", n ? "1" : "0"); } catch { /* egal */ }
      return n;
    });
    setZeigeAntwort(false);
  };
  const misch = (arr: Flashcard[]) => zufall
    ? [...arr].sort((a, b) => hashId(a.id + zufallSeed) - hashId(b.id + zufallSeed))
    : arr;
  // 500er #198: „später"-Karten ans Session-Ende schieben; #184: Session-Limit.
  const nichtSpaeter = faelligRoh.filter((k) => !spaeter.includes(k.id));
  const spaeterKarten = faelligRoh.filter((k) => spaeter.includes(k.id));
  // Mix hat Vorrang vor der einfachen Zufalls-Mischung, wenn aktiv.
  const basisOrdnung = mixAn ? mischeSchwierigkeit(nichtSpaeter, zufallSeed) : misch(nichtSpaeter);
  const sortiert = [...basisOrdnung, ...spaeterKarten];
  const faellig = limit > 0 ? sortiert.slice(0, limit) : sortiert;
  const karte: Flashcard | undefined = faellig[0];
  // Lernwerk: Frage-/Antwort-Seite gemäß Abfrage-Richtung (nur Anzeige).
  const seiten = karte ? kartenSeiten(karte, richtung, richtungSeed) : { frage: "", antwort: "", gewendet: false };

  // 🎵 Team Musik #42: Während die FRAGE steht, pausiert die Musik automatisch
  // (aktives Erinnern in Stille); beim Aufdecken läuft sie weiter. Abschaltbar
  // in RED Musik (autoPauseKarten). No-op, wenn gerade nichts spielt.
  const autoPauseAn = leseRedOs(db).music?.autoPauseKarten !== false;
  useEffect(() => {
    setzeFrageAktiv(!!karte && !zeigeAntwort && autoPauseAn);
    return () => setzeFrageAktiv(false);
  }, [karte?.id, zeigeAntwort, autoPauseAn]);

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
          <GlowRing value={stat.masteryProzent} size={54} color="#c9a76a" />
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
          <Kennzahl wert={String(stat.faellig)} label="heute fällig" sub={`von ${stat.gesamt} Karten`} farbe="#8fa5ae" />
          <Kennzahl wert={`${stat.masteryProzent} %`} label="gefestigt" sub="Stabilität ≥ 21 Tage" farbe="#3fb950" />
          <Kennzahl wert={`${stat.oRecall} %`} label="Ø Recall-Stärke" sub={`${stat.geuebt} geübt`} farbe="#c9a76a" />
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

            {/* Lernwerk: Reifegrad-Filter (nur wenn mehrere Gruppen fällige Karten haben) */}
            {zeigeReifeFilter && (
              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 14, fontSize: 12.5 }}>
                <span style={{ opacity: 0.6 }}>Reifegrad:</span>
                {REIFE_GRUPPEN.map((g) => (
                  <button key={g.key} className="wow-chip" aria-pressed={reife === g.key} data-e2e={`reife-${g.key}`}
                    onClick={() => { setReife(g.key); setZeigeAntwort(false); }} title={g.hinweis}
                    style={{ cursor: "pointer", opacity: reife === g.key ? 1 : 0.6, ...(reife === g.key ? { outline: "2px solid #c9a76a", fontWeight: 700 } : {}) }}>
                    {g.label} ({reifeCounts[g.key]})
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
                  style={{ cursor: "pointer", ...(limit === n ? { outline: "2px solid #c9a76a", fontWeight: 700 } : {}) }}>
                  {l}
                </button>
              ))}
              {/* 500er #195: Reihenfolge mischen */}
              <button className="wow-chip" aria-pressed={zufall} data-e2e="zufall-toggle"
                onClick={() => { setZufall((v) => !v); setZeigeAntwort(false); }}
                style={{ cursor: "pointer", ...(zufall ? { outline: "2px solid #c9a76a", fontWeight: 700 } : {}) }}>
                🔀 Zufall
              </button>
              {/* 500er #83: Schwierigkeits-Mix */}
              <button className="wow-chip" aria-pressed={mixAn} data-e2e="mix-toggle"
                onClick={toggleMix}
                title="Fällige Karten so ordnen, dass schwache und zufällige Karten früher drankommen (≈ 70 % fällig · 20 % schwach · 10 % Zufall). Ändert nur die Reihenfolge, nicht die Bewertung."
                style={{ cursor: "pointer", ...(mixAn ? { outline: "2px solid #c9a76a", fontWeight: 700 } : {}) }}>
                🎚 Mix
              </button>
              {mixAn && (
                <span style={{ opacity: 0.55, fontSize: 11.5 }}>
                  70 % fällig · 20 % schwach · 10 % Zufall
                </span>
              )}
              {/* Lernwerk: Abfrage-Richtung front/back */}
              <span style={{ opacity: 0.6, marginLeft: 6 }}>Richtung:</span>
              {RICHTUNGEN.map((r) => (
                <button key={r.key} className="wow-chip" aria-pressed={richtung === r.key} data-e2e={`richtung-${r.key}`}
                  onClick={() => { setRichtung(r.key); setZeigeAntwort(false); }} title={r.hinweis}
                  style={{ cursor: "pointer", ...(richtung === r.key ? { outline: "2px solid #c9a76a", fontWeight: 700 } : {}) }}>
                  {r.label}
                </button>
              ))}
            </div>

            {!karte ? (
              <div className="wow-card" style={{ padding: 28, textAlign: "center" }}>
                <div style={{ fontSize: 40 }}>🎉</div>
                <h2 style={{ marginTop: 8 }}>Fertig für heute!</h2>
                <p style={{ opacity: 0.7, fontSize: 14 }}>
                  {gelernt > 0 ? `${gelernt} Karte${gelernt === 1 ? "" : "n"} wiederholt. ` : ""}
                  {reife !== "alle" && reifeCounts.alle > 0
                    ? "In diesem Reifegrad ist gerade nichts fällig."
                    : fachFilter ? "In diesem Fach ist nichts mehr fällig." : "Alle fälligen Karten sind durch."}
                </p>
                {reife !== "alle" && (
                  <button onClick={() => setReife("alle")} style={{ marginTop: 6 }}>Alle Reifegrade zeigen</button>
                )}
                {fachFilter && (
                  <button onClick={() => setFachFilter("")} style={{ marginTop: 6 }}>Alle Fächer zeigen</button>
                )}
              </div>
            ) : (
              /* 500er #178: Fach-Farbe als linke Leiste an der Karte */
              <div className="wow-card" style={{ padding: 20, borderLeft: `4px solid ${faecher.find((f) => f.id === karte.fachId)?.color || "rgba(148,163,184,0.35)"}` }} data-e2e="recall-karte">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <span className="wow-chip" style={{ fontSize: 11.5 }}>{fachName(karte.fachId)}</span>
                    {seiten.gewendet && (
                      <span className="wow-chip" data-e2e="karte-gewendet" title="Vorder- und Rückseite sind für diese Abfrage vertauscht"
                        style={{ fontSize: 11, color: "#8fa5ae" }}>🔄 umgekehrt</span>
                    )}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>
                    Karte {gelernt + 1} · {faellig.length} fällig
                  </span>
                </div>

                {/* „Warum jetzt?" + 500er #186: ehrliche FSRS-Parameter */}
                <div style={{ fontSize: 11.5, opacity: 0.7, marginBottom: 10 }} data-testid="warum-jetzt">
                  🔎 {warumJetzt(karte)}
                  {(karte.fsrsWdh ?? 0) > 0 && (
                    <span style={{ marginLeft: 8, opacity: 0.75 }} data-e2e="fsrs-detail">
                      · S ≈ {(karte.fsrsS ?? 0).toFixed(1)} T · D {(karte.fsrsD ?? 0).toFixed(1)}
                    </span>
                  )}
                </div>

                <div style={{
                  minHeight: 150, display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center", fontSize: 19, padding: 24, borderRadius: 14, background: "var(--panel-2, rgba(255,255,255,.04))",
                }}>
                  <div>
                    <div>{seiten.frage}</div>
                    {zeigeAntwort && (
                      <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-c)", color: "var(--accent-c, #c9a76a)", fontWeight: 600 }}>
                        {seiten.antwort}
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

                <div style={{ fontSize: 10.5, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
                  Aktueller Recall ≈ {Math.round(recallWahrscheinlichkeit(karte) * 100)} % · FSRS plant die nächste Fälligkeit automatisch.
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
            {/* Lernwerk W5: aufklappbare Recall-Analyse (Workload, Mastery, Prognose) */}
            {stat.geuebt > 0 && (
              <div style={{ marginTop: 16 }}>
                <button className="wow-chip" aria-expanded={zeigeAnalyse} data-e2e="analyse-toggle"
                  onClick={() => setZeigeAnalyse((v) => !v)} style={{ fontSize: 12.5 }}>
                  📊 Recall-Analyse {zeigeAnalyse ? "ausblenden" : "anzeigen"}
                </button>
                {zeigeAnalyse && <RecallAnalytikPanel karten={alleKarten} fachName={fachName} />}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
