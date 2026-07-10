import { useMemo, useState } from "react";
import { useDB } from "../hooks/useDB";
import type { TabId } from "./redOsSpaces";
import { baueRoute } from "../apps/home/lifegps/services/LifeGpsService";
import { anstehendePruefungen } from "../apps/learning/lernen/services/LernenService";
import { fsrsFaellige } from "../apps/learning/recall/services/FsrsService";
import { leseRedOs } from "../apps/brain/wissen/services/WissenService";
import { iso } from "../utils/date";

/* ============================================================
 * 👉 Dashboard-Widget „Heute wichtig" (100er-Liste #1/#21–26/#100).
 * EINE zentrale Antwort — reine Komposition vorhandener Services
 * (Life GPS, Prüfungen, FSRS, Todos, Termine, Budgets). Kein Speicher.
 * ============================================================ */

/* 📌 „Fokus des Tages" (500er #4): EINE manuell gepinnte Aufgabe, pro Tag,
 * lokal (gleiches Muster wie redOs.tagesZiele — kein DB-Schema nötig). */
const FOKUS_KEY = "redOs.fokusTag";

function leseFokus(datum: string): string {
  try {
    const p = JSON.parse(localStorage.getItem(FOKUS_KEY) || "null");
    if (p && p.datum === datum && typeof p.text === "string") return p.text;
  } catch { /* defekter Eintrag → leer */ }
  return "";
}

export function HeuteWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());
  const [fokus, setFokus] = useState(() => leseFokus(heute));
  const [entwurf, setEntwurf] = useState("");

  const pinneFokus = (text: string) => {
    const sauber = text.trim();
    setFokus(sauber);
    setEntwurf("");
    localStorage.setItem(FOKUS_KEY, JSON.stringify({ datum: heute, text: sauber }));
  };

  const daten = useMemo(() => {
    const route = baueRoute(db);
    const top = route.etappen[0] ?? null;
    const todos = (db.todos || []).filter((t) => !t.done);
    const termine = db.kalender.filter((k) => k.date === heute);
    const faellig = fsrsFaellige(db.flashcards).length;
    const pruefung = anstehendePruefungen(db)[0] ?? null;
    // Budget: Monatsausgaben je Kategorie vs. redOs.budgets
    const budgets = leseRedOs(db).budgets ?? {};
    const monat = heute.slice(0, 7);
    const ausgaben = new Map<string, number>();
    for (const e of db.finanzen.eintraege) {
      if (e.typ === "aus" && e.date.startsWith(monat)) ausgaben.set(e.kat, (ausgaben.get(e.kat) ?? 0) + e.betrag);
    }
    const budgetWarnung = Object.entries(budgets)
      .map(([kat, limit]) => ({ kat, limit, ist: ausgaben.get(kat) ?? 0 }))
      .filter((b) => b.limit > 0 && b.ist > b.limit)[0] ?? null;
    // 🌙 500er #19: „Heute gelernt/geschafft" — rein abgeleitet, nur abends gezeigt.
    const lexisHeute = Object.values(leseRedOs(db).lexis?.sprachen ?? {})
      .reduce((summe, sp) => summe + (sp?.lernVerlauf?.[heute] ?? 0), 0);
    const gewohnheitenHeute = (db.gewohnheiten || []).filter((g) => (g.checks || []).includes(heute)).length;
    return { top, todos, termine, faellig, pruefung, budgetWarnung, lexisHeute, gewohnheitenHeute };
  }, [db, heute]);

  const abend = new Date().getHours() >= 18;

  const Zeile = ({ icon, text, detail, tab, warn }: { icon: string; text: string; detail?: string; tab: TabId; warn?: boolean }) => (
    <button onClick={() => onNavigate(tab)} className="wow-row" aria-label={text}
      style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "left", padding: "7px 10px", borderRadius: 10, cursor: "pointer", background: warn ? "rgba(248,113,113,0.10)" : "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <span>{icon}</span>
      <span style={{ flex: 1, fontSize: 13 }}>{text}</span>
      {detail && <span style={{ fontSize: 11.5, opacity: 0.6 }}>{detail}</span>}
    </button>
  );

  return (
    <div>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>👉 Heute wichtig</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {fokus ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 10, background: "rgba(251,191,36,0.10)", border: "1px solid rgba(251,191,36,0.35)" }}>
            <span>📌</span>
            <strong style={{ flex: 1, fontSize: 14 }}>{fokus}</strong>
            <button
              aria-label={`Fokus des Tages entfernen: ${fokus}`}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.6 }}
              onClick={() => pinneFokus("")}
            >
              ×
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <input
              value={entwurf}
              onChange={(e) => setEntwurf(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && entwurf.trim() && pinneFokus(entwurf)}
              placeholder="📌 Fokus des Tages pinnen…"
              aria-label="Fokus des Tages"
              style={{ flex: 1, fontSize: 13 }}
            />
            <button className="wow-chip" onClick={() => entwurf.trim() && pinneFokus(entwurf)}>📌</button>
          </div>
        )}
        {daten.top ? (
          <Zeile icon="🧭" text={`Was jetzt? ${daten.top.icon} ${daten.top.titel}`} detail={daten.top.naechsterSchritt} tab={daten.top.sprungTab} warn={daten.top.ampel === "rot"} />
        ) : (
          <Zeile icon="🟢" text="Freie Fahrt — keine dringende Etappe." tab="lifegps" />
        )}
        {daten.pruefung && <Zeile icon="📝" text={`Prüfung: ${daten.pruefung.titel}`} detail={daten.pruefung.date} tab="lernen" />}
        {daten.faellig > 0 && <Zeile icon="🃏" text={`${daten.faellig} Karten fällig`} detail="Recall" tab="recall" />}
        {daten.termine.length > 0 && <Zeile icon="📅" text={`${daten.termine.length} Termin(e) heute`} detail={daten.termine[0].title?.slice(0, 30)} tab="kalender" />}
        {daten.todos.length > 0 && <Zeile icon="✅" text={`${daten.todos.length} offene Aufgabe(n)`} detail={daten.todos[0].text.slice(0, 30)} tab="fokus" />}
        {daten.budgetWarnung && <Zeile icon="💸" warn text={`Budget „${daten.budgetWarnung.kat}" überschritten`} detail={`${daten.budgetWarnung.ist.toFixed(0)}/${daten.budgetWarnung.limit} CHF`} tab="budget" />}
        {abend && (daten.lexisHeute > 0 || daten.gewohnheitenHeute > 0) && (
          <div data-e2e="heute-gelernt" style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.3)", fontSize: 12.5 }}>
            🌙 Heute geschafft: {daten.lexisHeute > 0 ? `${daten.lexisHeute} Lexis-Antwort(en)` : ""}
            {daten.lexisHeute > 0 && daten.gewohnheitenHeute > 0 ? " · " : ""}
            {daten.gewohnheitenHeute > 0 ? `${daten.gewohnheitenHeute} Gewohnheit(en) ✅` : ""}
          </div>
        )}
      </div>
    </div>
  );
}
