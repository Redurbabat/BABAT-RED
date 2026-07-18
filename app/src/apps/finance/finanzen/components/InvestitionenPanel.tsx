import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { investZeilen, setzeAktuellenPreis, type InvestArt } from "../services/InvestitionenService";

const ART_ICON: Record<InvestArt, string> = { aktien: "📈", krypto: "₿", gold: "🥇" };

/** 📈 Investitionen nachführen (500er #272): Einstand vs. aktueller Wert je
 * Position, aktueller Preis manuell editierbar — bewusst ohne Live-Kurse. */
export function InvestitionenPanel() {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [edit, setEdit] = useState<string | null>(null); // "art:index"
  const [preis, setPreis] = useState("");

  const zeilen = investZeilen(db);
  const einstand = zeilen.reduce((s, z) => s + z.einstand, 0);
  const aktuell = zeilen.reduce((s, z) => s + z.aktuell, 0);
  const diff = aktuell - einstand;

  if (!zeilen.length) return null;

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          📈 Investitionen nachführen
        </div>
        <button onClick={() => setOffen(!offen)} aria-expanded={offen}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 13, marginBottom: 10 }}>
            Einstand <strong>{formatCHF(einstand)}</strong> · aktuell <strong>{formatCHF(aktuell)}</strong>
            {einstand > 0 && (
              <strong style={{ color: diff >= 0 ? "#3fb950" : "#e5534b", marginLeft: 6 }}>
                ({diff >= 0 ? "+" : ""}{formatCHF(diff)})
              </strong>
            )}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            Aktuellen Kurs/Preis je Einheit manuell nachführen — bewusst ohne Live-Kurse (Trend genügt).
          </div>
          {zeilen.map((z) => {
            const key = `${z.art}:${z.index}`;
            const zDiff = z.aktuell - z.einstand;
            return (
              <div key={key} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0", flexWrap: "wrap", borderBottom: "1px solid var(--border-c)" }}>
                <div style={{ flex: 1, minWidth: 140 }}>
                  {ART_ICON[z.art]} <strong>{z.label}</strong>{" "}
                  <span style={{ fontSize: 11, color: "var(--muted-c)" }}>× {z.menge}</span>
                </div>
                <span style={{ fontSize: 12.5 }}>
                  {formatCHF(z.aktuell)}
                  {z.einstand > 0 && (
                    <span style={{ color: zDiff >= 0 ? "#3fb950" : "#e5534b", marginLeft: 4, fontSize: 11 }}>
                      {zDiff >= 0 ? "+" : ""}{formatCHF(zDiff)}
                    </span>
                  )}
                </span>
                {edit === key ? (
                  <span style={{ display: "inline-flex", gap: 4 }}>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={preis}
                      onChange={(e) => setPreis(e.target.value)}
                      style={{ width: 100 }}
                      aria-label={`Aktueller Preis für ${z.label}`}
                      placeholder={`Kauf: ${z.kaufpreis}`}
                    />
                    <button onClick={() => {
                      update(setzeAktuellenPreis(z.art, z.index, parseFloat(preis) || null));
                      setEdit(null);
                    }} aria-label="Speichern" title="Speichern">✓</button>
                    <button onClick={() => setEdit(null)} aria-label="Abbrechen" title="Abbrechen">✕</button>
                  </span>
                ) : (
                  <button
                    onClick={() => { setEdit(key); setPreis(z.aktuellerPreis != null ? String(z.aktuellerPreis) : ""); }}
                    title="Aktuellen Preis je Einheit nachführen"
                    style={{ fontSize: 12 }}
                  >✎ Kurs</button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
