import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAchse, chartGitter, chartTooltip } from "../../../components/standard/chartTheme";
import {
  leseTrades, tradePnl, equityKurve, baueJournalStatistik,
  fuegeTradeHinzu, schliesseTrade, loescheTrade,
} from "./services/TradingJournalService";

const AKZENT = "#34d399";
const LEER = { symbol: "", richtung: "long" as "long" | "short", einstieg: "", menge: "", grund: "" };

export function RedTradingJournal({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [form, setForm] = useState<typeof LEER | null>(null);
  const [schliessen, setSchliessen] = useState<{ id: string; preis: string; lektion: string } | null>(null);
  const stats = useMemo(() => baueJournalStatistik(db), [db]);
  const trades = leseTrades(db);
  const equity = equityKurve(trades);
  const chf = (n: number) => n.toLocaleString("de-CH", { maximumFractionDigits: 2 });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="📓 Trading-Journal"
          untertitel={`${stats.gesamt} Trades · Trefferquote ${stats.trefferquote} % · P&L ${chf(stats.pnlSumme)} · ${stats.offen} offen`}
          hilfe="Halte jeden Trade fest: Warum bist du eingestiegen, wo bist du raus, was hast du gelernt? Bewusst ohne Live-Kurse — das Journal trainiert Disziplin, nicht FOMO. Alles bleibt lokal.">
          <button className="wow-btn" onClick={() => setForm({ ...LEER })}>＋ Trade</button>
        </ModulKopf>

        {form && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
            <input placeholder="Symbol * (z. B. BTC)" aria-label="Symbol" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })} />
            <select value={form.richtung} onChange={(e) => setForm({ ...form, richtung: e.target.value as "long" | "short" })} aria-label="Richtung (Long oder Short)">
              <option value="long">📈 Long</option><option value="short">📉 Short</option>
            </select>
            <input type="number" placeholder="Einstieg *" aria-label="Einstieg" value={form.einstieg} onChange={(e) => setForm({ ...form, einstieg: e.target.value })} />
            <input type="number" placeholder="Menge *" aria-label="Menge" value={form.menge} onChange={(e) => setForm({ ...form, menge: e.target.value })} />
            <input placeholder="Grund (Warum?)" aria-label="Grund" value={form.grund} onChange={(e) => setForm({ ...form, grund: e.target.value })} style={{ gridColumn: "1 / -1" }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={() => {
                if (!form.symbol.trim() || !Number(form.einstieg) || !Number(form.menge)) { showToast("Symbol, Einstieg, Menge nötig"); return; }
                update(fuegeTradeHinzu({
                  symbol: form.symbol.trim(), richtung: form.richtung,
                  einstieg: Number(form.einstieg), ausstieg: null, menge: Number(form.menge),
                  datum: new Date().toISOString().slice(0, 10), datumAusstieg: "",
                  grund: form.grund.trim(), lektion: "",
                }));
                showToast("Trade eröffnet 📓"); setForm(null);
              }}>💾 Eröffnen</button>
              <button className="wow-btn" onClick={() => setForm(null)}>Abbrechen</button>
            </div>
          </div>
        )}

        {equity.length >= 2 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 8 }} data-e2e="equity-curve">
            <strong style={{ fontSize: 13 }}>📈 Equity-Kurve (kumulierte P&amp;L)</strong>
            <div style={{ width: "100%", height: 190, marginTop: 10 }}>
              <ResponsiveContainer>
                <LineChart data={equity} margin={{ top: 6, right: 8, bottom: 0, left: -6 }}>
                  <CartesianGrid {...chartGitter} />
                  <XAxis dataKey="i" {...chartAchse} />
                  <YAxis {...chartAchse} />
                  <Tooltip {...chartTooltip} />
                  <Line type="monotone" dataKey="kumuliert" name="Kumuliert" stroke={AKZENT} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {trades.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch kein Trade — jedes Journal beginnt mit dem ersten ehrlichen Eintrag.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {trades.map((t) => {
              const pnl = tradePnl(t);
              return (
                <div key={t.id} className="wow-card" style={{ padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div>
                      <b style={{ fontSize: 14 }}>{t.richtung === "long" ? "📈" : "📉"} {t.symbol}</b>
                      <span style={{ fontSize: 12, opacity: 0.65 }}> · {t.menge} × {chf(t.einstieg)}{t.ausstieg !== null ? ` → ${chf(t.ausstieg)}` : ""}</span>
                      <div style={{ fontSize: 11.5, opacity: 0.6 }}>
                        {t.datum}{t.datumAusstieg ? ` – ${t.datumAusstieg}` : " · offen"}
                        {pnl !== null && <span style={{ color: pnl >= 0 ? "#34d399" : "#f87171", fontWeight: 700 }}> · {pnl >= 0 ? "+" : ""}{chf(pnl)}</span>}
                      </div>
                      {t.grund && <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 2 }}>💭 {t.grund}</div>}
                      {t.lektion && <div style={{ fontSize: 11.5, color: AKZENT, marginTop: 2 }}>🎓 {t.lektion}</div>}
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {t.ausstieg === null && <button className="wow-btn" onClick={() => setSchliessen({ id: t.id, preis: "", lektion: "" })}>✅ Schließen</button>}
                      <button className="wow-btn" aria-label="Löschen" title="Löschen" onClick={() => { if (confirm(`Trade ${t.symbol} löschen?`)) { update(loescheTrade(t.id)); showToast("Gelöscht"); } }}>🗑</button>
                    </div>
                  </div>
                  {schliessen?.id === t.id && (
                    <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                      <input type="number" placeholder="Ausstiegspreis *" aria-label="Ausstiegspreis" value={schliessen.preis} onChange={(e) => setSchliessen({ ...schliessen, preis: e.target.value })} />
                      <input placeholder="Lektion (Was gelernt?)" aria-label="Lektion" value={schliessen.lektion} onChange={(e) => setSchliessen({ ...schliessen, lektion: e.target.value })} style={{ flex: 1, minWidth: 160 }} />
                      <button className="wow-btn" onClick={() => {
                        if (!Number(schliessen.preis)) { showToast("Preis fehlt"); return; }
                        update(schliesseTrade(t.id, Number(schliessen.preis), schliessen.lektion));
                        showToast("Trade geschlossen ✅"); setSchliessen(null);
                      }} aria-label="Speichern" title="Speichern">💾</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
