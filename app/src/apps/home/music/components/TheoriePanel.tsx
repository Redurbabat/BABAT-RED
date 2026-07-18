import { useEffect, useMemo, useState } from "react";
import {
  NOTEN, SKALEN, AKKORDE, QUINTENZIRKEL, toeneAus, noteZuFreq, noteIndex, diatonischeAkkorde,
  relativeTonart, INTERVALLE, midiZuFreq, PROGRESSIONEN, umkehrungen, intervallAb, erkenneAkkord, transponiere, solfege,
  tonartVorzeichen, vorzeichenText, skalenVergleich, type Note,
} from "../services/Musiktheorie";
import { spieleNoten as spiele, spieleAkkorde, spieleFreqFolge } from "../services/Klang";
import { Griffbrett } from "./Griffbrett";
import { favoriten, istFavorit, toggleFavorit } from "../services/MusikFavoriten";

/* ============================================================
 * 🎼 Theorie-Panel — Skalen, Akkorde, Quintenzirkel + Anhören.
 * Feature-Idee aus rhythmverse-3d, clean-room neu (kein Fremdcode).
 * Wiedergabe über services/Klang (gemeinsame Ton-Engine).
 * ============================================================ */

// Dauerton (Drone) — kontinuierlicher Referenzton zum Üben.
let ctx: AudioContext | null = null;
let droneOsc: OscillatorNode | null = null;
let droneGain: GainNode | null = null;
function droneStop() {
  if (droneOsc) { try { droneOsc.stop(); } catch { /* schon gestoppt */ } droneOsc.disconnect(); droneOsc = null; }
  if (droneGain) { droneGain.disconnect(); droneGain = null; }
}
function droneStart(freq: number) {
  droneStop();
  ctx = ctx ?? new AudioContext();
  droneOsc = ctx.createOscillator();
  droneGain = ctx.createGain();
  droneOsc.type = "sine";
  droneOsc.frequency.value = freq;
  droneGain.gain.value = 0.12;
  droneOsc.connect(droneGain); droneGain.connect(ctx.destination);
  droneOsc.start();
}

// Gehörbildung: Intervalle zum Raten (ohne Prime, mit Oktave).
const EAR_INTERVALLE = INTERVALLE.filter((iv) => iv.halbton > 0);

// Gehörbildung: Akkord-Qualitäten zum Raten.
const QUALITAETEN: { id: string; name: string; schritte: number[] }[] = [
  { id: "Dur", name: "Dur", schritte: [0, 4, 7] },
  { id: "Moll", name: "Moll", schritte: [0, 3, 7] },
  { id: "Vermindert", name: "Vermindert", schritte: [0, 3, 6] },
  { id: "Übermäßig", name: "Übermäßig", schritte: [0, 4, 8] },
  { id: "Dom7", name: "Dominant 7", schritte: [0, 4, 7, 10] },
];

const SKALA_CHARAKTER: Record<string, string> = {
  dur: "hell, fröhlich", moll: "dunkel, melancholisch",
  "harmonisch-moll": "orientalisch, dramatisch", "melodisch-moll": "jazzig, fließend",
  dorisch: "cool, modal (Jazz/Folk)", phrygisch: "spanisch, spannungsvoll",
  lydisch: "schwebend, träumerisch", mixolydisch: "bluesig, dominantisch",
  "pentatonik-dur": "offen, volkstümlich", "pentatonik-moll": "bluesig, rockig",
  blues: "rau, ausdrucksstark", chromatisch: "alle 12 Töne",
  lokrisch: "instabil, düster", "harmonisch-dur": "feierlich, exotisch",
  "ungarisch-moll": "ungarisch, dramatisch", "doppelt-harmonisch": "orientalisch, mystisch",
  "neapolitanisch-moll": "spanisch-klassisch, gespannt", ganzton: "schwebend, traumhaft (Debussy)",
};

