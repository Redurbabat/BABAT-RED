import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  fuegeHinzu, entferne, setzeBewertung, setzeStatus,
  filter, sortiere, genresAus, statistik, schonInSammlung, zufallsVorschlag,
  exportiere, importiere,
  lese, speichere, type Film, type FilmTyp, type FilmStatus, type SortModus,
} from "./services/KinoService";
import { FILM_KATALOG, katalogNachRegisseur } from "./data/filmKatalog";
import { ladeJsonHerunter, liesDateiAlsText } from "../../../utils/portabel";
import { EmptyState } from "../../../shared/ui";

/* ============================================================
 * 🎬 RED Kino — Film- & Serien-Sammlung (home-Domäne).
 * „Meine Sammlung" (gesehen/geplant, Bewertung, Notiz, Statistik) +
 * „Bestenliste" (kuratierter Katalog zum Stöbern & Übernehmen).
 * Gerätelokal, Logik in KinoService (getestet).
 * ============================================================ */

const AKZENT = "#e0404d";
const GENRES_KATALOG = [...new Set(FILM_KATALOG.map((f) => f.genre))].sort((a, b) => a.localeCompare(b, "de"));

let zaehler = 0;
const neueId = () => `k_${Date.now().toString(36)}_${zaehler++}`;

type Ansicht = "sammlung" | "bestenliste" | "regie";
const REGIE_GRUPPEN = katalogNachRegisseur();
const chip = (aktiv: boolean): React.CSSProperties => ({ fontSize: 12.5, fontWeight: aktiv ? 800 : 400, padding: "3px 10px", borderRadius: 20, opacity: aktiv ? 1 : 0.7, outline: aktiv ? `1px solid ${AKZENT}` : "none" });

