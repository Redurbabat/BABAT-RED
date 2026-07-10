import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import type { FinKontoTyp } from "../../../../database/schema";
import {
  saldenJeKonto, addKonto, updateKonto, toggleArchiviert, deleteKonto,
  eintraegeOhneKonto, liquiditaet, umbuchen, KONTO_ICONS, KONTO_LABELS,
} from "../services/KontenService";

interface KontenManagerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const TYPEN: FinKontoTyp[] = ["giro", "spar", "tagesgeld", "kreditkarte", "bar", "wallet"];

export function KontenManager({ showToast }: KontenManagerProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [name, setName] = useState("");
  const [typ, setTyp] = useState<FinKontoTyp>("giro");
  const [startsaldo, setStartsaldo] = useState("");
  const [zeigeArchiviert, setZeigeArchiviert] = useState(false);
  // Umbuchung (500er #257)
  const [umVon, setUmVon] = useState("");
  const [umZu, setUmZu] = useState("");
  const [umBetrag, setUmBetrag] = useState("");

  const salden = saldenJeKonto(db);
  const aktive = salden.filter((k) => !k.konto.archiviert);
  const archivierte = salden.filter((k) => k.konto.archiviert);
  const ohneKonto = eintraegeOhneKonto(db);

  function handleAdd() {
    const s = parseFloat(startsaldo) || 0;
    if (!name.trim()) {
      showToast("Bitte einen Kontonamen eingeben.");
      return;
    }
    update(addKonto(name.trim(), typ, s));
    setName("");
    setStartsaldo("");
  }

  function handleDelete(id: string, kname: string) {
    if (!window.confirm(`"${kname}" löschen? Zugeordnete Buchungen bleiben erhalten (werden konto-los).`)) return;
    update(deleteKonto(id));
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          🏦 Konten
        </div>
        <button onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          {aktive.length > 0 && (
            <div style={{ fontSize: 13, marginBottom: 10 }}>
              Liquidität gesamt: <strong>{formatCHF(liquiditaet(db))}</strong>
            </div>
          )}

          {aktive.length === 0 && (
            <div style={{ color: "var(--muted-c)", fontSize: 13, marginBottom: 10 }}>
              Noch keine Konten. Ohne Konten laufen alle Buchungen wie bisher gemeinsam —
              lege ein Konto an, um Girokonto, Sparkonto, Kreditkarte usw. getrennt zu führen.
            </div>
          )}

          {aktive.map(({ konto, saldo }) => (
            <div key={konto.id} style={{ display: "flex", gap: 10, padding: 8, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                {KONTO_ICONS[konto.typ]} <strong>{konto.name}</strong>{" "}
                <span style={{ fontSize: 11, color: "var(--muted-c)" }}>{KONTO_LABELS[konto.typ]}</span>
              </div>
              <span style={{ color: saldo >= 0 ? "#3fb950" : "#e5534b", fontWeight: 600 }}>{formatCHF(saldo)}</span>
              <button onClick={() => {
                const neu = window.prompt(`Kontoname für "${konto.name}"`, konto.name);
                if (neu && neu.trim() && neu.trim() !== konto.name) update(updateKonto(konto.id, { name: neu.trim() }));
              }} title="Umbenennen">✎</button>
              <button onClick={() => update(toggleArchiviert(konto.id))} title="Archivieren">📥</button>
              <button onClick={() => handleDelete(konto.id, konto.name)} title="Löschen">✕</button>
            </div>
          ))}

          {ohneKonto > 0 && aktive.length > 0 && (
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 6 }}>
              ⚠ {ohneKonto} Buchung{ohneKonto === 1 ? "" : "en"} ohne Konto-Zuordnung — Kontensalden sind unvollständig,
              bis du sie beim Erfassen/Import einem Konto zuordnest.
            </div>
          )}

          {archivierte.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <button onClick={() => setZeigeArchiviert(!zeigeArchiviert)} style={{ fontSize: 12, color: "var(--muted-c)" }}>
                {zeigeArchiviert ? "▾" : "▸"} {archivierte.length} archiviert
              </button>
              {zeigeArchiviert && archivierte.map(({ konto, saldo }) => (
                <div key={konto.id} style={{ display: "flex", gap: 10, padding: 8, alignItems: "center", opacity: 0.55 }}>
                  <div style={{ flex: 1 }}>{KONTO_ICONS[konto.typ]} {konto.name}</div>
                  <span>{formatCHF(saldo)}</span>
                  <button onClick={() => update(toggleArchiviert(konto.id))} title="Reaktivieren">📤</button>
                  <button onClick={() => handleDelete(konto.id, konto.name)} title="Löschen">✕</button>
                </div>
              ))}
            </div>
          )}

          {aktive.length >= 2 && (
            <div style={{ marginTop: 12, padding: "8px 10px", borderRadius: 10, background: "var(--panel-2)" }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>🔀 Umbuchung zwischen Konten</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <select value={umVon} onChange={(e) => setUmVon(e.target.value)} style={{ width: "auto" }} aria-label="Von Konto">
                  <option value="">Von …</option>
                  {aktive.map(({ konto }) => <option key={konto.id} value={konto.id}>{KONTO_ICONS[konto.typ]} {konto.name}</option>)}
                </select>
                →
                <select value={umZu} onChange={(e) => setUmZu(e.target.value)} style={{ width: "auto" }} aria-label="Zu Konto">
                  <option value="">Zu …</option>
                  {aktive.filter(({ konto }) => konto.id !== umVon).map(({ konto }) => <option key={konto.id} value={konto.id}>{KONTO_ICONS[konto.typ]} {konto.name}</option>)}
                </select>
                <input type="number" step="0.01" min="0" placeholder="CHF" value={umBetrag} onChange={(e) => setUmBetrag(e.target.value)} style={{ width: 100 }} aria-label="Umbuchungs-Betrag" />
                <button onClick={() => {
                  const b = parseFloat(umBetrag);
                  if (!umVon || !umZu || !(b > 0)) { showToast("Bitte beide Konten und einen Betrag wählen."); return; }
                  update(umbuchen(umVon, umZu, b));
                  showToast(`🔀 ${formatCHF(b)} umgebucht.`);
                  setUmBetrag("");
                }}>Umbuchen</button>
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 4 }}>
                Zählt nur in den Konto-Salden — nicht als Einnahme/Ausgabe in der Analyse.
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <input placeholder="Kontoname" value={name} onChange={(e) => setName(e.target.value)} style={{ minWidth: 120 }} />
            <select value={typ} onChange={(e) => setTyp(e.target.value as FinKontoTyp)} style={{ width: "auto" }}>
              {TYPEN.map((t) => <option key={t} value={t}>{KONTO_ICONS[t]} {KONTO_LABELS[t]}</option>)}
            </select>
            <input type="number" step="0.01" placeholder="Startsaldo CHF" value={startsaldo} onChange={(e) => setStartsaldo(e.target.value)} style={{ width: 130 }} />
            <button onClick={handleAdd}>＋ Konto</button>
          </div>
        </div>
      )}
    </div>
  );
}
