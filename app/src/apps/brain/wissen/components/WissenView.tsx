import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { WissenNotiz, WissenOrdner } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";
import {
  ORDNER,
  leseRedOs,
  parseTags,
  notizTyp,
  TYP_LABEL,
  alleTags,
  backlinks,
  sucheNotizen,
  neueNotiz,
  updateNotiz,
  archiviereNotiz,
  loescheNotizEndgueltig,
  holeOderErstelleDaily,
  holeOderErstelleDailyFuer,
  holeOderErstelleWeekly,
  seedVorlagen,
  findeNotiz,
  isolierteNotizen,
  fuelleVorlagenVariablen,
  verschmelzeNotizen,
} from "../services/WissenService";
import { ladeBlobHerunter } from "../../../../utils/portabel";
import { LeseModus, SuchenErsetzen, VorlagenGalerie, NotizTextarea, NotizMerge, DailyStreakKalender, WochenReview } from "./NotizExtras";
import { Markdown, toggleCheckboxInText } from "./Markdown";
import { VerwandtPanel } from "./VerwandtPanel";
import type { TabId } from "../../../../app/redOsSpaces";
import { GraphView } from "./GraphView";
import { Denkpartner } from "./Denkpartner";
import { paraVorschlag } from "../services/DenkpartnerService";
import { merkeBesuch, merkePaar } from "../services/NotizBesuche";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { exportiereVault } from "../services/VaultExport";
import { exportiereNotizMd, mocKandidaten, baueMoc } from "../services/WissenExportService";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { addTodo } from "../../../learning/schule/services/SchuleService";
import { VaultOrdnerSync } from "./VaultOrdnerSync";
import { WissenWerkzeuge } from "./WissenWerkzeuge";
import { WissenTabelle, WissenKanban } from "./WissenAnsichten";
import { MicButton } from "../../../ai/voice/MicButton";

type Ansicht = "liste" | "graph" | "denken" | "tabelle" | "kanban";

