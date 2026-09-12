import { Fragment, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { KONJUGATIONEN, konjugiere, PRONOMEN } from "../lexis/data/konjugation";
import { lexisBonusXp } from "../lexis/services/LexisService";
import { baueLueckenAufgabe, pruefeKonjugation, verbHinweis } from "./services/konjugationUebung";

/* ============================================================
 * 🔤 RED Konjugation — Verben-Trainer (Kurmancî Präsens).
 * Reuse konjugiere() + KONJUGATIONEN. Zwei Übungsmodi:
 *  · Auswahl (Multiple Choice)
 *  · Lücke ausfüllen (Tippen, tolerant über konjugationUebung)
 * Richtige Antwort gibt LEXIS-XP. Rein aus dem kuratierten Verb-Set.
 * ============================================================ */

const AKZENT = "#f08b95";     // gut lesbarer RED-Akzent auf dunklen Flächen
const GRUEN = "#3fb950";      // richtig
const ZIEGEL = "#b5675f";     // falsch

type Modus = "mc" | "luecke";

function mische<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = (i * 13 + 7) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export function RedKonjugation({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [, update] = useDB();
  const [modus, setModus] = useState<Modus>("mc");

  // ---- Modus „Auswahl" (bestehend) ----
  const [n, setN] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);

  const runde = useMemo(() => {
    const verb = KONJUGATIONEN[Math.abs(n * 31 + 5) % KONJUGATIONEN.length];
    const tab = konjugiere(verb.inf);
    const person = Math.abs(n * 17 + 2) % 6;
    const richtig = tab?.praesens[person]?.form ?? "";
    // Distraktoren: andere Personen desselben Verbs + andere Verben
    const andere = (tab?.praesens.map((p) => p.form).filter((f) => f !== richtig) ?? []);
    const fremde = mische(KONJUGATIONEN.filter((v) => v.inf !== verb.inf))
      .slice(0, 3).map((v) => konjugiere(v.inf)?.praesens[person]?.form ?? "").filter(Boolean);
    const pool = mische([...andere, ...fremde].filter((x, i, arr) => arr.indexOf(x) === i && x !== richtig)).slice(0, 3);
    const optionen = mische([richtig, ...pool]);
    return { verb, person, richtig, optionen };
  }, [n]);

  const waehle = (o: string) => {
    if (gewaehlt) return;
    setGewaehlt(o);
    if (o === runde.richtig) { update(lexisBonusXp(2)); showToast("Rast e! (Richtig) 🎉"); }
  };

  // ---- Modus „Lücke ausfüllen" (neu, additiv) ----
  const [lseed, setLseed] = useState(0);
  const [lEingabe, setLEingabe] = useState("");
  const [lErgebnis, setLErgebnis] = useState<ReturnType<typeof pruefeKonjugation> | null>(null);
  const [lRichtig, setLRichtig] = useState(0);
  const [lGesamt, setLGesamt] = useState(0);

  const luAufgabe = useMemo(() => baueLueckenAufgabe(lseed), [lseed]);
  const luHinweis = useMemo(() => verbHinweis(luAufgabe.inf), [luAufgabe.inf]);

  const pruefenLuecke = () => {
    if (lErgebnis || !lEingabe.trim()) return;
    const erg = pruefeKonjugation(lEingabe, luAufgabe.richtig);
    setLErgebnis(erg);
    setLGesamt((g) => g + 1);
    if (erg.korrekt) { setLRichtig((r) => r + 1); update(lexisBonusXp(2)); showToast("Rast e! (Richtig) 🎉"); }
    else if (erg.fastKorrekt) { update(lexisBonusXp(1)); showToast("Fast! Achte auf die Dächer ê î û"); }
    else { showToast("Leider falsch — weiterüben 💪"); }
  };
  const weiterLuecke = () => { setLErgebnis(null); setLEingabe(""); setLseed((s) => s + 1); };

  const chipAktiv = (an: boolean) => an ? { borderColor: AKZENT, color: AKZENT, fontWeight: 700 } : undefined;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔤 RED Konjugation</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Kurmancî-Verben üben (Gegenwart) · {KONJUGATIONEN.length} Verben.</div>
        </div>

        {/* Modus-Umschalter */}
        <div role="group" aria-label="Übungsmodus wählen" style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          <button className="wow-chip" aria-pressed={modus === "mc"} style={chipAktiv(modus === "mc")}
            onClick={() => setModus("mc")}>Auswahl</button>
          <button className="wow-chip" aria-pressed={modus === "luecke"} style={chipAktiv(modus === "luecke")}
            onClick={() => setModus("luecke")}>Lücke ausfüllen</button>
        </div>

        {modus === "mc" ? (
          <div className="wow-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 13, opacity: 0.7 }}>Wie lautet die Gegenwart von</div>
            <div style={{ fontSize: 20, fontWeight: 700, margin: "4px 0" }}>{runde.verb.inf} <span style={{ fontSize: 13, fontWeight: 400, opacity: 0.6 }}>({runde.verb.ue})</span></div>
            <div style={{ fontSize: 15, marginBottom: 14 }}>für <b>{PRONOMEN[runde.person]}</b>?</div>
            <div style={{ display: "grid", gap: 8 }}>
              {runde.optionen.map((o, i) => {
                const richtig = gewaehlt && o === runde.richtig;
                const falsch = gewaehlt === o && o !== runde.richtig;
                return (
                  <button key={i} onClick={() => waehle(o)} disabled={!!gewaehlt}
                    style={{ textAlign: "left", padding: "11px 14px", fontSize: 15, borderColor: richtig ? "#4ade80" : falsch ? "#f87171" : undefined, background: richtig ? "#4ade8022" : falsch ? "#f8717122" : undefined }}>
                    {richtig ? "✓ " : falsch ? "✗ " : ""}{o}
                  </button>
                );
              })}
            </div>
            {gewaehlt && (
              <div style={{ marginTop: 12 }}>
                {gewaehlt !== runde.richtig && <div style={{ color: "var(--red-ink-schlecht)", fontSize: 13, marginBottom: 8 }}>Richtig: <b>{runde.richtig}</b></div>}
                {runde.verb.inf && <div style={{ fontSize: 12, opacity: 0.6 }}>{runde.verb.transitiv ? "Transitiv (Ergativ in der Vergangenheit)" : "Intransitiv"}</div>}
                <button className="wow-btn" style={{ fontWeight: 600, marginTop: 8 }} onClick={() => { setGewaehlt(null); setN(n + 1); }}>Weiter →</button>
              </div>
            )}
          </div>
        ) : (
          <div className="wow-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 13, opacity: 0.7 }}>Schreibe die Gegenwart von</div>
            <div style={{ fontSize: 20, fontWeight: 700, margin: "4px 0" }}>{luAufgabe.inf} <span style={{ fontSize: 13, fontWeight: 400, opacity: 0.6 }}>({luAufgabe.ue})</span></div>
            <div style={{ fontSize: 15, marginBottom: 12 }}>für <b>{luAufgabe.pronomen}</b>:</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                aria-label={`Gegenwartsform von ${luAufgabe.inf} für ${luAufgabe.pronomen} eingeben`}
                value={lEingabe} disabled={!!lErgebnis} placeholder="Form eingeben …"
                autoComplete="off" spellCheck={false}
                onChange={(e) => setLEingabe(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") pruefenLuecke(); }}
                style={{ flex: 1, padding: "11px 14px", fontSize: 15 }} />
              {!lErgebnis && (
                <button className="wow-btn" onClick={pruefenLuecke} disabled={!lEingabe.trim()}
                  aria-label="Antwort prüfen" style={{ fontWeight: 600 }}>Prüfen</button>
              )}
            </div>

            {lErgebnis && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: lErgebnis.korrekt ? GRUEN : lErgebnis.fastKorrekt ? AKZENT : ZIEGEL }}>
                  {lErgebnis.korrekt ? "✓ Richtig!" : lErgebnis.fastKorrekt ? "≈ Fast richtig" : "✗ Leider falsch"}
                </div>
                {!lErgebnis.korrekt && (
                  <div style={{ fontSize: 13, marginTop: 4 }}>
                    Richtige Form: <b style={{ color: GRUEN }}>{luAufgabe.richtig}</b>
                    {lErgebnis.fastKorrekt && <span style={{ opacity: 0.7 }}> — achte auf die Dächer (ê î û).</span>}
                  </div>
                )}
                <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 14px", fontSize: 13.5 }}>
                  {luAufgabe.formen.map((f, i) => {
                    const ziel = i === luAufgabe.person;
                    return (
                      <Fragment key={i}>
                        <div style={{ opacity: ziel ? 1 : 0.55, fontWeight: ziel ? 700 : 400 }}>{PRONOMEN[i]}</div>
                        <div style={{ color: ziel ? AKZENT : undefined, fontWeight: ziel ? 700 : 400 }}>{f}</div>
                      </Fragment>
                    );
                  })}
                </div>
                {luHinweis && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 10 }}>{luHinweis.text}</div>}
                <button className="wow-btn" style={{ fontWeight: 600, marginTop: 12 }} onClick={weiterLuecke} aria-label="Nächste Aufgabe">Weiter →</button>
              </div>
            )}

            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 14 }} role="status" aria-live="polite">
              Sitzung: {lRichtig} / {lGesamt} richtig
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="wow-chip" onClick={() => onNavigate("lexis")}>Zu RED Lexis →</button>
          <button className="wow-chip" onClick={() => onNavigate("sprachlabor")}>Zum Sprachlabor →</button>
        </div>
      </div>
    </div>
  );
}
