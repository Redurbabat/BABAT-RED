import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { ladeHerunter, liesDateiAlsArrayBuffer, liesDateiAlsText } from "../../../utils/portabel";
import { epubZuText, epubKapitel } from "../../../utils/epub";
import { LESE_BIBLIOTHEK } from "./data/leseBibliothek";
import { sprichAbsaetze, stummSchalten, ttsVerfuegbar } from "../lexis/services/AudioService";
import {
  basisLexikonSync, ladeBasisLexikon, sucheBasis, uebernehmeBasisWort, type LexikonRichtung,
} from "../lexis/services/LexikonService";
import { leseRedOs, neueNotiz } from "../../brain/wissen/services/WissenService";
import { leseLexis } from "../lexis/services/LexisService";
import { verbucheLesung } from "../lexisgraph/services/LexisGraphService";
import { verbucheGelesen, gelesenDieseWoche, leseGesamt, besteLeseWoche, leseVerlauf } from "./services/LeseStatService";
import { textStatistik, leseStreakWochen } from "./services/LeseAnalyse";
import { verbucheTagesWoerter, gelesenHeute } from "./services/LeseZiel";
import { LeseTagesziel } from "./components/LeseTagesziel";
import { leseZeit } from "../../brain/zweitgehirn/services/HybridSucheService";

/* ============================================================
 * 📖 RED Reader light (Blueprint LEX-009) — eigenen Text lesen,
 * Wort anklicken → Basis-Lexikon-Lookup → als Vokabel übernehmen.
 * TXT/Markdown per Einfügen oder Datei; Text bleibt nur im
 * localStorage dieses Geräts. EHRLICH: kein EPUB (bräuchte
 * Parser-Dependency — Future). Ohne KI.
 * ============================================================ */

const TEXT_KEY = "redOs.readerText";

