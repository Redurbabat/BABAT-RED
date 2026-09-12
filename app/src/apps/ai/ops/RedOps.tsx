import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { BudgetTier } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../components/standard/chartTheme";
import { werteOpsAus, leseOps, setzeTier, kostenProTag, BUDGET_TIERS, budgetStatus } from "./services/OpsService";

/* ============================================================
 * ⚙️ RED Ops — Traces & Kosten (RED-Max-Report „ops/costs"). Zeigt jeden
 * LLM-Aufruf mit geschätzten Tokens/Kosten, den Monats-Spend gegen den
 * gewählten Budget-Tier und die Kosten je Provider/Agent. Alles lokal.
 * ============================================================ */

const AKZENT = "#8fa5ae";
/** Klartext-Labels für die Fehler-Arten aus dem KI-Trace (KiFehlerArt). */
const FEHLER_LABEL: Record<string, string> = {
  netzwerk: "🌐 Netzwerk",
  auth: "🔑 Auth",
  ratelimit: "⏳ Rate-Limit",
  modell: "📦 Modell",
  leer: "␀ Leer",
  unbekannt: "❓ Unbekannt",
};
const usd = (n: number) => "$" + n.toFixed(n < 1 ? 3 : 2);

export function RedOps({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const ops = leseOps(db);
  const a = useMemo(() => werteOpsAus(db), [db]);
  const verlauf = useMemo(() => kostenProTag(ops.log).map((t) => ({ ...t, label: t.tag.slice(8) + "." + t.tag.slice(5, 7) })), [ops.log]);
  const verlaufHatDaten = verlauf.some((t) => t.kosten > 0);
  const tier = BUDGET_TIERS[ops.tier];
  // Budget-Auslastung gegen das ROLLENDE 30-Tage-Fenster statt des Kalendermonats: am
  // Monatsanfang zeigte monatKosten sonst ~0, obwohl die 30-Tage-Rate hoch ist (echte Rate).
  const bs = budgetStatus(a.tage30Kosten, tier.monat);
  const monatPct = Math.min(100, bs.prozent);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⚙️ RED Ops</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Traces & Kosten jedes KI-Aufrufs — „kein Agent ohne Trace". Lokal geschätzt (provider-neutral), nichts verlässt das Gerät.
          </div>
        </div>

        {/* ⚠️ Budget-Warnbanner (Backlog #417): 80 % gelb, 100 % rot. */}
        {bs.stufe !== "ok" && (
          <div role="alert" className="wow-card" style={{
            padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 10,
            border: `1px solid ${bs.stufe === "ueber" ? "#e5534b" : "#e8b339"}`,
            background: bs.stufe === "ueber" ? "rgba(229,83,75,0.10)" : "rgba(232,179,57,0.10)",
          }}>
            <span style={{ fontSize: 20 }} aria-hidden="true">{bs.stufe === "ueber" ? "🔴" : "🟡"}</span>
            <span style={{ fontSize: 13 }}>
              <b>{bs.stufe === "ueber" ? "Budget überschritten" : "Budget zu 80 % ausgeschöpft"}</b>
              {" — "}die 30-Tage-Rate liegt bei {Math.round(bs.prozent)} % des {tier.label}-Budgets ({usd(tier.monat)}/Monat).
              {" "}Tier anpassen oder Aufrufe reduzieren.
            </span>
          </div>
        )}

        {/* Spend + Budget-Tier */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Stat label="Heute" wert={usd(a.heuteKosten)} />
            <Stat label="Diesen Monat" wert={usd(a.monatKosten)} />
            <Stat label="Tokens (Monat)" wert={a.monatTokens.toLocaleString("de-CH")} />
            <Stat label="Aufrufe" wert={String(a.gesamt)} />
            <Stat label="Fehler" wert={String(a.fehler)} farbe={a.fehler ? "#e0404d" : "#4ade80"} />
          </div>
          {a.fehlerNachArt.length > 0 && (
            <div style={{ marginTop: 8, fontSize: 12, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }} role="status">
              <span style={{ opacity: 0.55 }}>Fehler nach Art:</span>
              {a.fehlerNachArt.map((f) => (
                <span key={f.art} style={{ padding: "1px 7px", borderRadius: 6, background: "rgba(224,64,77,0.12)", border: "1px solid rgba(224,64,77,0.28)", whiteSpace: "nowrap" }}>
                  {FEHLER_LABEL[f.art] ?? f.art}: {f.anzahl}
                </span>
              ))}
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span>Budget-Tier: <b>{tier.label}</b> ({usd(tier.monat)}/Monat)</span>
              <span style={{ opacity: 0.6 }}>{Math.round(monatPct)} % (letzte 30 T)</span>
            </div>
            <div role="progressbar" aria-valuenow={Math.round(monatPct)} aria-valuemin={0} aria-valuemax={100} aria-label="Budget-Auslastung letzte 30 Tage" style={{ height: 8, borderRadius: 5, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${monatPct}%`, background: bs.stufe === "ueber" ? "#e5534b" : bs.stufe === "warnung" ? "#e8b339" : AKZENT }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              {(Object.keys(BUDGET_TIERS) as BudgetTier[]).map((t) => (
                <button key={t} className="wow-chip" style={{ fontSize: 12, fontWeight: ops.tier === t ? 800 : 400, borderColor: ops.tier === t ? AKZENT : undefined }}
                  onClick={() => { update(setzeTier(t)); showToast(`Budget-Tier: ${BUDGET_TIERS[t].label}`); }}>
                  {BUDGET_TIERS[t].label} · {usd(BUDGET_TIERS[t].monat)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 📈 Kosten-Verlauf (TEAM LOOP Welle 6) — Recharts, REGEL 35 */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="ops-verlauf">
          <div style={{ fontWeight: 700, marginBottom: 2 }}>📈 Kosten-Verlauf (14 Tage)</div>
          <div style={{ fontSize: 11, opacity: 0.5, marginBottom: 8 }}>
            Aus dem Trace-Log abgeleitet (Cap 100 Aufrufe — ältere Tage können unvollständig sein).
          </div>
          {verlaufHatDaten ? (
            <div style={{ width: "100%", height: 160 }}>
              <ResponsiveContainer>
                <BarChart data={verlauf} margin={{ top: 4, right: 6, left: -18, bottom: 0 }}>
                  <CartesianGrid {...chartGitter} />
                  <XAxis dataKey="label" {...chartAchse} interval={1} />
                  <YAxis {...chartAchse} tickFormatter={(v: number) => `$${v.toFixed(2)}`} />
                  <Tooltip {...chartTooltip} formatter={(v) => [`$${Number(v ?? 0).toFixed(4)}`, "Kosten"]} />
                  <Bar dataKey="kosten" fill={CHART_AKZENTE.ai} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ fontSize: 12.5, opacity: 0.6 }}>Noch keine Kosten in den letzten 14 Tagen — der Chart füllt sich mit deinen KI-Aufrufen.</div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginBottom: 12 }}>
          <Panel titel="🔌 Kosten je Provider">
            {a.proProvider.length === 0 ? <Leer /> : a.proProvider.map((p) => (
              <Zeile key={p.name} name={p.name} rechts={`${usd(p.kosten)} · ${p.anzahl}×`} />
            ))}
          </Panel>
          <Panel titel="🤖 Kosten je Agent">
            {a.proAgent.length === 0 ? <Leer /> : a.proAgent.map((p) => (
              <Zeile key={p.name} name={p.name} rechts={`${usd(p.kosten)} · ${p.anzahl}×`} />
            ))}
          </Panel>
        </div>

        {/* Trace-Liste */}
        <div className="wow-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>🧾 Letzte KI-Aufrufe (Trace)</div>
          {ops.log.length === 0 ? (
            <div style={{ fontSize: 12.5, opacity: 0.6 }}>
              Noch keine KI-Aufrufe protokolliert. Sobald du in <button className="wow-chip" onClick={() => onNavigate("redai")}>💬 RED AI</button> mit einem Anbieter chattest, erscheinen die Traces hier.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {ops.log.slice(0, 30).map((e) => (
                <div key={e.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12, padding: "4px 8px", borderRadius: 7, background: "rgba(255,255,255,0.04)" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.ok ? "✓" : "✗"} {e.provider}/{e.model} · {(e.zeit || "").slice(11, 16)}
                  </span>
                  <span style={{ flexShrink: 0, opacity: 0.75 }} title={e.geschaetzt ? "Tokens geschätzt (chars/4)" : "echte Provider-usage"}>{e.geschaetzt ? "≈" : ""}{e.tokensIn}+{e.tokensOut} tok · {usd(e.kosten)} · {e.ms}ms</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Kostenmodell aus dem RED-Max-Report ($10/M in · $50/M out, Fable-Annahme). Token lokal geschätzt.
        </div>
      </div>
    </div>
  );
}

function Stat({ label, wert, farbe }: { label: string; wert: string; farbe?: string }) {
  return (
    <div>
      <div style={{ fontSize: 19, fontWeight: 800, color: farbe || "#e8ecf5" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.55 }}>{label}</div>
    </div>
  );
}
function Panel({ titel, children }: { titel: string; children: React.ReactNode }) {
  return <div className="wow-card" style={{ padding: 14 }}><div style={{ fontWeight: 700, marginBottom: 8 }}>{titel}</div>{children}</div>;
}
function Zeile({ name, rechts }: { name: string; rechts: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "3px 0" }}>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
      <span style={{ opacity: 0.7, flexShrink: 0 }}>{rechts}</span>
    </div>
  );
}
function Leer() { return <div style={{ fontSize: 12, opacity: 0.5 }}>noch keine Daten</div>; }
