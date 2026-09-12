import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  tageBis, restText, grobText, sortiere, fuegeHinzu, entferne, lese, speichere, heute,
  type Countdown,
} from "./services/CountdownService";
import { lese as leseGeschenke, type Geschenk } from "../geschenke/services/GeschenkService";
import { EmptyState } from "../../../shared/ui";

/* ============================================================
 * 📅 RED Countdowns (neuer Bereich, home-Domäne).
 * Ereignisse mit Datum → „Tage bis" gross. Gerätelokaler Store
 * (localStorage), reine Logik in CountdownService (getestet).
 * Kollegen-Denken: zeigt bei Anlässen den Geschenk-Status (Idee da /
 * noch keine) — verbindet Countdowns ↔ Geschenke.
 * ============================================================ */

const AKZENT = "#e0404d";
const EMOJIS = ["🎯", "🎂", "✈️", "🎄", "🎓", "💍", "🏔", "🎉", "📆", "⏰"];
const ANLASS_RE = /geburtstag|jubil|hochzeit|jahrestag|🎂|🎉|💍/i;

/** Geschenk-Status zu einem Countdown: passende Idee, oder Anlass ohne Idee. */
function geschenkHinweis(titel: string, tage: number, geschenke: Geschenk[]): string | null {
  const t = titel.toLowerCase();
  const match = geschenke.find((g) => !g.erledigt && g.person.trim() && t.includes(g.person.trim().toLowerCase()));
  if (match) return `🎁 Idee: ${match.idee}`;
  if (ANLASS_RE.test(titel) && tage >= 0 && tage <= 30) return "🎁 Noch keine Geschenkidee";
  return null;
}

let zaehler = 0;
const neueId = () => `cd_${Date.now().toString(36)}_${zaehler++}`;

export function RedCountdowns() {
  const [list, setList] = useState<Countdown[]>(() => lese());
  const [titel, setTitel] = useState("");
  const [datum, setDatum] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const H = heute();

  const speichern = (next: Countdown[]) => { setList(next); speichere(next); };
  const add = () => {
    if (!titel.trim() || !datum) return;
    speichern(fuegeHinzu(list, { titel: titel.trim(), datum, emoji }, neueId()));
    setTitel(""); setDatum(""); setEmoji("🎯");
  };
  const del = (id: string) => speichern(entferne(list, id));

  const sortiert = sortiere(list, H);
  const geschenke = leseGeschenke();

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📅 RED Countdowns</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Zähle die Tage bis zu deinen wichtigen Ereignissen — gerätelokal gespeichert.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <input value={titel} onChange={(e) => setTitel(e.target.value)} aria-label="Ereignis-Titel" placeholder="Wofür? z. B. Ferien" style={{ width: 190 }} onKeyDown={(e) => e.key === "Enter" && add()} />
            <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Datum" style={{ width: 150 }} />
            <button onClick={add}>+ Hinzufügen</button>
          </div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {EMOJIS.map((e) => (
              <button key={e} onClick={() => setEmoji(e)} aria-label={`Symbol ${e}`} aria-pressed={emoji === e}
                style={{ fontSize: 16, padding: "2px 6px", opacity: emoji === e ? 1 : 0.55, outline: emoji === e ? `1px solid ${AKZENT}` : "none" }}>{e}</button>
            ))}
          </div>
        </div>

        {sortiert.length === 0 ? (
          <EmptyState
            icon="⏳"
            titel="Noch keine Countdowns"
            text="Trag oben ein Ereignis mit Datum ein — RED zählt die Tage bis dahin und zeigt sie auch auf dem Dashboard."
          />
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {sortiert.map((c) => {
              const tage = tageBis(c.datum, H);
              const vergangen = tage < 0;
              return (
                <div key={c.id} className="wow-card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 14, opacity: vergangen ? 0.6 : 1 }}>
                  <div style={{ fontSize: 30 }} aria-hidden>{c.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.titel}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>{c.datum} · {restText(tage)} {grobText(tage) && `· ${grobText(tage)}`}</div>
                    {(() => { const h = geschenkHinweis(c.titel, tage, geschenke); return h ? <div style={{ fontSize: 11.5, color: AKZENT, marginTop: 2 }}>{h}</div> : null; })()}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 26, fontWeight: 800, color: vergangen ? undefined : AKZENT, fontVariantNumeric: "tabular-nums" }}>{Math.abs(tage)}</div>
                    <div style={{ fontSize: 10.5, opacity: 0.6 }}>{tage === 0 ? "heute" : Math.abs(tage) === 1 ? "Tag" : "Tage"}</div>
                  </div>
                  <button onClick={() => del(c.id)} aria-label={`${c.titel} löschen`} title="Löschen" style={{ fontSize: 13 }}>×</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
