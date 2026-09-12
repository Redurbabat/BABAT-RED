import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { Markdown } from "../../brain/wissen/components/Markdown";
import { findeLektion, type Lektion, type LektionBlock } from "./data/lektionen";
import {
  lektionFortschritt,
  istErledigt,
  markiereErledigt,
  uebeTutorKarte,
  tutorGesamt,
} from "./services/TutorService";
import {
  alleThemen,
  filtereLektionen,
  naechsteEmpfohlene,
  tutorKennzahlen,
  lektionStatus,
  type LektionStatus,
} from "./services/TutorUebersicht";

/* ============================================================
 * 🎓 RED Tutor — strukturierte Lektionen mit eingebetteten Karten & Quiz.
 * Reuse: Markdown-Renderer (Brain) + FSRS-Engine (Recall). Fortschritt
 * pro Lektion in redOs.tutor. Additiv, local-first.
 * ============================================================ */

const AKZENT = "#8faab5";
const GOLD = "#f08b95";
const GRUEN = "#3fb950";

const STATUS_LABEL: Record<LektionStatus | "alle", string> = {
  alle: "Alle",
  offen: "Offen",
  angefangen: "Angefangen",
  fertig: "Fertig",
};

export function RedTutor({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [offen, setOffen] = useState<string | null>(null);
  const gesamt = useMemo(() => tutorGesamt(db), [db]);
  const lektion = offen ? findeLektion(offen) : null;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
          <GlowRing value={gesamt.gesamt ? Math.round((gesamt.fertige / gesamt.gesamt) * 100) : 0} size={56} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🎓 RED Tutor</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Geführte Lektionen mit Karten & Quiz · {gesamt.fertige}/{gesamt.gesamt} abgeschlossen
            </div>
          </div>
        </div>

        {!lektion ? (
          <LektionListe onOeffne={setOffen} onNavigate={onNavigate} />
        ) : (
          <LektionAnsicht lektion={lektion} onZurueck={() => setOffen(null)} />
        )}
      </div>
    </div>
  );
}

function FilterChip({ aktiv, label, onClick, ariaLabel }: {
  aktiv: boolean; label: string; onClick: () => void; ariaLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={aktiv}
      aria-label={ariaLabel}
      className="wow-chip"
      style={{
        fontSize: 12,
        padding: "5px 11px",
        cursor: "pointer",
        border: `1px solid ${aktiv ? GOLD : "var(--panel-2)"}`,
        background: aktiv ? "rgba(224,64,77,0.14)" : undefined,
        color: aktiv ? GOLD : undefined,
        fontWeight: aktiv ? 700 : 500,
      }}
    >
      {label}
    </button>
  );
}

