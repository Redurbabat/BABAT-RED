import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  lese,
  speichere,
  fuegeHinzu,
  entferne,
  toggleErledigt,
  filter,
  summeBudget,
  type Geschenk,
} from "./services/GeschenkService";
import { lese as leseCountdowns, tageBis, type Countdown } from "../countdowns/services/CountdownService";
import { iso } from "../../../utils/date";

const AKZENT = "#e0404d";

/** Kollegen-Denken im Bereich selbst: nächster anstehender Countdown (≤30 T),
 * dessen Titel den Personennamen enthält — verbindet Geschenke ↔ Countdowns. */
function passenderCountdown(personName: string, countdowns: Countdown[], heute: string): { t: number; c: Countdown } | null {
  const name = personName.trim().toLowerCase();
  if (!name) return null;
  let best: { t: number; c: Countdown } | null = null;
  for (const c of countdowns) {
    const t = tageBis(c.datum, heute);
    if (isNaN(t) || t < 0 || t > 30) continue;
    if (c.titel.toLowerCase().includes(name) && (!best || t < best.t)) best = { t, c };
  }
  return best;
}

function neueId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return "g_" + Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}

export function RedGeschenke() {
  const [list, setList] = useState<Geschenk[]>(() => lese());
  const [person, setPerson] = useState("");
  const [idee, setIdee] = useState("");
  const [anlass, setAnlass] = useState("");
  const [budget, setBudget] = useState("");
  const [suche, setSuche] = useState("");
  const countdowns = leseCountdowns();
  const heute = iso(new Date());

  function persist(next: Geschenk[]) {
    setList(next);
    speichere(next);
  }

  function absenden(e: React.FormEvent) {
    e.preventDefault();
    if (!person.trim() || !idee.trim()) return;
    const b = parseFloat(budget.replace(",", "."));
    const next = fuegeHinzu(
      list,
      {
        person,
        idee,
        anlass,
        budget: Number.isFinite(b) ? b : 0,
      },
      neueId(),
    );
    persist(next);
    setPerson("");
    setIdee("");
    setAnlass("");
    setBudget("");
  }

  const sichtbar = filter(list, suche);
  const offen = summeBudget(list, true);
  const gesamt = summeBudget(list, false);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div
        style={{
          position: "relative",
          maxWidth: 720,
          margin: "0 auto",
          padding: "4px 2px 24px",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎁 RED Geschenke-Planer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Geschenkideen pro Person und Anlass sammeln, Budget behalten —
            gerätelokal.
          </div>
        </div>

        <form
          className="wow-card"
          onSubmit={absenden}
          style={{
            padding: 14,
            marginBottom: 14,
            display: "grid",
            gap: 10,
          }}
        >
          <div style={{ display: "grid", gap: 6 }}>
            <label htmlFor="gp-person" style={{ fontSize: 12.5, opacity: 0.8 }}>
              Person
            </label>
            <input
              id="gp-person"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              placeholder="z. B. Anna"
              style={eingabeStil}
            />
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label htmlFor="gp-idee" style={{ fontSize: 12.5, opacity: 0.8 }}>
              Idee
            </label>
            <input
              id="gp-idee"
              value={idee}
              onChange={(e) => setIdee(e.target.value)}
              placeholder="z. B. Kochbuch"
              style={eingabeStil}
            />
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label htmlFor="gp-anlass" style={{ fontSize: 12.5, opacity: 0.8 }}>
              Anlass
            </label>
            <input
              id="gp-anlass"
              value={anlass}
              onChange={(e) => setAnlass(e.target.value)}
              placeholder="z. B. Geburtstag"
              style={eingabeStil}
            />
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label htmlFor="gp-budget" style={{ fontSize: 12.5, opacity: 0.8 }}>
              Budget (CHF)
            </label>
            <input
              id="gp-budget"
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="0"
              style={eingabeStil}
            />
          </div>
          <button
            type="submit"
            className="wow-btn"
            style={{
              justifySelf: "start",
              padding: "8px 16px",
              borderColor: AKZENT,
            }}
          >
            Hinzufügen
          </button>
        </form>

        <div style={{ display: "grid", gap: 6, marginBottom: 12 }}>
          <label htmlFor="gp-suche" style={{ fontSize: 12.5, opacity: 0.8 }}>
            Suche
          </label>
          <input
            id="gp-suche"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Person, Idee oder Anlass"
            aria-label="Geschenke durchsuchen"
            style={eingabeStil}
          />
        </div>

        <div
          className="wow-card"
          style={{
            padding: "10px 14px",
            marginBottom: 14,
            display: "flex",
            gap: 18,
            flexWrap: "wrap",
            fontSize: 13.5,
          }}
          role="status"
          aria-live="polite"
        >
          <span>
            Offen: <strong style={{ color: AKZENT }}>{offen} CHF</strong>
          </span>
          <span>
            Gesamt: <strong>{gesamt} CHF</strong>
          </span>
          <span style={{ opacity: 0.6 }}>{list.length} Einträge</span>
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {sichtbar.length === 0 && (
            <li style={{ opacity: 0.6, fontSize: 13.5, padding: "8px 2px" }}>
              Noch keine passenden Geschenke.
            </li>
          )}
          {sichtbar.map((geschenk) => (
            <li
              key={geschenk.id}
              className="wow-card"
              style={{
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <input
                type="checkbox"
                checked={geschenk.erledigt}
                onChange={() => persist(toggleErledigt(list, geschenk.id))}
                aria-label={`Geschenk „${geschenk.idee}“ für ${geschenk.person} als erledigt markieren`}
                style={{ width: 18, height: 18, flexShrink: 0 }}
              />
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  textDecoration: geschenk.erledigt ? "line-through" : "none",
                  opacity: geschenk.erledigt ? 0.55 : 1,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {geschenk.idee || "—"}
                </div>
                <div style={{ fontSize: 12.5, opacity: 0.75 }}>
                  {geschenk.person}
                  {geschenk.anlass ? ` · ${geschenk.anlass}` : ""}
                  {geschenk.budget > 0 ? ` · ${geschenk.budget} CHF` : ""}
                </div>
                {(() => {
                  const m = passenderCountdown(geschenk.person, countdowns, heute);
                  return m ? (
                    <div style={{ fontSize: 11.5, color: AKZENT, marginTop: 2 }}>
                      {m.c.emoji || "🎂"} {m.c.titel} {m.t === 0 ? "heute" : m.t === 1 ? "morgen" : `in ${m.t} Tagen`}
                    </div>
                  ) : null;
                })()}
              </div>
              <button
                type="button"
                className="wow-btn"
                onClick={() => persist(entferne(list, geschenk.id))}
                aria-label={`Geschenk „${geschenk.idee}“ löschen`}
                title="Löschen"
                style={{ padding: "4px 10px", flexShrink: 0 }}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const eingabeStil: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(0,0,0,0.25)",
  color: "inherit",
  fontSize: 14,
  boxSizing: "border-box",
};