export function RedKino() {
  const [list, setList] = useState<Film[]>(() => lese());
  const [ansicht, setAnsicht] = useState<Ansicht>("sammlung");
  const [vorschlag, setVorschlag] = useState<Film | null>(null);
  const speichern = (next: Film[]) => { setList(next); speichere(next); };
  const geplantAnzahl = useMemo(() => list.filter((f) => f.status === "geplant").length, [list]);

  // Formular (neuer Eintrag)
  const [fTitel, setFTitel] = useState("");
  const [fJahr, setFJahr] = useState("");
  const [fTyp, setFTyp] = useState<FilmTyp>("film");
  const [fGenre, setFGenre] = useState("");
  const [fRegie, setFRegie] = useState("");
  const [fBewertung, setFBewertung] = useState("");
  const [fStatus, setFStatus] = useState<FilmStatus>("gesehen");

  // Filter/Sortierung Sammlung
  const [typF, setTypF] = useState<"" | FilmTyp>("");
  const [statusF, setStatusF] = useState<"" | FilmStatus>("");
  const [genreF, setGenreF] = useState("");
  const [suche, setSuche] = useState("");
  const [sort, setSort] = useState<SortModus>("neu");

  // Bestenliste-Filter
  const [katGenre, setKatGenre] = useState("");
  const [katTyp, setKatTyp] = useState<"" | FilmTyp>("");
  const [katSuche, setKatSuche] = useState("");
  const [regieSuche, setRegieSuche] = useState("");

  const stat = useMemo(() => statistik(list), [list]);
  const meineGenres = useMemo(() => genresAus(list), [list]);
  const sichtbar = useMemo(
    () => sortiere(filter(list, { typ: typF || undefined, status: statusF || undefined, genre: genreF || undefined, suche }), sort),
    [list, typF, statusF, genreF, suche, sort],
  );

  const katSichtbar = useMemo(() => {
    const s = katSuche.trim().toLowerCase();
    return FILM_KATALOG.filter((f) =>
      (!katGenre || f.genre === katGenre) && (!katTyp || f.typ === katTyp) &&
      (!s || `${f.titel} ${f.regie ?? ""}`.toLowerCase().includes(s)),
    );
  }, [katGenre, katTyp, katSuche]);

  const regieSichtbar = useMemo(() => {
    const s = regieSuche.trim().toLowerCase();
    return s ? REGIE_GRUPPEN.filter((g) => g.regie.toLowerCase().includes(s)) : REGIE_GRUPPEN;
  }, [regieSuche]);

  const addForm = () => {
    if (!fTitel.trim()) return;
    speichern(fuegeHinzu(list, {
      titel: fTitel, jahr: parseInt(fJahr) || 0, typ: fTyp, genre: fGenre.trim(), regie: fRegie.trim(),
      bewertung: parseInt(fBewertung) || 0, status: fStatus,
      gesehenAm: fStatus === "gesehen" ? new Date().toISOString().slice(0, 10) : "",
    }, neueId()));
    setFTitel(""); setFJahr(""); setFGenre(""); setFRegie(""); setFBewertung("");
  };
  const ausKatalog = (titel: string, jahr: number, typ: FilmTyp, genre: string, regie?: string) => {
    if (schonInSammlung(list, titel, jahr)) return;
    speichern(fuegeHinzu(list, { titel, jahr, typ, genre, regie, status: "geplant" }, neueId()));
  };

  const [ioMsg, setIoMsg] = useState("");
  const exportieren = () => ladeJsonHerunter(`red-kino-${new Date().toISOString().slice(0, 10)}.json`, exportiere(list));
  const importieren = async (file: File) => {
    try {
      const text = await liesDateiAlsText(file);
      const { liste, neu } = importiere(list, JSON.parse(text), () => neueId());
      speichern(liste);
      setIoMsg(neu > 0 ? `${neu} neue Titel importiert.` : "Nichts Neues — alles schon in der Sammlung.");
    } catch { setIoMsg("Import fehlgeschlagen — ist die Datei ein RED-Kino-Export?"); }
    setTimeout(() => setIoMsg(""), 3500);
  };

  const Bewertung = ({ f }: { f: Film }) => (
    <label style={{ fontSize: 11.5, opacity: 0.8, display: "inline-flex", alignItems: "center", gap: 4 }}>
      ⭐
      <input type="number" min={0} max={10} value={f.bewertung || ""} placeholder="–"
        onChange={(e) => speichern(setzeBewertung(list, f.id, parseInt(e.target.value) || 0))}
        aria-label={`Bewertung für ${f.titel} (0–10)`} style={{ width: 46 }} />
    </label>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎬 RED Kino</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Deine Filme &amp; Serien verwalten, bewerten und in der kuratierten Bestenliste stöbern — alles lokal.</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          <button onClick={() => setAnsicht("sammlung")} aria-pressed={ansicht === "sammlung"} style={{ fontWeight: ansicht === "sammlung" ? 800 : 400 }}>🎬 Meine Sammlung ({list.length})</button>
          <button onClick={() => setAnsicht("bestenliste")} aria-pressed={ansicht === "bestenliste"} style={{ fontWeight: ansicht === "bestenliste" ? 800 : 400 }}>🏆 Bestenliste ({FILM_KATALOG.length})</button>
          <button onClick={() => setAnsicht("regie")} aria-pressed={ansicht === "regie"} style={{ fontWeight: ansicht === "regie" ? 800 : 400 }}>🎬 Regisseure ({REGIE_GRUPPEN.length})</button>
        </div>

        {ansicht === "sammlung" ? (
          <>
            {list.length > 0 && (
              <div className="wow-card" style={{ padding: "10px 14px", marginBottom: 12, display: "flex", flexWrap: "wrap", gap: 16, fontSize: 13 }} role="status">
                <span>🎞 {stat.filme} Filme · {stat.serien} Serien</span>
                <span>✅ {stat.gesehen} gesehen</span>
                <span>📌 {stat.geplant} geplant</span>
                <span>⭐ Ø {stat.schnittBewertung || "–"}</span>
                <span>🏷 Top: {stat.topGenre}</span>
                {stat.topRegie !== "—" && <span>🎬 Regie: {stat.topRegie}</span>}
              </div>
            )}

            {geplantAnzahl > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
                <button onClick={() => setVorschlag(zufallsVorschlag(list))} style={{ fontWeight: 700 }} aria-label="RED sucht einen geplanten Film aus">🎲 RED sucht dir was aus</button>
                {vorschlag && (
                  <span role="status" aria-live="polite" style={{ fontSize: 13.5 }}>
                    🍿 Heute Abend: <strong style={{ color: AKZENT }}>{vorschlag.titel}</strong>{vorschlag.jahr ? ` (${vorschlag.jahr})` : ""}
                  </span>
                )}
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 12 }}>
              {list.length > 0 && <button type="button" onClick={exportieren} style={{ fontSize: 12.5 }} aria-label="Sammlung als JSON exportieren">⬇ Export</button>}
              <label style={{ fontSize: 12.5, cursor: "pointer", opacity: 0.9 }}>
                ⬆ Import
                <input type="file" accept="application/json,.json" style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) importieren(f); e.target.value = ""; }}
                  aria-label="Sammlung aus JSON-Datei importieren" />
              </label>
              {ioMsg && <span role="status" aria-live="polite" style={{ fontSize: 12, opacity: 0.75 }}>{ioMsg}</span>}
            </div>

            <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 13.5 }}>Eintrag hinzufügen</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                <input value={fTitel} onChange={(e) => setFTitel(e.target.value)} aria-label="Titel" placeholder="Titel" style={{ width: 200 }} onKeyDown={(e) => e.key === "Enter" && addForm()} />
                <input value={fJahr} onChange={(e) => setFJahr(e.target.value)} aria-label="Jahr" placeholder="Jahr" type="number" style={{ width: 80 }} />
                <input value={fGenre} onChange={(e) => setFGenre(e.target.value)} aria-label="Genre" placeholder="Genre" list="kino-genres" style={{ width: 130 }} />
                <datalist id="kino-genres">{GENRES_KATALOG.map((g) => <option key={g} value={g} />)}</datalist>
                <input value={fRegie} onChange={(e) => setFRegie(e.target.value)} aria-label="Regie" placeholder="Regie" style={{ width: 150 }} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <select value={fTyp} onChange={(e) => setFTyp(e.target.value as FilmTyp)} aria-label="Typ"><option value="film">Film</option><option value="serie">Serie</option></select>
                <select value={fStatus} onChange={(e) => setFStatus(e.target.value as FilmStatus)} aria-label="Status"><option value="gesehen">gesehen</option><option value="geplant">geplant</option></select>
                <label style={{ fontSize: 12.5 }}>⭐ <input value={fBewertung} onChange={(e) => setFBewertung(e.target.value)} aria-label="Bewertung 0–10" placeholder="0–10" type="number" min={0} max={10} style={{ width: 60 }} /></label>
                <button onClick={addForm} style={{ fontWeight: 700 }}>+ Hinzufügen</button>
              </div>
            </div>

            {list.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10, alignItems: "center" }}>
                <input value={suche} onChange={(e) => setSuche(e.target.value)} aria-label="Sammlung durchsuchen" placeholder="🔍 suchen" style={{ width: 150 }} />
                <button onClick={() => setTypF("")} style={chip(typF === "")}>Alle</button>
                <button onClick={() => setTypF("film")} style={chip(typF === "film")}>Filme</button>
                <button onClick={() => setTypF("serie")} style={chip(typF === "serie")}>Serien</button>
                <button onClick={() => setStatusF(statusF === "gesehen" ? "" : "gesehen")} style={chip(statusF === "gesehen")}>gesehen</button>
                <button onClick={() => setStatusF(statusF === "geplant" ? "" : "geplant")} style={chip(statusF === "geplant")}>geplant</button>
                <select value={genreF} onChange={(e) => setGenreF(e.target.value)} aria-label="Genre filtern"><option value="">alle Genres</option>{meineGenres.map((g) => <option key={g} value={g}>{g}</option>)}</select>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortModus)} aria-label="Sortierung"><option value="neu">neueste</option><option value="bewertung">beste</option><option value="jahr">Jahr</option><option value="titel">A–Z</option><option value="regie">Regie</option></select>
              </div>
            )}

            {list.length === 0 ? (
              <EmptyState
                icon="🎬"
                titel="Noch keine Filme"
                text="Trag oben einen Film oder eine Serie ein — oder hol dir Ideen aus der kuratierten Bestenliste."
                aktion={{ label: "🏆 Bestenliste öffnen", onClick: () => setAnsicht("bestenliste") }}
              />
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {sichtbar.map((f) => (
                  <div key={f.id} className="wow-card" style={{ padding: 12, display: "flex", alignItems: "center", gap: 12, opacity: f.status === "geplant" ? 0.85 : 1 }}>
                    <span style={{ fontSize: 22 }} aria-hidden>{f.typ === "serie" ? "📺" : "🎬"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.titel}</div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>{f.jahr ? `${f.jahr} · ` : ""}{f.genre || "—"}{f.regie ? ` · 🎬 ${f.regie}` : ""} · {f.status === "gesehen" ? "gesehen" : "geplant"}</div>
                    </div>
                    <Bewertung f={f} />
                    <button onClick={() => speichern(setzeStatus(list, f.id, f.status === "gesehen" ? "geplant" : "gesehen"))} aria-label={`Status von ${f.titel} umschalten`} title="Status umschalten" style={{ fontSize: 12.5 }}>{f.status === "gesehen" ? "✅" : "📌"}</button>
                    <button onClick={() => speichern(entferne(list, f.id))} aria-label={`${f.titel} löschen`} title="Löschen" style={{ fontSize: 13 }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : ansicht === "bestenliste" ? (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10, alignItems: "center" }}>
              <input value={katSuche} onChange={(e) => setKatSuche(e.target.value)} aria-label="Bestenliste durchsuchen" placeholder="🔍 suchen" style={{ width: 150 }} />
              <button onClick={() => setKatTyp("")} style={chip(katTyp === "")}>Alle</button>
              <button onClick={() => setKatTyp("film")} style={chip(katTyp === "film")}>Filme</button>
              <button onClick={() => setKatTyp("serie")} style={chip(katTyp === "serie")}>Serien</button>
              <select value={katGenre} onChange={(e) => setKatGenre(e.target.value)} aria-label="Genre filtern"><option value="">alle Genres</option>{GENRES_KATALOG.map((g) => <option key={g} value={g}>{g}</option>)}</select>
              <span style={{ fontSize: 12, opacity: 0.6 }}>{katSichtbar.length} Titel · Regie durchsuchbar</span>
            </div>
            <div style={{ display: "grid", gap: 6 }} role="status" aria-live="polite">
              {katSichtbar.map((f) => {
                const drin = schonInSammlung(list, f.titel, f.jahr);
                return (
                  <div key={`${f.titel}-${f.jahr}`} className="wow-card" style={{ padding: 10, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 18 }} aria-hidden>{f.typ === "serie" ? "📺" : "🎬"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{f.titel}</div>
                      <div style={{ fontSize: 11.5, opacity: 0.65 }}>{f.jahr} · {f.genre}{f.regie ? ` · 🎬 ${f.regie}` : ""}</div>
                    </div>
                    <button onClick={() => ausKatalog(f.titel, f.jahr, f.typ, f.genre, f.regie)} disabled={drin}
                      aria-label={drin ? `${f.titel} ist schon in deiner Sammlung` : `${f.titel} zu meiner Liste`}
                      style={{ fontSize: 12, opacity: drin ? 0.5 : 1 }}>{drin ? "✓ drin" : "+ Liste"}</button>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 10 }}>Kuratierte Auswahl bekannter, gefeierter Titel — kein vollständiges Verzeichnis. Du kannst jederzeit eigene ergänzen.</div>
          </>
        ) : (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10, alignItems: "center" }}>
              <input value={regieSuche} onChange={(e) => setRegieSuche(e.target.value)} aria-label="Regisseur suchen" placeholder="🔍 Regisseur:in" style={{ width: 180 }} />
              <span style={{ fontSize: 12, opacity: 0.6 }}>{regieSichtbar.length} Regisseur:innen · beste Titel je Person</span>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {regieSichtbar.map((g) => (
                <div key={g.regie} className="wow-card" style={{ padding: 12 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
                    <strong style={{ fontSize: 15, color: AKZENT }}>🎬 {g.regie}</strong>
                    <span style={{ fontSize: 12, opacity: 0.6 }}>{g.filme.length} Titel</span>
                  </div>
                  <div style={{ display: "grid", gap: 5 }}>
                    {g.filme.map((f) => {
                      const drin = schonInSammlung(list, f.titel, f.jahr);
                      return (
                        <div key={`${f.titel}-${f.jahr}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span aria-hidden>{f.typ === "serie" ? "📺" : "🎞"}</span>
                          <span style={{ flex: 1, minWidth: 0, fontSize: 13 }}>{f.titel} <span style={{ opacity: 0.55 }}>· {f.jahr} · {f.genre}</span></span>
                          <button onClick={() => ausKatalog(f.titel, f.jahr, f.typ, f.genre, f.regie)} disabled={drin}
                            aria-label={drin ? `${f.titel} ist schon in deiner Sammlung` : `${f.titel} zu meiner Liste`}
                            style={{ fontSize: 12, opacity: drin ? 0.5 : 1 }}>{drin ? "✓ drin" : "+ Liste"}</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 10 }}>Nach Regisseur:in gruppiert — Regie/Creator kanonisch, Auswahl kuratiert. Nur Katalog-Titel mit hinterlegter Regie.</div>
          </>
        )}
      </div>
    </div>
  );
}
