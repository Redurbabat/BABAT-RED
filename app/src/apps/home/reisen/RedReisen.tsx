import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  alleReiseStatus, neueReise, toggleCheck, fuegeCheckHinzu, fuegePackVorlageHinzu,
  fuegeAusgabeHinzu, fuegeJournalHinzu, loescheReise, PACKLISTEN_VORLAGEN, type ReiseStatus,
} from "./services/ReisenService";
import { EmptyState } from "../../../shared/ui";

const AKZENT = "#8fa5ae";
const LEER = { titel: "", ziel: "", von: "", bis: "", budget: 0 };

function ReiseKarte({ s, update, showToast }: {
  s: ReiseStatus;
  update: (m: (db: import("../../../database/schema").DB) => void) => void;
  showToast: (m: string) => void;
}) {
  const { r } = s;
  const [tab, setTab] = useState<"pack" | "budget" | "journal">("pack");
  const [neu, setNeu] = useState("");
  const [betrag, setBetrag] = useState("");

  const label = s.laeuft ? "🟢 läuft" : s.vorbei ? "✔ vorbei" : s.tageBis !== null ? `in ${s.tageBis} Tag(en)` : "";
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div>
          <b style={{ fontSize: 15 }}>✈️ {r.titel}</b>
          <div style={{ fontSize: 11.5, opacity: 0.65 }}>
            {r.ziel}{r.von ? ` · ${r.von}${r.bis ? " – " + r.bis : ""}` : ""}{label ? ` · ${label}` : ""} · 🎒 {s.packQuote}
            {r.budget > 0 ? ` · 💰 ${s.ausgegeben.toLocaleString("de-CH")}/${r.budget.toLocaleString("de-CH")} CHF (${s.budgetPct} %)` : ""}
          </div>
        </div>
        <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px" }} aria-label="Reise löschen" title="Reise löschen"
          onClick={() => { if (confirm(`Reise „${r.titel}" löschen?`)) { update(loescheReise(r.id)); showToast("Gelöscht"); } }}>🗑</button>
      </div>
      {r.budget > 0 && (
        <div role="progressbar" aria-valuenow={Math.round(Math.min(100, s.budgetPct))} aria-valuemin={0} aria-valuemax={100} aria-label="Reisebudget verbraucht" style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.09)", overflow: "hidden", margin: "8px 0" }}>
          <div style={{ height: "100%", width: `${Math.min(100, s.budgetPct)}%`, background: s.budgetPct > 100 ? "#f87171" : AKZENT }} />
        </div>
      )}
      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {(["pack", "budget", "journal"] as const).map((t) => (
          <button key={t} className="wow-chip" onClick={() => setTab(t)} style={tab === t ? { borderColor: AKZENT, color: AKZENT } : undefined}>
            {t === "pack" ? "🎒 Packliste" : t === "budget" ? "💰 Ausgaben" : "📓 Journal"}
          </button>
        ))}
      </div>

      {tab === "pack" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {r.checkliste.map((c, i) => (
            <label key={i} style={{ display: "flex", gap: 8, fontSize: 12.5, cursor: "pointer", opacity: c.done ? 0.55 : 1 }}>
              <input type="checkbox" checked={c.done} onChange={() => update(toggleCheck(r.id, i))} />
              <span style={{ textDecoration: c.done ? "line-through" : "none" }}>{c.txt}</span>
            </label>
          ))}
          <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
            <input placeholder="Neuer Punkt …" aria-label="Neuer Punkt" value={neu} onChange={(e) => setNeu(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (() => { if (neu.trim()) { update(fuegeCheckHinzu(r.id, neu)); setNeu(""); } })()} style={{ flex: 1 }} />
            <button className="wow-btn" aria-label="Hinzufügen" title="Hinzufügen" onClick={() => { if (neu.trim()) { update(fuegeCheckHinzu(r.id, neu)); setNeu(""); } }}>＋</button>
          </div>
          {/* 500er #335: Packlisten-Vorlagen (duplikatsicher) */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6, alignItems: "center", fontSize: 11.5 }}>
            <span style={{ opacity: 0.55 }}>Vorlage:</span>
            {(Object.keys(PACKLISTEN_VORLAGEN) as (keyof typeof PACKLISTEN_VORLAGEN)[]).map((v) => (
              <button key={v} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5 }} data-e2e={`packvorlage-${v}`}
                onClick={() => { update(fuegePackVorlageHinzu(r.id, v)); showToast(`${PACKLISTEN_VORLAGEN[v].label}-Punkte ergänzt (ohne Doppelte)`); }}>
                {PACKLISTEN_VORLAGEN[v].label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "budget" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {r.ausgaben.map((a) => (
            <div key={a.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
              <span>{a.label}</span><span>{a.betrag.toLocaleString("de-CH")} CHF</span>
            </div>
          ))}
          {r.ausgaben.length === 0 && <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine Ausgaben.</div>}
          <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
            <input placeholder="Was?" aria-label="Ausgabe" value={neu} onChange={(e) => setNeu(e.target.value)} style={{ flex: 1 }} />
            <input type="number" placeholder="CHF" aria-label="Betrag" value={betrag} onChange={(e) => setBetrag(e.target.value)} style={{ width: 90 }} />
            <button className="wow-btn" aria-label="Hinzufügen" title="Hinzufügen" onClick={() => {
              if (neu.trim() && Number(betrag)) { update(fuegeAusgabeHinzu(r.id, neu, Number(betrag))); setNeu(""); setBetrag(""); }
            }}>＋</button>
          </div>
        </div>
      )}

      {tab === "journal" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", gap: 6 }}>
            <input placeholder="Was ist heute passiert?" aria-label="Journal-Eintrag" value={neu} onChange={(e) => setNeu(e.target.value)} style={{ flex: 1 }} />
            <button className="wow-btn" aria-label="Hinzufügen" title="Hinzufügen" onClick={() => { if (neu.trim()) { update(fuegeJournalHinzu(r.id, neu)); setNeu(""); } }}>＋</button>
          </div>
          {r.journal.map((j, i) => (
            <div key={i} style={{ fontSize: 12.5 }}>
              <span style={{ opacity: 0.55, fontSize: 11 }}>{j.datum}</span> — {j.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RedReisen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [form, setForm] = useState<typeof LEER | null>(null);
  const status = useMemo(() => alleReiseStatus(db), [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>✈️ RED Reisen</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Packliste, Reisebudget und Journal — ganz ohne KI.</div>
          </div>
          <button className="wow-btn" onClick={() => setForm({ ...LEER })}>＋ Reise</button>
        </div>

        {form && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
            <input placeholder="Titel" aria-label="Titel" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} />
            <input placeholder="Ziel (Ort/Land) *" aria-label="Ziel" value={form.ziel} onChange={(e) => setForm({ ...form, ziel: e.target.value })} />
            <input type="date" title="Von" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} aria-label="Von" />
            <input type="date" title="Bis" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} aria-label="Bis" />
            <input type="number" placeholder="Budget CHF" aria-label="Budget CHF" value={form.budget || ""} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) || 0 })} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={() => {
                if (!form.ziel.trim() && !form.titel.trim()) { showToast("Ziel fehlt"); return; }
                update(neueReise(form.titel, form.ziel, form.von, form.bis, form.budget));
                showToast("Reise angelegt ✈️"); setForm(null);
              }}>💾 Anlegen</button>
              <button className="wow-btn" onClick={() => setForm(null)}>Abbrechen</button>
            </div>
          </div>
        )}

        {status.length === 0 ? (
          <EmptyState
            icon="✈️"
            titel="Noch keine Reise geplant"
            text="Jede Reise bringt eine fertige Packliste zum Abhaken, ein Reisebudget und ein Journal mit — alles lokal."
            aktion={{ label: "＋ Erste Reise anlegen", onClick: () => setForm({ ...LEER }) }}
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {status.map((s) => <ReiseKarte key={s.r.id} s={s} update={update} showToast={showToast} />)}
          </div>
        )}
      </div>
    </div>
  );
}
