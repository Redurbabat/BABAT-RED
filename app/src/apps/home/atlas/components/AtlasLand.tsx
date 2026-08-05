import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { addFlashcard } from "../../../learning/flashcards/services/FlashcardsService";
import { leseRedOs, neueNotiz } from "../../../brain/wissen/services/WissenService";
import { useHauptstadtWetter } from "../hooks/useHauptstadtWetter";
import { AtlasQuizRunner } from "./AtlasQuizRunner";
import {
  baueLandKarten,
  baueLandQuiz,
  findeLand,
  flaggeEmoji,
  formatEinwohner,
  grenzNachbarn,
  landZusatz,
  leseWelt,
  nachbarn,
  ortsZeit,
  speichereQuizErgebnis,
  subregionFortschritt,
  toggleGelernt,
  toggleWeltFavorit,
  toggleWunsch,
  zeitzoneUngefaehr,
} from "../services/WeltService";

/* ============================================================
 * RED Atlas — Land-Detailseite („Alles über das Land").
 * Fakten + Nachbarn + Lernkarten (Flip) + Mini-Quiz.
 * Alles deterministisch aus WeltService (Natural Earth, PD).
 * ============================================================ */

export function AtlasLand({
  iso3,
  liveDaten = false,
  onZurueck,
  onLand,
  onGlobus,
  onNahverkehr,
  showToast,
}: {
  iso3: string;
  liveDaten?: boolean;
  onZurueck: () => void;
  onLand: (iso3: string) => void;
  onGlobus: (iso3: string) => void;
  onNahverkehr?: () => void;
  showToast: (msg: string) => void;
}) {
  const [db, update] = useDB();
  const welt = leseWelt(db);
  const land = findeLand(iso3);
  const wetter = useHauptstadtWetter(land?.hauptstadtLat ?? null, land?.hauptstadtLon ?? null, liveDaten && !!land?.hauptstadt);
  const karten = useMemo(() => baueLandKarten(iso3), [iso3]);
  const quiz = useMemo(() => baueLandQuiz(iso3), [iso3]);
  const nachbarLaender = useMemo(() => (land ? nachbarn(land) : []), [land]);
  const grenzen = useMemo(() => grenzNachbarn(iso3), [iso3]);
  const zusatz = landZusatz(iso3);
  const region = land ? subregionFortschritt(land, welt.gelernt) : null;

  if (!land) return (
    <div className="atlas-panel"><button className="red-btn" onClick={onZurueck}>← Zurück</button><p className="red-muted" style={{ marginTop: 12 }}>Land nicht gefunden.</p></div>
  );

  const istFav = welt.favoriten.includes(iso3);
  const istGelernt = welt.gelernt.includes(iso3);
  const istWunsch = welt.wunsch.includes(iso3);
  const stat = welt.quiz[iso3];

  return (
    <div className="atlas-land">
      <div className="atlas-land-kopf">
        <button className="red-btn" onClick={onZurueck} aria-label="Zurück zum Globus" title="Zurück zum Globus">←</button>
        <span className="atlas-land-flagge" aria-hidden="true">{flaggeEmoji(land.iso2)}</span>
        <div style={{ flex: 1 }}>
          <h2 className="atlas-land-name">{land.name}</h2>
          <p className="red-muted" style={{ margin: 0 }}>{land.nameEn} · {land.iso2}/{land.iso3}</p>
        </div>
        <button className={`atlas-chip${istFav ? " active" : ""}`} onClick={() => update(toggleWeltFavorit(iso3))} aria-pressed={istFav} title="Favorit">{istFav ? "★" : "☆"}</button>
        <button className={`atlas-chip${istGelernt ? " active" : ""}`} onClick={() => { update(toggleGelernt(iso3)); showToast(istGelernt ? "Als ungelernt markiert." : `✓ ${land.name} gelernt!`); }} aria-pressed={istGelernt} title="Gelernt">{istGelernt ? "✓ Gelernt" : "Als gelernt"}</button>
        <button className={`atlas-chip${istWunsch ? " active" : ""}`} onClick={() => { update(toggleWunsch(iso3)); showToast(istWunsch ? "Von Wunschliste entfernt" : `✈️ ${land.name} zur Wunschliste`); }} aria-pressed={istWunsch} title="Reise-Wunschliste">{istWunsch ? "✈️ Auf Wunschliste" : "✈️ Will ich besuchen"}</button>
        <button className="atlas-chip" data-e2e="atlas-land-notiz" title="Steckbrief als Notiz merken" onClick={() => {
          const titel = `🌍 ${land.name}`;
          if (leseRedOs(db).notizen.some((n) => n.titel === titel)) { showToast("Steckbrief existiert schon in den Notizen."); return; }
          const inhalt = [
            `# ${flaggeEmoji(land.iso2)} ${land.name}`,
            "",
            land.hauptstadt ? `- **Hauptstadt:** ${land.hauptstadt}` : "",
            `- **Kontinent:** ${land.kontinent}`,
            `- **Region:** ${land.subregion}`,
            `- **Einwohner:** ${formatEinwohner(land.einwohner)}`,
            `- **Zeitzone (ca.):** ${zeitzoneUngefaehr(land.hauptstadtLon ?? land.lon)}`,
            zusatz ? `- **Amtssprache(n):** ${zusatz.sprachen.join(", ")}` : "",
            zusatz ? `- **Währung:** ${zusatz.waehrung} (${zusatz.code})` : "",
            `- **ISO:** ${land.iso2} / ${land.iso3}`,
            "",
            "#atlas #geografie",
          ].filter((z) => z !== "").join("\n");
          update(neueNotiz(titel, "inbox", inhalt).mutator);
          showToast(`📝 Steckbrief „${land.name}" als Notiz gespeichert`);
        }}>📝 Als Notiz</button>
      </div>

      {/* Fakten */}
      <div className="atlas-land-fakten">
        {land.hauptstadt && <Fakt ico="🏛️" label="Hauptstadt" wert={land.hauptstadt} />}
        <Fakt ico="🌍" label="Kontinent" wert={land.kontinent} />
        <Fakt ico="🗺️" label="Region" wert={land.subregion} />
        <Fakt ico="👥" label="Einwohner" wert={formatEinwohner(land.einwohner)} />
        {land.bipMioUsd > 0 && <Fakt ico="💰" label="BIP" wert={`${formatEinwohner(land.bipMioUsd)} Mio. $`} />}
        {land.einkommen && <Fakt ico="📊" label="Einkommen" wert={land.einkommen.replace(/^\d\.\s*/, "")} />}
        <Fakt ico="🕐" label="Zeitzone (ca.)" wert={zeitzoneUngefaehr(land.hauptstadtLon ?? land.lon)} />
        <LiveUhrFakt lon={land.hauptstadtLon ?? land.lon} />
        {zusatz && <Fakt ico="🗣️" label="Amtssprache(n)" wert={zusatz.sprachen.join(", ")} />}
        {zusatz && <Fakt ico="💱" label="Währung" wert={`${zusatz.waehrung} (${zusatz.code})`} />}
      </div>

      {/* Regionen-Fortschritt (AT-064): wie viel der Subregion schon gelernt ist */}
      {region && region.gesamt > 1 && (
        <div className="atlas-region-fortschritt" data-e2e="atlas-region">
          <span className="atlas-region-label">🧭 {land.subregion}: {region.gelernt}/{region.gesamt} gelernt</span>
          <span className="atlas-lernpfad-bar" role="progressbar" aria-valuenow={Math.round(region.prozent)} aria-valuemin={0} aria-valuemax={100} aria-label="Lernpfad-Fortschritt"><i style={{ width: `${region.prozent}%` }} /></span>
          {region.prozent === 100 && <span className="atlas-region-fertig">✅ Region gemeistert!</span>}
        </div>
      )}
      <div className="atlas-land-nachbarn">
        <button className="red-btn" onClick={() => onGlobus(iso3)}>🌍 Auf dem Globus zeigen</button>
        {iso3 === "CHE" && onNahverkehr && (
          <button className="red-btn" onClick={onNahverkehr}>🚊 Basel ÖV-Netz öffnen</button>
        )}
      </div>

      {/* Wetter in der Hauptstadt (AT-098, nur mit 📡 Live-Daten) */}
      {land.hauptstadt && (
        <section className="atlas-land-block" data-e2e="atlas-land-wetter">
          <h3>🌦️ Wetter in {land.hauptstadt}</h3>
          {!liveDaten ? (
            <p className="red-muted">📡 Schalte in der Seitenleiste „Live-Daten" ein, um das aktuelle Wetter zu laden.</p>
          ) : wetter.status === "laedt" ? (
            <p className="red-muted">⏳ Wetter wird geladen …</p>
          ) : wetter.daten ? (
            <div className="atlas-wetter-karte" data-e2e="atlas-wetter-live">
              <span className="atlas-wetter-ico" aria-hidden="true">{wetter.daten.ico}</span>
              <div>
                <p className="atlas-wetter-temp">{wetter.daten.tempC}°C · {wetter.daten.zustand}</p>
                <p className="red-muted" style={{ margin: 0, fontSize: 13 }}>💨 {wetter.daten.windKmh} km/h · 🌧️ {wetter.daten.regenProzent}%</p>
              </div>
            </div>
          ) : (
            <p className="red-muted">🌐 Wetter aktuell nicht erreichbar (open-meteo).</p>
          )}
        </section>
      )}

      {/* Echte Landgrenzen (AT-036) */}
      {grenzen.length > 0 && (
        <section className="atlas-land-block" data-e2e="atlas-grenzen">
          <h3>🗺️ Landgrenzen ({grenzen.length})</h3>
          <div className="atlas-land-nachbarn">
            {grenzen.map((n) => (
              <button key={n.iso3} className="atlas-chip" onClick={() => onLand(n.iso3)}>{flaggeEmoji(n.iso2)} {n.name}</button>
            ))}
          </div>
        </section>
      )}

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
        <div className="atlas-umriss-kopf">
          <h3>🃏 Lernkarten</h3>
          <button className="atlas-chip" data-e2e="atlas-karten-srs" onClick={() => {
            const neu = karten.filter((k) => !db.flashcards.some((c) => c.front === k.front && c.back === k.back));
            if (neu.length === 0) { showToast("Alle Karten sind schon im Training."); return; }
            update((d) => { for (const k of neu) addFlashcard(k.front, k.back, flaggeEmoji(land.iso2), ["geografie", land.iso2.toLowerCase()])(d); });
            showToast(`🧠 ${neu.length} Karten ins Training übernommen`);
          }}>🧠 Ins Training</button>
        </div>
        <div className="atlas-land-karten">
          {karten.map((k, i) => <FlipKarte key={i} front={k.front} back={k.back} />)}
        </div>
      </section>

      {/* Quiz */}
      <section className="atlas-land-block">
        <h3>🎓 Quiz {stat && <span className="red-muted" style={{ fontSize: 13 }}>({stat.richtig}/{stat.gesamt} richtig)</span>}</h3>
        <AtlasQuizRunner key={iso3} quiz={quiz} onFertig={(r, g) => { update(speichereQuizErgebnis(iso3, r, g)); showToast(`Quiz: ${r}/${g} richtig`); }} />
      </section>
    </div>
  );
}

/** Live-Ortsuhr an der Hauptstadt-Länge (AT-099) — Näherung, aktualisiert je Minute. */
function LiveUhrFakt({ lon }: { lon: number }) {
  const [zeit, setZeit] = useState(() => ortsZeit(lon));
  useEffect(() => {
    setZeit(ortsZeit(lon));
    const t = window.setInterval(() => setZeit(ortsZeit(lon)), 15000);
    return () => window.clearInterval(t);
  }, [lon]);
  return <Fakt ico="⏰" label="Ortszeit (ca.)" wert={zeit} />;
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

