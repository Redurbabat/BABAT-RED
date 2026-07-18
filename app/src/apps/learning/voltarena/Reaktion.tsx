import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDB } from "../../../hooks/useDB";
import { fragenPool, type ElPruefungFrage } from "../elektriker/services/ElektrikerService";
import { elektroXp } from "../schaltsim/services/SchaltSimService";
import { holeTagesBonus, leseReaktionBest, merkeArenaLauf, merkeReaktionBest } from "./services/ArenaVerlauf";

/* ============================================================
 * 🎯 REAKTION (Volt-Arena-Ausbau, 500er #362): ein NEUES Minispiel
 * neben Runner/Boss/Blitz. Mechanik bewusst anders als der 60-s-Blitz:
 * Überlebens-Modus mit 3 Leben und EINER eigenen kurzen Uhr je Frage.
 * Wer schneller die richtige Antwort antippt, bekommt mehr Punkte
 * (Tempo-Bonus). Timeout oder Fehler kostet ein Leben — wie weit
 * kommst du? Fragen = bestehender Elektro-Pool (fragenPool), XP fließt
 * ins bestehende Elektriker-Konto (elektroXp). Kein three.js, sauberes
 * rAF-Cleanup je Runde; Bestwert geräte-lokal.
 * ============================================================ */

const RUNDE_MS = 5000;      // Uhr je Frage
const PUNKTE_BASIS = 10;    // Grundpunkte für „richtig"
const TEMPO_MAX = 15;       // maximaler Tempo-Bonus (bei sofortiger Antwort)
const START_LEBEN = 3;

const GOLD = "#c9a76a";
const ZIEGEL = "#b5675f";
const GRUEN = "#3fb950"; // etabliertes „richtig"-Grün (wie im ganzen OS)

