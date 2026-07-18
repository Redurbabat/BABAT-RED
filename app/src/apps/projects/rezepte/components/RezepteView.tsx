import { useEffect, useState } from "react";
import { useFocusTrap } from "../../../../hooks/useFocusTrap";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { Rezept } from "../../../../database/schema";
import { addRezept, deleteRezept } from "../services/RezepteService";
import { RezepteTabelle } from "./RezepteTabelle";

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
  const [ansicht, setAnsicht] = useState<"karten" | "tabelle">("karten");
  // ♿ Fokus-Falle + Esc für den Rezept-Detail-Dialog.
  const detailRef = useFocusTrap<HTMLDivElement>(!!detail);
  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDetail(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail]);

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
          <input placeholder="z.B. Pasta Bolognese" aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Kategorie" aria-label="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 140 }} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" placeholder="Portionen" aria-label="Portionen" value={port} onChange={(e) => setPort(e.target.value)} style={{ maxWidth: 120 }} />
          <input type="number" placeholder="Zeit (Min)" aria-label="Zeit in Minuten" value={zeit} onChange={(e) => setZeit(e.target.value)} style={{ maxWidth: 130 }} />
        </div>
        <textarea
          aria-label="Zutaten"
          placeholder="Zutaten (eine pro Zeile)"
          value={zutaten}
          onChange={(e) => setZutaten(e.target.value)}
          style={{ minHeight: 60, width: "100%", marginBottom: 8 }}
        />
        <textarea
          aria-label="Zubereitung"
          placeholder="Zubereitung"
          value={anleitung}
          onChange={(e) => setAnleitung(e.target.value)}
          style={{ minHeight: 80, width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>＋ Rezept speichern</button>
      </div>

      {db.rezepte.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          <button className={`wow-chip${ansicht === "karten" ? " active" : ""}`} aria-pressed={ansicht === "karten"} onClick={() => setAnsicht("karten")} title="Karten-Ansicht">🗂 Karten</button>
          <button className={`wow-chip${ansicht === "tabelle" ? " active" : ""}`} aria-pressed={ansicht === "tabelle"} onClick={() => setAnsicht("tabelle")} title="Tabellen-Ansicht">▤ Tabelle</button>
        </div>
      )}

      {ansicht === "tabelle" ? (
        <RezepteTabelle rezepte={[...db.rezepte]} /* frische Identität: Store mutiert in place */ onOpen={setDetail} onDelete={handleDelete} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
          {db.rezepte.map((r) => (
            <div key={r.id} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, cursor: "pointer" }} onClick={() => setDetail(r)}>
              <h3 style={{ marginTop: 0 }}>🍳 {r.name}</h3>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {r.kat && <span>{r.kat} </span>}
                {r.port && <span>{r.port} Port. </span>}
                {r.zeit && <span>⏱️ {r.zeit}min</span>}
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }} aria-label="Löschen" title="Löschen">🗑️</button>
            </div>
          ))}
        </div>
      )}

      {db.rezepte.length === 0 && <p>🍳 Noch keine Rezepte.</p>}

      {detail && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setDetail(null)}
        >
          <div ref={detailRef} role="dialog" aria-modal="true" aria-label={`Rezept ${detail.name}`} style={{ background: "var(--panel)", borderRadius: 16, padding: 20, maxWidth: 480, width: "90%", maxHeight: "80vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>🍳 {detail.name}</h2>
              <button onClick={() => setDetail(null)} aria-label="Schließen" title="Schließen">✕</button>
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, margin: "6px 0" }}>
              {detail.kat && <span>{detail.kat} </span>}
              {detail.port && <span>{detail.port} Portionen </span>}
              {detail.zeit && <span>⏱️ {detail.zeit} Min</span>}
            </div>
            {detail.zutaten && (
              <>
                <h3 style={{ margin: "12px 0 6px" }}>🧾 Zutaten</h3>
                <div style={{ whiteSpace: "pre-line", background: "var(--panel-2)", padding: 10, borderRadius: 10, fontSize: 14 }}>{detail.zutaten}</div>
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
