import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { wochenTage, lesePlan, setzeMahlzeit, zutatenAufListe, zutatenZeilen, leseTagesNotizen, setzeTagesNotiz, speichereStandardWoche, leseStandardWoche, wendeStandardWocheAn } from "./services/MealplanService";

const AKZENT = "#4ade80";

export function RedMealplan({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const tage = useMemo(() => wochenTage(), []);
  const plan = lesePlan(db);
  const notizen = leseTagesNotizen(db);
  const rezepte = db.rezepte;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 960, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🍽 RED Mealplan</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wochenplan aus deinen Rezepten — Zutaten mit 1 Klick auf die Einkaufsliste.</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {/* Standard-Woche (500er #344) */}
            <button className="wow-chip" title="Aktuelle Woche als Standard-Vorlage merken"
              onClick={() => { update(speichereStandardWoche()); showToast("💾 Woche als Standard gespeichert."); }}>💾 Als Standard</button>
            {Object.keys(leseStandardWoche(db)).length > 0 && (
              <button className="wow-chip" title="Standard-Woche in leere Tage dieser Woche kopieren"
                onClick={() => { update(wendeStandardWocheAn()); showToast("📋 Standard-Woche übernommen (nur leere Tage)."); }}>📋 Standard übernehmen</button>
            )}
            <button className="wow-btn" onClick={() => onNavigate("rezepte")}>🍳 Zu den Rezepten</button>
          </div>
        </div>

        {rezepte.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Rezepte — lege zuerst welche im Bereich Rezepte an.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
            {tage.map((t) => {
              const rezeptId = plan[t.datum] ?? "";
              const rezept = rezepte.find((r) => r.id === rezeptId);
              return (
                <div key={t.datum} className="wow-card" style={{ padding: 12, borderLeft: t.istHeute ? `3px solid ${AKZENT}` : undefined }}>
                  <b style={{ fontSize: 13 }}>{t.istHeute ? "📍 " : ""}{t.label}</b>
                  <select value={rezeptId} style={{ width: "100%", marginTop: 8 }}
                    onChange={(e) => update(setzeMahlzeit(t.datum, e.target.value || null))}>
                    <option value="">— kein Gericht —</option>
                    {/* 500er #345: Restessen als Marker (Sentinel im selben Feld, kein Schema-Umbau) */}
                    <option value="__reste__">♻️ Restessen</option>
                    {rezepte.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                  {rezeptId === "__reste__" && (
                    <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 6 }} data-e2e="restessen">
                      ♻️ Reste verwerten — nichts einkaufen, der Kühlschrank leert sich.
                    </div>
                  )}
                  {rezept && (
                    <>
                      <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 6 }}>
                        {rezept.kat}{rezept.zeit ? ` · ⏱ ${rezept.zeit}` : ""}{rezept.port ? ` · ${rezept.port} Port.` : ""} · {zutatenZeilen(rezept).length} Zutaten
                      </div>
                      <button className="wow-btn" style={{ marginTop: 8, fontSize: 11.5 }}
                        onClick={() => { update(zutatenAufListe(rezept.id)); showToast(`Zutaten von „${rezept.name}" auf der Einkaufsliste 🛒`); }}>
                        🛒 Zutaten auf die Liste
                      </button>
                    </>
                  )}
                  {/* Ernährungs-Notiz je Tag (500er #293): grobe kcal, manuell */}
                  <input
                    key={`notiz-${t.datum}`}
                    defaultValue={notizen[t.datum] ?? ""}
                    placeholder="📝 Notiz (z. B. ~650 kcal)"
                    onBlur={(e) => {
                      if ((notizen[t.datum] ?? "") !== e.target.value.trim()) update(setzeTagesNotiz(t.datum, e.target.value));
                    }}
                    aria-label={`Ernährungs-Notiz für ${t.label}`}
                    style={{ width: "100%", marginTop: 8, fontSize: 11.5 }}
                  />
                </div>
              );
            })}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          Doppelte Zutaten werden automatisch übersprungen.
        </div>
      </div>
    </div>
  );
}
