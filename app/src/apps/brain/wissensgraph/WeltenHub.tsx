import { useMemo, useState } from "react";
import { GRAPH_STILE } from "./UniversumGraph";
import type { GraphStil } from "./UniversumGraph";

/* ============================================================
 * 🗂 #242 Welten-Hub-Karte — eine übersichtliche, kategorisierte
 * Auswahl ALLER Wissenswelt-Modi. Je Welt eine Kachel mit:
 *   • Icon + Name
 *   • „Was zeigt mir das?" (bestehende Kurzbeschreibung aus GRAPH_STILE)
 *   • einer kleinen Form-Vorschau (schematische Punkte — Vorschau-Hinweis)
 * Rein additiv: der bestehende schnelle Welt-Wechsler bleibt daneben,
 * dieser Hub ist die aufgeräumte Gesamtsicht (Gruppen + Suche).
 * Gold-Graphit-Chrome (Gold #c9a76a, Stahlblau #8fa5ae); die bunten
 * 3D-Knoten der Welten selbst werden NICHT angefasst.
 * ============================================================ */

const GOLD = "#c9a76a";
const STAHL = "#8fa5ae";

/** Schematische Grundform je Welt — nur für die Mini-Vorschau. */
type Form =
  | "streu" | "kugel" | "scheibe" | "baum" | "helix" | "hemis"
  | "netz" | "orbit" | "herz" | "gitter" | "welle" | "wirbel"
  | "sanduhr" | "urknall" | "torus" | "zeit";

const FORM_VON: Record<GraphStil, Form> = {
  galaxy: "streu", kugel: "kugel", scheibe: "scheibe", ringe: "scheibe",
  baum: "baum", pyramide: "baum", dna: "helix", spirale: "helix",
  gehirn: "hemis", neuronal: "netz", spinnennetz: "netz",
  sonnensystem: "orbit", atom: "orbit", herz: "herz",
  gitter: "gitter", kristall: "gitter", zwiebel: "gitter",
  welle: "welle", fluss: "welle", wirbel: "wirbel", mandala: "wirbel",
  sanduhr: "sanduhr", urknall: "urknall", torus: "torus", zeitachse: "zeit",
};

/** Thematische Gruppen — deckt alle 25 Welten genau einmal ab. */
const KATEGORIEN: { id: string; label: string; ico: string; stile: GraphStil[] }[] = [
  { id: "organisch", label: "Organisch", ico: "🧠", stile: ["neuronal", "gehirn", "dna", "herz"] },
  { id: "kosmisch", label: "Kosmisch", ico: "🌌", stile: ["galaxy", "kugel", "scheibe", "sonnensystem", "atom", "ringe", "urknall"] },
  { id: "struktur", label: "Struktur", ico: "🏛", stile: ["baum", "pyramide", "gitter", "kristall", "zwiebel", "spinnennetz"] },
  { id: "form", label: "Formen & Fluss", ico: "🌀", stile: ["torus", "wirbel", "welle", "sanduhr", "mandala", "spirale", "fluss"] },
  { id: "zeit", label: "Zeit", ico: "⏳", stile: ["zeitachse"] },
];

const STIL_INFO = new Map(GRAPH_STILE.map((s) => [s.id, s]));
const clamp = (v: number) => Math.max(2.5, Math.min(37.5, v));

/** Deterministische Punktwolke für eine Grundform (Box 0..40). */
function formPunkte(form: Form): { x: number; y: number }[] {
  const P: { x: number; y: number }[] = [];
  const c = 20;
  const push = (x: number, y: number) => P.push({ x: clamp(x), y: clamp(y) });
  const TAU = Math.PI * 2;
  switch (form) {
    case "streu": {
      let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < 15; i++) { const a = rnd() * TAU, r = 3 + rnd() * 14; push(c + Math.cos(a) * r, c + Math.sin(a) * r); }
      break;
    }
    case "kugel":
      push(c, c);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; push(c + Math.cos(a) * 15, c + Math.sin(a) * 15); }
      break;
    case "scheibe":
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; push(c + Math.cos(a) * 16, c + Math.sin(a) * 5); }
      break;
    case "baum":
      push(c, 35); push(c, 27);
      push(c - 8, 20); push(c, 20); push(c + 8, 20);
      push(c - 13, 10); push(c - 5, 10); push(c + 5, 10); push(c + 13, 10);
      break;
    case "helix":
      for (let i = 0; i < 8; i++) { const u = i / 7, wk = u * TAU; push(6 + u * 28, c + Math.sin(wk) * 12); push(6 + u * 28, c - Math.sin(wk) * 12); }
      break;
    case "hemis":
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; push(13 + Math.cos(a) * 6, c + Math.sin(a) * 9); push(27 + Math.cos(a) * 6, c + Math.sin(a) * 9); }
      break;
    case "netz":
      push(c, c);
      for (let r = 6; r <= 16; r += 5) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; push(c + Math.cos(a) * r, c + Math.sin(a) * r); }
      break;
    case "orbit":
      push(c, c);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; push(c + Math.cos(a) * 15, c + Math.sin(a) * 7.5); }
      push(c + 9, c - 4); push(c - 12, c + 3);
      break;
    case "herz":
      for (let i = 0; i < 12; i++) {
        const t = (i / 11) * TAU;
        const x = 15 * Math.pow(Math.sin(t), 3);
        const y = 12 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        push(c + x * 0.95, c - y * 0.95);
      }
      break;
    case "gitter":
      for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 4; gy++) push(8 + gx * 8, 8 + gy * 8);
      break;
    case "welle":
      for (let i = 0; i < 14; i++) push(5 + (i / 13) * 30, c + Math.sin((i / 13) * (TAU * 1.5)) * 9);
      break;
    case "wirbel":
      for (let i = 0; i < 16; i++) { const u = i / 15, a = u * (TAU * 2), r = u * 16; push(c + Math.cos(a) * r, c + Math.sin(a) * r); }
      break;
    case "sanduhr":
      for (let i = 0; i < 5; i++) {
        const u = i / 4;
        push(c - (1 - u) * 12, 6 + u * 12); push(c + (1 - u) * 12, 6 + u * 12);
        push(c - u * 12, 22 + u * 12); push(c + u * 12, 22 + u * 12);
      }
      break;
    case "urknall":
      push(c, c);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = 8 + (i % 3) * 4; push(c + Math.cos(a) * r, c + Math.sin(a) * r); }
      break;
    case "torus":
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; push(c + Math.cos(a) * 16, c + Math.sin(a) * 9); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; push(c + Math.cos(a) * 6, c + Math.sin(a) * 3.5); }
      break;
    case "zeit":
      for (let i = 0; i < 8; i++) push(5 + (i / 7) * 30, c + (i % 2 === 0 ? -4 : 4));
      break;
  }
  return P;
}

