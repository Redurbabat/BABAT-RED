import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  budgetUebersicht, setzeBudget, erkenneAbos, aboMonatssumme, bilanzVerlauf, aktuellesYm,
  wochenUebersicht, setzeWochenBudget, aktuelleWoche, budgetVorlage503020,
} from "./services/BudgetService";
import { setBudget as setzeMonatsGesamtbudget } from "../finanzen/services/FinanzenService";
import { formatCHF } from "../../../utils/format";

/* ============================================================
 * 💰 RED Budget — Umschlag-Budgets, Abo-Tracker, Bilanz-Verlauf.
 * ============================================================ */

const AKZENT = "#22c55e";
type Modus = "budget" | "abos" | "verlauf";

export function RedBudget({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [modus, setModus] = useState<Modus>("budget");
  const [zeitraum, setZeitraum] = useState<"monat" | "woche">("monat");
  const zeilenMonat = useMemo(() => budgetUebersicht(db), [db]);
  const zeilenWoche = useMemo(() => wochenUebersicht(db), [db]);
  const zeilen = zeitraum === "monat" ? zeilenMonat : zeilenWoche;
  const abos = useMemo(() => erkenneAbos(db), [db]);
  const verlauf = useMemo(() => bilanzVerlauf(db), [db]);
  const [neuKat, setNeuKat] = useState("");
  const [neuBetrag, setNeuBetrag] = useState("");
  const vorlage = useMemo(() => budgetVorlage503020(db), [db]);

  const maxBil = Math.max(1, ...verlauf.flatMap((m) => [m.ein, m.aus]));

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>💰 RED Budget</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Umschlag-Budgets, Abos & Bilanz — {zeitraum === "monat" ? `Monat ${aktuellesYm()}` : `Woche ${aktuelleWoche()}`}.
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          {([["budget", "✉️ Budgets"], ["abos", "🔁 Abos"], ["verlauf", "📈 Verlauf"]] as [Modus, string][]).map(([m, l]) => (
            <button key={m} className={modus === m ? "wow-btn" : "wow-chip"} onClick={() => setModus(m)} style={modus === m ? { fontWeight: 700 } : undefined}>{l}</button>
          ))}
        </div>

        {modus === "budget" && (
          <div className="wow-card" style={{ padding: 16 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              {(["monat", "woche"] as const).map((z) => (
                <button
                  key={z}
                  className={zeitraum === z ? "wow-btn" : "wow-chip"}
                  style={zeitraum === z ? { fontWeight: 700 } : undefined}
                  onClick={() => setZeitraum(z)}
                >
                  {z === "monat" ? "Monatsbudget" : "Wochenbudget"}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              <input value={neuKat} onChange={(e) => setNeuKat(e.target.value)} placeholder="Kategorie" aria-label="Budget-Kategorie" style={{ flex: 1, minWidth: 120 }} />
              <input value={neuBetrag} onChange={(e) => setNeuBetrag(e.target.value)} placeholder={zeitraum === "monat" ? "CHF/Monat" : "CHF/Woche"} inputMode="numeric" aria-label="Budget-Betrag" style={{ width: 110 }} />
              <button className="wow-btn" onClick={() => {
                const b = parseFloat(neuBetrag);
                if (!neuKat.trim() || !(b > 0)) return;
                update(zeitraum === "monat" ? setzeBudget(neuKat.trim(), b) : setzeWochenBudget(neuKat.trim(), b));
                showToast("Budget gesetzt"); setNeuKat(""); setNeuBetrag("");
              }}>Setzen</button>
            </div>
            {zeilen.length === 0 ? (
              <div style={{ opacity: 0.65, fontSize: 13 }}>Noch keine Ausgaben/Budgets. <button className="wow-chip" onClick={() => onNavigate("finanzen")}>Zu Finanzen →</button></div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {zeilen.map((z) => (
                  <div key={z.kat}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                      <span>{z.kat}</span>
                      <span style={{ opacity: 0.75 }}>{z.ausgegeben}{z.budget > 0 ? ` / ${z.budget}` : ""} CHF{z.budget > 0 ? ` · ${z.prozent}%` : ""}</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${z.budget > 0 ? Math.min(100, z.prozent) : 0}%`, background: z.prozent > 100 ? "#f87171" : z.prozent > 80 ? "#e8b339" : "#4ade80" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Budget-Vorlage 50/30/20 (500er #253): Richtwerte aus Ø-Einnahmen, 1-Klick fürs Gesamtbudget. */}
            {vorlage && zeitraum === "monat" && (
              <div style={{ marginTop: 16, padding: "10px 12px", borderRadius: 12, background: "var(--panel-2)", fontSize: 12.5 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>✨ Vorlage 50/30/20</div>
                <div style={{ opacity: 0.8 }}>
                  Ø-Einnahmen {formatCHF(vorlage.einkommen)}/Monat → Bedürfnisse <b>{formatCHF(vorlage.beduerfnisse)}</b> ·
                  Wünsche <b>{formatCHF(vorlage.wuensche)}</b> · Sparen <b>{formatCHF(vorlage.sparen)}</b>
                </div>
                <button
                  className="wow-chip"
                  style={{ marginTop: 6 }}
                  onClick={() => {
                    update(setzeMonatsGesamtbudget(vorlage.beduerfnisse + vorlage.wuensche));
                    showToast(`Monats-Gesamtbudget auf ${formatCHF(vorlage.beduerfnisse + vorlage.wuensche)} gesetzt (80 % — 20 % bleiben zum Sparen)`);
                  }}
                >
                  Als Monats-Gesamtbudget übernehmen
                </button>
              </div>
            )}
          </div>
        )}

        {modus === "abos" && (
          <div className="wow-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>🔁 Erkannte wiederkehrende Ausgaben</div>
            {abos.length === 0 ? (
              <div style={{ opacity: 0.65, fontSize: 13 }}>Noch nichts erkannt — Abos zeigen sich, sobald gleiche Ausgaben in mehreren Monaten auftauchen.</div>
            ) : (
              <>
                <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 10 }}>
                  Rund <b>{aboMonatssumme(abos)} CHF/Monat</b> · ~{aboMonatssumme(abos) * 12} CHF/Jahr
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {abos.map((a, i) => (
                    <div key={i} className="wow-row" style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", borderRadius: 10, background: "var(--panel-2)" }}>
                      <span style={{ textTransform: "capitalize" }}>{a.bezeichnung}</span>
                      <span style={{ opacity: 0.8 }}>{a.betrag} CHF · {a.monate} Monate</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {modus === "verlauf" && (
          <div className="wow-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>📈 Bilanz der letzten 6 Monate</div>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 150 }}>
              {verlauf.map((m) => (
                <div key={m.ym} style={{ flex: 1, textAlign: "center" }} title={`${m.ym}: +${m.ein} / -${m.aus}`}>
                  <div style={{ display: "flex", gap: 3, alignItems: "flex-end", justifyContent: "center", height: 110 }}>
                    <div style={{ width: 10, height: `${Math.round((m.ein / maxBil) * 100)}px`, background: "#4ade80", borderRadius: "3px 3px 0 0" }} />
                    <div style={{ width: 10, height: `${Math.round((m.aus / maxBil) * 100)}px`, background: "#f87171", borderRadius: "3px 3px 0 0" }} />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, marginTop: 4, color: m.bilanz >= 0 ? "#4ade80" : "#f87171" }}>{m.bilanz >= 0 ? "+" : ""}{m.bilanz}</div>
                  <div style={{ fontSize: 10, opacity: 0.6 }}>{m.ym.slice(5)}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: 11, opacity: 0.6, marginTop: 8 }}>
              <span><span style={{ color: "#4ade80" }}>■</span> Einnahmen</span>
              <span><span style={{ color: "#f87171" }}>■</span> Ausgaben</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
