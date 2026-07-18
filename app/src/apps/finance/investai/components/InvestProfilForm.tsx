import { useState } from "react";
import type { InvestProfil, InvestRisiko } from "../../../../database/schema";
import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import { BRANCHEN, KRYPTOS, MAERKTE, REGEL_VORLAGEN, RISIKO_STUFEN } from "../services/InvestService";

/* 📈 RED Invest AI — Profil-Einrichtung: Betrag, Risiko-Regler,
 * Anlageklassen-Slider (frei anpassbar), Märkte, Branchen, Krypto,
 * eigene Regeln und persönlicher Kontext (Alter/Horizont/Max-Position). */
export function InvestProfilForm({ start, onSpeichern }: {
  start: InvestProfil;
  onSpeichern: (p: InvestProfil) => void;
}) {
  const [p, setP] = useState<InvestProfil>({ ...start, klassen: { ...start.klassen } });
  const [neueRegel, setNeueRegel] = useState("");

  const setKlasse = (k: keyof InvestProfil["klassen"], wert: number) =>
    setP({ ...p, klassen: { ...p.klassen, [k]: wert } });
  const toggle = (feld: "maerkte" | "branchen" | "kryptos", id: string) =>
    setP({ ...p, [feld]: p[feld].includes(id) ? p[feld].filter((x) => x !== id) : [...p[feld], id] });
  const toggleRegel = (r: string) =>
    setP({ ...p, regeln: p.regeln.includes(r) ? p.regeln.filter((x) => x !== r) : [...p.regeln, r] });

  const klassenSumme = Object.values(p.klassen).reduce((s, v) => s + v, 0);
  const risikoIndex = RISIKO_STUFEN.findIndex((r) => r.id === p.risiko);
  const risiko = RISIKO_STUFEN[risikoIndex] ?? RISIKO_STUFEN[1];

  const KLASSEN: { id: keyof InvestProfil["klassen"]; label: string }[] = [
    { id: "aktien", label: "📈 Aktien" },
    { id: "etf", label: "🧺 ETFs" },
    { id: "krypto", label: "₿ Krypto" },
    { id: "gold", label: "🥇 Gold" },
    { id: "cash", label: "💵 Cash" },
  ];

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="👤 Dein Investment-Profil" title="Allgemein">
        <div className="invest-form-raster">
          <label>
            Betrag
            <input
              type="number" min="0" inputMode="decimal" value={p.betrag || ""}
              onChange={(e) => setP({ ...p, betrag: Math.max(0, parseFloat(e.target.value) || 0) })}
            />
          </label>
          <label>
            Rhythmus
            <select value={p.rhythmus} onChange={(e) => setP({ ...p, rhythmus: e.target.value as InvestProfil["rhythmus"] })}>
              <option value="monatlich">monatlich</option>
              <option value="einmalig">einmalig</option>
            </select>
          </label>
          <label>
            Währung
            <select value={p.waehrung} onChange={(e) => setP({ ...p, waehrung: e.target.value })}>
              <option>CHF</option><option>EUR</option><option>USD</option>
            </select>
          </label>
          <label>
            Alter (optional)
            <input
              type="number" min="0" max="120" value={p.alter || ""}
              onChange={(e) => setP({ ...p, alter: parseInt(e.target.value) || undefined })}
            />
          </label>
          <label>
            Horizont in Jahren (optional)
            <input
              type="number" min="0" max="60" value={p.horizontJahre || ""}
              onChange={(e) => setP({ ...p, horizontJahre: parseInt(e.target.value) || undefined })}
            />
          </label>
          <label>
            Max. % pro Position (optional)
            <input
              type="number" min="0" max="100" value={p.maxPositionProzent || ""}
              onChange={(e) => setP({ ...p, maxPositionProzent: parseInt(e.target.value) || undefined })}
            />
          </label>
        </div>
      </RedPanel>

      <RedPanel eyebrow="🎚 Risiko" title={`${risiko.ico} ${risiko.label}`}>
        <input
          type="range" min="0" max={RISIKO_STUFEN.length - 1} step="1"
          value={Math.max(0, risikoIndex)}
          onChange={(e) => setP({ ...p, risiko: RISIKO_STUFEN[parseInt(e.target.value)].id as InvestRisiko })}
          aria-label="Risikostufe"
          className="invest-risiko-slider"
        />
        <div className="invest-risiko-skala" aria-hidden="true">
          {RISIKO_STUFEN.map((r) => <span key={r.id}>{r.ico}</span>)}
        </div>
        <p className="red-muted" style={{ marginTop: 6 }}>{risiko.hinweis}</p>
      </RedPanel>

      <RedPanel eyebrow="🧺 Anlageklassen" title={`Zielallokation · Summe ${klassenSumme} %`}>
        {KLASSEN.map((k) => (
          <div key={k.id} className="invest-klasse-zeile">
            <span className="invest-klasse-label">{k.label}</span>
            <input
              type="range" min="0" max="100" step="5"
              value={p.klassen[k.id]}
              onChange={(e) => setKlasse(k.id, parseInt(e.target.value))}
              aria-label={`Anteil ${k.label}`}
            />
            <span className="invest-klasse-wert">{p.klassen[k.id]} %</span>
          </div>
        ))}
        {klassenSumme !== 100 && (
          <p className="red-muted" style={{ fontSize: 12 }}>
            ⚠️ Summe ist {klassenSumme} % — für ein sauberes Zielbild auf 100 % einstellen.
          </p>
        )}
      </RedPanel>

      <RedPanel eyebrow="🌍 Märkte" title="Wo willst du investieren?">
        <div className="atlas-layerbar">
          {MAERKTE.map((m) => (
            <button key={m.id} className={`atlas-layer-chip${p.maerkte.includes(m.id) ? " active" : ""}`} onClick={() => toggle("maerkte", m.id)}>
              {m.label}
            </button>
          ))}
        </div>
      </RedPanel>

      <RedPanel eyebrow="🏭 Branchen" title="Was interessiert dich?">
        <div className="atlas-layerbar">
          {BRANCHEN.map((b) => (
            <button key={b.id} className={`atlas-layer-chip${p.branchen.includes(b.id) ? " active" : ""}`} onClick={() => toggle("branchen", b.id)}>
              {b.label}
            </button>
          ))}
        </div>
      </RedPanel>

      <RedPanel eyebrow="₿ Krypto" title="Welche Coins kommen infrage?">
        <div className="atlas-layerbar">
          {KRYPTOS.map((k) => (
            <button key={k.id} className={`atlas-layer-chip${p.kryptos.includes(k.id) ? " active" : ""}`} onClick={() => toggle("kryptos", k.id)}>
              {k.label}
            </button>
          ))}
        </div>
      </RedPanel>

      <RedPanel eyebrow="📜 Deine Regeln" title="RED hält sich bei jeder Analyse daran">
        <div className="atlas-layerbar">
          {REGEL_VORLAGEN.map((r) => (
            <button key={r} className={`atlas-layer-chip${p.regeln.includes(r) ? " active" : ""}`} onClick={() => toggleRegel(r)}>
              {r}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <input
            value={neueRegel}
            onChange={(e) => setNeueRegel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && neueRegel.trim()) {
                setP({ ...p, regeln: [...p.regeln, neueRegel.trim()] });
                setNeueRegel("");
              }
            }}
            placeholder="Eigene Regel, z. B. Keine Unternehmen mit Schulden über 2x EBITDA"
            aria-label="Eigene Regel"
            style={{ flex: 1 }}
          />
          <RedButton onClick={() => { if (neueRegel.trim()) { setP({ ...p, regeln: [...p.regeln, neueRegel.trim()] }); setNeueRegel(""); } }}>
            + Regel
          </RedButton>
        </div>
        {p.regeln.filter((r) => !REGEL_VORLAGEN.includes(r)).map((r) => (
          <div key={r} className="atlas-ceo-zeile" style={{ marginTop: 8 }}>
            <span aria-hidden="true">📌</span>
            <p>{r}</p>
            <button className="atlas-layer-chip" onClick={() => toggleRegel(r)} aria-label="Entfernen" title="Entfernen">✕</button>
          </div>
        ))}
      </RedPanel>

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <RedButton tone="primary" onClick={() => onSpeichern(p)}>✓ Profil speichern</RedButton>
        <span className="red-muted" style={{ fontSize: 12 }}>
          Alles bleibt lokal auf deinem Gerät. RED Invest AI ist keine Anlageberatung.
        </span>
      </div>
    </div>
  );
}
