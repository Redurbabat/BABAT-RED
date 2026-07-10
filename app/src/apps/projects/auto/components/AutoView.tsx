import { useState } from "react";
import { AutoFahrten } from "./AutoFahrten";
import { AutoServiceZeitachse } from "./AutoServiceZeitachse";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { AutoEintrag } from "../../../../database/schema";
import { addAutoEintrag, deleteAutoEintrag, updateFahrzeug } from "../services/AutoService";
import { iso, fmtDate } from "../../../../utils/date";
import { formatCHF } from "../../../../utils/format";

interface AutoViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const TYP_ICONS: Record<AutoEintrag["typ"], string> = {
  tanken: "⛽",
  service: "🔧",
  versicherung: "🛡️",
  sonstiges: "📋",
};

export function AutoView({ showToast }: AutoViewProps) {
  const [db, update] = useDB();
  const fz = db.autoTracking.fahrzeug;
  const [typ, setTyp] = useState<AutoEintrag["typ"]>("tanken");
  const [datum, setDatum] = useState(iso(new Date()));
  const [km, setKm] = useState("");
  const [kosten, setKosten] = useState("");
  const [liter, setLiter] = useState("");
  const [notiz, setNotiz] = useState("");

  const eintraege = [...db.autoTracking.eintraege].sort((a, b) => b.datum.localeCompare(a.datum));
  const totalTanken = eintraege.filter((e) => e.typ === "tanken").reduce((s, e) => s + (e.kosten || 0), 0);

  function handleAdd() {
    if (!datum) {
      showToast("Bitte Datum eingeben.");
      return;
    }
    update(
      addAutoEintrag({
        typ,
        datum,
        km: parseInt(km) || 0,
        kosten: parseFloat(kosten) || 0,
        liter: parseFloat(liter) || 0,
        notiz,
      }),
    );
    setKm("");
    setKosten("");
    setLiter("");
    setNotiz("");
  }

  function handleEditFahrzeug() {
    const n = window.prompt("Fahrzeugname:", fz.name);
    const k = window.prompt("Kennzeichen:", fz.kennzeichen || "");
    const kmStr = window.prompt("Aktueller KM-Stand:", String(fz.km));
    update(updateFahrzeug(n ?? fz.name, k ?? fz.kennzeichen, parseInt(kmStr || "") || 0));
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>🚗 Auto-Tracker</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, background: "linear-gradient(135deg,#d62976,#4f5bd5)", color: "#fff" }}>
        <div style={{ fontSize: 32 }}>🚗</div>
        <div style={{ fontSize: 22, fontWeight: 800 }}>{fz.name}</div>
        {fz.kennzeichen && <div style={{ opacity: 0.8 }}>{fz.kennzeichen}</div>}
        <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{fz.km.toLocaleString("de-DE")} km</div>
            <div style={{ opacity: 0.8, fontSize: 12 }}>Aktueller Stand</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{formatCHF(totalTanken)}</div>
            <div style={{ opacity: 0.8, fontSize: 12 }}>Tankkosten</div>
          </div>
        </div>
        <button onClick={handleEditFahrzeug} style={{ marginTop: 10 }}>✏️ Fahrzeug bearbeiten</button>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>＋ Eintrag hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <select value={typ} onChange={(e) => setTyp(e.target.value as AutoEintrag["typ"])}>
            <option value="tanken">⛽ Tanken</option>
            <option value="service">🔧 Werkstatt</option>
            <option value="versicherung">🛡️ Versicherung</option>
            <option value="sonstiges">📋 Sonstiges</option>
          </select>
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" placeholder={String(fz.km)} value={km} onChange={(e) => setKm(e.target.value)} />
          <input type="number" step="0.01" placeholder="Kosten (CHF)" value={kosten} onChange={(e) => setKosten(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.01" placeholder="Liter (bei Tanken)" value={liter} onChange={(e) => setLiter(e.target.value)} />
          <input placeholder="Notiz" value={notiz} onChange={(e) => setNotiz(e.target.value)} />
        </div>
        {/* Tankstellen-Preis (500er #333): live aus Kosten/Liter abgeleitet */}
        {typ === "tanken" && parseFloat(kosten) > 0 && parseFloat(liter) > 0 && (
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }} data-e2e="preis-pro-liter">
            ⛽ Preis: <strong>{(parseFloat(kosten) / parseFloat(liter)).toFixed(2)} CHF/l</strong>
          </div>
        )}
        <button onClick={handleAdd}>＋ Speichern</button>
      </div>

      {eintraege.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Verlauf</h3>
          {eintraege.slice(0, 20).map((e) => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <div style={{ fontSize: 22 }}>{TYP_ICONS[e.typ]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>
                  {e.typ.charAt(0).toUpperCase() + e.typ.slice(1)}
                  {e.notiz ? ` · ${e.notiz}` : ""}
                </div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  {fmtDate(e.datum)}
                  {e.kmStand ? ` · ${e.kmStand.toLocaleString("de-CH")} km` : ""}
                  {e.liter ? ` · ${e.liter}L` : ""}
                  {e.typ === "tanken" && e.kosten > 0 && e.liter > 0 ? ` · ${(e.kosten / e.liter).toFixed(2)} CHF/l` : ""}
                </div>
              </div>
              <div style={{ fontWeight: 700 }}>{e.kosten ? formatCHF(e.kosten) : ""}</div>
              <button onClick={() => { if (window.confirm("Eintrag löschen?")) update(deleteAutoEintrag(e.id)); }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {eintraege.length === 0 && <p>🚗 Noch keine Einträge.</p>}

      <AutoServiceZeitachse />

      <AutoFahrten showToast={showToast} />
    </div>
  );
}
