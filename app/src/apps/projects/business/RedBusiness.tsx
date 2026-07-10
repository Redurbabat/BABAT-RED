import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { Kunde } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import {
  KUNDE_STATUS, STATUS_LABEL, baueKpi, sucheKunden,
  fuegeKundeHinzu, aktualisiereKunde, loescheKunde, fuegeAngebotHinzu, setzeAngebotStatus,
  importiereKundenJson, leseKunden, setzeFollowUp, faelligeFollowUps,
} from "./services/BusinessService";
import { fmtDate, iso } from "../../../utils/date";

const AKZENT = "#fbbf24";
const LEER = { name: "", firma: "", email: "", tel: "", status: "lead" as Kunde["status"], notiz: "" };

function Kpi({ label, wert }: { label: string; wert: string | number }) {
  return (
    <div className="wow-card" style={{ padding: "10px 14px", textAlign: "center", flex: 1, minWidth: 100 }}>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.6 }}>{label}</div>
    </div>
  );
}

export function RedBusiness({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<typeof LEER | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [offenKunde, setOffenKunde] = useState<string | null>(null);
  const [angTitel, setAngTitel] = useState("");
  const [angBetrag, setAngBetrag] = useState("");

  const kpi = useMemo(() => baueKpi(db), [db]);
  const kunden = useMemo(() => sucheKunden(db, query), [db, query]);
  // Follow-up-Fälligkeiten (500er #346)
  const faellig = useMemo(() => faelligeFollowUps(db), [db]);

  function handleFollowUp(id: string, name: string, aktuell?: string) {
    const input = window.prompt(`Follow-up für „${name}" am (JJJJ-MM-TT, leer = entfernen):`, aktuell || iso(new Date()));
    if (input === null) return;
    update(setzeFollowUp(id, input.trim()));
  }

  const speichern = () => {
    if (!form || !form.name.trim()) { showToast("Name fehlt"); return; }
    if (editId) update(aktualisiereKunde(editId, form));
    else update(fuegeKundeHinzu(form));
    showToast("Gespeichert ✓"); setForm(null); setEditId(null);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 960, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>💼 RED Business</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>CRM light — Kunden, Angebote, Pipeline. Ohne KI, alles lokal.</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <PortabelLeiste showToast={showToast}
              onExport={() => { const alle = leseKunden(db); ladeJsonHerunter("red-kunden.json", alle); showToast(`${alle.length} Kunden exportiert`); }}
              onImport={(text) => { const { mutator, anzahl } = importiereKundenJson(text); update(mutator); return `${anzahl} Kunden importiert (Duplikate übersprungen)`; }} />
            <button className="wow-btn" onClick={() => { setForm({ ...LEER }); setEditId(null); }}>＋ Kunde</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <Kpi label="Leads" wert={kpi.leads} />
          <Kpi label="Aktive Kunden" wert={kpi.aktiv} />
          <Kpi label="Offene Angebote" wert={kpi.angeboteOffen} />
          <Kpi label="Pipeline" wert={`${kpi.pipelineWert.toLocaleString("de-CH")} CHF`} />
          <Kpi label="Gewonnen" wert={`${kpi.gewonnenWert.toLocaleString("de-CH")} CHF`} />
          <Kpi label="Quote" wert={`${kpi.quote} %`} />
        </div>

        {form && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8 }}>
            <input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Firma" value={form.firma} onChange={(e) => setForm({ ...form, firma: e.target.value })} />
            <input placeholder="E-Mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input placeholder="Telefon" value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Kunde["status"] })}>
              {KUNDE_STATUS.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
            </select>
            <input placeholder="Notiz" value={form.notiz} onChange={(e) => setForm({ ...form, notiz: e.target.value })} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={speichern}>💾 Speichern</button>
              <button className="wow-btn" onClick={() => { setForm(null); setEditId(null); }}>Abbrechen</button>
            </div>
          </div>
        )}

        {faellig.length > 0 && (
          <div className="wow-card" style={{ padding: 10, marginBottom: 10, borderLeft: `3px solid ${AKZENT}`, fontSize: 12.5 }} data-e2e="followup-banner">
            📆 <b>Follow-up fällig:</b> {faellig.map((k) => `${k.name} (${fmtDate(k.followUpAm!)})`).join(" · ")}
          </div>
        )}

        <input placeholder="🔎 Suchen …" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: "100%", marginBottom: 10 }} />

        {kunden.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Kunden — lege deinen ersten Lead an.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {kunden.map((k) => (
              <div key={k.id} className="wow-card" style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div>
                    <b style={{ fontSize: 14 }}>{k.name}</b>{k.firma && <span style={{ opacity: 0.65 }}> · {k.firma}</span>}
                    <div style={{ fontSize: 11.5, opacity: 0.6 }}>
                      {STATUS_LABEL[k.status]}{k.email ? ` · ${k.email}` : ""}{k.tel ? ` · ${k.tel}` : ""}
                      {k.angebote.length ? ` · ${k.angebote.length} Angebot(e)` : ""}
                      {k.followUpAm ? ` · 📆 Follow-up ${fmtDate(k.followUpAm)}` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="wow-btn" title="Follow-up-Datum setzen" onClick={() => handleFollowUp(k.id, k.name, k.followUpAm)}>📆</button>
                    <button className="wow-btn" onClick={() => setOffenKunde(offenKunde === k.id ? null : k.id)}>💰</button>
                    <button className="wow-btn" onClick={() => { setEditId(k.id); setForm({ name: k.name, firma: k.firma, email: k.email, tel: k.tel, status: k.status, notiz: k.notiz }); }}>✏️</button>
                    <button className="wow-btn" onClick={() => { if (confirm(`„${k.name}" löschen?`)) { update(loescheKunde(k.id)); showToast("Gelöscht"); } }}>🗑</button>
                  </div>
                </div>
                {offenKunde === k.id && (
                  <div style={{ marginTop: 10, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 8 }}>
                    {k.angebote.map((a) => (
                      <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, gap: 8, marginBottom: 4 }}>
                        <span>{a.titel} — {a.betrag.toLocaleString("de-CH")} CHF · {a.status === "offen" ? "🟡 offen" : a.status === "angenommen" ? "🟢 angenommen" : "🔴 abgelehnt"}</span>
                        {a.status === "offen" && (
                          <span style={{ display: "flex", gap: 4 }}>
                            <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={() => update(setzeAngebotStatus(k.id, a.id, "angenommen"))}>✓</button>
                            <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={() => update(setzeAngebotStatus(k.id, a.id, "abgelehnt"))}>✗</button>
                          </span>
                        )}
                      </div>
                    ))}
                    <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                      <input placeholder="Angebot …" value={angTitel} onChange={(e) => setAngTitel(e.target.value)} style={{ flex: 1 }} />
                      <input type="number" placeholder="CHF" value={angBetrag} onChange={(e) => setAngBetrag(e.target.value)} style={{ width: 90 }} />
                      <button className="wow-btn" onClick={() => {
                        if (angTitel.trim() && Number(angBetrag)) { update(fuegeAngebotHinzu(k.id, angTitel, Number(angBetrag))); setAngTitel(""); setAngBetrag(""); }
                      }}>＋</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
