import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { InventarItem } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import {
  INVENTAR_KATEGORIEN, baueUebersicht, sucheInventar, garantieStatus,
  fuegeItemHinzu, aktualisiereItem, loescheItem, type GarantieStatus,
  importiereInventarJson,
} from "./services/InventarService";
import { InventarTabelle } from "./InventarTabelle";
import { SammlungAnsicht } from "../datenbank/SammlungAnsicht";
import { findeSammlung } from "../datenbank/services/collections";

const AKZENT = "#f59e0b";
const STATUS_LABEL: Record<GarantieStatus, string> = {
  aktiv: "🟢 Garantie aktiv", "laeuft-ab": "🟡 Garantie läuft bald ab",
  abgelaufen: "🔴 Garantie abgelaufen", ohne: "—",
};

const LEER = { name: "", kategorie: "Elektronik", ort: "", wert: 0, gekauft: "", garantieBis: "", seriennummer: "", notiz: "", fotoUrl: "" };

export function RedInventar({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<typeof LEER | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [nurGarantie, setNurGarantie] = useState(false); // 500er #326
  const [ansicht, setAnsicht] = useState<"karten" | "tabelle" | "datenbank">("karten");
  const invSammlung = findeSammlung("inventar");

  const loeschen = (it: InventarItem) => {
    if (confirm(`„${it.name}" wirklich löschen?`)) { update(loescheItem(it.id)); showToast("Gelöscht"); }
  };

  const uebersicht = useMemo(() => baueUebersicht(db), [db]);
  const alleItems = useMemo(() => sucheInventar(db, query), [db, query]);
  // 500er #326: Filter „mit Garantie" = Garantie-Datum gesetzt und nicht abgelaufen
  const items = nurGarantie
    ? alleItems.filter((it) => { const st = garantieStatus(it); return st === "aktiv" || st === "laeuft-ab"; })
    : alleItems;

  const speichern = () => {
    if (!form || !form.name.trim()) { showToast("Name fehlt"); return; }
    if (editId) update(aktualisiereItem(editId, form));
    else update(fuegeItemHinzu(form));
    showToast(editId ? "Aktualisiert ✓" : "Hinzugefügt ✓");
    setForm(null); setEditId(null);
  };
  const bearbeiten = (it: InventarItem) => { setEditId(it.id); setForm({ ...it, fotoUrl: it.fotoUrl ?? "" }); };
  const inp = (k: keyof typeof LEER) => ({
    value: String(form?.[k] ?? ""),
    onChange: (e: { target: { value: string } }) =>
      setForm((f) => f && { ...f, [k]: k === "wert" ? Number(e.target.value) || 0 : e.target.value }),
  });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📦 RED Inventar</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Haushaltsinventar mit Garantie-Wächter — {uebersicht.anzahl} Dinge · Gesamtwert {uebersicht.gesamtwert.toLocaleString("de-CH")} CHF</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <PortabelLeiste showToast={showToast}
              onExport={() => { ladeJsonHerunter("red-inventar.json", items); showToast(`${items.length} Einträge exportiert`); }}
              onImport={(text) => { const { mutator, anzahl } = importiereInventarJson(text); update(mutator); return `${anzahl} Einträge importiert (Duplikate übersprungen)`; }} />
            <button className="wow-btn" onClick={() => { setForm({ ...LEER }); setEditId(null); }}>＋ Gegenstand</button>
          </div>
        </div>

        {uebersicht.garantieWarnungen.length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, borderLeft: `3px solid ${AKZENT}` }}>
            <b style={{ fontSize: 13 }}>🟡 Garantie läuft bald ab:</b>{" "}
            <span style={{ fontSize: 12.5, opacity: 0.85 }}>
              {uebersicht.garantieWarnungen.map((w) => `${w.name} (bis ${w.garantieBis})`).join(" · ")}
            </span>
          </div>
        )}

        {form && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
            <input placeholder="Name *" aria-label="Name" {...inp("name")} />
            <select {...inp("kategorie")} aria-label="Kategorie">{INVENTAR_KATEGORIEN.map((k) => <option key={k}>{k}</option>)}</select>
            <input placeholder="Ort (z. B. Keller)" aria-label="Ort" {...inp("ort")} />
            <input type="number" placeholder="Wert CHF" aria-label="Wert" {...inp("wert")} />
            <input type="date" title="Gekauft am" {...inp("gekauft")} aria-label="Gekauft am" />
            <input type="date" title="Garantie bis" {...inp("garantieBis")} aria-label="Garantie bis" />
            <input placeholder="Seriennummer" aria-label="Seriennummer" {...inp("seriennummer")} />
            <input placeholder="Notiz" aria-label="Notiz" {...inp("notiz")} />
            {/* 500er #326: Foto nur als Link — kein Upload */}
            <input placeholder="Foto-URL (https://…)" aria-label="Foto-URL" {...inp("fotoUrl")} data-e2e="foto-url" />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={speichern}>💾 Speichern</button>
              <button className="wow-btn" onClick={() => { setForm(null); setEditId(null); }}>Abbrechen</button>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "center", flexWrap: "wrap" }}>
          {ansicht !== "datenbank" && (
            <>
              <input placeholder="🔎 Suchen (Name, Ort, Seriennummer …)" aria-label="Inventar durchsuchen" value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
              <button className={`wow-chip${nurGarantie ? " active" : ""}`} aria-pressed={nurGarantie}
                onClick={() => setNurGarantie((v) => !v)} data-e2e="filter-garantie" style={{ whiteSpace: "nowrap" }}>
                🛡 mit Garantie
              </button>
            </>
          )}
          <div style={{ display: "flex", gap: 6, marginLeft: ansicht === "datenbank" ? 0 : "auto" }} role="group" aria-label="Ansicht wählen">
            <button className={`wow-chip${ansicht === "karten" ? " active" : ""}`} aria-pressed={ansicht === "karten"} onClick={() => setAnsicht("karten")} title="Karten-Ansicht">🗂 Karten</button>
            <button className={`wow-chip${ansicht === "tabelle" ? " active" : ""}`} aria-pressed={ansicht === "tabelle"} onClick={() => setAnsicht("tabelle")} title="Tabellen-Ansicht">▤ Tabelle</button>
            <button className={`wow-chip${ansicht === "datenbank" ? " active" : ""}`} aria-pressed={ansicht === "datenbank"} onClick={() => setAnsicht("datenbank")} title="Datenbank-Ansicht (Board, Kalender, Filter)" data-e2e="inv-ansicht-datenbank">🗃 Datenbank</button>
          </div>
        </div>

        {ansicht === "datenbank" && invSammlung ? (
          <SammlungAnsicht sammlung={invSammlung} showToast={showToast} />
        ) : items.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch nichts erfasst. Lege deinen ersten Gegenstand an — mit Garantie-Datum warnt RED automatisch 60 Tage vorher.
          </div>
        ) : ansicht === "tabelle" ? (
          <InventarTabelle items={items} onEdit={bearbeiten} onDelete={loeschen} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((it) => {
              const st = garantieStatus(it);
              return (
                <div key={it.id} className="wow-card" style={{ padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  {/* 500er #326: Mini-Vorschau, wenn eine Foto-URL hinterlegt ist */}
                  {it.fotoUrl?.startsWith("http") && (
                    <a href={it.fotoUrl} target="_blank" rel="noopener noreferrer" title="Foto öffnen">
                      <img src={it.fotoUrl} alt={it.name} loading="lazy" referrerPolicy="no-referrer"
                        style={{ width: 42, height: 42, objectFit: "cover", borderRadius: 8 }} data-e2e="inventar-foto" />
                    </a>
                  )}
                  <div style={{ minWidth: 200 }}>
                    <b style={{ fontSize: 14 }}>{it.name}</b>
                    <div style={{ fontSize: 11.5, opacity: 0.65 }}>
                      {it.kategorie}{it.ort ? ` · 📍 ${it.ort}` : ""}{it.wert ? ` · ${it.wert.toLocaleString("de-CH")} CHF` : ""}
                      {it.seriennummer ? ` · SN ${it.seriennummer}` : ""}
                    </div>
                    {st !== "ohne" && <div style={{ fontSize: 11.5, marginTop: 2 }}>{STATUS_LABEL[st]}{it.garantieBis ? ` (bis ${it.garantieBis})` : ""}</div>}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="wow-btn" onClick={() => bearbeiten(it)} aria-label="Bearbeiten" title="Bearbeiten">✏️</button>
                    <button className="wow-btn" onClick={() => { if (confirm(`„${it.name}" wirklich löschen?`)) { update(loescheItem(it.id)); showToast("Gelöscht"); } }} aria-label="Löschen" title="Löschen">🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {uebersicht.proKategorie.length > 0 && (
          <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 14, textAlign: "center" }}>
            {uebersicht.proKategorie.map((k) => `${k.kategorie}: ${k.anzahl} (${k.wert.toLocaleString("de-CH")} CHF)`).join(" · ")}
          </div>
        )}
      </div>
    </div>
  );
}