/** Kleine schematische Vorschau einer Welt (rein dekorativ, keine echten Daten). */
function MiniVorschau({ form, aktiv }: { form: Form; aktiv: boolean }) {
  const punkte = useMemo(() => formPunkte(form), [form]);
  return (
    <svg viewBox="0 0 40 40" width={44} height={44} aria-hidden="true"
      style={{ flexShrink: 0, borderRadius: 8, background: "rgba(10,12,20,0.55)", border: `1px solid ${aktiv ? GOLD : "rgba(143,165,174,0.25)"}` }}>
      {punkte.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={1.5} fill={GOLD} opacity={0.9} />
      ))}
    </svg>
  );
}

function WeltKachel({ id, current, onWaehle }: { id: GraphStil; current: GraphStil; onWaehle: (s: GraphStil) => void }) {
  const info = STIL_INFO.get(id);
  if (!info) return null;
  const aktiv = current === id;
  return (
    <button className="wow-card" data-e2e={`welthub-${id}`}
      aria-pressed={aktiv}
      title={`Welt „${info.label}" wählen`}
      onClick={() => onWaehle(id)}
      style={{
        display: "flex", gap: 10, alignItems: "center", textAlign: "left",
        cursor: "pointer", padding: "9px 11px",
        outline: aktiv ? `2px solid ${GOLD}` : "none",
      }}>
      <MiniVorschau form={FORM_VON[id]} aktiv={aktiv} />
      <span style={{ minWidth: 0 }}>
        <strong style={{ display: "block", fontSize: 13 }}>
          {info.ico} {info.label}{aktiv && <span style={{ color: GOLD, fontWeight: 600 }}> · aktiv</span>}
        </strong>
        <span style={{ display: "block", fontSize: 11, color: "var(--wow-muted)", marginTop: 2, lineHeight: 1.4 }}>{info.desc}</span>
      </span>
    </button>
  );
}

export function WeltenHub({ current, onWaehle }: { current: GraphStil; onWaehle: (s: GraphStil) => void }) {
  const [kat, setKat] = useState("");
  const [q, setQ] = useState("");

  const suchTreffer = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return null;
    return GRAPH_STILE.filter((s) => s.label.toLowerCase().includes(qq) || s.desc.toLowerCase().includes(qq));
  }, [q]);

  const gitter = (stile: GraphStil[]) => (
    <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
      {stile.map((id) => <WeltKachel key={id} id={id} current={current} onWaehle={onWaehle} />)}
    </div>
  );

  return (
    <div className="wow-card" data-e2e="welten-hub" style={{ marginTop: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <strong style={{ fontSize: 13, color: STAHL }}>🗂 Welten-Hub</strong>
        <span style={{ fontSize: 11.5, color: "var(--wow-muted)" }}>
          {GRAPH_STILE.length} Welten in {KATEGORIEN.length} Gruppen — wähle, wie dein Wissen dargestellt wird.
        </span>
        <input value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Welt suchen …" aria-label="Welt suchen" data-e2e="welthub-suche"
          style={{ marginLeft: "auto", flex: "0 1 180px", minWidth: 120, padding: "5px 11px", borderRadius: 999, fontSize: 12, border: "1px solid rgba(143,165,174,0.35)", background: "rgba(8,12,24,0.6)", color: "#e6eaf5", outline: "none" }} />
      </div>

      {suchTreffer
        ? (suchTreffer.length
            ? gitter(suchTreffer.map((s) => s.id))
            : <div style={{ fontSize: 12.5, color: "var(--wow-muted)" }} data-e2e="welthub-leer">Keine Welt für „{q.trim()}" gefunden.</div>)
        : (
          <>
            <div className="atlas-layerbar" style={{ flexWrap: "wrap" }}>
              <button className={`wow-chip${kat === "" ? " active" : ""}`} aria-pressed={kat === ""}
                onClick={() => setKat("")}>Alle</button>
              {KATEGORIEN.map((k) => (
                <button key={k.id} className={`wow-chip${kat === k.id ? " active" : ""}`}
                  aria-pressed={kat === k.id} data-e2e={`welthub-kat-${k.id}`}
                  onClick={() => setKat((v) => (v === k.id ? "" : k.id))}>
                  {k.ico} {k.label}
                </button>
              ))}
            </div>
            {(kat ? KATEGORIEN.filter((k) => k.id === kat) : KATEGORIEN).map((k) => (
              <div key={k.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: STAHL, letterSpacing: 0.3 }}>{k.ico} {k.label}</div>
                {gitter(k.stile)}
              </div>
            ))}
          </>
        )}
    </div>
  );
}