function LektionListe({ onOeffne }: { onOeffne: (id: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const [thema, setThema] = useState<string>("alle");
  const [status, setStatus] = useState<LektionStatus | "alle">("alle");

  const themen = useMemo(() => alleThemen(), []);
  const kz = useMemo(() => tutorKennzahlen(db), [db]);
  const empf = useMemo(() => naechsteEmpfohlene(db), [db]);
  const liste = useMemo(() => filtereLektionen(db, { thema, status }), [db, thema, status]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Kennzahlen */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Kennzahl wert={`${kz.uebungenErledigt}/${kz.uebungenGesamt}`} label="Übungen" farbe={AKZENT} />
        <Kennzahl wert={String(kz.angefangene)} label="angefangen" farbe={GOLD} />
        <Kennzahl wert={String(kz.fertige)} label="fertig" farbe={GRUEN} />
      </div>

      {/* Empfehlung: weiter lernen */}
      {empf && (
        <button
          type="button"
          onClick={() => onOeffne(empf.id)}
          aria-label={`Empfohlene Lektion öffnen: ${empf.titel}`}
          className="wow-card"
          style={{
            padding: 14, textAlign: "left", display: "flex", alignItems: "center", gap: 12,
            cursor: "pointer", border: `1px solid ${GOLD}`, background: "rgba(224,64,77,0.08)",
          }}
        >
          <div style={{ fontSize: 24 }}>{empf.icon}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--red-gold-ink)", letterSpacing: 0.3 }}>
              {lektionStatus(db, empf) === "angefangen" ? "▸ WEITER LERNEN" : "▸ ALS NÄCHSTES"}
            </div>
            <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 1 }}>{empf.titel}</div>
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>{empf.thema} · ca. {empf.dauer} Min</div>
          </div>
          <div style={{ fontSize: 20, opacity: 0.7 }}>→</div>
        </button>
      )}

      {/* Filter: Thema */}
      <div role="group" aria-label="Nach Thema filtern" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <FilterChip aktiv={thema === "alle"} label="Alle Themen" ariaLabel="Alle Themen anzeigen" onClick={() => setThema("alle")} />
        {themen.map((t) => (
          <FilterChip key={t} aktiv={thema === t} label={t} ariaLabel={`Thema ${t} filtern`} onClick={() => setThema(t)} />
        ))}
      </div>

      {/* Filter: Status */}
      <div role="group" aria-label="Nach Status filtern" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {(["alle", "offen", "angefangen", "fertig"] as const).map((s) => (
          <FilterChip key={s} aktiv={status === s} label={STATUS_LABEL[s]} ariaLabel={`Status ${STATUS_LABEL[s]} filtern`} onClick={() => setStatus(s)} />
        ))}
      </div>

      {liste.length === 0 ? (
        <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>
          <div style={{ fontSize: 26 }}>🔍</div>
          <div style={{ fontWeight: 700, marginTop: 4 }}>Keine Lektion in diesem Filter</div>
          <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 2 }}>Wähle ein anderes Thema oder einen anderen Status.</div>
          <button type="button" onClick={() => { setThema("alle"); setStatus("alle"); }} style={{ marginTop: 10, fontSize: 12.5 }}>
            Filter zurücksetzen
          </button>
        </div>
      ) : liste.map((l) => {
        const fp = lektionFortschritt(db, l);
        return (
          <button key={l.id} type="button" onClick={() => onOeffne(l.id)} className="wow-card"
            style={{ padding: 16, textAlign: "left", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", border: "1px solid var(--panel-2)" }}>
            <div style={{ fontSize: 26 }}>{l.icon}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{l.titel}</div>
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>{l.thema} · ca. {l.dauer} Min · {fp.gesamt} Übungen</div>
              <div style={{ height: 5, borderRadius: 999, background: "var(--panel-2)", marginTop: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${fp.prozent}%`, background: AKZENT }} />
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: fp.fertig ? GRUEN : AKZENT }}>
              {fp.fertig ? "✓ fertig" : `${fp.prozent}%`}
            </div>
          </button>
        );
      })}
      <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 6 }}>
        Geübte Karten wandern ins echte RED-Recall-System — dort wiederholst du sie langfristig.
      </div>
    </div>
  );
}

function Kennzahl({ wert, label, farbe }: { wert: string; label: string; farbe: string }) {
  return (
    <div className="wow-card" style={{ padding: "8px 12px", display: "flex", flexDirection: "column", flex: 1, minWidth: 92 }}>
      <div style={{ fontSize: 17, fontWeight: 800, color: farbe, lineHeight: 1.1 }}>{wert}</div>
      <div style={{ fontSize: 11, opacity: 0.6 }}>{label}</div>
    </div>
  );
}

function LektionAnsicht({ lektion, onZurueck }: { lektion: Lektion; onZurueck: () => void }) {
  const [db] = useDB();
  const fp = lektionFortschritt(db, lektion);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <button onClick={onZurueck} style={{ fontSize: 13 }}>← Lektionen</button>
        <div style={{ fontWeight: 700 }}>{lektion.icon} {lektion.titel}</div>
        <div style={{ marginLeft: "auto", fontSize: 12, opacity: 0.7 }}>{fp.prozent}%</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {lektion.bloecke.map((b) => <BlockView key={b.id} lektion={lektion} block={b} />)}
      </div>
      {fp.fertig && (
        <div className="wow-card" style={{ padding: 18, marginTop: 16, textAlign: "center", borderColor: GRUEN }}>
          <div style={{ fontSize: 30 }}>🎉</div>
          <div style={{ fontWeight: 700, marginTop: 4 }}>Lektion abgeschlossen!</div>
          <div style={{ fontSize: 12.5, opacity: 0.7 }}>Alle Übungen erledigt. Die Karten findest du in RED Recall wieder.</div>
        </div>
      )}
    </div>
  );
}

function BlockView({ lektion, block }: { lektion: Lektion; block: LektionBlock }) {
  if (block.typ === "text") return <TextBlock md={block.md} />;
  if (block.typ === "karte") return <KarteBlock lektion={lektion} block={block} />;
  return <QuizBlock lektion={lektion} block={block} />;
}

function TextBlock({ md }: { md: string }) {
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <Markdown text={md} />
    </div>
  );
}

function KarteBlock({ lektion, block }: { lektion: Lektion; block: Extract<LektionBlock, { typ: "karte" }> }) {
  const [db, update] = useDB();
  const [auf, setAuf] = useState(false);
  const erledigt = istErledigt(db, lektion.id, block.id);
  const bewerte = (b: 0 | 2) => { update(uebeTutorKarte(lektion, block, b)); setAuf(false); };
  return (
    <div className="wow-card" style={{ padding: 16, borderLeft: `3px solid ${AKZENT}` }}>
      <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 6 }}>🃏 Karteikarte {erledigt ? "· ✓ geübt" : ""}</div>
      <div style={{ fontWeight: 700, fontSize: 15 }}>{block.front}</div>
      {auf ? (
        <>
          <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: "var(--panel-2)" }}>{block.back}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button className="wow-chip" onClick={() => bewerte(0)}>🔁 Nochmal</button>
            <button className="wow-btn" onClick={() => bewerte(2)}>✓ Gewusst</button>
          </div>
        </>
      ) : (
        <button onClick={() => setAuf(true)} style={{ marginTop: 10 }}>Antwort zeigen</button>
      )}
    </div>
  );
}

function QuizBlock({ lektion, block }: { lektion: Lektion; block: Extract<LektionBlock, { typ: "quiz" }> }) {
  const [db, update] = useDB();
  const [wahl, setWahl] = useState<number | null>(null);
  const erledigt = istErledigt(db, lektion.id, block.id);
  const waehle = (i: number) => {
    setWahl(i);
    if (i === block.richtig) update(markiereErledigt(lektion.id, block.id));
  };
  return (
    <div className="wow-card" style={{ padding: 16, borderLeft: "3px solid #e0404d" }}>
      <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 6 }}>❓ Quiz {erledigt ? "· ✓ gelöst" : ""}</div>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{block.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {block.optionen.map((o, i) => {
          const gewaehlt = wahl === i;
          const richtig = wahl !== null && i === block.richtig;
          const falsch = gewaehlt && i !== block.richtig;
          return (
            <button key={i} type="button" onClick={() => waehle(i)} disabled={wahl !== null && wahl === block.richtig}
              style={{
                textAlign: "left", padding: "9px 12px",
                borderColor: richtig ? GRUEN : falsch ? "#b5675f" : undefined,
                background: richtig ? "rgba(63,185,80,0.13)" : falsch ? "rgba(181,103,95,0.13)" : undefined,
              }}>
              {richtig ? "✓ " : falsch ? "✗ " : ""}{o}
            </button>
          );
        })}
      </div>
      {wahl !== null && wahl !== block.richtig && (
        <div style={{ fontSize: 12.5, opacity: 0.75, marginTop: 8 }}>Nicht ganz — probier's nochmal.</div>
      )}
      {wahl === block.richtig && block.erklaerung && (
        <div style={{ fontSize: 12.5, opacity: 0.8, marginTop: 8 }}>💡 {block.erklaerung}</div>
      )}
    </div>
  );
}
