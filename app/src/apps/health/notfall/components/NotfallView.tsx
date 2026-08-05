import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { addNotfall, deleteNotfall } from "../services/NotfallService";
import { IceKarte } from "./IceKarte";

interface NotfallViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function NotfallView({ showToast }: NotfallViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [tel, setTel] = useState("");
  const [rel, setRel] = useState("");
  const [note, setNote] = useState("");

  function handleAdd() {
    if (!name || !tel) {
      showToast("Name und Telefon ausfüllen.");
      return;
    }
    update(addNotfall(name, tel, rel, note));
    setName("");
    setTel("");
    setRel("");
    setNote("");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Kontakt löschen?")) return;
    update(deleteNotfall(id));
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>🚨 Notfall-Kontakte</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Kontakt hinzufügen</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Name" aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Telefon" aria-label="Telefon" value={tel} onChange={(e) => setTel(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Beziehung" aria-label="Beziehung" value={rel} onChange={(e) => setRel(e.target.value)} />
          <input placeholder="Notiz" aria-label="Notiz" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button onClick={handleAdd}>＋ Hinzufügen</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
        {db.notfallKontakte.map((k) => (
          <div key={k.id} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>🧑</div>
            <h3 style={{ margin: "8px 0 0" }}>{k.name}</h3>
            {k.rel && <div style={{ fontSize: 12, opacity: 0.7 }}>{k.rel}</div>}
            <a href={`tel:${k.tel}`}>
              <button type="button" style={{ marginTop: 8, fontWeight: 700 }}>📞 {k.tel}</button>
            </a>
            {k.note && <p style={{ fontSize: 12, fontStyle: "italic" }}>{k.note}</p>}
            <button onClick={() => handleDelete(k.id)} style={{ marginTop: 8 }} aria-label="Löschen" title="Löschen">✕</button>
          </div>
        ))}
      </div>

      {db.notfallKontakte.length === 0 && <p>🚨 Noch keine Notfall-Kontakte hinterlegt.</p>}

      {/* team/apps-Integration (500er #287): ICE-Notfallkarte (Vollbild) */}
      <div style={{ marginTop: 16 }}>
        <IceKarte />
      </div>
    </div>
  );
}
