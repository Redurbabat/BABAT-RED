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

const AKZENT = "#f59e0b";
const STATUS_LABEL: Record<GarantieStatus, string> = {
  aktiv: "🟢 Garantie aktiv", "laeuft-ab": "🟡 Garantie läuft bald ab",
  abgelaufen: "🔴 Garantie abgelaufen", ohne: "—",
};

const LEER = { name: "", kategorie: "Elektronik", ort: "", wert: 0, gekauft: "", garantieBis: "", seriennummer: "", notiz: "", fotoUrl: "", kiste: "" };

export function RedInventar({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<typeof LEER | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  // Filter „mit Garantie" (500er #326)
  const [nurGarantie, setNurGarantie] = useState(false);

  const uebersicht = useMemo(() => baueUebersicht(db), [db]);
  const alleItems = useMemo(() => sucheInventar(db, query), [db, query]);
  const items = nurGarantie ? alleItems.filter((it) => !!it.garantieBis) : alleItems;

  const speichern = () => {
    if (!form || !form.name.trim()) { showToast("Name fehlt"); return; }
    if (editId) update(aktualisiereItem(editId, form));
    else update(fuegeItemHinzu(form));
    showToast(editId ? "Aktualisiert ✓" : "Hinzugefügt ✓");
    setForm(null); setEditId(null);
  };
  const bearbeiten = (it: InventarItem) => { setEditId(it.id); setForm({ ...LEER, ...it }); };
  const inp = (k: keyof typeof LEER) => ({
    value: String(form?.[k] ?? ""),
    onChange: (e: { target: { value: string } }) =>
      setForm((f) => f && { ...f, [k]: k === "wert" ? Number(e.target.value) || 0 : e.target.value }),
  });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 960, margin: "0 auto", padding: "4px 2px 24px" }}>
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
            <input placeholder="Name *" {...inp("name")} />
            <select {...inp("kategorie")}>{INVENTAR_KATEGORIEN.map((k) => <option key={k}>{k}</option>)}</select>
            <input placeholder="Ort (z. B. Keller)" {...inp("ort")} />
            <input type="number" placeholder="Wert CHF" {...inp("wert")} />
            <input type="date" title="Gekauft am" {...inp("gekauft")} />
            <input type="date" title="Garantie bis" {...inp("garantieBis")} />
            <input placeholder="Seriennummer" {...inp("seriennummer")} />
            <input placeholder="Notiz" {...inp("notiz")} />
            <input placeholder="🖼 Foto-URL (nur Link)" {...inp("fotoUrl")} title="Link zu einem Foto (z. B. Cloud) — bewusst kein Upload" />
            <input placeholder="📦 Kiste (Umzug, z. B. K12)" {...inp("kiste")} title="Umzugs-Modus: Kisten-Nummer — über die Suche findbar" />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={speichern}>💾 Speichern</button>
              <button className="wow-btn" onClick={() => { setForm(null); setEditId(null); }}>Abbrechen</button>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input placeholder="🔎 Suchen (Name, Ort, Seriennummer, Kiste …)" value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
          <button
            className="wow-chip"
            aria-pressed={nurGarantie}
            onClick={() => setNurGarantie(!nurGarantie)}
            style={nurGarantie ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : undefined}
            data-e2e="filter-garantie"
          >🛡 mit Garantie</button>
        </div>

        {items.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch nichts erfasst. Lege deinen ersten Gegenstand an — mit Garantie-Datum warnt RED automatisch 60 Tage vorher.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((it) => {
              const st = garantieStatus(it);
              return (
                <div key={it.id} className="wow-card" style={{ padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ minWidth: 200 }}>
                    <b style={{ fontSize: 14 }}>{it.name}</b>
                    <div style={{ fontSize: 11.5, opacity: 0.65 }}>
                      {it.kategorie}{it.ort ? ` · 📍 ${it.ort}` : ""}{it.wert ? ` · ${it.wert.toLocaleString("de-CH")} CHF` : ""}
                      {it.seriennummer ? ` · SN ${it.seriennummer}` : ""}
                      {it.kiste ? ` · 📦 Kiste ${it.kiste}` : ""}
                      {it.fotoUrl ? <> · <a href={it.fotoUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>🖼 Foto</a></> : ""}
                    </div>
                    {st !== "ohne" && <div style={{ fontSize: 11.5, marginTop: 2 }}>{STATUS_LABEL[st]}{it.garantieBis ? ` (bis ${it.garantieBis})` : ""}</div>}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="wow-btn" onClick={() => bearbeiten(it)}>✏️</button>
                    <button className="wow-btn" onClick={() => { if (confirm(`„${it.name}" wirklich löschen?`)) { update(loescheItem(it.id)); showToast("Gelöscht"); } }}>🗑</button>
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
