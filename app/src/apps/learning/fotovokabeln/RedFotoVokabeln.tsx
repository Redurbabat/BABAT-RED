import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import {
  FOTO_KATEGORIEN, baueQuizRunde, fotoUrl, ladeFotoWoerter, leseFotoFortschritt,
  toggleGelernt, zaehleQuizAntwort, type FotoWort,
} from "./services/FotoVokabelnService";

/* ============================================================
 * 📸 RED Foto-Vokabeln (Welle L1) — Wörter mit ECHTEN Fotos lernen:
 * „das Haus" mit einem Foto eines Hauses, „lachen" mit einer lachenden
 * Person. 170+ Alltagswörter (DE mit Artikel · Kurmancî · EN · FR),
 * Fotos aus Wikipedia/Wikimedia Commons (Lizenz je Bild eingeblendet).
 * Modi: Galerie-Lernen, Quiz Bild→Wort, Quiz Wort→Bild.
 * Offline ehrlich: ohne geladene Fotos zeigt die Karte das Wort gross.
 * ============================================================ */

type Modus = "lernen" | "bildwort" | "wortbild";
const QUIZ_LAENGE = 10;

export function RedFotoVokabeln({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [woerter, setWoerter] = useState<FotoWort[] | null>(null);
  const [ladeFehler, setLadeFehler] = useState(false);
  const [modus, setModus] = useState<Modus>("lernen");
  const [kategorie, setKategorie] = useState("alle");
  const [offenId, setOffenId] = useState<string | null>(null);
  const [kaputteBilder, setKaputteBilder] = useState<Set<string>>(new Set());

  useEffect(() => {
    ladeFotoWoerter().then((d) => {
      if (d) setWoerter(d.eintraege);
      else setLadeFehler(true);
    });
  }, []);

  const fortschritt = leseFotoFortschritt(db);
  const gelernt = useMemo(() => new Set(fortschritt.gelernt), [fortschritt.gelernt]);

  const sichtbar = useMemo(
    () => (woerter || []).filter((w) => kategorie === "alle" || w.kategorie === kategorie),
    [woerter, kategorie],
  );

  const bildFehlt = (id: string) =>
    setKaputteBilder((alt) => (alt.has(id) ? alt : new Set(alt).add(id)));

  if (ladeFehler) {
    return (
      <div>
        <ModulKopf titel="📸 Foto-Vokabeln" untertitel="Wörter mit echten Fotos lernen" />
        <p className="red-muted">Der Foto-Wortschatz konnte nicht geladen werden (offline?). Beim nächsten Online-Besuch klappt es wieder.</p>
      </div>
    );
  }

  return (
    <div>
      <ModulKopf
        titel="📸 Foto-Vokabeln"
        untertitel={`${woerter?.length ?? "…"} Wörter mit echten Fotos · ${fortschritt.gelernt.length} gelernt · Quiz ${fortschritt.richtig}✓/${fortschritt.falsch}✗`}
        hilfe="Jedes Wort kommt mit einem echten Foto (Wikipedia/Wikimedia Commons): das Haus → ein Haus, lachen → eine lachende Person. In der Galerie markierst du Wörter als gelernt, die zwei Quiz-Modi fragen Bild→Wort und Wort→Bild ab. Kurmancî-Übersetzungen stammen aus dem RED-Lexikon."
      >
        {(["lernen", "bildwort", "wortbild"] as Modus[]).map((m) => (
          <button key={m} className={`wow-btn ${modus === m ? "primary" : ""}`} onClick={() => setModus(m)}>
            {m === "lernen" ? "🖼 Galerie" : m === "bildwort" ? "🧠 Bild → Wort" : "🎯 Wort → Bild"}
          </button>
        ))}
      </ModulKopf>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        <button className={`wow-chip ${kategorie === "alle" ? "active" : ""}`} style={{ cursor: "pointer" }} onClick={() => setKategorie("alle")}>
          Alle ({woerter?.length ?? 0})
        </button>
        {FOTO_KATEGORIEN.map((k) => {
          const n = (woerter || []).filter((w) => w.kategorie === k.id).length;
          return n > 0 ? (
            <button key={k.id} className={`wow-chip ${kategorie === k.id ? "active" : ""}`} style={{ cursor: "pointer" }} onClick={() => setKategorie(k.id)}>
              {k.label} ({n})
            </button>
          ) : null;
        })}
      </div>

      {!woerter && <p className="red-muted">Lade Foto-Wortschatz …</p>}

      {woerter && modus === "lernen" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 10 }}>
            {sichtbar.map((w) => {
              const offen = offenId === w.id;
              return (
                <div key={w.id} className="wow-card" style={{ padding: 0, overflow: "hidden", cursor: "pointer", outline: gelernt.has(w.id) ? "2px solid rgba(214,179,106,0.55)" : "none" }}
                  onClick={() => setOffenId(offen ? null : w.id)}>
                  {!kaputteBilder.has(w.id) ? (
                    <img src={fotoUrl(w.id)} alt={w.wort} loading="lazy" onError={() => bildFehlt(w.id)}
                      style={{ width: "100%", height: 120, objectFit: "cover", display: "block" }} />
                  ) : (
                    <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, opacity: 0.4 }}>🖼</div>
                  )}
                  <div style={{ padding: "8px 10px 10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                      <strong>{w.wort}</strong>
                      <button className="wow-chip" style={{ cursor: "pointer" }} aria-label={gelernt.has(w.id) ? "Als ungelernt markieren" : "Als gelernt markieren"}
                        onClick={(e) => { e.stopPropagation(); update(toggleGelernt(w.id)); }}>
                        {gelernt.has(w.id) ? "✓" : "○"}
                      </button>
                    </div>
                    {offen && (
                      <div style={{ marginTop: 6, fontSize: 13, display: "grid", gap: 2 }}>
                        {w.ku && <div>🟡 Kurmancî: <strong>{w.ku}</strong></div>}
                        <div>🇬🇧 {w.en}</div>
                        <div>🇫🇷 {w.fr}</div>
                        {(w.urheber || w.lizenz) && (
                          <div className="red-muted" style={{ fontSize: 10.5, marginTop: 4 }}>
                            Foto: {w.urheber ? `${w.urheber} · ` : ""}{w.lizenz || "Wikimedia Commons"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="red-muted" style={{ fontSize: 11.5, marginTop: 14 }}>
            Fotos: Wikipedia / Wikimedia Commons — Lizenz und Urheber stehen auf jeder aufgeklappten Karte.
          </p>
        </>
      )}

      {woerter && modus !== "lernen" && (
        <FotoQuiz key={`${modus}-${kategorie}`} richtungBildWort={modus === "bildwort"} woerter={sichtbar}
          onAntwort={(ok, ziel) => update(zaehleQuizAntwort(ok, ziel, modus === "bildwort"))} showToast={showToast} kaputteBilder={kaputteBilder} bildFehlt={bildFehlt} />
      )}
    </div>
  );
}

function FotoQuiz({ richtungBildWort, woerter, onAntwort, showToast, kaputteBilder, bildFehlt }: {
  richtungBildWort: boolean;
  woerter: FotoWort[];
  onAntwort: (korrekt: boolean, ziel: FotoWort) => void;
  showToast: (m: string) => void;
  kaputteBilder: Set<string>;
  bildFehlt: (id: string) => void;
}) {
  const [runde, setRunde] = useState(() => baueQuizRunde(woerter, QUIZ_LAENGE));
  const [frage, setFrage] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [punkte, setPunkte] = useState(0);

  if (runde.length === 0) {
    return <p className="red-muted">Für ein Quiz braucht es mindestens 4 Wörter in dieser Kategorie.</p>;
  }
  if (frage >= runde.length) {
    return (
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <p className="red-kicker">RUNDE FERTIG</p>
        <h2 style={{ margin: "4px 0 10px" }}>{punkte} von {runde.length} richtig {punkte === runde.length ? "🏆" : punkte >= runde.length / 2 ? "💪" : "📚"}</h2>
        <button className="wow-btn primary" onClick={() => { setRunde(baueQuizRunde(woerter, QUIZ_LAENGE)); setFrage(0); setPunkte(0); setGewaehlt(null); }}>
          🔁 Neue Runde
        </button>
      </div>
    );
  }

  const { ziel, optionen } = runde[frage];
  const antworten = (w: FotoWort) => {
    if (gewaehlt) return;
    const korrekt = w.id === ziel.id;
    setGewaehlt(w.id);
    onAntwort(korrekt, ziel);
    if (korrekt) setPunkte((p) => p + 1);
    else showToast(`Richtig wäre: ${ziel.wort}`);
    window.setTimeout(() => { setGewaehlt(null); setFrage((f) => f + 1); }, korrekt ? 700 : 1600);
  };
  const rand = (w: FotoWort) =>
    gewaehlt === null ? "1px solid transparent"
      : w.id === ziel.id ? "2px solid #7da87b"
        : gewaehlt === w.id ? "2px solid #b5675f" : "1px solid transparent";

  return (
    <div style={{ maxWidth: 620 }}>
      <p className="red-kicker">FRAGE {frage + 1} / {runde.length} · {punkte} RICHTIG</p>
      {richtungBildWort ? (
        <>
          {!kaputteBilder.has(ziel.id) ? (
            <img src={fotoUrl(ziel.id)} alt="Was zeigt das Foto?" onError={() => bildFehlt(ziel.id)}
              style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 12, display: "block", marginBottom: 4 }} />
          ) : (
            <div className="wow-card" style={{ padding: 24, textAlign: "center", marginBottom: 4 }}>🖼 (Foto offline nicht verfügbar{ziel.ku ? ` — Kurmancî-Tipp: ${ziel.ku}` : ""})</div>
          )}
          {(ziel.urheber || ziel.lizenz) && (
            <div className="red-muted" style={{ fontSize: 10.5, marginBottom: 8 }}>Foto: {ziel.urheber ? `${ziel.urheber} · ` : ""}{ziel.lizenz || "Wikimedia Commons"}</div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 6 }}>
            {optionen.map((w) => (
              <button key={w.id} className="wow-btn" style={{ border: rand(w), justifyContent: "flex-start" }} onClick={() => antworten(w)}>
                {w.wort}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 style={{ margin: "2px 0 10px" }}>{ziel.wort}{ziel.ku ? <span className="red-muted" style={{ fontSize: 14, marginLeft: 10 }}>Kurmancî: {ziel.ku}</span> : null}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {optionen.map((w) => (
              <button key={w.id} onClick={() => antworten(w)} aria-label={`Foto-Option`}
                style={{ padding: 0, borderRadius: 12, overflow: "hidden", cursor: "pointer", background: "none", border: rand(w) }}>
                {!kaputteBilder.has(w.id) ? (
                  <img src={fotoUrl(w.id)} alt="" onError={() => bildFehlt(w.id)}
                    style={{ width: "100%", height: 130, objectFit: "cover", display: "block" }} />
                ) : (
                  <div style={{ height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, opacity: 0.4 }}>🖼</div>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
