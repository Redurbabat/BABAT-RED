import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { spaceById } from "../EcosystemService";
import { addRecord, removeRecord, updateRecord, useRecords } from "../RecordsService";

/* 🪙 RED Crypto — Watchlist & Portfolio. Symbol, Bestand, Kurs (manuell,
 * da Live-Kurse eine externe API brauchen — AI_STACK), Zielkurs. Berechnet
 * Position-Wert, Portfolio-Summe und Abstand zum Ziel. Persistent. */
export function RedCryptoApp({ spaceId, onBack }: { spaceId: string; onBack: () => void }) {
  const space = spaceById(spaceId);
  const coins = useRecords(spaceId);
  const farbe = space?.colorHint ?? "#f7931a";
  const [sym, setSym] = useState("");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [target, setTarget] = useState("");

  const num = (v: unknown) => Number(v) || 0;
  const total = coins.reduce((s, c) => s + num(c.fields.amount) * num(c.fields.price), 0);

  const add = () => {
    const s = sym.trim().toUpperCase();
    if (!s) return;
    addRecord(spaceId, {
      symbol: s,
      amount: amount === "" ? 0 : num(amount),
      price: price === "" ? 0 : num(price),
      target: target === "" ? 0 : num(target),
    });
    setSym(""); setAmount(""); setPrice(""); setTarget("");
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={farbe} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Space-Detail</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: farbe }}>{space?.icon} {space?.redName} · WATCHLIST</p>
          <h1>{space?.displayName}</h1>
          <p>Portfolio-Wert: <strong style={{ color: farbe }}>CHF {total.toLocaleString("de-CH", { maximumFractionDigits: 2 })}</strong> · Kurse manuell (Live-Kurse = externe API)</p>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        <section className="wow-section">
          <h3 className="wow-section-title">Coin hinzufügen</h3>
          <div className="wow-section-body">
            <form onSubmit={(e) => { e.preventDefault(); add(); }} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <input className="wow-field" placeholder="Symbol (BTC)" value={sym} onChange={(e) => setSym(e.target.value)} aria-label="Symbol" style={{ flex: "0 1 120px" }} />
              <input className="wow-field" type="number" placeholder="Bestand" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Bestand" style={{ flex: "0 1 120px" }} />
              <input className="wow-field" type="number" placeholder="Kurs CHF" value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Kurs" style={{ flex: "0 1 120px" }} />
              <input className="wow-field" type="number" placeholder="Ziel CHF" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Zielkurs" style={{ flex: "0 1 120px" }} />
              <button className="wow-btn primary" type="submit">Hinzufügen</button>
            </form>
          </div>
        </section>

        <section className="wow-section">
          <h3 className="wow-section-title">Watchlist {coins.length > 0 && <span style={{ opacity: 0.6, fontWeight: 400 }}>· {coins.length}</span>}</h3>
          <div className="wow-section-body">
            {coins.length === 0 ? (
              <p style={{ opacity: 0.55, margin: 0, fontSize: 14 }}>Noch keine Coins. Füg deinen ersten hinzu. 🪙</p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {coins.map((c) => {
                  const amt = num(c.fields.amount), pr = num(c.fields.price), tg = num(c.fields.target);
                  const wert = amt * pr;
                  const distanz = tg > 0 && pr > 0 ? ((tg - pr) / pr) * 100 : null;
                  return (
                    <div key={c.id} className="wow-card" style={{ padding: 12, display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong style={{ fontSize: 16, color: farbe }}>{String(c.fields.symbol)}</strong>
                        <span style={{ fontSize: 14, fontWeight: 700 }}>CHF {wert.toLocaleString("de-CH", { maximumFractionDigits: 2 })}</span>
                        <button onClick={() => removeRecord(spaceId, c.id)} aria-label="Löschen" title="Löschen" style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer", fontSize: 16 }}>✕</button>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                        <label style={{ fontSize: 12, opacity: 0.7 }}>Bestand
                          <input className="wow-field" type="number" value={amt} onChange={(e) => updateRecord(spaceId, c.id, { amount: Number(e.target.value) || 0 })} aria-label="Bestand bearbeiten" style={{ width: 90, marginLeft: 6 }} />
                        </label>
                        <label style={{ fontSize: 12, opacity: 0.7 }}>Kurs
                          <input className="wow-field" type="number" value={pr} onChange={(e) => updateRecord(spaceId, c.id, { price: Number(e.target.value) || 0 })} aria-label="Kurs bearbeiten" style={{ width: 90, marginLeft: 6 }} />
                        </label>
                        {tg > 0 && (
                          <span style={{ fontSize: 12, opacity: 0.8 }}>
                            Ziel CHF {tg}{distanz !== null && (
                              <span style={{ color: distanz >= 0 ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)", marginLeft: 6 }}>
                                {distanz >= 0 ? "▲" : "▼"} {Math.abs(distanz).toFixed(1)}%
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <p style={{ fontSize: 12, opacity: 0.5, margin: "10px 0 0" }}>
              Kurse trägst du selbst ein. Automatische Live-Kurse kämen über eine externe API (siehe AI_STACK).
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
