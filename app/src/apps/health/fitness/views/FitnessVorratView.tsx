import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseFitness } from "../services/FitnessState";
import { vorratListe, addVorrat, verbrauche, entferneVorrat } from "../services/FitnessVorratService";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessVorratView({ showToast }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const liste = useMemo(() => vorratListe(fitness), [fitness]);

  const [name, setName] = useState("");
  const [menge, setMenge] = useState("");
  const [packung, setPackung] = useState("");
  const [einheit, setEinheit] = useState("g");

  const hinzufuegen = () => {
    const m = Number(menge.replace(",", "."));
    if (!name.trim() || !Number.isFinite(m) || m <= 0) {
      showToast("Bitte Name und Menge angeben");
      return;
    }
    const pg = Number(packung.replace(",", "."));
    update(addVorrat({ name: name.trim(), menge: m, einheit, packungsGroesse: Number.isFinite(pg) && pg > 0 ? pg : undefined }));
    showToast(`${name.trim()} zum Vorrat hinzugefügt 📦`);
    setName("");
    setMenge("");
    setPackung("");
  };

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Vorrat</p>
            <h2 id="fitness-view-heading">Was ist zu Hause?</h2>
          </div>
        </header>
        <p className="red-fitness-note">Erfasse deinen Bestand — er wird beim Einkauf von der Fehlmenge abgezogen („Das fehlt noch").</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
          <input aria-label="Zutat" placeholder="Zutat" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: "2 1 160px", minWidth: 120 }} />
          <input aria-label="Menge" placeholder="Menge" inputMode="decimal" value={menge} onChange={(e) => setMenge(e.target.value)} style={{ flex: "1 1 80px", minWidth: 70 }} />
          <select aria-label="Einheit" value={einheit} onChange={(e) => setEinheit(e.target.value)} style={{ flex: "0 1 90px" }}>
            {["g", "kg", "ml", "l", "Stk", "Packung"].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <input
            aria-label="Packungsgröße (optional)" placeholder="Packung à (optional)" inputMode="decimal"
            title="Übliche Packungsgröße in derselben Einheit — der Einkauf rechnet Fehlmengen dann in Packungen um"
            value={packung} onChange={(e) => setPackung(e.target.value)} style={{ flex: "1 1 110px", minWidth: 100 }}
          />
          <button className="wow-btn" onClick={hinzufuegen}>＋ Hinzufügen</button>
        </div>
      </article>

      {liste.length === 0 ? (
        <article className="wow-card red-fitness-card">
          <p className="red-fitness-note">Noch kein Vorrat erfasst. Füge oben Zutaten hinzu oder übernimm eine Einkaufswoche in den Vorrat (Ansicht „Einkauf").</p>
        </article>
      ) : (
        <article className="wow-card red-fitness-card">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 4 }}>
            {liste.map((p) => {
              const niedrig = p.mindestMenge != null && p.mengeVorhanden <= p.mindestMenge;
              return (
                <li key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", flexWrap: "wrap" }}>
                  <span style={{ flex: 1, minWidth: 120 }}>
                    <strong>{p.name}</strong>{niedrig && <span style={{ color: "#dd7f6e" }}> · niedrig ⚠️</span>}
                  </span>
                  <span style={{ fontSize: 13, opacity: 0.85, whiteSpace: "nowrap" }}>{Math.round(p.mengeVorhanden * 100) / 100} {p.einheit}</span>
                  <button className="wow-btn" style={{ padding: "3px 8px", fontSize: 12 }} onClick={() => { update(verbrauche(p.id, p.mengeVorhanden)); showToast(`${p.name} als verbraucht markiert`); }} aria-label={`${p.name} verbrauchen`}>leer</button>
                  <button className="wow-btn" style={{ padding: "3px 8px", fontSize: 12 }} onClick={() => { update(entferneVorrat(p.id)); showToast(`${p.name} entfernt`); }} aria-label={`${p.name} entfernen`}>✕</button>
                </li>
              );
            })}
          </ul>
        </article>
      )}
    </div>
  );
}