function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Reaktion({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [, update] = useDB();
  const [phase, setPhase] = useState<"bereit" | "laeuft" | "aus">("bereit");
  const [fragen, setFragen] = useState<ElPruefungFrage[]>([]);
  const [index, setIndex] = useState(0);
  const [punkte, setPunkte] = useState(0);
  const [leben, setLeben] = useState(START_LEBEN);
  const [serie, setSerie] = useState(0);
  const [richtigAnz, setRichtigAnz] = useState(0);
  const [falschAnz, setFalschAnz] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);

  const gewaehltRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const barRef = useRef<HTMLDivElement | null>(null);
  const beendetRef = useRef(false);

  const frage = fragen.length ? fragen[index % fragen.length] : null;

  const naechste = () => {
    setGewaehlt(null);
    gewaehltRef.current = null;
    setIndex((x) => x + 1);
  };

  // Ein Leben verlieren; bei > 0 weiter, bei 0 übernimmt der Ende-Effekt.
  const verliereLeben = () => {
    setLeben((l) => {
      const n = l - 1;
      if (n > 0) window.setTimeout(naechste, 750);
      return n;
    });
  };

  const antworte = (i: number) => {
    if (phase !== "laeuft" || gewaehltRef.current != null || !frage) return;
    const rest = Math.max(0, RUNDE_MS - (performance.now() - startRef.current));
    setGewaehlt(i);
    gewaehltRef.current = i;
    if (i === frage.richtig) {
      const bonus = Math.round((rest / RUNDE_MS) * TEMPO_MAX);
      setPunkte((p) => p + PUNKTE_BASIS + bonus);
      setSerie((s) => s + 1);
      setRichtigAnz((n) => n + 1);
      window.setTimeout(naechste, 150); // schnell weiter — Reaktions-Feeling
    } else {
      setSerie(0);
      setFalschAnz((n) => n + 1);
      verliereLeben();
    }
  };

  // ⏱ Uhr je Frage: rAF schreibt die Balkenbreite direkt ins DOM (kein Re-Render).
  // Läuft die Zeit ab, ohne dass beantwortet wurde → wie ein Fehler.
  useEffect(() => {
    if (phase !== "laeuft" || !fragen.length) return;
    const f = fragen[index % fragen.length];
    startRef.current = performance.now();
    // Balken sofort auf voll zurücksetzen (rAF schreibt imperativ, React weiß davon nichts).
    if (barRef.current) { barRef.current.style.width = "100%"; barRef.current.style.background = GOLD; }
    let raf = 0;
    const tick = () => {
      const rest = Math.max(0, RUNDE_MS - (performance.now() - startRef.current));
      const el = barRef.current;
      if (el) {
        el.style.width = `${(rest / RUNDE_MS) * 100}%`;
        el.style.background = rest < RUNDE_MS * 0.3 ? ZIEGEL : GOLD;
      }
      if (rest <= 0) {
        if (gewaehltRef.current == null) {
          setGewaehlt(f.richtig);      // richtige Antwort kurz zeigen
          gewaehltRef.current = f.richtig;
          setSerie(0);
          setFalschAnz((n) => n + 1);
          verliereLeben();
        }
        return; // Loop stoppen
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, fragen]);

  // ⌨️ Tasten 1–4 antworten (nicht in Eingabefeldern).
  useEffect(() => {
    if (phase !== "laeuft") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const nr = Number(e.key);
      if (nr >= 1 && nr <= 4) antworte(nr - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // 🏁 Ende: genau einmal, wenn keine Leben mehr da sind. XP + Verlauf + Bestwert.
  useEffect(() => {
    if (phase !== "laeuft" || leben > 0 || beendetRef.current) return;
    beendetRef.current = true;
    const xp = Math.max(3, Math.floor(punkte / 15));
    const bonus = holeTagesBonus();
    update(elektroXp(xp + bonus, 1));
    merkeArenaLauf({ modus: "reaktion", punkte, richtig: richtigAnz, falsch: falschAnz });
    merkeReaktionBest(punkte);
    showToast(`🎯 Reaktion: ${punkte} Punkte — +${xp} XP${bonus ? ` (+${bonus} 🏁 Tages-Bonus)` : ""}`);
    window.setTimeout(() => setPhase("aus"), 650); // kurz die richtige Antwort zeigen
  }, [phase, leben, punkte, richtigAnz, falschAnz, update, showToast]);

  const starte = () => {
    beendetRef.current = false;
    setFragen(mischen(fragenPool()));
    setIndex(0); setPunkte(0); setLeben(START_LEBEN); setSerie(0);
    setRichtigAnz(0); setFalschAnz(0);
    setGewaehlt(null); gewaehltRef.current = null;
    setPhase("laeuft");
  };

  if (phase !== "laeuft") {
    const best = leseReaktionBest();
    return (
      <div>
        <button onClick={onZurueck}>← Volt Arena</button>
        <h2 style={{ margin: "10px 0 8px" }}>🎯 Reaktion</h2>
        {phase === "aus" && (
          <div style={{ padding: 14, borderRadius: 10, background: "rgba(201,167,106,.16)", marginBottom: 10 }} data-e2e="reaktion-ergebnis">
            🏁 Aus! <strong>{punkte} Punkte</strong> · {richtigAnz} richtig / {falschAnz} daneben
          </div>
        )}
        <div style={{ marginBottom: 10, fontSize: 14, color: "var(--muted-c)" }}>
          Tippe die richtige Antwort so <strong>schnell</strong> wie möglich — je flotter, desto mehr Punkte (Tempo-Bonus).
          Jede Frage hat ihre eigene 5-Sekunden-Uhr. Zeit abgelaufen oder daneben = ein Leben weg. Du hast 3 Leben.
          Antworten per Klick oder Taste 1–4.
        </div>
        <div style={{ fontSize: 12.5, color: GOLD, marginBottom: 12 }}>🏆 Bestwert: {best || "—"}</div>
        <button onClick={starte} style={{ fontWeight: 700, fontSize: 16 }} data-e2e="reaktion-start">
          {phase === "bereit" ? "▶ Los geht's" : "🔄 Nochmal"}
        </button>
      </div>
    );
  }

  if (!frage) return null;
  const restProz = 100; // Startbreite; die rAF-Uhr überschreibt die Balkenbreite live
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px 0 8px", fontSize: 14 }}>
        <span data-e2e="reaktion-leben" style={{ color: leben <= 1 ? ZIEGEL : "inherit" }}>
          {"❤️".repeat(Math.max(0, leben))}{"🖤".repeat(Math.max(0, START_LEBEN - leben))}
        </span>
        <span data-e2e="reaktion-punkte">🏆 {punkte}</span>
        <span style={{ opacity: serie >= 2 ? 1 : 0.45 }} data-e2e="reaktion-serie">🔥 {serie}</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: "rgba(148,163,184,.2)", overflow: "hidden", marginBottom: 10 }}>
        <div ref={barRef} style={{ height: "100%", width: `${restProz}%`, background: GOLD }} />
      </div>
      <div style={{ padding: 10, borderRadius: 10, background: "rgba(148,163,184,.10)", marginBottom: 8, fontSize: 14.5 }} data-e2e="reaktion-frage">
        {frage.ico} {frage.frage}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 8 }}>
        {frage.antworten.map((a, i) => {
          const zeige = gewaehlt != null;
          const stil: CSSProperties = { textAlign: "left", padding: 10 };
          if (zeige && i === frage.richtig) { stil.borderColor = GRUEN; stil.fontWeight = 700; }
          if (zeige && i === gewaehlt && i !== frage.richtig) stil.borderColor = ZIEGEL;
          return (
            <button key={i} disabled={zeige} style={stil} onClick={() => antworte(i)}>
              <span style={{ opacity: 0.5, marginRight: 6 }}>{i + 1}</span>{a}
            </button>
          );
        })}
      </div>
    </div>
  );
}