export function TheoriePanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [modus, setModus] = useState<"skala" | "akkord">("skala");
  const [grund, setGrund] = useState<Note>("C");
  const [skalaId, setSkalaId] = useState("dur");
  const [akkordId, setAkkordId] = useState("dur");
  const [earHalbton, setEarHalbton] = useState<number | null>(null);
  const [earGewaehlt, setEarGewaehlt] = useState<number | null>(null);
  const [earOptionen, setEarOptionen] = useState<number[]>([]);
  const [drone, setDrone] = useState(false);
  const [arpeggio, setArpeggio] = useState(false);
  const [qAkkord, setQAkkord] = useState<{ id: string; toene: Note[] } | null>(null);
  const [qGewaehlt, setQGewaehlt] = useState<string | null>(null);
  const [finder, setFinder] = useState<Note[]>([]);
  const finderTreffer = useMemo(() => erkenneAkkord(finder), [finder]);
  const [favs, setFavs] = useState(() => favoriten());
  const favEintrag = useMemo(() => ({ art: modus === "skala" ? "skala" as const : "akkord" as const, grund, id: modus === "skala" ? skalaId : akkordId }), [modus, grund, skalaId, akkordId]);

  useEffect(() => {
    if (drone) droneStart(noteZuFreq(grund, 3));
    else droneStop();
  }, [drone, grund]);
  useEffect(() => droneStop, []); // Aufräumen beim Verlassen

  function relativeUmschalten() {
    const istDur = skalaId === "dur";
    setGrund(relativeTonart(grund, istDur));
    setSkalaId(istDur ? "moll" : "dur");
  }
  function spielEar(halbton: number) {
    const rootMidi = 12 * 5 + noteIndex(grund); // C4-Bereich
    spieleFreqFolge([midiZuFreq(rootMidi), midiZuFreq(rootMidi + halbton)]);
  }
  function neuerQAkkord() {
    const q = QUALITAETEN[Math.floor(Math.random() * QUALITAETEN.length)];
    const root = NOTEN[Math.floor(Math.random() * 12)];
    const toene = toeneAus(root, q.schritte);
    setQAkkord({ id: q.id, toene }); setQGewaehlt(null);
    spiele(toene, false);
  }
  function neuesIntervall() {
    const ziel = EAR_INTERVALLE[Math.floor(Math.random() * EAR_INTERVALLE.length)].halbton;
    const opts = new Set<number>([ziel]);
    while (opts.size < 4) opts.add(EAR_INTERVALLE[Math.floor(Math.random() * EAR_INTERVALLE.length)].halbton);
    setEarHalbton(ziel); setEarGewaehlt(null);
    setEarOptionen([...opts].sort(() => Math.random() - 0.5));
    spielEar(ziel);
  }

  const toene = useMemo(() => {
    if (modus === "skala") return toeneAus(grund, SKALEN.find((s) => s.id === skalaId)!.schritte);
    return toeneAus(grund, AKKORDE.find((a) => a.id === akkordId)!.schritte);
  }, [modus, grund, skalaId, akkordId]);

  const aktivIdx = useMemo(() => new Set(toene.map((t) => noteIndex(t))), [toene]);
  const stufen = useMemo(
    () => (modus === "skala" ? diatonischeAkkorde(grund, SKALEN.find((s) => s.id === skalaId)!.schritte) : []),
    [modus, grund, skalaId],
  );

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        {(["skala", "akkord"] as const).map((m) => (
          <button key={m} className="wow-chip" onClick={() => setModus(m)}
            style={{ cursor: "pointer", background: modus === m ? `${akzent}33` : undefined, fontWeight: modus === m ? 700 : 400 }}>
            {m === "skala" ? "🎵 Skalen" : "🎹 Akkorde"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={grund} onChange={(e) => setGrund(e.target.value as Note)} style={selStil} aria-label="Grundton">
          {NOTEN.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        {modus === "skala" ? (
          <select value={skalaId} onChange={(e) => setSkalaId(e.target.value)} style={selStil} aria-label="Skala">
            {SKALEN.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        ) : (
          <select value={akkordId} onChange={(e) => setAkkordId(e.target.value)} style={selStil} aria-label="Akkord">
            {AKKORDE.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        )}
        <button className="wow-btn" style={{ fontSize: 12 }} data-e2e="theorie-play"
          onClick={() => spiele(toene, modus === "skala" || arpeggio)}>▶ Anhören</button>
        {modus === "akkord" && (
          <button className="wow-chip" onClick={() => setArpeggio((a) => !a)} style={{ cursor: "pointer", background: arpeggio ? `${akzent}33` : undefined }} title="Arpeggio statt Block">{arpeggio ? "🎵 Arpeggio" : "🎹 Block"}</button>
        )}
        {modus === "skala" && (
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Skala rauf und runter" title="Skala rauf und runter"
            onClick={() => spiele([...toene, ...[...toene].reverse().slice(1)], true)}>▶ ⤴⤵</button>
        )}
        {modus === "skala" && (skalaId === "dur" || skalaId === "moll") && (
          <button className="wow-chip" onClick={relativeUmschalten} style={{ cursor: "pointer" }} title="Relative Dur-/Molltonart">↔ relativ</button>
        )}
        <button className="wow-chip" onClick={() => setGrund(NOTEN[(noteIndex(grund) + 11) % 12])} style={{ cursor: "pointer" }} aria-label="Halbton tiefer" title="Halbton tiefer">−½</button>
        <button className="wow-chip" onClick={() => setGrund(NOTEN[(noteIndex(grund) + 1) % 12])} style={{ cursor: "pointer" }} aria-label="Halbton höher" title="Halbton höher">+½</button>
        <button className="wow-chip" onClick={() => setDrone((d) => !d)} title="Dauerton (Drone)"
          style={{ cursor: "pointer", background: drone ? `${akzent}33` : undefined }}>{drone ? "🔊 Drone an" : "🔈 Drone"}</button>
        <button className="wow-chip" onClick={() => { navigator.clipboard?.writeText(`${grund} ${modus === "skala" ? SKALEN.find((s) => s.id === skalaId)?.name : AKKORDE.find((a) => a.id === akkordId)?.name}: ${toene.join(" – ")}`); showToast("Töne kopiert"); }}
          style={{ cursor: "pointer" }} title="Töne in die Zwischenablage">📋 Töne</button>
        <button className="wow-chip" onClick={() => setFavs(toggleFavorit(favEintrag))} aria-label="Als Favorit merken" title="Als Favorit merken"
          style={{ cursor: "pointer", color: istFavorit(favEintrag) ? "#eab308" : undefined }}>{istFavorit(favEintrag) ? "★" : "☆"}</button>
      </div>
      {favs.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
          <span style={{ fontSize: 11, opacity: 0.5 }}>⭐ Favoriten:</span>
          {favs.map((f, i) => {
            const name = f.art === "skala" ? SKALEN.find((s) => s.id === f.id)?.name : AKKORDE.find((a) => a.id === f.id)?.name;
            if (!name) return null;
            return (
              <button key={i} onClick={() => { setModus(f.art); setGrund(f.grund as Note); if (f.art === "skala") setSkalaId(f.id); else setAkkordId(f.id); }}
                className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>{f.grund} {name}</button>
            );
          })}
        </div>
      )}
      {modus === "skala" && SKALA_CHARAKTER[skalaId] && (
        <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 6 }}>
          {toene.length} Töne · Charakter: {SKALA_CHARAKTER[skalaId]}
          {(skalaId === "dur" || skalaId === "moll") && <> · relative {skalaId === "dur" ? "Moll" : "Dur"}: {relativeTonart(grund, skalaId === "dur")}{skalaId === "dur" ? "-Moll" : "-Dur"} · Vorzeichen: {vorzeichenText(tonartVorzeichen(grund, skalaId === "dur"))}</>}
        </div>
      )}

      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 4 }}>Grundton {grund}4 ≈ {noteZuFreq(grund, 4).toFixed(1)} Hz</div>
      {modus === "skala" && skalaId !== "dur" && skalaId !== "chromatisch" && (() => {
        const v = skalenVergleich(SKALEN.find((s) => s.id === skalaId)!.schritte, SKALEN.find((s) => s.id === "dur")!.schritte);
        const basis = noteIndex(grund);
        const chips = (arr: number[]) => arr.map((h) => NOTEN[(basis + h) % 12]).join(" ");
        return (
          <div style={{ fontSize: 11, opacity: 0.6, marginTop: 4 }}>
            ggü. Dur: {v.nurA.length ? <>+ <b style={{ color: akzent }}>{chips(v.nurA)}</b></> : "keine neuen Töne"}{v.nurB.length ? <> · fehlt {chips(v.nurB)}</> : ""}
          </div>
        );
      })()}

      {/* Töne als Chips */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }} data-e2e="theorie-toene">
        {toene.map((t, i) => (
          <button key={i} onClick={() => spiele([t], false)} className="wow-chip"
            style={{ cursor: "pointer", background: `${akzent}22`, fontWeight: 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 0, minWidth: 34 }}>
            <span>{t}</span>
            <span style={{ fontSize: 9, opacity: 0.55 }}>{intervallAb(grund, t)}{modus === "skala" ? ` · ${solfege(grund, t)}` : ""}</span>
          </button>
        ))}
      </div>

      {/* Mini-Klaviatur */}
      <div style={{ display: "flex", gap: 2, marginTop: 10, alignItems: "flex-start" }} data-e2e="klaviatur">
        {NOTEN.map((n) => {
          const sharp = n.includes("#");
          const aktiv = aktivIdx.has(noteIndex(n));
          return (
            <button key={n} onClick={() => spiele([n], false)} title={n}
              style={{
                flex: sharp ? 0.7 : 1, height: sharp ? 34 : 50,
                background: aktiv ? akzent : sharp ? "#1c1c22" : "#e6e6ea",
                color: aktiv ? "#04120a" : sharp ? "#bbb" : "#333",
                border: "1px solid #333", borderRadius: 4, cursor: "pointer", fontSize: 9, fontWeight: 700,
              }}>{aktiv ? n : ""}</button>
          );
        })}
      </div>

      {/* Griffbrett-Notenkarte */}
      <Griffbrett aktiv={aktivIdx} grund={grund} akzent={akzent} />

      {/* Umkehrungen (nur im Akkord-Modus) */}
      {modus === "akkord" && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>UMKEHRUNGEN</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="umkehrungen">
            {umkehrungen(toene).map((inv, i) => (
              <button key={i} onClick={() => spiele(inv, false)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>
                {i === 0 ? "Grund" : `${i}. Umk.`}: <b>{inv.join("–")}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stufenakkorde (nur bei 7-Ton-Skalen) */}
      {stufen.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>STUFENAKKORDE</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {PROGRESSIONEN.map((p) => (
                <button key={p.id} data-e2e={p.id === "1-5-6-4" ? "progression-play" : `prog-${p.id}`} className="wow-chip"
                  style={{ cursor: "pointer", fontSize: 11 }}
                  onClick={() => spieleAkkorde(p.stufen.map((i) => stufen[i].toene), 0.6)}>▶ {p.name}</button>
              ))}
              <button className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Alle Stufenakkorde nacheinander"
                onClick={() => spieleAkkorde(stufen.map((a) => a.toene), 0.55)}>▶ alle</button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="stufen">
            {stufen.map((a) => (
              <button key={a.stufe} onClick={() => spieleAkkorde([a.toene])} className="wow-chip"
                style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, minWidth: 46 }}>
                <span style={{ fontSize: 11, opacity: 0.6 }}>{a.symbol}</span>
                <b>{a.toene[0]}{a.typ === "moll" ? "m" : a.typ === "dim" ? "°" : a.typ === "aug" ? "+" : ""}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quintenzirkel */}
      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>QUINTENZIRKEL <span style={{ fontWeight: 400, opacity: 0.6 }}>· klick setzt den Grundton</span></div>
        <svg viewBox="0 0 220 220" style={{ width: "100%", maxWidth: 260, display: "block", margin: "0 auto" }}>
          <circle cx="110" cy="110" r="92" fill="none" stroke="rgba(255,255,255,0.1)" />
          {QUINTENZIRKEL.map((n, i) => {
            const winkel = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const x = 110 + Math.cos(winkel) * 92;
            const y = 110 + Math.sin(winkel) * 92;
            const aktiv = aktivIdx.has(noteIndex(n));
            const grundton = noteIndex(n) === noteIndex(grund);
            return (
              <g key={n} onClick={() => setGrund(n)} style={{ cursor: "pointer" }}>
                <circle cx={x} cy={y} r="17" fill={grundton ? akzent : aktiv ? `${akzent}55` : "rgba(255,255,255,0.06)"} stroke={aktiv ? akzent : "transparent"} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight={aktiv ? 700 : 400} fill={grundton ? "#04120a" : "#fff"}>{n}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Akkord-Finder — Töne anklicken, Akkord erkennen (nutzt erkenneAkkord) */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>🔎 AKKORD-FINDER</div>
          <div style={{ display: "flex", gap: 4 }}>
            {finder.length > 0 && <button className="wow-chip" onClick={() => spiele(finder, arpeggio)} style={{ cursor: "pointer", fontSize: 11 }}>▶ Anhören</button>}
            {finder.length > 0 && <button className="wow-chip" onClick={() => setFinder((f) => transponiere(f, 1))} style={{ cursor: "pointer", fontSize: 11 }} aria-label="Auswahl einen Halbton höher" title="Auswahl einen Halbton höher">+½</button>}
            {finder.length > 0 && <button className="wow-chip" onClick={() => setFinder([])} style={{ cursor: "pointer", fontSize: 11 }}>✕ Leeren</button>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }} data-e2e="akkord-finder">
          {NOTEN.map((n) => {
            const an = finder.includes(n);
            return (
              <button key={n} onClick={() => setFinder((f) => an ? f.filter((x) => x !== n) : [...f, n])} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 12, minWidth: 30, background: an ? `${akzent}44` : undefined, fontWeight: an ? 700 : 400 }}>{n}</button>
            );
          })}
        </div>
        <div style={{ fontSize: 12.5, marginTop: 8, minHeight: 20 }}>
          {finder.length < 2 ? <span style={{ opacity: 0.5 }}>Wähle mindestens 2 Töne …</span>
            : finderTreffer.length === 0 ? <span style={{ opacity: 0.6 }}>Kein bekannter Akkord — {finder.join(" ")}</span>
            : <span>Passt zu: {finderTreffer.map((t) => <b key={t.kurz} style={{ marginRight: 8, color: akzent }}>{t.kurz}</b>)}</span>}
        </div>
      </div>

      {/* Gehörbildung — Intervalle raten */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>GEHÖRBILDUNG · INTERVALLE</div>
          <button className="wow-chip" onClick={neuesIntervall} style={{ cursor: "pointer" }} data-e2e="ear-neu">▶ Neues Intervall</button>
        </div>
        {earHalbton == null ? (
          <div style={{ fontSize: 12.5, opacity: 0.6 }}>Zwei Töne erklingen ab dem Grundton {grund} — errate das Intervall.</div>
        ) : (
          <div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <button className="wow-chip" onClick={() => spielEar(earHalbton)} style={{ cursor: "pointer" }}>🔁 Nochmal hören</button>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="ear-optionen">
              {earOptionen.map((ht, oi) => {
                const iv = INTERVALLE.find((x) => x.halbton === ht)!;
                const zeigen = earGewaehlt != null;
                const richtig = ht === earHalbton;
                const bg = zeigen ? (richtig ? "#22c55e33" : ht === earOptionen[earGewaehlt] ? "#ef444433" : undefined) : undefined;
                return (
                  <button key={oi} disabled={zeigen} onClick={() => setEarGewaehlt(oi)} className="wow-chip"
                    style={{ cursor: zeigen ? "default" : "pointer", background: bg }}>
                    {iv.name} {zeigen && richtig && "✓"}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Gehörbildung — Akkord-Qualität raten */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>GEHÖRBILDUNG · AKKORD-QUALITÄT</div>
          <button className="wow-chip" onClick={neuerQAkkord} style={{ cursor: "pointer" }} data-e2e="qear-neu">▶ Neuer Akkord</button>
        </div>
        {!qAkkord ? (
          <div style={{ fontSize: 12.5, opacity: 0.6 }}>Ein Akkord erklingt — errate die Qualität (Dur/Moll/vermindert/übermäßig/Dom7).</div>
        ) : (
          <div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <button className="wow-chip" onClick={() => spiele(qAkkord.toene, false)} style={{ cursor: "pointer" }}>🔁 Nochmal hören</button>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="qear-optionen">
              {QUALITAETEN.map((q) => {
                const zeigen = qGewaehlt != null;
                const richtig = q.id === qAkkord.id;
                const bg = zeigen ? (richtig ? "#22c55e33" : q.id === qGewaehlt ? "#ef444433" : undefined) : undefined;
                return (
                  <button key={q.id} disabled={zeigen} onClick={() => setQGewaehlt(q.id)} className="wow-chip"
                    style={{ cursor: zeigen ? "default" : "pointer", background: bg }}>
                    {q.name} {zeigen && richtig && "✓"}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const selStil: React.CSSProperties = {
  fontSize: 13, padding: "7px 10px", borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit",
};
