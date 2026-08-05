import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { fmtDate, iso } from "../../../utils/date";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { EmptyState } from "../../../shared/ui";
import {
  addKapsel, entferneKapsel, istReif, leseKapseln, oeffneKapsel, tageBis,
} from "./ZeitkapselService";

/* 🕰 RED Zeitkapsel — Botschaften ans zukünftige Ich. Versiegelt bis Datum. */
export function RedZeitkapsel({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const kapseln = leseKapseln(db);
  const heute = iso(new Date());
  const morgen = iso(new Date(Date.now() + 86400000));

  const [titel, setTitel] = useState("");
  const [text, setText] = useState("");
  const [datum, setDatum] = useState(iso(new Date(Date.now() + 30 * 86400000))); // +30 Tage Default

  const versiegeln = () => {
    if (!text.trim()) { showToast("Schreib zuerst eine Botschaft."); return; }
    if (datum <= heute) { showToast("Wähle ein Datum in der Zukunft."); return; }
    update(addKapsel(titel, text, datum));
    setTitel(""); setText("");
    showToast(`🕰 Versiegelt bis ${fmtDate(datum)}.`);
  };

  const reif = kapseln.filter((k) => istReif(k));
  const versiegelt = kapseln.filter((k) => !istReif(k));
  const bereit = reif.filter((k) => !k.geoeffnet);

  return (
    <div className="wow-view">
      <AuroraBackground accent="#f2a7ab" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#e0404d" }}>🕰 ZEITKAPSEL</p>
          <h1>Eine Botschaft an dein zukünftiges Ich</h1>
          <p>
            Schreib etwas, das du später lesen willst — RED versiegelt es bis zu deinem Datum.
            {bereit.length > 0 && <> <strong style={{ color: "#e0404d" }}> {bereit.length} bereit zum Öffnen!</strong></>}
          </p>
        </div>
      </section>

      {/* Neue Kapsel */}
      <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
        <h2 className="wow-section-title" style={{ margin: "0 0 12px" }}>✍️ Neue Zeitkapsel</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <label className="wow-field"><span>Titel (optional)</span>
            <input value={titel} onChange={(e) => setTitel(e.target.value)} placeholder="z. B. Nach der Prüfung" />
          </label>
          <label className="wow-field"><span>Deine Botschaft</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4}
              placeholder="Lieber zukünftiger Redur, …"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--wow-stroke)", borderRadius: 12, padding: "11px 13px", color: "var(--wow-ink)", font: "inherit", resize: "vertical" }} />
          </label>
          <label className="wow-field" style={{ maxWidth: 240 }}><span>Öffnet am</span>
            <input type="date" min={morgen} value={datum} onChange={(e) => setDatum(e.target.value)} />
          </label>
          <button className="wow-btn primary" style={{ justifySelf: "start" }} onClick={versiegeln}>🔒 Versiegeln</button>
        </div>
      </TiltCard>

      {/* Bereit zum Öffnen */}
      {bereit.length > 0 && (
        <>
          <h3 className="wow-section-title" style={{ marginTop: 24 }}>🎉 Bereit zum Öffnen · {bereit.length}</h3>
          <div className="wow-grid cols-2 wow-scene">
            {bereit.map((k) => (
              <TiltCard key={k.id} intensity={7} glow style={{ ["--wow-card-accent" as string]: "#e0404d" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 26 }}>🎁</span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 15 }}>{k.titel}</strong>
                    <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>versiegelt am {fmtDate(k.erstellt.slice(0, 10))}</p>
                  </div>
                </div>
                <button className="wow-btn primary" style={{ marginTop: 12 }}
                  onClick={() => { update(oeffneKapsel(k.id)); showToast("🎉 Zeitkapsel geöffnet!"); }}>
                  🎁 Jetzt öffnen
                </button>
              </TiltCard>
            ))}
          </div>
        </>
      )}

      {/* Geöffnet */}
      {reif.some((k) => k.geoeffnet) && (
        <>
          <h3 className="wow-section-title" style={{ marginTop: 24 }}>📜 Geöffnet</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {reif.filter((k) => k.geoeffnet).map((k) => (
              <TiltCard key={k.id} intensity={4} glow={false}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ fontSize: 22 }}>📜</span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 15 }}>{k.titel}</strong>
                    <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 8px" }}>
                      geschrieben {fmtDate(k.erstellt.slice(0, 10))} · geöffnet am {fmtDate(k.oeffnetAm)}
                    </p>
                    <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{k.text}</p>
                  </div>
                  <button className="wow-chip" aria-label="Entfernen" title="Entfernen" onClick={() => update(entferneKapsel(k.id))}>✕</button>
                </div>
              </TiltCard>
            ))}
          </div>
        </>
      )}

      {/* Versiegelt */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🔒 Versiegelt · {versiegelt.length}</h3>
      {!versiegelt.length && !bereit.length && (
        <EmptyState
          icon="⏳"
          titel="Noch keine Zeitkapsel"
          text="Schreib oben eine Botschaft an dein späteres Ich und versiegle sie mit einem Datum — bis dahin bleibt sie verschlossen."
        />
      )}
      <div className="wow-grid cols-3 wow-scene">
        {versiegelt.map((k) => {
          const tage = tageBis(k);
          return (
            <TiltCard key={k.id} intensity={6} glow={false} style={{ ["--wow-card-accent" as string]: "#8a8f98" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 26 }}>🔒</span>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 14.5 }}>{k.titel}</strong>
                  <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>
                    öffnet {tage <= 0 ? "heute" : tage === 1 ? "morgen" : `in ${tage} Tagen`} · {fmtDate(k.oeffnetAm)}
                  </p>
                </div>
                <button className="wow-chip" onClick={() => update(entferneKapsel(k.id))}>✕</button>
              </div>
              <p style={{ color: "var(--wow-muted)", fontSize: 12, marginTop: 10, fontStyle: "italic" }}>🤫 Inhalt bleibt versiegelt bis zum Öffnungs-Tag.</p>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}
