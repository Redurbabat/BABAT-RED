import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  baueLandKarten,
  baueLandQuiz,
  findeLand,
  flaggeEmoji,
  formatEinwohner,
  leseWelt,
  nachbarn,
  speichereQuizErgebnis,
  toggleGelernt,
  toggleWeltFavorit,
} from "../services/WeltService";

/* ============================================================
 * RED Atlas — Land-Detailseite („Alles über das Land").
 * Fakten + Nachbarn + Lernkarten (Flip) + Mini-Quiz.
 * Alles deterministisch aus WeltService (Natural Earth, PD).
 * ============================================================ */

export function AtlasLand({
  iso3,
  onZurueck,
  onLand,
  onGlobus,
  showToast,
}: {
  iso3: string;
  onZurueck: () => void;
  onLand: (iso3: string) => void;
  onGlobus: (iso3: string) => void;
  showToast: (msg: string) => void;
}) {
  const [db, update] = useDB();
  const welt = leseWelt(db);
  const land = findeLand(iso3);
  const karten = useMemo(() => baueLandKarten(iso3), [iso3]);
  const quiz = useMemo(() => baueLandQuiz(iso3), [iso3]);
  const nachbarLaender = useMemo(() => (land ? nachbarn(land) : []), [land]);

  if (!land) return (
    <div className="atlas-panel"><button className="red-btn" onClick={onZurueck}>← Zurück</button><p className="red-muted" style={{ marginTop: 12 }}>Land nicht gefunden.</p></div>
  );

  const istFav = welt.favoriten.includes(iso3);
  const istGelernt = welt.gelernt.includes(iso3);
  const stat = welt.quiz[iso3];

  return (
    <div className="atlas-land">
      <div className="atlas-land-kopf">
        <button className="red-btn" onClick={onZurueck} aria-label="Zurück zum Globus">←</button>
        <span className="atlas-land-flagge" aria-hidden="true">{flaggeEmoji(land.iso2)}</span>
        <div style={{ flex: 1 }}>
          <h2 className="atlas-land-name">{land.name}</h2>
          <p className="red-muted" style={{ margin: 0 }}>{land.nameEn} · {land.iso2}/{land.iso3}</p>
        </div>
        <button className={`atlas-chip${istFav ? " active" : ""}`} onClick={() => update(toggleWeltFavorit(iso3))} aria-pressed={istFav} title="Favorit">{istFav ? "★" : "☆"}</button>
        <button className={`atlas-chip${istGelernt ? " active" : ""}`} onClick={() => { update(toggleGelernt(iso3)); showToast(istGelernt ? "Als ungelernt markiert." : `✓ ${land.name} gelernt!`); }} aria-pressed={istGelernt} title="Gelernt">{istGelernt ? "✓ Gelernt" : "Als gelernt"}</button>
      </div>

      {/* Fakten */}
      <div className="atlas-land-fakten">
        {land.hauptstadt && <Fakt ico="🏛️" label="Hauptstadt" wert={land.hauptstadt} />}
        <Fakt ico="🌍" label="Kontinent" wert={land.kontinent} />
        <Fakt ico="🗺️" label="Region" wert={land.subregion} />
        <Fakt ico="👥" label="Einwohner" wert={formatEinwohner(land.einwohner)} />
        {land.bipMioUsd > 0 && <Fakt ico="💰" label="BIP" wert={`${formatEinwohner(land.bipMioUsd)} Mio. $`} />}
        {land.einkommen && <Fakt ico="📊" label="Einkommen" wert={land.einkommen.replace(/^\d\.\s*/, "")} />}
      </div>
      <button className="red-btn" onClick={() => onGlobus(iso3)}>🌍 Auf dem Globus zeigen</button>

      {/* Nachbarn / verwandte Länder */}
      {nachbarLaender.length > 0 && (
        <section className="atlas-land-block">
          <h3>🧭 In der Nähe ({land.subregion})</h3>
          <div className="atlas-land-nachbarn">
            {nachbarLaender.map((n) => (
              <button key={n.iso3} className="atlas-chip" onClick={() => onLand(n.iso3)}>{flaggeEmoji(n.iso2)} {n.name}</button>
            ))}
          </div>
        </section>
      )}

      {/* Lernkarten */}
      <section className="atlas-land-block">
        <h3>🃏 Lernkarten</h3>
        <div className="atlas-land-karten">
          {karten.map((k, i) => <FlipKarte key={i} front={k.front} back={k.back} />)}
        </div>
      </section>

      {/* Quiz */}
      <section className="atlas-land-block">
        <h3>🎓 Quiz {stat && <span className="red-muted" style={{ fontSize: 13 }}>({stat.richtig}/{stat.gesamt} richtig)</span>}</h3>
        <LandQuiz key={iso3} frLen={quiz.length} quiz={quiz} onFertig={(r, g) => { update(speichereQuizErgebnis(iso3, r, g)); showToast(`Quiz: ${r}/${g} richtig`); }} />
      </section>
    </div>
  );
}

function Fakt({ ico, label, wert }: { ico: string; label: string; wert: string }) {
  return (
    <div className="atlas-fakt">
      <span className="atlas-fakt-ico" aria-hidden="true">{ico}</span>
      <div><p className="atlas-fakt-label">{label}</p><p className="atlas-fakt-wert">{wert}</p></div>
    </div>
  );
}

function FlipKarte({ front, back }: { front: string; back: string }) {
  const [auf, setAuf] = useState(false);
  return (
    <button className={`atlas-flip${auf ? " auf" : ""}`} onClick={() => setAuf((a) => !a)}>
      <span className="atlas-flip-inhalt">{auf ? back : front}</span>
      <span className="atlas-flip-hint">{auf ? "↩︎" : "?"}</span>
    </button>
  );
}

function LandQuiz({ quiz, onFertig }: { quiz: ReturnType<typeof baueLandQuiz>; frLen: number; onFertig: (richtig: number, gesamt: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [fertig, setFertig] = useState(false);
  if (quiz.length === 0) return <p className="red-muted">Zu wenig Daten für ein Quiz.</p>;
  if (fertig) return (
    <div className="atlas-quiz-fertig">
      <p>🏁 {richtig}/{quiz.length} richtig</p>
      <button className="red-btn" onClick={() => { setIdx(0); setGewaehlt(null); setRichtig(0); setFertig(false); }}>Nochmal</button>
    </div>
  );
  const f = quiz[idx];
  const antworten = (i: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(i);
    if (i === f.richtig) setRichtig((r) => r + 1);
  };
  const weiter = () => {
    if (idx + 1 >= quiz.length) { onFertig(richtig, quiz.length); setFertig(true); }
    else { setIdx((x) => x + 1); setGewaehlt(null); }
  };
  return (
    <div className="atlas-quiz">
      <p className="atlas-quiz-frage">{f.frage}</p>
      <div className="atlas-quiz-optionen">
        {f.optionen.map((o, i) => {
          const zustand = gewaehlt === null ? "" : i === f.richtig ? " richtig" : i === gewaehlt ? " falsch" : "";
          return <button key={i} className={`atlas-quiz-opt${zustand}`} onClick={() => antworten(i)} disabled={gewaehlt !== null}>{o}</button>;
        })}
      </div>
      {gewaehlt !== null && <button className="red-btn" onClick={weiter}>{idx + 1 >= quiz.length ? "Fertig" : "Weiter →"}</button>}
      <p className="red-muted atlas-quiz-fortschritt">Frage {idx + 1} / {quiz.length}</p>
    </div>
  );
}
