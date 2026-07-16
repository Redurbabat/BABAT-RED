import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { EinkaufItem } from "../../../../database/schema";
import { addEinkauf, clearEinkauf, deleteEinkauf, stepMenge, toggleEinkauf } from "../services/EinkaufslisteService";

interface EinkaufslisteViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function EinkaufslisteView({ showToast }: EinkaufslisteViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [menge, setMenge] = useState("");
  const [kat, setKat] = useState("");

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
        <input type="checkbox" checked={i.done} onChange={() => update(toggleEinkauf(i.id))} />
        <div style={{ flex: 1 }}>
          <strong style={{ textDecoration: i.done ? "line-through" : "none" }}>{i.name}</strong>
          {i.menge && <span> ({i.menge})</span>}
        </div>
        {/* 500er #329: Mengen-Stepper */}
        {!i.done && (
          <>
            <button aria-label="Menge verringern" title="Menge verringern" data-e2e="menge-minus" style={{ fontSize: 12, padding: "2px 8px" }}
              onClick={() => update(stepMenge(i.id, -1))}>−</button>
            <button aria-label="Menge erhöhen" title="Menge erhöhen" data-e2e="menge-plus" style={{ fontSize: 12, padding: "2px 8px" }}
              onClick={() => update(stepMenge(i.id, 1))}>＋</button>
          </>
        )}
        <button onClick={() => update(deleteEinkauf(i.id))} aria-label="Eintrag löschen" title="Eintrag löschen">✕</button>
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
            aria-label="Artikel"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input placeholder="Menge (optional)" aria-label="Menge" value={menge} onChange={(e) => setMenge(e.target.value)} style={{ maxWidth: 120 }} />
          <input placeholder="Kategorie" aria-label="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 130 }} />
          <button onClick={handleAdd} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
        </div>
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