export function RedReader({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [text, setText] = useState(() => { try { return localStorage.getItem(TEXT_KEY) ?? ""; } catch { return ""; } });
  const [richtung, setRichtung] = useState<LexikonRichtung>("ku");
  const [lexikonBereit, setLexikonBereit] = useState(false);
  const [aktivWort, setAktivWort] = useState<string | null>(null);
  const [markiereNeue, setMarkiereNeue] = useState(false); // 500er #134
  const [liest, setLiest] = useState(false); // 500er #133
  const [niveauFilter, setNiveauFilter] = useState<"" | "A1" | "A2" | "B1">(""); // 500er #142
  // 📚 500er #136: EPUB mit >5 Kapiteln → Kapitel-Auswahl statt Ganztext
  const [kapitelListe, setKapitelListe] = useState<{ titel: string; text: string }[] | null>(null);

  useEffect(() => () => stummSchalten(), []); // Vorlesen beim Verlassen stoppen

  useEffect(() => {
    ladeBasisLexikon(richtung).then((d) => setLexikonBereit(!!d));
  }, [richtung]);

  const speichereText = (t: string) => {
    setText(t);
    try { localStorage.setItem(TEXT_KEY, t.slice(0, 200_000)); } catch { /* zu groß — nur Session */ }
  };

  const treffer = useMemo(() => {
    if (!aktivWort) return [];
    return sucheBasis(richtung, aktivWort, 5);
  }, [aktivWort, richtung]);

  const woerter = useMemo(() => {
    // Text in klickbare Tokens zerlegen (Wörter vs. Rest), Kappe fürs Rendering
    return text.slice(0, 40_000).split(/(\p{L}[\p{L}\p{M}'’-]*)/u);
  }, [text]);

  // 💾 LX-033: gespeicherte Lesetexte = Notizen mit #lesetext (EINE Quelle: Brain)
  const lesetexte = useMemo(
    () => leseRedOs(db).notizen.filter((n) => n.inhalt.includes("#lesetext")),
    [db],
  );

  // Bekannt-Wortschatz (Basis-Lemmata + eigene Wörter) — EINE Quelle für Quote (#LX-034)
  // und die Neue-Wörter-Markierung (500er #134).
  const bekanntSet = useMemo(() => {
    const bekannt = new Set<string>();
    for (const e of basisLexikonSync(richtung)?.eintraege ?? []) bekannt.add(e.w.toLowerCase());
    const lx = leseLexis(db);
    for (const sp of Object.values(lx.sprachen)) for (const w of sp?.woerter ?? []) bekannt.add(w.wort.toLowerCase());
    return bekannt;
  }, [richtung, lexikonBereit, db]); // eslint-disable-line react-hooks/exhaustive-deps

  // 📊 LX-034: Bekannt-Quote — einzigartige Wörter gegen den Bekannt-Wortschatz
  const quote = useMemo(() => {
    if (!text) return null;
    const tokens = [...new Set(
      text.slice(0, 40_000).toLowerCase().match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? [],
    )].filter((w) => w.length > 1);
    if (tokens.length === 0) return null;
    const drin = tokens.filter((t) => bekanntSet.has(t)).length;
    return { gesamt: tokens.length, drin, prozent: Math.round((drin / tokens.length) * 100) };
  }, [text, bekanntSet]);

  // 📝 Struktur-Kennzahlen (Länge/Satzbau) — unabhängig von der Vokabelkenntnis.
  // Lesezeit kommt aus dem geteilten Brain-Helfer leseZeit() (keine eigene Formel).
  const stat = useMemo(() => {
    if (!text) return null;
    return { ...textStatistik(text), lesezeitMin: leseZeit(text) };
  }, [text]);

  // 🔥 Lese-Streak in aufeinanderfolgenden Wochen (rein aus dem Verlauf abgeleitet).
  const streakWochen = useMemo(() => leseStreakWochen(leseVerlauf()), [db]); // eslint-disable-line react-hooks/exhaustive-deps

  // 500er #133: absatzweise vorlesen (Browser-TTS, Sprache folgt der Richtung)
  const vorlesen = () => {
    if (liest) { stummSchalten(); setLiest(false); return; }
    if (!ttsVerfuegbar()) { showToast("Vorlesen wird von diesem Browser nicht unterstützt."); return; }
    const absaetze = text.slice(0, 40_000).split(/\n{2,}|\n(?=\S)/).map((a) => a.trim()).filter(Boolean).slice(0, 80);
    setLiest(true);
    sprichAbsaetze(absaetze, richtung === "ku" ? "kurmanci" : "de", () => setLiest(false));
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#f0a675" />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="📖 RED Reader"
          untertitel={`Lesen + Klick-Wörterbuch (${richtung === "ku" ? "Kurdisch→Deutsch" : "Deutsch→Kurdisch"}) — ${lexikonBereit ? "Lexikon bereit" : "Lexikon lädt …"}`}
          hilfe="Füge einen Text ein (oder lade eine .txt/.md-Datei), klicke ein Wort an und RED schlägt es im Basis-Lexikon nach. Mit einem Klick übernimmst du es als Vokabel in RED Lexis. Der Text bleibt nur auf diesem Gerät. EPUB geht auch (nur Text, ohne Bilder/DRM) — bei mehr als 5 Kapiteln wählst du ein Kapitel.">
          <select value={richtung} onChange={(e) => setRichtung(e.target.value as LexikonRichtung)} aria-label="Richtung">
            <option value="ku">KU→DE</option>
            <option value="de">DE→KU</option>
          </select>
          <label className="wow-btn" style={{ cursor: "pointer" }}>
            📂 Datei
            <input type="file" accept=".txt,.md,.epub" style={{ display: "none" }} data-e2e="reader-datei"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  if (/\.epub$/i.test(f.name)) {
                    // 📕 LX-074: EPUB ohne Fremdpaket (ZIP + DecompressionStream)
                    const buf = await liesDateiAlsArrayBuffer(f);
                    const kapitel = await epubKapitel(buf);
                    if (kapitel.length > 5) {
                      // 500er #136: Kapitel-Auswahl statt 200k-Ganztext
                      setKapitelListe(kapitel);
                      showToast(`📕 „${f.name}": ${kapitel.length} Kapitel — wähle eins.`);
                    } else {
                      speichereText(await epubZuText(buf));
                      showToast(`📕 „${f.name}" als Text geladen (ohne Bilder/Layout)`);
                    }
                  } else {
                    speichereText(await liesDateiAlsText(f));
                    showToast(`„${f.name}" geladen 📖`);
                  }
                } catch (err) {
                  showToast("Datei nicht lesbar: " + String(err instanceof Error ? err.message : err).slice(0, 80));
                }
              }} />
          </label>
          {/* 📚 LX-073: kuratierte Lese-Bibliothek (A1–B1) + Niveau-Filter (500er #142) */}
          {(["A1", "A2", "B1"] as const).map((n) => (
            <button key={n} className="wow-chip" aria-pressed={niveauFilter === n} data-e2e={`niveau-${n}`}
              onClick={() => setNiveauFilter(niveauFilter === n ? "" : n)}
              style={{ cursor: "pointer", fontSize: 11.5, ...(niveauFilter === n ? { outline: "2px solid #f0a675", fontWeight: 700 } : { opacity: 0.6 }) }}>
              {n}
            </button>
          ))}
          <select aria-label="Lese-Bibliothek" data-e2e="bibliothek" defaultValue=""
            onChange={(e) => {
              const t = LESE_BIBLIOTHEK.find((x) => x.id === e.target.value);
              if (t) { speichereText(t.text); showToast(`📚 „${t.titel}“ (${t.niveau})${t.hinweis ? " — " + t.hinweis : ""}`); }
              e.target.value = "";
            }}>
            <option value="">📚 Bibliothek …</option>
            {LESE_BIBLIOTHEK.filter((t) => !niveauFilter || t.niveau === niveauFilter)
              .map((t) => <option key={t.id} value={t.id}>{t.titel} ({t.niveau})</option>)}
          </select>
          {lesetexte.length > 0 && (
            <select aria-label="Gespeicherte Lesetexte" data-e2e="lesetext-wahl" defaultValue=""
              onChange={(e) => {
                const n = lesetexte.find((x) => x.id === e.target.value);
                if (n) { speichereText(n.inhalt.replace(/\n*#lesetext\s*$/, "")); showToast(`„${n.titel}“ geladen 📖`); }
                e.target.value = "";
              }}>
              <option value="">📚 Meine Lesetexte …</option>
              {lesetexte.map((n) => <option key={n.id} value={n.id}>{n.titel}</option>)}
            </select>
          )}
          {text && (
            <button className="wow-btn" data-e2e="lesetext-speichern" onClick={() => {
              const titel = "Lesetext: " + (text.trim().split("\n")[0] ?? "").slice(0, 40);
              if (lesetexte.some((n) => n.titel === titel)) { showToast("📚 Dieser Text ist schon gespeichert"); return; }
              update(neueNotiz(titel, "inbox", text.slice(0, 100_000) + "\n\n#lesetext").mutator);
              showToast("💾 Als Lesetext gespeichert (Brain → #lesetext)");
            }}>💾 Speichern</button>
          )}
          {text && (
            <button className="wow-btn" data-e2e="gelesen" title="Lektion im Lern-Graph verbuchen (improves-Kanten auf die Wortschatz-Ziele)"
              onClick={() => {
                const titel = "Lesetext: " + (text.trim().split("\n")[0] ?? "").slice(0, 40);
                update(verbucheLesung(titel, richtung === "ku" ? "kurmanci" : "de"));
                verbucheGelesen(text); // 500er #137: Wörter dieser Woche mitzählen (geräte-lokal)
                verbucheTagesWoerter(text); // 🎯 Tagesziel: Wörter auch dem heutigen Tag zubuchen
                showToast(`🕸 Verbucht · 📊 ${gelesenDieseWoche()} Wörter diese Woche · 🎯 ${gelesenHeute()} heute`);
              }}>🕸 Gelesen</button>
          )}
          {/* 500er #133: absatzweise vorlesen (Sprache folgt der Richtung) */}
          {text && (
            <button className="wow-btn" data-e2e="vorlesen" onClick={vorlesen}
              title={richtung === "ku" ? "Achtung: für Kurmancî ist oft keine System-Stimme installiert" : undefined}>
              {liest ? "⏹ Stopp" : "🔊 Vorlesen"}
            </button>
          )}
          {/* 500er #134: neue (unbekannte) Wörter farblich markieren */}
          {text && (
            <button className="wow-btn" aria-pressed={markiereNeue} data-e2e="markiere-neue"
              onClick={() => setMarkiereNeue((v) => !v)}
              style={markiereNeue ? { outline: "2px solid #f0a675" } : undefined}>
              🖍 Neue Wörter
            </button>
          )}
          {/* 500er #139: Text als .md herunterladen */}
          {text && (
            <button className="wow-btn" data-e2e="md-download" onClick={() => {
              const titel = (text.trim().split("\n")[0] ?? "lesetext").slice(0, 40).replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "lesetext";
              ladeHerunter(`${titel}.md`, text, "text/markdown");
              showToast("⬇️ Text als .md heruntergeladen");
            }}>⬇️ .md</button>
          )}
          {text && <button className="wow-btn" onClick={() => { speichereText(""); setAktivWort(null); stummSchalten(); setLiest(false); }}>✖ Text leeren</button>}
        </ModulKopf>

        {/* 📚 500er #136: Kapitel-Auswahl für größere EPUBs */}
        {kapitelListe && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="epub-kapitel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <b style={{ fontSize: 13 }}>📚 {kapitelListe.length} Kapitel — eins wählen</b>
              <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => setKapitelListe(null)} aria-label="Kapitel-Auswahl schließen">✕</button>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, maxHeight: 160, overflowY: "auto" }}>
              {kapitelListe.map((k, i) => (
                <button key={i} className="wow-chip" style={{ fontSize: 11.5 }}
                  title={`${k.text.length.toLocaleString("de-CH")} Zeichen`}
                  onClick={() => { speichereText(k.text); setKapitelListe(null); showToast(`📖 Kapitel geladen: ${k.titel}`); }}>
                  {i + 1}. {k.titel}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 🎯 Lese-Tagesziel: heutiger Fortschritt gegen ein geräte-lokales Ziel */}
        {(text || gelesenHeute() > 0) && <LeseTagesziel />}

        {leseGesamt() > 0 && (() => {
          const beste = besteLeseWoche();
          return (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10, fontSize: 12 }} data-e2e="lese-statistik">
              <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }}>📖 {gelesenDieseWoche()} Wörter diese Woche</span>
              <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }}>Σ {leseGesamt().toLocaleString("de-CH")} gesamt</span>
              {beste && <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(63,185,80,0.10)", border: "1px solid var(--border-c)" }}>🏅 Beste Woche: {beste.anzahl}</span>}
              {streakWochen >= 2 && <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(63,185,80,0.10)", border: "1px solid var(--border-c)" }} data-e2e="lese-streak">🔥 Lese-Streak: {streakWochen} Wochen</span>}
            </div>
          );
        })()}

        {/* 📝 Struktur-Kennzahlen des aktuellen Textes (Länge & Satzbau) */}
        {stat && stat.woerter > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10, fontSize: 12 }} data-e2e="text-statistik">
            <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }}>📝 {stat.woerter.toLocaleString("de-CH")} Wörter</span>
            <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }}>❑ {stat.saetze} {stat.saetze === 1 ? "Satz" : "Sätze"}</span>
            {stat.absaetze > 1 && <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }}>¶ {stat.absaetze} Absätze</span>}
            <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(224,64,77,0.10)", border: "1px solid var(--border-c)" }} title="Durchschnittliche Wörter pro Satz — je höher, desto komplexer der Satzbau">Ø {stat.oeWpS} Wörter/Satz</span>
            <span style={{ padding: "3px 9px", borderRadius: 999, background: "rgba(143,165,174,0.12)", border: "1px solid var(--border-c)" }}>⏱ ~{stat.lesezeitMin} Min Lesezeit</span>
          </div>
        )}

        {quote && (
          <div className="wow-card" style={{ padding: "8px 14px", marginBottom: 10, fontSize: 12.5, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} data-e2e="bekannt-quote">
            <span>📊 <b>{quote.prozent} %</b> bekannt ({quote.drin} von {quote.gesamt} Wörtern{lexikonBereit ? "" : " — Lexikon lädt noch, Quote steigt gleich"})</span>
            <span style={{ opacity: 0.6 }}>{quote.prozent >= 90 ? "sehr leicht" : quote.prozent >= 70 ? "gut lesbar" : quote.prozent >= 40 ? "fordernd" : "schwer — kürzeren Text wählen?"}</span>
            {/* 500er #143: zu schwer? → 1-Klick auf einen leichten Bibliothekstext */}
            {lexikonBereit && quote.prozent < 40 && (() => {
              const leichter = LESE_BIBLIOTHEK.find((t) => t.niveau === "A1" && t.text !== text);
              return leichter ? (
                <button className="wow-chip" style={{ cursor: "pointer" }} data-e2e="leichter-text"
                  onClick={() => { speichereText(leichter.text); showToast(`📉 Leichter: „${leichter.titel}" (A1)`); }}>
                  📉 Leichteren Text laden (A1)
                </button>
              ) : null;
            })()}
          </div>
        )}

        {!text ? (
          <textarea rows={10} aria-label="Text zum Lesen einfügen" placeholder="Text hier einfügen (Artikel, Liedtext, Kapitel …) — oder oben eine .txt/.md-Datei laden."
            style={{ width: "100%" }}
            onChange={(e) => speichereText(e.target.value)} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(220px, 1fr)", gap: 12 }}>
            <div className="wow-card" style={{ padding: 16, fontSize: 15, lineHeight: 1.8, maxHeight: "62vh", overflowY: "auto" }}>
              {woerter.map((tok, i) => {
                if (!/\p{L}/u.test(tok)) return <span key={i}>{tok}</span>;
                // 500er #134: unbekannte Wörter dezent hinterlegen (Toggle)
                const neu = markiereNeue && tok.length > 1 && !bekanntSet.has(tok.toLowerCase());
                return (
                  <span key={i} onClick={() => setAktivWort(tok)} data-neu={neu || undefined}
                    style={{ cursor: "pointer", borderRadius: 3, padding: "0 1px",
                      background: aktivWort === tok ? "rgba(240,166,117,0.28)" : neu ? "rgba(240,166,117,0.14)" : "transparent",
                      borderBottom: neu ? "1px dotted rgba(240,166,117,0.7)" : "none" }}>
                    {tok}
                  </span>
                );
              })}
              {text.length > 40_000 && <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>… (Anzeige auf 40k Zeichen gekappt)</div>}
            </div>
            <div className="wow-card" style={{ padding: 12, alignSelf: "start", position: "sticky", top: 8 }}>
              {!aktivWort ? (
                <div style={{ fontSize: 12.5, opacity: 0.6 }}>👈 Klicke ein Wort im Text an.</div>
              ) : (
                <>
                  <b style={{ fontSize: 14 }}>🔎 {aktivWort}</b>
                  {treffer.length === 0 ? (
                    <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>{lexikonBereit ? "Kein Treffer im Basis-Lexikon." : "Lexikon lädt noch …"}</div>
                  ) : (
                    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                      {treffer.map((e, i) => (
                        <div key={i} style={{ fontSize: 12.5, borderTop: i ? "1px solid rgba(255,255,255,0.08)" : "none", paddingTop: i ? 8 : 0 }}>
                          <b>{e.w}</b> — {e.ue.join(", ")}
                          <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px", marginLeft: 6 }}
                            onClick={() => { update(uebernehmeBasisWort(e, richtung)); showToast(`„${e.w}" in RED Lexis übernommen 🗣`); }}>
                            ＋ Lexis
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
