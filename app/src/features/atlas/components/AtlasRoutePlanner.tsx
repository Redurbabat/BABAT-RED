import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { iso } from "../../../utils/date";
import { RedButton, RedPanel } from "../../../components/red-os/RedOsUi";
import { addEintrag } from "../../finanzen/services/FinanzenService";
import { alleRouten, leseAtlas } from "../services/AtlasService";
import { liveVerbindungen, type LiveVerbindung } from "../services/TransportApi";
import type { RoutenVorschlag } from "../types/atlasTypes";

/* RED Atlas — Routen-Planer. Phase 3: echte ÖV-Verbindungen über
 * transport.opendata.ch; Phase 5: Ticketkosten fliessen auf Wunsch
 * direkt in RED Finance (FinanzenService.addEintrag, Kategorie
 * "Mobilität" — eine Wahrheit, kein Duplikat). */
export function AtlasRoutePlanner({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const { orte, liveDaten } = leseAtlas(db);
  const [von, setVon] = useState("Zuhause");
  const [nach, setNach] = useState("Basel SBB");
  const [routen, setRouten] = useState<RoutenVorschlag[] | null>(null);
  const [liveVerb, setLiveVerb] = useState<LiveVerbindung[] | null>(null);
  const [liveStatus, setLiveStatus] = useState<"aus" | "laedt" | "live" | "fallback">("aus");
  const [ticketFuer, setTicketFuer] = useState<number | null>(null);
  const [ticketChf, setTicketChf] = useState("");

  const ticketErfassen = (v: LiveVerbindung) => {
    const betrag = parseFloat(ticketChf.replace(",", "."));
    if (isNaN(betrag) || betrag <= 0) return;
    update(addEintrag({
      betrag,
      typ: "aus",
      kat: "Mobilität",
      date: iso(new Date()),
      note: `ÖV ${von.trim()} → ${nach.trim()} (${v.abfahrt}, ${v.produkte.join("/") || "ÖV"})`,
    }));
    setTicketFuer(null);
    setTicketChf("");
    showToast(`💸 ${betrag.toFixed(2)} CHF als Mobilität in Finanzen erfasst.`);
  };

  const suchen = async () => {
    if (!von.trim() || !nach.trim()) return;
    setRouten(alleRouten(von.trim(), nach.trim()));
    setLiveVerb(null);
    if (!liveDaten) {
      setLiveStatus("aus");
      return;
    }
    setLiveStatus("laedt");
    try {
      setLiveVerb(await liveVerbindungen(von.trim(), nach.trim()));
      setLiveStatus("live");
    } catch {
      setLiveStatus("fallback");
    }
  };

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Route Planner" title="Von A nach B">
        <div className="atlas-route-form">
          <input value={von} onChange={(e) => setVon(e.target.value)} placeholder="Von…" aria-label="Start" list="atlas-orte" />
          <button
            className="atlas-layer-chip"
            aria-label="Start und Ziel tauschen"
            onClick={() => { setVon(nach); setNach(von); setRouten(null); }}
          >
            ⇅
          </button>
          <input
            value={nach}
            onChange={(e) => setNach(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && suchen()}
            placeholder="Nach…"
            aria-label="Ziel"
            list="atlas-orte"
          />
          <RedButton tone="primary" onClick={suchen}>Verbindungen</RedButton>
        </div>
        <datalist id="atlas-orte">
          {orte.map((o) => <option key={o.id} value={o.name} />)}
          <option value="Basel SBB" />
          <option value="Badischer Bahnhof" />
          <option value="Zürich HB" />
        </datalist>
      </RedPanel>

      {liveStatus === "laedt" && <p className="red-muted">📡 Echte Verbindungen werden gesucht…</p>}
      {liveStatus === "fallback" && (
        <p className="red-muted">⚠️ ÖV-API nicht erreichbar (Ort unbekannt oder offline) — unten die Mock-Vorschläge.</p>
      )}
      {liveVerb && (
        <div className="atlas-stack">
          <p className="atlas-live-badge" style={{ fontSize: 12, margin: 0 }}>📡 LIVE · echte Verbindungen (transport.opendata.ch)</p>
          {liveVerb.map((v, i) => (
            <RedPanel
              key={i}
              eyebrow={`🚉 ${v.abfahrt} → ${v.ankunft}${v.gleis ? ` · Gleis ${v.gleis}` : ""}`}
              title={`${v.dauerMin} min · ${v.umstiege} Umstieg${v.umstiege === 1 ? "" : "e"}${v.produkte.length ? ` · ${v.produkte.join(", ")}` : ""}`}
            >
              <div className="atlas-stack" style={{ gap: 6 }}>
                {v.schritte.map((s, j) => (
                  <div key={j} className="atlas-ceo-zeile">
                    <span aria-hidden="true">{s.ico}</span>
                    <p>{s.text}</p>
                    <span className="red-muted">{s.dauerMin}′</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8, flexWrap: "wrap" }}>
                {ticketFuer === i ? (
                  <>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.05"
                      min="0"
                      value={ticketChf}
                      onChange={(e) => setTicketChf(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && ticketErfassen(v)}
                      placeholder="Preis in CHF…"
                      aria-label="Ticketpreis in CHF"
                      style={{ width: 130 }}
                    />
                    <RedButton tone="primary" onClick={() => ticketErfassen(v)}>Speichern</RedButton>
                    <button className="atlas-layer-chip" onClick={() => setTicketFuer(null)}>Abbrechen</button>
                  </>
                ) : (
                  <button className="atlas-layer-chip" onClick={() => { setTicketFuer(i); setTicketChf(""); }}>
                    💸 Ticket in Finanzen erfassen
                  </button>
                )}
              </div>
            </RedPanel>
          ))}
        </div>
      )}

      {routen && (
        <div className="atlas-stack">
          {liveVerb && <p className="red-muted" style={{ fontSize: 12, margin: 0 }}>Vergleich (Mock): Fuss, Velo, Auto & Co.</p>}
          {routen.map((r) => (
            <RedPanel key={r.mittel} eyebrow={`${r.ico} ${r.label}`} title={`${r.dauerMin} min`}>
              <div className="atlas-stack" style={{ gap: 6 }}>
                {r.schritte.map((s, i) => (
                  <div key={i} className="atlas-ceo-zeile">
                    <span aria-hidden="true">{s.ico}</span>
                    <p>{s.text}</p>
                    <span className="red-muted">{s.dauerMin}′</span>
                  </div>
                ))}
              </div>
              {r.hinweis && <p className="red-muted" style={{ marginTop: 8, fontSize: 12 }}>💡 {r.hinweis}</p>}
            </RedPanel>
          ))}
          <p className="red-muted" style={{ fontSize: 12 }}>
            Fuss/Velo/Auto sind Schätzwerte (Mock) — echte ÖV-Verbindungen kommen live von transport.opendata.ch.
          </p>
        </div>
      )}
    </div>
  );
}
