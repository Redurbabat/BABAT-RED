import { useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { KULTUR_ARTIKEL } from "../data/kulturKurdistan";
import type { KulturArtikel } from "../data/kulturKurdistan";

/* 🎭 Kultur-Bereich (Vision 2.0, Säule 9): kuratierte Artikel zu
 * kurdischer Kultur — jeder Artikel verweist auf Wörter im Lexikon
 * (Sprache und Kultur sind EIN Netz). */

export function KulturBereich({ woerter, onWort }: {
  woerter: LexisWort[];
  onWort: (w: LexisWort) => void;
}) {
  const [offen, setOffen] = useState<KulturArtikel | null>(null);
  const findeWort = (name: string) => woerter.find((w) => w.wort.toLowerCase() === name.toLowerCase());

  if (offen) {
    const verweise = offen.woerter.map((n) => ({ name: n, wort: findeWort(n) }));
    return (
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <h2 style={{ margin: 0, flex: 1 }}>{offen.ico} {offen.titel}</h2>
          <button onClick={() => setOffen(null)} style={{ fontSize: 13 }}>← Alle Artikel</button>
        </div>
        <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: 1.7 }}>{offen.text}</p>
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>📖 Wörter zu diesem Thema</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {verweise.map(({ name, wort }) => wort ? (
              <button key={name} onClick={() => onWort(wort)} style={{ fontSize: 13, borderColor: "#f59e0b" }}>
                {wort.wort} <span style={{ opacity: 0.55 }}>· {wort.uebers}</span>
              </button>
            ) : (
              <span key={name} style={{ fontSize: 13, opacity: 0.55, padding: "4px 8px" }}>{name}</span>
            ))}
          </div>
          <p style={{ fontSize: 11.5, opacity: 0.5, margin: "8px 0 0" }}>
            Graue Wörter sind noch nicht in deinem Wörterbuch — importiere das Starter-Lexikon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>
        🎭 Sprache lebt in ihrer Kultur: {KULTUR_ARTIKEL.length} Einführungen — jede mit
        Wort-Verweisen in dein Wörterbuch. (Vertiefung mit Bildern & Audio folgt.)
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
        {KULTUR_ARTIKEL.map((a) => (
          <button key={a.id} className="wow-card" onClick={() => setOffen(a)}
            style={{ padding: "12px 14px", textAlign: "left", cursor: "pointer" }}>
            <strong>{a.ico} {a.titel}</strong>
            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>{a.kurz}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