export function WissenView({ showToast, onNavigate }: { showToast: (msg: string) => void; onNavigate?: (tab: TabId) => void }) {
  const [db, update] = useDB();
  const alle = leseRedOs(db).notizen;
  const isoliert = useMemo(() => isolierteNotizen(alle), [alle]);

  const [ansicht, setAnsicht] = useState<Ansicht>("liste");
  const [suche, setSuche] = useState("");
  const [sortModus, setSortModus] = useState<"datum" | "titel" | "backlinks">("datum"); // neu #13
  const [ordnerFilter, setOrdnerFilter] = useState<WissenOrdner | "alle" | "favoriten" | "vorlagen">("alle");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [aktivId, setAktivId] = useState<string | null>(null);
  const [bearbeiten, setBearbeiten] = useState(false);

  // SYNAPSE #56: gespeicherte Suchen (Lieblings-Filter, localStorage, max 8)
  type GespeicherteSuche = { label: string; suche: string; tag: string; ordner: string };
  const [gespeicherte, setGespeicherte] = useState<GespeicherteSuche[]>(() => {
    try { const v = JSON.parse(localStorage.getItem("redOs.wissenSuchen") ?? "[]"); return Array.isArray(v) ? v.slice(0, 8) : []; } catch { return []; }
  });
  const speichereSuchen = (liste: GespeicherteSuche[]) => {
    setGespeicherte(liste.slice(0, 8));
    try { localStorage.setItem("redOs.wissenSuchen", JSON.stringify(liste.slice(0, 8))); } catch { /* Session-only */ }
  };

  // 🔥 #21 Heatmap: jeden geöffneten Notiz-Besuch lokal zählen (localStorage, nie DB).
  // 🧵 #9: Sprünge Notiz→Notiz als PAAR zählen — der Graph zeichnet die Kante dicker.
  // 🧭 #63 Sprung-Historie: vor/zurück durch die geöffneten Notizen (Session-intern).
  const vorherRef = useRef<string | null>(null);
  const [histZurueck, setHistZurueck] = useState<string[]>([]);
  const [histVor, setHistVor] = useState<string[]>([]);
  const navInternRef = useRef(false); // true = Wechsel kam von den ◀▶-Knöpfen
  useEffect(() => {
    if (!aktivId) return;
    merkeBesuch(aktivId);
    if (vorherRef.current && vorherRef.current !== aktivId) {
      merkePaar(vorherRef.current, aktivId);
      if (!navInternRef.current) {
        const v = vorherRef.current;
        setHistZurueck((h) => [...h.slice(-19), v]);
        setHistVor([]);
      }
    }
    navInternRef.current = false;
    vorherRef.current = aktivId;
  }, [aktivId]);
  const sprungZurueck = () => {
    const h = [...histZurueck];
    const ziel = h.pop();
    if (!ziel) return;
    setHistZurueck(h);
    if (aktivId) setHistVor((v) => [...v, aktivId]);
    navInternRef.current = true;
    setAktivId(ziel); setBearbeiten(false); setAnsicht("liste");
  };
  const sprungVor = () => {
    const v = [...histVor];
    const ziel = v.pop();
    if (!ziel) return;
    setHistVor(v);
    if (aktivId) setHistZurueck((h) => [...h, aktivId]);
    navInternRef.current = true;
    setAktivId(ziel); setBearbeiten(false); setAnsicht("liste");
  };

  // Vorlagen einmalig säen — im Effect, nie in der Render-Phase schreiben.
  // seedVorlagen ist je Vorlage idempotent — sät Nachzügler (z. B. Arzt-Termin) auch bei Bestandsnutzern.
  useEffect(() => {
    if (!alle.some((n) => n.vorlage && n.titel === "Vorlage: Arzt-Termin")) update(seedVorlagen());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alle]);

  const notizen = useMemo(() => {
    let liste = alle;
    if (ordnerFilter === "favoriten") liste = liste.filter((n) => n.favorit);
    else if (ordnerFilter === "vorlagen") liste = liste.filter((n) => n.vorlage);
    else if (ordnerFilter !== "alle") liste = liste.filter((n) => n.ordner === ordnerFilter && !n.vorlage);
    else liste = liste.filter((n) => !n.vorlage);
    if (tagFilter) liste = liste.filter((n) => parseTags(n.inhalt).includes(tagFilter));
    liste = sucheNotizen(liste, suche);
    // neu #13: Sortierung wählbar — Favoriten bleiben immer oben (500er #208)
    const echte = alle.filter((n) => !n.vorlage);
    const rang = (n: WissenNotiz) =>
      sortModus === "titel" ? n.titel.toLowerCase()
      : sortModus === "backlinks" ? String(9999 - backlinks(echte, n.titel).length).padStart(4, "0")
      : (n.geaendert || n.erstellt || "");
    return [...liste].sort((a, b) => {
      const fav = (b.favorit ? 1 : 0) - (a.favorit ? 1 : 0);
      if (fav) return fav;
      const ra = rang(a), rb = rang(b);
      return sortModus === "datum" ? rb.localeCompare(ra) : ra.localeCompare(rb);
    });
  }, [alle, ordnerFilter, tagFilter, suche, sortModus]);

  const aktiv = alle.find((n) => n.id === aktivId) || null;
  const tags = useMemo(() => alleTags(alle.filter((n) => !n.vorlage)).slice(0, 14), [alle]);

  const oeffneWikilink = (titel: string) => {
    const ziel = findeNotiz(alle, titel);
    if (ziel) { setAktivId(ziel.id); setBearbeiten(false); return; }
    const { notiz, mutator } = neueNotiz(titel, "inbox", "");
    update(mutator);
    setAktivId(notiz.id);
    setBearbeiten(true);
    showToast(`🧠 Neue Notiz „${titel}" angelegt.`);
  };

  const neu = () => {
    const { notiz, mutator } = neueNotiz("Neue Notiz", ordnerFilter === "alle" || ordnerFilter === "favoriten" || ordnerFilter === "vorlagen" ? "inbox" : ordnerFilter);
    update(mutator);
    setAktivId(notiz.id);
    setBearbeiten(true);
  };

  const oeffneDaily = () => {
    const { id, mutator } = holeOderErstelleDaily(db);
    if (mutator) update(mutator);
    setAktivId(id); setBearbeiten(false); setAnsicht("liste");
  };

  const oeffneWeekly = () => {
    const { id, mutator } = holeOderErstelleWeekly(db);
    if (mutator) update(mutator);
    setAktivId(id); setBearbeiten(false); setAnsicht("liste");
  };

  // 500er #225: Wochen-Review-Assistent → Antworten hängen an die Weekly-Note
  const [reviewOffen, setReviewOffen] = useState(false);
  const reviewFertig = (markdown: string) => {
    const { id, mutator } = holeOderErstelleWeekly(db);
    if (mutator) update(mutator);
    // aktuellen Inhalt der Weekly holen (frisch aus dem Store) und Abschnitt anhängen
    const weekly = leseRedOs(db).notizen.find((n) => n.id === id);
    const basis = weekly?.inhalt ?? "";
    update(updateNotiz(id, { inhalt: basis.replace(/\s*$/, "") + "\n" + markdown }));
    setReviewOffen(false);
    setAktivId(id); setBearbeiten(false); setAnsicht("liste");
    showToast("🔄 Wochen-Review in die Weekly-Note übernommen.");
  };

  // 500er #203: Verlinkungs-Vorschläge nach Vernetzungsgrad (Backlinks als MemoryRank-Proxy)
  const titelNachRang = useMemo(() => {
    const echte = alle.filter((n) => !n.vorlage);
    return [...echte]
      .map((n) => ({ titel: n.titel, rang: backlinks(echte, n.titel).length }))
      .sort((a, b) => b.rang - a.rang)
      .map((x) => x.titel);
  }, [alle]);

  const railBtn: React.CSSProperties = { display: "flex", alignItems: "center", gap: 7, width: "100%", textAlign: "left", background: "transparent", border: "none", padding: "5px 8px", borderRadius: 7, fontSize: 13 };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#c9a76a" />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <h1 style={{ margin: 0 }}>🧠 Wissen</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={oeffneDaily}>📅 Heute</button>
          <button onClick={oeffneWeekly}>🗓️ Woche</button>
          <button onClick={() => setReviewOffen(true)} title="Wochen-Review: 5 Fragen → Weekly-Note">🔄 Review</button>
          <button
            onClick={() => setAnsicht(ansicht === "denken" ? "liste" : "denken")}
            style={ansicht === "denken" ? { background: "var(--accent-c)", color: "#fff" } : undefined}
          >
            🧠 Denken
          </button>
          <button onClick={() => setAnsicht(ansicht === "graph" ? "liste" : "graph")}>
            {ansicht === "graph" ? "📄 Liste" : "🕸️ Graph"}
          </button>
          <button onClick={() => setAnsicht(ansicht === "tabelle" ? "liste" : "tabelle")}>
            {ansicht === "tabelle" ? "📄 Liste" : "📋 Tabelle"}
          </button>
          <button onClick={() => setAnsicht(ansicht === "kanban" ? "liste" : "kanban")}>
            {ansicht === "kanban" ? "📄 Liste" : "🧮 Kanban"}
          </button>
          {(histZurueck.length > 0 || histVor.length > 0) && (
            <>
              <button data-e2e="sprung-zurueck" aria-label="Vorherige Notiz" title="Zur vorher geöffneten Notiz"
                disabled={!histZurueck.length} onClick={sprungZurueck}>◀</button>
              <button data-e2e="sprung-vor" aria-label="Nächste Notiz" title="Wieder vorwärts"
                disabled={!histVor.length} onClick={sprungVor}>▶</button>
            </>
          )}
          <button data-e2e="zufalls-notiz" aria-label="Zufällige Notiz"
            title="Wiederentdecken: eine zufällige Notiz öffnen"
            onClick={() => {
              const kandidaten = alle.filter((n) => !n.vorlage && n.ordner !== "archive");
              if (!kandidaten.length) { showToast("Noch keine Notizen zum Wiederentdecken."); return; }
              const n = kandidaten[Math.floor(Math.random() * kandidaten.length)];
              setAktivId(n.id); setBearbeiten(false); setAnsicht("liste");
              showToast(`🎲 Wiederentdeckt: „${n.titel}"`);
            }}>🎲</button>
          <button
            onClick={() => {
              const echte = alle.filter((n) => !n.vorlage).length;
              if (!echte) { showToast("Noch keine Notizen zum Exportieren."); return; }
              const { blob, anzahl } = exportiereVault(alle);
              ladeBlobHerunter("RED-OS-Vault.zip", blob);
              showToast(`⬇️ Obsidian-Vault exportiert (${anzahl} Dateien).`);
            }}
            title="Alle Notizen als Obsidian-kompatiblen .md-Vault (.zip) herunterladen"
          >
            ⬇️ Obsidian
          </button>
          <button onClick={neu} style={{ background: "var(--accent-c)", color: "#fff" }}>＋ Notiz</button>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <VaultOrdnerSync notizen={alle} showToast={showToast} />
        <WissenWerkzeuge notizen={alle} update={update} showToast={showToast} />
      </div>

      {isoliert.length > 0 && ansicht === "liste" && (
        <div className="panel" style={{ marginBottom: 12, borderColor: "rgba(251,191,36,.4)" }}>
          <strong>🏝️ {isoliert.length} isolierte Notiz{isoliert.length === 1 ? "" : "en"}</strong>
          <span className="red-muted" style={{ marginLeft: 6, fontSize: 12 }}>(keine Verbindung — im Second Brain verlinken)</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {isoliert.slice(0, 12).map((n) => (
              <button key={n.id} onClick={() => { setAktivId(n.id); setBearbeiten(false); }} style={{ fontSize: 12 }}>
                {n.titel}
              </button>
            ))}
          </div>
        </div>
      )}

      {ansicht === "denken" ? (
        <Denkpartner showToast={showToast} />
      ) : ansicht === "tabelle" ? (
        <WissenTabelle notizen={alle} onOpen={(id) => { setAktivId(id); setBearbeiten(false); setAnsicht("liste"); }} />
      ) : ansicht === "kanban" ? (
        <WissenKanban notizen={alle} update={update} showToast={showToast}
          onOpen={(id) => { setAktivId(id); setBearbeiten(false); setAnsicht("liste"); }} />
      ) : ansicht === "graph" ? (
        <div className="panel">
          <GraphView
            notizen={alle}
            onOpen={(id, titel) => {
              if (id.startsWith("ghost:")) { oeffneWikilink(titel); }
              else { setAktivId(id); setBearbeiten(false); }
              setAnsicht("liste");
            }}
          />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "170px 250px 1fr", gap: 12, alignItems: "start" }} className="wissen-grid">
          {/* Seitenleiste: PARA + Tags */}
          <div className="panel" style={{ padding: 10 }}>
            <button style={{ ...railBtn, fontWeight: ordnerFilter === "alle" ? 650 : 400 }} onClick={() => { setOrdnerFilter("alle"); setTagFilter(null); }}>
              🗂️ Alle <span style={{ marginLeft: "auto", color: "var(--muted-c)", fontSize: 11 }}>{alle.filter((n) => !n.vorlage).length}</span>
            </button>
            {ORDNER.map((o) => (
              <button key={o.id} style={{ ...railBtn, fontWeight: ordnerFilter === o.id ? 650 : 400 }} onClick={() => setOrdnerFilter(o.id)}>
                {o.ico} {o.name}
                <span style={{ marginLeft: "auto", color: "var(--muted-c)", fontSize: 11 }}>{alle.filter((n) => n.ordner === o.id && !n.vorlage).length}</span>
              </button>
            ))}
            <button style={{ ...railBtn, fontWeight: ordnerFilter === "favoriten" ? 650 : 400 }} onClick={() => setOrdnerFilter("favoriten")}>⭐ Favoriten</button>
            <button style={{ ...railBtn, fontWeight: ordnerFilter === "vorlagen" ? 650 : 400 }} onClick={() => setOrdnerFilter("vorlagen")}>📐 Vorlagen</button>
            {tags.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border-c)", marginTop: 8, paddingTop: 8, display: "flex", flexWrap: "wrap", gap: 5, alignItems: "baseline" }} data-e2e="tag-wolke">
                {(() => { const maxA = Math.max(...tags.map((t) => t.anzahl)); return tags.map((t) => (
                  <button
                    key={t.tag}
                    onClick={() => setTagFilter(tagFilter === t.tag ? null : t.tag)}
                    title={`${t.anzahl} Notiz${t.anzahl === 1 ? "" : "en"}`}
                    // neu #18: Schriftgröße nach Häufigkeit (10–15px)
                    style={{ fontSize: 10 + Math.round((t.anzahl / maxA) * 5), padding: "2px 7px", borderRadius: 99, background: tagFilter === t.tag ? "var(--accent-c)" : "var(--panel-2)", color: tagFilter === t.tag ? "#fff" : "var(--muted-c)", border: "none" }}
                  >
                    #{t.tag}
                  </button>
                )); })()}
              </div>
            )}
          </div>

          {/* Notizliste */}
          <div className="panel" style={{ padding: 10, maxHeight: 560, overflowY: "auto" }}>
            {/* 500er #212: Daily-Serie + Mini-Kalender */}
            <DailyStreakKalender notizen={alle} onTag={(t) => { const d = findeNotiz(alle, `Daily ${t}`); if (d) { setAktivId(d.id); setBearbeiten(false); } }} />
            <input placeholder="🔍 Suchen…" aria-label="Notizen durchsuchen" value={suche} onChange={(e) => setSuche(e.target.value)} style={{ width: "100%", marginBottom: 6 }} />
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }} data-e2e="gespeicherte-suchen">
              {gespeicherte.map((s, i) => (
                <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  <button data-e2e="suche-anwenden" style={{ fontSize: 11, padding: "2px 7px" }}
                    title={`Suche anwenden: ${s.label}`}
                    onClick={() => { setSuche(s.suche); setTagFilter(s.tag || null); setOrdnerFilter((s.ordner as typeof ordnerFilter) || "alle"); }}>
                    🔖 {s.label}
                  </button>
                  <button aria-label={`Gespeicherte Suche ${s.label} löschen`} style={{ fontSize: 10, padding: "2px 5px", opacity: 0.6 }}
                    onClick={() => speichereSuchen(gespeicherte.filter((_, j) => j !== i))}>✕</button>
                </span>
              ))}
              {(suche.trim() || tagFilter) && gespeicherte.length < 8 && (
                <button data-e2e="suche-speichern" style={{ fontSize: 11, padding: "2px 7px", opacity: 0.8 }}
                  title="Aktuelle Suche/Filter als Chip merken"
                  onClick={() => {
                    const label = [suche.trim(), tagFilter ? `#${tagFilter}` : ""].filter(Boolean).join(" ").slice(0, 24) || "Suche";
                    if (gespeicherte.some((s) => s.label === label)) return;
                    speichereSuchen([...gespeicherte, { label, suche: suche.trim(), tag: tagFilter || "", ordner: ordnerFilter }]);
                    showToast(`🔖 Suche „${label}" gemerkt.`);
                  }}>💾 merken</button>
              )}
            </div>
            {/* neu #13: Sortierung wählbar */}
            <select value={sortModus} onChange={(e) => setSortModus(e.target.value as typeof sortModus)}
              aria-label="Notizen sortieren" data-e2e="sort-modus"
              style={{ width: "100%", marginBottom: 8, fontSize: 11.5, padding: "3px 6px" }}>
              <option value="datum">🕘 Zuletzt geändert</option>
              <option value="titel">🔤 Titel (A–Z)</option>
              <option value="backlinks">🔗 Meist verlinkt</option>
            </select>
            {/* 500er #224: Auto-MOC direkt am aktiven Tag-Filter (statt nur in 🧰 Werkzeuge) */}
            {tagFilter && (mocKandidaten(alle).some((k) => k.tag === tagFilter)) && (
              <button data-e2e="moc-knopf" style={{ width: "100%", marginBottom: 8, fontSize: 12 }}
                onClick={() => {
                  const { mutator } = baueMoc(alle, tagFilter);
                  update(mutator);
                  showToast(`🗺 MOC zu #${tagFilter} erstellt.`);
                }}>
                🗺 MOC zu #{tagFilter} erstellen
              </button>
            )}
            {notizen.length ? notizen.map((n) => (
              <div
                key={n.id}
                onClick={() => { setAktivId(n.id); setBearbeiten(false); }}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); setAktivId(n.id); setBearbeiten(false); } }}
                aria-label={`Notiz ${n.titel} öffnen`}
                aria-current={aktivId === n.id ? "true" : undefined}
                style={{
                  padding: "8px 9px", borderRadius: 8, cursor: "pointer", marginBottom: 2,
                  background: aktivId === n.id ? "var(--panel-2)" : "transparent",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 550, display: "flex", gap: 6, alignItems: "center" }}>
                  {n.favorit && <span style={{ fontSize: 11 }}>⭐</span>}
                  {n.reaktion && <span style={{ fontSize: 12 }} data-e2e="reaktion-liste">{n.reaktion}</span>}
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.titel}</span>
                  {(() => { const t = notizTyp(n); return t ? <span title={`Notiz-Typ: ${t}`} style={{ marginLeft: "auto", fontSize: 10, opacity: 0.7, whiteSpace: "nowrap" }}>{TYP_LABEL[t]}</span> : null; })()}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted-c)" }}>
                  {fmtDate(n.geaendert.slice(0, 10))}
                  {/* 500er #205: Checkbox-Fortschritt am Listeneintrag */}
                  {(() => {
                    const done = (n.inhalt.match(/^\s*[-*] \[x\]/gim) ?? []).length;
                    const offen = (n.inhalt.match(/^\s*[-*] \[ \]/gm) ?? []).length;
                    const total = done + offen;
                    return total > 0 ? <span style={{ marginLeft: 6, color: done === total ? "#34d399" : "inherit" }} data-e2e="checkbox-stand">☑ {done}/{total}</span> : null;
                  })()}
                </div>
              </div>
            )) : (
              // neu #15: leerer Ordner → klare Aktion statt bloßem „0"
              <div style={{ textAlign: "center", padding: "20px 12px" }} data-e2e="ordner-leer">
                <div style={{ fontSize: 28, opacity: 0.5 }}>🗒️</div>
                <div style={{ color: "var(--muted-c)", fontSize: 12.5, margin: "6px 0 10px" }}>
                  {suche ? `Kein Treffer für „${suche}"` : "Hier ist noch nichts."}
                </div>
                <button onClick={neu} style={{ fontSize: 12.5, background: "var(--accent-c)", color: "#fff" }}>＋ Notiz anlegen</button>
              </div>
            )}
          </div>

          {/* Editor / Vorschau */}
          <div className="panel" style={{ minHeight: 400 }}>
            {aktiv ? (
              <NotizEditor
                notiz={aktiv}
                alle={alle}
                onNavigate={onNavigate}
                bearbeiten={bearbeiten}
                setBearbeiten={setBearbeiten}
                onWikilink={oeffneWikilink}
                onUpdate={(patch) => update(updateNotiz(aktiv.id, patch))}
                onArchiv={() => {
                  if (aktiv.ordner === "archive") {
                    if (!window.confirm(`„${aktiv.titel}" ENDGÜLTIG löschen?`)) return;
                    // 500er #220: vor dem Entfernen 30 Tage in den Papierkorb
                    inPapierkorb("notiz", aktiv.titel, aktiv);
                    update(loescheNotizEndgueltig(aktiv.id));
                    setAktivId(null);
                    showToast("🗑️ Gelöscht — 30 Tage im Papierkorb (Einstellungen) wiederherstellbar.");
                  } else {
                    update(archiviereNotiz(aktiv.id));
                    showToast("🗄️ Ins Archiv verschoben.");
                  }
                }}
                onOpen={(id) => { setAktivId(id); setBearbeiten(false); }}
                onAusVorlage={() => {
                  // 500er #215: {{datum}}/{{woche}}/{{zeit}} beim Erstellen füllen
                  const { notiz, mutator } = neueNotiz("Neue Notiz", "inbox", fuelleVorlagenVariablen(aktiv.inhalt));
                  update(mutator);
                  setAktivId(notiz.id);
                  setBearbeiten(true);
                  showToast("📐 Neue Notiz aus Vorlage erstellt.");
                }}
                onDuplizieren={() => {
                  const { notiz, mutator } = neueNotiz(`${aktiv.titel} (Kopie)`, aktiv.ordner, aktiv.inhalt);
                  update(mutator);
                  setAktivId(notiz.id);
                  setBearbeiten(true);
                  showToast(`📑 „${aktiv.titel}" dupliziert.`);
                }}
                showToast={showToast}
                onTag={(t) => { setTagFilter(t); setAktivId(null); }}
                titelVorschlaege={titelNachRang}
                onMerge={(quelleId) => {
                  const quelle = alle.find((n) => n.id === quelleId);
                  update(verschmelzeNotizen(aktiv.id, quelleId));
                  showToast(`🔗 „${quelle?.titel ?? "Notiz"}" zusammengeführt (Quelle im Archiv).`);
                }}
                onDailySprung={(d) => {
                  const { id, mutator } = holeOderErstelleDailyFuer(db, d);
                  if (mutator) update(mutator);
                  setAktivId(id); setBearbeiten(false);
                }}
              />
            ) : (
              <div style={{ color: "var(--muted-c)", fontSize: 13, padding: 24, textAlign: "center" }}>
                Wähle eine Notiz — oder starte mit <b>📅 Heute</b> (Daily Note).<br />
                Verlinke Wissen mit <code>[[Titel]]</code>, markiere mit <code>#tags</code>.
                {/* 500er #201: Vorlagen-Galerie sichtbar statt versteckt im Sidebar-Filter */}
                <VorlagenGalerie
                  vorlagen={alle.filter((n) => n.vorlage)}
                  onWaehle={(v) => {
                    const { notiz, mutator } = neueNotiz(v.titel.replace(/^Vorlage:\s*/i, ""), "inbox", fuelleVorlagenVariablen(v.inhalt));
                    update(mutator);
                    setAktivId(notiz.id);
                    setBearbeiten(true);
                    showToast(`📐 Neue Notiz aus „${v.titel}" erstellt.`);
                  }}
                />
                {/* 500er #202: zuletzt bearbeitete Notizen als Schnelleinstieg */}
                {(() => {
                  const zuletzt = alle.filter((n) => !n.vorlage)
                    .sort((a, b) => (b.geaendert || "").localeCompare(a.geaendert || "")).slice(0, 3);
                  return zuletzt.length > 0 ? (
                    <div style={{ marginTop: 16 }} data-e2e="zuletzt-notizen">
                      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>🕘 Zuletzt bearbeitet</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                        {zuletzt.map((n) => (
                          <button key={n.id} onClick={() => { setAktivId(n.id); setBearbeiten(false); }} style={{ fontSize: 12 }}>
                            {n.titel}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {reviewOffen && <WochenReview onFertig={reviewFertig} onSchliessen={() => setReviewOffen(false)} />}
    </div>
  );
}

function NotizEditor({ onNavigate,
  notiz, alle, bearbeiten, setBearbeiten, onWikilink, onUpdate, onArchiv, onOpen, onAusVorlage, onDuplizieren, showToast, onTag, titelVorschlaege, onMerge, onDailySprung,
}: {
  notiz: WissenNotiz;
  alle: WissenNotiz[];
  bearbeiten: boolean;
  setBearbeiten: (b: boolean) => void;
  onWikilink: (titel: string) => void;
  onUpdate: (patch: Partial<Pick<WissenNotiz, "titel" | "inhalt" | "ordner" | "favorit" | "reaktion">>) => void;
  onArchiv: () => void;
  onOpen: (id: string) => void;
  onAusVorlage: () => void;
  onDuplizieren: () => void;
  showToast: (m: string) => void;
  onNavigate?: (tab: TabId) => void;
  onTag?: (tag: string) => void;
  titelVorschlaege: string[];
  onMerge: (quelleId: string) => void;
  onDailySprung: (d: Date) => void;
}) {
  const dailyMatch = notiz.titel.match(/^Daily (\d{4})-(\d{2})-(\d{2})$/);
  const rueckLinks = backlinks(alle, notiz.titel).filter((n) => n.id !== notiz.id);
  const [, updateDb] = useDB();
  // ⌨️ Entprellter Inhalt: pro Tastendruck die GANZE DB zu serialisieren (update →
  // save → JSON.stringify + localStorage) macht Tippen bei großen Beständen zäh.
  // Der Text lebt deshalb kurz lokal und wird 800 ms nach dem letzten Tastendruck
  // (bzw. bei Notiz-Wechsel/Unmount, via Effect-Cleanup) committed.
  const [entwurfInhalt, setEntwurfInhalt] = useState<string | null>(null);
  const commitRef = useRef<{ t: ReturnType<typeof setTimeout> | null; flush: (() => void) | null }>({ t: null, flush: null });
  const planeInhaltCommit = (v: string) => {
    setEntwurfInhalt(v);
    const c = commitRef.current;
    if (c.t) clearTimeout(c.t);
    c.flush = () => { c.flush = null; onUpdate({ inhalt: v }); setEntwurfInhalt(null); };
    c.t = setTimeout(() => { c.t = null; c.flush?.(); }, 800);
  };
  useEffect(() => () => {
    // Cleanup läuft bei Notiz-Wechsel/Unmount mit dem ALTEN flush-Closure —
    // der offene Entwurf landet garantiert noch in der richtigen Notiz.
    const c = commitRef.current;
    if (c.t) { clearTimeout(c.t); c.t = null; }
    c.flush?.();
  }, [notiz.id]);
  // 500er #221: Vollbild-Lesemodus
  const [lesemodus, setLesemodus] = useState(false);

  // 500er #214: offene "- [ ]"-Zeilen als Aufgaben in den Fokus übernehmen
  const offeneAufgaben = (notiz.inhalt.match(/^\s*[-*] \[ \]\s*(.+)$/gm) ?? [])
    .map((z) => z.replace(/^\s*[-*] \[ \]\s*/, "").trim()).filter(Boolean);
  const extrahiereAufgaben = () => {
    if (!offeneAufgaben.length) return;
    updateDb((d) => { for (const t of offeneAufgaben) addTodo(t.slice(0, 200), "mittel")(d); });
    showToast(`✅ ${offeneAufgaben.length} Aufgabe${offeneAufgaben.length === 1 ? "" : "n"} übernommen (Notiz bleibt unverändert).`);
  };

  // 500er #216: Inhaltsverzeichnis aus ##/### — Klick scrollt zur Überschrift
  const ueberschriften = (notiz.inhalt.match(/^#{2,4}\s+(.+)$/gm) ?? [])
    .map((z) => ({ tiefe: (z.match(/^#+/) ?? ["##"])[0].length, text: z.replace(/^#+\s+/, "").trim() }));
  const springeZu = (text: string) => {
    for (const el of document.querySelectorAll("h2, h3, h4")) {
      if (el.textContent?.trim() === text) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    }
  };

  const einordnen = () => {
    const v = paraVorschlag(alle, notiz.id);
    const name = ORDNER.find((o) => o.id === v.ziel)?.name || v.ziel;
    onUpdate({ ordner: v.ziel });
    showToast(`📥→${name}: ${v.grund}`);
  };

  return (
    <div>
      {/* neu #17: Daily-Sprungpfeile (◀ Gestern / Morgen ▶) */}
      {dailyMatch && !bearbeiten && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }} data-e2e="daily-sprung">
          <button aria-label="Vorheriger Tag" title="◀ Vortag"
            onClick={() => { const d = new Date(dailyMatch[0].slice(6) + "T12:00:00"); d.setDate(d.getDate() - 1); onDailySprung(d); }}>◀</button>
          <span style={{ fontSize: 12, opacity: 0.6 }}>Tages-Notiz blättern</span>
          <button aria-label="Nächster Tag" title="Folgetag ▶"
            onClick={() => { const d = new Date(dailyMatch[0].slice(6) + "T12:00:00"); d.setDate(d.getDate() + 1); onDailySprung(d); }}>▶</button>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
        {bearbeiten ? (
          <input
            value={notiz.titel}
            onChange={(e) => onUpdate({ titel: e.target.value })}
            aria-label="Titel"
            placeholder="Titel"
            style={{ flex: 1, minWidth: 160, fontWeight: 650, fontSize: 16 }}
          />
        ) : (
          <h2 style={{ margin: 0, flex: 1, minWidth: 160 }}>
            {notiz.titel}
            {/* 500er #213: Backlinks-Zähler direkt am Titel */}
            {rueckLinks.length > 0 && (
              <span title={`${rueckLinks.length} Notizen verweisen hierauf`}
                style={{ fontSize: 12, fontWeight: 600, opacity: 0.55, marginLeft: 8 }}>🔗 {rueckLinks.length}</span>
            )}
          </h2>
        )}
        <button onClick={() => onUpdate({ favorit: !notiz.favorit })} aria-label="Favorit" title="Favorit">{notiz.favorit ? "⭐" : "☆"}</button>
        {!notiz.vorlage && (
          <span data-e2e="reaktions-leiste" style={{ display: "inline-flex", gap: 2, alignItems: "center" }}>
            {["👍", "❤️", "💡", "🔥", "🤔"].map((e) => (
              <button key={e} aria-label={`Reaktion ${e}`} aria-pressed={notiz.reaktion === e}
                data-e2e={`reaktion-${e}`}
                title={notiz.reaktion === e ? "Reaktion entfernen" : `Mit ${e} reagieren`}
                onClick={() => onUpdate({ reaktion: notiz.reaktion === e ? undefined : e })}
                style={{ padding: "2px 7px", fontSize: 13, opacity: notiz.reaktion === e ? 1 : 0.4,
                  outline: notiz.reaktion === e ? "1.5px solid var(--accent-c)" : "none" }}>{e}</button>
            ))}
          </span>
        )}
        <select value={notiz.ordner} onChange={(e) => onUpdate({ ordner: e.target.value as WissenOrdner })} style={{ width: "auto" }} aria-label="Ordner">
          {ORDNER.map((o) => <option key={o.id} value={o.id}>{o.ico} {o.name}</option>)}
        </select>
        {notiz.ordner === "inbox" && !notiz.vorlage && (
          <button onClick={einordnen} title="PARA-Vorschlag: passenden Ordner wählen">📥 Einordnen</button>
        )}
        {notiz.vorlage && (
          <button onClick={onAusVorlage} style={{ background: "var(--accent-c)", color: "#fff" }}>
            📐 Neue Notiz aus Vorlage
          </button>
        )}
        {!bearbeiten && (
          <button onClick={() => setLesemodus(true)} aria-label="Lesemodus" title="Lesemodus: nur der Inhalt, sauber gesetzt (Esc schließt)">📖</button>
        )}
        {/* 500er #219: einzelne Notiz als .md herunterladen */}
        <button onClick={() => { exportiereNotizMd(notiz); showToast("⬇️ Notiz als .md exportiert."); }}
          aria-label="Als Markdown exportieren" title="Diese Notiz als .md-Datei herunterladen" data-e2e="notiz-md-export">⬇️ .md</button>
        {!notiz.vorlage && (
          <button data-e2e="notiz-teilen" aria-label="Notiz teilen" title="Notiz teilen (am Handy übers System-Menü, sonst als .md)"
            onClick={async () => {
              const nav = navigator as Navigator & { share?: (d: { title: string; text: string }) => Promise<void> };
              if (nav.share) {
                try { await nav.share({ title: notiz.titel, text: `${notiz.titel}\n\n${entwurfInhalt ?? notiz.inhalt}` }); return; }
                catch { return; }
              }
              exportiereNotizMd({ ...notiz, inhalt: entwurfInhalt ?? notiz.inhalt });
              showToast("⬇️ Teilen nicht verfügbar — Notiz als .md exportiert.");
            }}>📤</button>
        )}
        <button onClick={() => setBearbeiten(!bearbeiten)} style={bearbeiten ? { background: "var(--accent-c)", color: "#fff" } : undefined}>
          {bearbeiten ? "✓ Fertig" : "✏️ Bearbeiten"}
        </button>
        {!notiz.vorlage && (
          <button onClick={onDuplizieren} aria-label="Notiz duplizieren" data-e2e="notiz-duplizieren"
            title="Kopie dieser Notiz anlegen">📑</button>
        )}
        <button onClick={onArchiv} aria-label="Löschen" title="Löschen">{notiz.ordner === "archive" ? "🗑️" : "🗄️"}</button>
      </div>

      {lesemodus && <LeseModus notiz={notiz} onClose={() => setLesemodus(false)} onWikilink={onWikilink} />}

      {/* 500er #222: Duplikat-Warnung bei gleichem Titel */}
      {bearbeiten && alle.some((n) => n.id !== notiz.id && !n.vorlage && n.titel.trim().toLowerCase() === notiz.titel.trim().toLowerCase()) && (
        <div style={{ fontSize: 12, color: "#fbbf24", marginBottom: 6 }} data-e2e="titel-duplikat">
          ⚠️ Es gibt schon eine Notiz mit diesem Titel — Wikilinks treffen dann die falsche.
        </div>
      )}
      {bearbeiten ? (
        <>
          <EditorToolbar notiz={notiz} alle={alle} onUpdate={onUpdate} showToast={showToast} />
          {/* 500er #217: Suchen & Ersetzen in dieser Notiz */}
          <SuchenErsetzen inhalt={notiz.inhalt} onErsetze={(neu) => onUpdate({ inhalt: neu })} showToast={showToast} />
          {/* 500er #206: Notiz-Zusammenführen */}
          <NotizMerge aktuell={notiz} alle={alle} onMerge={onMerge} />
          {notiz.vorlage && (
            <div style={{ fontSize: 11, color: "var(--muted-c)", marginBottom: 6 }}>
              💡 Variablen: <code>{"{{datum}}"}</code> <code>{"{{datumLang}}"}</code> <code>{"{{woche}}"}</code> <code>{"{{zeit}}"}</code> — werden beim Erstellen aus der Vorlage gefüllt.
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
            <MicButton
              titel="Diktieren"
              onFertig={(t) => { if (t) onUpdate({ inhalt: (notiz.inhalt ? notiz.inhalt.replace(/\s*$/, "") + "\n" : "") + t }); }}
            />
          </div>
          {/* 500er #203: Textarea mit [[Wikilink]]-Autocomplete (nach Vernetzungsrang) */}
          <NotizTextarea
            value={entwurfInhalt ?? notiz.inhalt}
            onChange={planeInhaltCommit}
            titelVorschlaege={titelVorschlaege.filter((t) => t !== notiz.titel)}
            placeholder={"Markdown… \n[[Wikilink]] verbindet Notizen, #tag markiert Themen, - [ ] ist eine Aufgabe."}
            style={{ width: "100%", minHeight: 340, resize: "vertical", fontFamily: "ui-monospace, monospace", fontSize: 13, lineHeight: 1.6 }}
          />
          {/* neu #9: Live-Wortzähler im Bearbeiten-Modus */}
          {(() => {
            const live = entwurfInhalt ?? notiz.inhalt;
            const worte = (live.match(/\S+/g) ?? []).length;
            const zeichen = live.length;
            return (
              <div data-e2e="live-zaehler" style={{ fontSize: 11, color: "var(--muted-c)", textAlign: "right", marginTop: 4 }}>
                {worte} Wörter · {zeichen} Zeichen · Tab rückt ein · ⌨️ [[ + ` paaren automatisch
              </div>
            );
          })()}
        </>
      ) : (
        <>
          {/* 500er #216: Inhaltsverzeichnis ab 3 Überschriften */}
          {ueberschriften.length >= 3 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10, fontSize: 12 }} data-e2e="notiz-toc">
              <span style={{ opacity: 0.55 }}>Inhalt:</span>
              {ueberschriften.map((u, i) => (
                <button key={i} onClick={() => springeZu(u.text)}
                  style={{ background: "var(--panel-2)", border: "none", borderRadius: 99, padding: "2px 9px", fontSize: 11.5, cursor: "pointer", opacity: u.tiefe > 2 ? 0.7 : 1 }}>
                  {u.text}
                </button>
              ))}
            </div>
          )}
          {/* 500er #214: Aufgaben aus der Notiz in den Fokus übernehmen */}
          {!notiz.vorlage && offeneAufgaben.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <button onClick={extrahiereAufgaben} data-e2e="aufgaben-extrahieren" style={{ fontSize: 12.5 }}>
                ✅ {offeneAufgaben.length} offene Aufgabe{offeneAufgaben.length === 1 ? "" : "n"} → Fokus übernehmen
              </button>
            </div>
          )}
          <Markdown
            text={notiz.inhalt || "*Leer — klicke ✏️ Bearbeiten.*"}
            onWikilink={onWikilink}
            onToggleCheckbox={(zeile, neu) => onUpdate({ inhalt: toggleCheckboxInText(notiz.inhalt, zeile, neu) })}
          />
        </>
      )}

      <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 12 }}>
        Erstellt {fmtDate(notiz.erstellt.slice(0, 10))} · Geändert {fmtDate(notiz.geaendert.slice(0, 10))}
        {/* 500er #204: Wortanzahl + Lesezeit */}
        {(() => {
          const worte = (notiz.inhalt.match(/\S+/g) ?? []).length;
          return worte > 0 ? <> · {worte} Wörter · ~{Math.max(1, Math.ceil(worte / 200))} min</> : null;
        })()}
        {/* 500er #207: Tag-Klick filtert die Liste */}
        {parseTags(notiz.inhalt).length > 0 && (
          <> · {parseTags(notiz.inhalt).map((t) => (
            <button key={t} onClick={() => onTag?.(t)} data-e2e="tag-chip"
              style={{ background: "none", border: "none", color: "inherit", cursor: onTag ? "pointer" : "default", padding: "0 2px", fontSize: 11, textDecoration: "underline dotted" }}>
              #{t}
            </button>
          ))}</>
        )}
      </div>

      {rueckLinks.length > 0 && (
        <div style={{ borderTop: "1px solid var(--border-c)", marginTop: 14, paddingTop: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
            🔗 Verweise auf diese Notiz ({rueckLinks.length})
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {rueckLinks.map((n) => (
              <button key={n.id} onClick={() => onOpen(n.id)} style={{ fontSize: 12 }}>{n.titel}</button>
            ))}
          </div>
        </div>
      )}

      {!notiz.vorlage && <VerwandtPanel notizId={notiz.id} onNavigate={onNavigate} />}
    </div>
  );
}

/* ============================================================
 * 🧩 Editor-Toolbar (30er 21+22): Slash-Befehle (Schnell-Einfügen) +
 * Verlinkungsvorschläge (Denkpartner: erkennt Notiz-Titel im Text und
 * bietet an, sie als [[Wikilink]] zu verlinken).
 * ============================================================ */
function EditorToolbar({ notiz, alle, onUpdate, showToast }: {
  notiz: WissenNotiz;
  alle: WissenNotiz[];
  onUpdate: (patch: Partial<Pick<WissenNotiz, "titel" | "inhalt" | "ordner" | "favorit" | "reaktion">>) => void;
  showToast: (m: string) => void;
}) {
  const heute = new Date().toISOString().slice(0, 10);
  const anhaengen = (snippet: string, cursorHinweis?: string) => {
    const basis = notiz.inhalt ? notiz.inhalt.replace(/\s*$/, "") + "\n" : "";
    onUpdate({ inhalt: basis + snippet });
    if (cursorHinweis) showToast(cursorHinweis);
  };

  const befehle: { label: string; snippet: string; hinweis?: string }[] = [
    { label: "H2", snippet: "## Überschrift" },
    { label: "Liste", snippet: "- " },
    { label: "Aufgabe", snippet: "- [ ] " },
    { label: "[[Link]]", snippet: "[[]]" },
    { label: "#tag", snippet: "#" },
    { label: "Zitat", snippet: "> " },
    { label: "Code", snippet: "```\n\n```" },
    { label: "Trennlinie", snippet: "---" },
    { label: "Datum", snippet: heute },
    { label: "Begriff:", snippet: "- Begriff: Erklärung" },
    // 500er #209/#210: Tabellen light + Bild per URL
    { label: "Tabelle", snippet: "| Spalte 1 | Spalte 2 |\n| --- | --- |\n| Wert | Wert |" },
    { label: "Bild-URL", snippet: "![Beschreibung](https://…)", hinweis: "🖼️ Nur der Link wird gespeichert — das Bild lädt beim Lesen vom fremden Server." },
  ];

  // 500er #217: Suchen & Ersetzen innerhalb dieser Notiz (wörtlich, ohne Regex)
  const [seSuchen, setSeSuchen] = useState("");
  const [seErsetzen, setSeErsetzen] = useState("");
  const seTreffer = seSuchen ? notiz.inhalt.split(seSuchen).length - 1 : 0;
  const ersetzeAlle = () => {
    if (!seSuchen || !seTreffer) return;
    onUpdate({ inhalt: notiz.inhalt.split(seSuchen).join(seErsetzen) });
    showToast(`↔ ${seTreffer}× „${seSuchen}" ersetzt.`);
    setSeSuchen("");
    setSeErsetzen("");
  };

  // Verlinkungsvorschläge: andere Notiz-Titel, die im Text vorkommen, aber
  // noch nicht als [[…]] verlinkt sind.
  const inhaltLower = notiz.inhalt.toLowerCase();
  const vorschlaege = alle
    .filter((n) => n.id !== notiz.id && !n.vorlage && n.titel.trim().length >= 3)
    .map((n) => n.titel.trim())
    .filter((t) => inhaltLower.includes(t.toLowerCase()) && !inhaltLower.includes(`[[${t.toLowerCase()}`))
    .filter((t, i, arr) => arr.indexOf(t) === i)
    .slice(0, 6);

  const verlinke = (titel: string) => {
    const re = new RegExp(`(?<!\\[\\[)${titel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
    onUpdate({ inhalt: notiz.inhalt.replace(re, `[[${titel}]]`) });
    showToast(`🔗 „${titel}" verlinkt`);
  };

  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 11, opacity: 0.55 }}>Einfügen:</span>
        {befehle.map((b) => (
          <button key={b.label} type="button" onClick={() => anhaengen(b.snippet, b.hinweis)}
            style={{ fontSize: 11.5, padding: "3px 8px", borderRadius: 8 }}>{b.label}</button>
        ))}
      </div>
      {vorschlaege.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
          <span style={{ fontSize: 11, opacity: 0.55 }}>🔗 Verlinken?</span>
          {vorschlaege.map((t) => (
            <button key={t} type="button" className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => verlinke(t)}>{t}</button>
          ))}
        </div>
      )}
      {/* 500er #217: Suchen & Ersetzen in dieser Notiz */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 6 }} data-e2e="suchen-ersetzen">
        <span style={{ fontSize: 11, opacity: 0.55 }}>↔</span>
        <input placeholder="Suchen…" value={seSuchen} onChange={(e) => setSeSuchen(e.target.value)}
          aria-label="In der Notiz suchen" style={{ fontSize: 12, width: 130 }} data-e2e="se-suchen" />
        <input placeholder="Ersetzen durch…" value={seErsetzen} onChange={(e) => setSeErsetzen(e.target.value)}
          aria-label="Ersetzen durch" style={{ fontSize: 12, width: 130 }} data-e2e="se-ersetzen" />
        <button type="button" onClick={ersetzeAlle} disabled={!seTreffer}
          style={{ fontSize: 11.5, padding: "3px 8px" }} data-e2e="se-los">
          Ersetzen{seSuchen ? ` (${seTreffer})` : ""}
        </button>
      </div>
    </div>
  );
}
