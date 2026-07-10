import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { EinkaufItem } from "../../../../database/schema";
import { addEinkauf, clearEinkauf, deleteEinkauf, stepMenge, toggleEinkauf } from "../services/EinkaufslisteService";

interface EinkaufslisteViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/* Gekauft-Verlauf (500er #330): Zähler je Artikelname in localStorage
 * (Geräte-Komfort, keine Lebens-Daten) — speist die Schnell-Chips. */
const CHIPS_KEY = "redOs.einkaufChips";
function ladeZaehler(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(CHIPS_KEY) || "{}"); } catch { return {}; }
}
function zaehleGekauft(name: string) {
  try {
    const z = ladeZaehler();
    z[name] = (z[name] || 0) + 1;
    // Kappe: nur die 30 häufigsten behalten
    const top = Object.fromEntries(Object.entries(z).sort((a, b) => b[1] - a[1]).slice(0, 30));
    localStorage.setItem(CHIPS_KEY, JSON.stringify(top));
  } catch { /* Anzeige-Komfort */ }
}

export function EinkaufslisteView({ showToast }: EinkaufslisteViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [menge, setMenge] = useState("");
  const [kat, setKat] = useState("");
  const [zaehler, setZaehler] = useState<Record<string, number>>(ladeZaehler);

  const liste = db.einkaufsliste;
  const offen = liste.filter((i) => !i.done);
  const erledigt = liste.filter((i) => i.done);
  const kats = [...new Set(liste.map((i) => i.kat).filter(Boolean))];

  function handleAdd() {
    if (!name) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    update(addEinkauf(name, menge, kat));
    setName("");
    setMenge("");
    setKat("");
  }

  function renderItem(i: EinkaufItem) {
    return (
      <div
        key={i.id}
        style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7, opacity: i.done ? 0.5 : 1 }}
      >
        <input type="checkbox" checked={i.done} onChange={() => {
          if (!i.done) { zaehleGekauft(i.name.trim()); setZaehler(ladeZaehler()); }
          update(toggleEinkauf(i.id));
        }} />
        <div style={{ flex: 1 }}>
          <strong style={{ textDecoration: i.done ? "line-through" : "none" }}>{i.name}</strong>
          {i.menge && <span> ({i.menge})</span>}
        </div>
        {/* 500er #329: Mengen-Stepper */}
        {!i.done && (
          <>
            <button aria-label="Menge verringern" data-e2e="menge-minus" style={{ fontSize: 12, padding: "2px 8px" }}
              onClick={() => update(stepMenge(i.id, -1))}>−</button>
            <button aria-label="Menge erhöhen" data-e2e="menge-plus" style={{ fontSize: 12, padding: "2px 8px" }}
              onClick={() => update(stepMenge(i.id, 1))}>＋</button>
          </>
        )}
        <button onClick={() => update(deleteEinkauf(i.id))} aria-label="Eintrag löschen">✕</button>
      </div>
    );
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>🛒 Einkaufsliste</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Hinzufügen</h3>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="z.B. Milch, Brot…"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input placeholder="Menge (optional)" value={menge} onChange={(e) => setMenge(e.target.value)} style={{ maxWidth: 120 }} />
          <input placeholder="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 130 }} />
          <button onClick={handleAdd}>＋</button>
        </div>
        {/* Schnell-Chips (500er #330): häufigste gekaufte Artikel, 1 Tipp = drauf */}
        {Object.keys(zaehler).length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }} data-e2e="einkauf-chips">
            <span style={{ fontSize: 11, opacity: 0.6, alignSelf: "center" }}>Oft gekauft:</span>
            {Object.entries(zaehler)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .filter(([n]) => !offen.some((i) => i.name.trim().toLowerCase() === n.toLowerCase()))
              .map(([n]) => (
                <button key={n} className="wow-chip" style={{ fontSize: 12 }}
                  onClick={() => { update(addEinkauf(n, "", "")); showToast(`🛒 ${n} auf der Liste.`); }}>
                  ＋ {n}
                </button>
              ))}
          </div>
        )}
      </div>

      {kats.map((k) => {
        const items = offen.filter((i) => i.kat === k);
        if (!items.length) return null;
        return (
          <div key={k} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
            <h3 style={{ marginTop: 0 }}>🏷️ {k}</h3>
            {items.map(renderItem)}
          </div>
        );
      })}

      {offen.filter((i) => !i.kat).length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>📋 Sonstiges</h3>
          {offen.filter((i) => !i.kat).map(renderItem)}
        </div>
      )}

      {offen.length === 0 && <p>🛒 Liste ist leer — füge etwas hinzu!</p>}

      {erledigt.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.6 }}>
          <h3 style={{ marginTop: 0 }}>✅ Im Wagen ({erledigt.length})</h3>
          {erledigt.map(renderItem)}
          <button onClick={() => update(clearEinkauf())}>🗑️ Erledigte löschen</button>
        </div>
      )}
    </div>
  );
}
