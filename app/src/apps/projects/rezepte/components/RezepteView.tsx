import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { Rezept } from "../../../../database/schema";
import { addRezept, deleteRezept, skaliereZutaten } from "../services/RezepteService";
import { naechsterFreierTag, setzeMahlzeit } from "../../mealplan/services/MealplanService";
import { fmtDate } from "../../../../utils/date";

interface RezepteViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function RezepteView({ showToast }: RezepteViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [kat, setKat] = useState("");
  const [port, setPort] = useState("2");
  const [zeit, setZeit] = useState("");
  const [zutaten, setZutaten] = useState("");
  const [anleitung, setAnleitung] = useState("");
  const [detail, setDetail] = useState<Rezept | null>(null);
  // Portionen-Rechner (500er #331): Faktor nur für die Anzeige
  const [faktor, setFaktor] = useState(1);

  // Rezept → nächster freier Mealplan-Tag (500er #332)
  function handlePlanen(r: Rezept) {
    const tag = naechsterFreierTag(db);
    if (!tag) { showToast("Die nächsten 14 Tage sind schon verplant."); return; }
    update(setzeMahlzeit(tag, r.id));
    showToast(`🍽 „${r.name}" für ${fmtDate(tag)} eingeplant (Mealplan).`);
  }

  function handleAdd() {
    if (!name) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    update(addRezept({ name, kat, port, zeit, zutaten, anleitung }));
    setName("");
    setKat("");
    setPort("2");
    setZeit("");
    setZutaten("");
    setAnleitung("");
  }

  function handleDelete(id: string) {
    update(deleteRezept(id));
    if (detail?.id === id) setDetail(null);
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>🍳 Rezepte</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neues Rezept</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="z.B. Pasta Bolognese" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 140 }} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" placeholder="Portionen" value={port} onChange={(e) => setPort(e.target.value)} style={{ maxWidth: 120 }} />
          <input type="number" placeholder="Zeit (Min)" value={zeit} onChange={(e) => setZeit(e.target.value)} style={{ maxWidth: 130 }} />
        </div>
        <textarea
          placeholder="Zutaten (eine pro Zeile)"
          value={zutaten}
          onChange={(e) => setZutaten(e.target.value)}
          style={{ minHeight: 60, width: "100%", marginBottom: 8 }}
        />
        <textarea
          placeholder="Zubereitung"
          value={anleitung}
          onChange={(e) => setAnleitung(e.target.value)}
          style={{ minHeight: 80, width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>＋ Rezept speichern</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
        {db.rezepte.map((r) => (
          <div key={r.id} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, cursor: "pointer" }} onClick={() => { setDetail(r); setFaktor(1); }}>
            <h3 style={{ marginTop: 0 }}>🍳 {r.name}</h3>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              {r.kat && <span>{r.kat} </span>}
              {r.port && <span>{r.port} Port. </span>}
              {r.zeit && <span>⏱️ {r.zeit}min</span>}
            </div>
            <button onClick={(e) => { e.stopPropagation(); handlePlanen(r); }} title="Auf den nächsten freien Mealplan-Tag legen">🍽 Planen</button>{" "}
            <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }}>🗑️</button>
          </div>
        ))}
      </div>

      {db.rezepte.length === 0 && <p>🍳 Noch keine Rezepte.</p>}

      {detail && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setDetail(null)}
        >
          <div style={{ background: "var(--panel)", borderRadius: 16, padding: 20, maxWidth: 480, width: "90%", maxHeight: "80vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>🍳 {detail.name}</h2>
              <button onClick={() => setDetail(null)}>✕</button>
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, margin: "6px 0" }}>
              {detail.kat && <span>{detail.kat} </span>}
              {detail.port && <span>{detail.port} Portionen </span>}
              {detail.zeit && <span>⏱️ {detail.zeit} Min</span>}
            </div>
            {detail.zutaten && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0 6px", gap: 8 }}>
                  <h3 style={{ margin: 0 }}>🧾 Zutaten</h3>
                  {/* Portionen-Rechner (500er #331): ×n skaliert nur die Anzeige */}
                  <span style={{ display: "inline-flex", gap: 4, alignItems: "center", fontSize: 12 }}>
                    <button onClick={() => setFaktor(Math.max(0.5, faktor - 0.5))} aria-label="Portionen verringern">−</button>
                    ×{faktor % 1 === 0 ? faktor : faktor.toFixed(1)}
                    <button onClick={() => setFaktor(faktor + 0.5)} aria-label="Portionen erhöhen">＋</button>
                    {detail.port && <span style={{ opacity: 0.6 }}>≈ {Math.round((parseFloat(detail.port) || 0) * faktor * 10) / 10 || "?"} Port.</span>}
                  </span>
                </div>
                <div style={{ whiteSpace: "pre-line", background: "var(--panel-2)", padding: 10, borderRadius: 10, fontSize: 14 }}>
                  {skaliereZutaten(detail.zutaten, faktor)}
                </div>
              </>
            )}
            {detail.anleitung && (
              <>
                <h3 style={{ margin: "12px 0 6px" }}>👨‍🍳 Zubereitung</h3>
                <div style={{ whiteSpace: "pre-line", background: "var(--panel-2)", padding: 10, borderRadius: 10, fontSize: 14 }}>{detail.anleitung}</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
