import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { iso } from "../../../../utils/date";
import {
  kredite, addKredit, deleteKredit, toggleArchiviert,
  monatsrate, restschuldAktuell, verstricheneMonate, gesamtzinsen, tilgungsplan,
  addSondertilgung, sondertilgungSumme,
} from "../services/KreditService";

interface KreditTrackerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function KreditTracker({ showToast }: KreditTrackerProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [name, setName] = useState("");
  const [betrag, setBetrag] = useState("");
  const [zins, setZins] = useState("");
  const [laufzeit, setLaufzeit] = useState("");
  const [start, setStart] = useState("");
  const [planOffen, setPlanOffen] = useState<string | null>(null);

  const alle = kredite(db);
  const aktive = alle.filter((k) => !k.archiviert);

  function handleAdd() {
    const b = parseFloat(betrag);
    const z = parseFloat(zins) || 0;
    const l = parseInt(laufzeit, 10);
    if (!name.trim() || !(b > 0) || !(l > 0) || !start) {
      showToast("Bitte Name, Betrag, Laufzeit (Monate) und Startdatum eingeben.");
      return;
    }
    update(addKredit(name.trim(), b, z, l, start));
    setName(""); setBetrag(""); setZins(""); setLaufzeit(""); setStart("");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Kredit endgültig löschen?")) return;
    update(deleteKredit(id));
  }

  // Sondertilgung (500er #264): Betrag erfragen, Plan rechnet automatisch neu.
  function handleSondertilgung(id: string, kName: string) {
    const input = window.prompt(`Sondertilgung für "${kName}" in CHF (heute, ${iso(new Date())}):`, "1000");
    const b = parseFloat(input || "0");
    if (!(b > 0)) return;
    update(addSondertilgung(id, b, iso(new Date())));
    showToast(`✅ Sondertilgung ${formatCHF(b)} erfasst — Tilgungsplan neu gerechnet.`);
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          🏛 Kredite & Darlehen
        </div>
        <button onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            Echte Darlehen mit Zins und Annuitäten-Tilgungsplan (im Unterschied zu privaten
            Schulden ohne Zins, siehe Schulden-Tracker). Restschuld wird automatisch aus
            Startdatum, Zinssatz und Laufzeit berechnet — keine manuelle Nachführung nötig.
          </div>

          {aktive.length === 0 ? (
            <div style={{ color: "var(--muted-c)", fontSize: 13, marginBottom: 10 }}>📭 Keine Kredite erfasst.</div>
          ) : (
            aktive.map((k) => {
              const rate = monatsrate(k);
              const rest = restschuldAktuell(k, new Date());
              const bezahlteMonate = verstricheneMonate(k, new Date());
              const pct = Math.min(100, Math.round((bezahlteMonate / k.laufzeitMonate) * 100));
              const plan = tilgungsplan(k);
              const zeigePlan = planOffen === k.id;
              return (
                <div key={k.id} style={{ marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid var(--border-c)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <strong>{k.name}</strong>
                    <span style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => update(toggleArchiviert(k.id))} title="Archivieren">📥</button>
                      <button onClick={() => handleDelete(k.id)} title="Löschen">✕</button>
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>
                    Restschuld <strong style={{ color: "var(--text-c)" }}>{formatCHF(rest)}</strong> von {formatCHF(k.betrag)}
                    {" · "}Rate {formatCHF(rate)}/Monat{" · "}{k.zinssatzProzent}% Zins
                    {" · "}Zinskosten gesamt {formatCHF(gesamtzinsen(k))}
                    {sondertilgungSumme(k) > 0 && <> · 💪 Sondertilgungen {formatCHF(sondertilgungSumme(k))}</>}
                  </div>
                  <div style={{ background: "#e5e4e7", borderRadius: 99, height: 8, marginBottom: 6 }}>
                    <div style={{ background: pct >= 100 ? "#22c55e" : "#962fbf", width: `${pct}%`, height: 8, borderRadius: 99 }} />
                  </div>
                  <div style={{ fontSize: 11, color: "var(--muted-c)" }}>
                    {bezahlteMonate} von {k.laufzeitMonate} Monaten abbezahlt ({pct}%)
                  </div>
                  <button onClick={() => setPlanOffen(zeigePlan ? null : k.id)} style={{ fontSize: 12, marginTop: 6 }}>
                    {zeigePlan ? "▾" : "▸"} Tilgungsplan
                  </button>{" "}
                  <button onClick={() => handleSondertilgung(k.id, k.name)} style={{ fontSize: 12, marginTop: 6 }} title="Außerplanmäßig tilgen — verkürzt die Laufzeit">
                    💪 Sondertilgung
                  </button>
                  {zeigePlan && (
                    <div style={{ maxHeight: 220, overflowY: "auto", border: "1px solid var(--border-c)", borderRadius: 8, marginTop: 6 }}>
                      <table style={{ width: "100%", fontSize: 12 }}>
                        <thead>
                          <tr><th>Monat</th><th>Zins</th><th>Tilgung</th><th>Rate</th><th>Restschuld</th></tr>
                        </thead>
                        <tbody>
                          {plan.map((z) => (
                            <tr key={z.monat} style={{ opacity: z.monat <= bezahlteMonate ? 0.5 : 1 }}>
                              <td>{z.monat}</td>
                              <td>{formatCHF(z.zins)}</td>
                              <td>{formatCHF(z.tilgung)}</td>
                              <td>{formatCHF(z.rate)}</td>
                              <td>{formatCHF(z.restschuld)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <input placeholder="Name (z.B. Autokredit)" value={name} onChange={(e) => setName(e.target.value)} style={{ minWidth: 140 }} />
            <input type="number" step="0.01" placeholder="Kreditsumme CHF" value={betrag} onChange={(e) => setBetrag(e.target.value)} style={{ width: 130 }} />
            <input type="number" step="0.01" placeholder="Zins % p.a." value={zins} onChange={(e) => setZins(e.target.value)} style={{ width: 100 }} />
            <input type="number" placeholder="Laufzeit (Monate)" value={laufzeit} onChange={(e) => setLaufzeit(e.target.value)} style={{ width: 130 }} />
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <button onClick={handleAdd}>＋ Kredit</button>
          </div>
        </div>
      )}
    </div>
  );
}
