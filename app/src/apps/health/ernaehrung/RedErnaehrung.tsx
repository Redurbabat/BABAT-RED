import { useEffect, useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { PLAN_META, REZEPTE, MEAL_PREP, QUELLEN, EINKAUF_A, EINKAUF_B, type Mahlzeit, type EinkaufPos } from "./data/ernaehrungsplan";
import {
  heute, tagFuer, zyklusTag, imPlan, wocheAb, alleTageBisEnde, tageBisEnde,
  einkaufFuer, istWocheA, hauptmahlzeiten, dfmt, leseHaken, setzeHaken, zuruecksetzenHaken,
} from "./services/ErnaehrungService";
import {
  mahlzeitenInKalender, neueKalenderTage, einkaufAufListe, neueEinkauf, geaenderteEinkauf, rezepteUebernehmen, neueRezepte,
} from "./services/ErnaehrungBridge";
import {
  ernaehrungAnsichtAusPfad,
  type ErnaehrungAnsicht,
} from "./services/ErnaehrungNavigation";
import {
  RED_ROUTE_CHANGE_EVENT,
  parseRedRoute,
  routeForTab,
  routeHash,
  writeRoute,
} from "../../../app/redOsRouter";

const AKZENT = "#dd7f6e";
const POS_ICON: Record<string, string> = { "Frühstück": "🥣", "Lunch": "🍚", "Dinner": "🍽", "Snack": "🍫", "Makro-Finisher": "🎯" };
const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

export function RedErnaehrung({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const [ansicht, setAnsicht] = useState<ErnaehrungAnsicht>(() => {
    const route = parseRedRoute();
    return route?.tab === "ernaehrung"
      ? ernaehrungAnsichtAusPfad(route.path).ansicht
      : "heute";
  });

  useEffect(() => {
    const synchronisiere = () => {
      const route = parseRedRoute();
      if (route?.tab !== "ernaehrung") return;
      const aufloesung = ernaehrungAnsichtAusPfad(route.path);
      setAnsicht(aufloesung.ansicht);
      const canonical = routeForTab("ernaehrung", [aufloesung.ansicht]);
      if (!aufloesung.kanonisch || routeHash(route) !== routeHash(canonical)) {
        writeRoute(canonical, true);
      }
    };
    window.addEventListener("hashchange", synchronisiere);
    window.addEventListener("popstate", synchronisiere);
    window.addEventListener(RED_ROUTE_CHANGE_EVENT, synchronisiere);
    synchronisiere();
    return () => {
      window.removeEventListener("hashchange", synchronisiere);
      window.removeEventListener("popstate", synchronisiere);
      window.removeEventListener(RED_ROUTE_CHANGE_EVENT, synchronisiere);
    };
  }, []);

  const waehleAnsicht = (naechste: ErnaehrungAnsicht) => {
    setAnsicht(naechste);
    writeRoute(routeForTab("ernaehrung", [naechste]));
  };

  const heuteDatum = heute();
  const inPlan = imPlan(heuteDatum);
  const tag = useMemo(() => tagFuer(heuteDatum), [heuteDatum]);
  const woche = useMemo(() => wocheAb(heuteDatum), [heuteDatum]);
  const alle = useMemo(() => alleTageBisEnde(heuteDatum), [heuteDatum]);
  const rest = tageBisEnde(heuteDatum);

  const [einkWoche, setEinkWoche] = useState<"A" | "B">(istWocheA(zyklusTag(heuteDatum)) ? "A" : "B");
  const [haken, setHaken] = useState(() => leseHaken());
  const toggleHaken = (name: string) => { const an = !haken[name]; setHaken(setzeHaken(name, an)); };

  const z = PLAN_META.ziele;

  // ---- Übernahme-Aktionen ----
  const kalenderUebernehmen = (tage: typeof woche, label: string) => {
    const neu = neueKalenderTage(db, tage).length;
    update(mahlzeitenInKalender(tage));
    showToast(neu > 0 ? `${neu} ${label} in den Kalender eingetragen 📅` : "Diese Tage stehen schon im Kalender ✔");
  };
  const einkaufUebernehmen = (pos: EinkaufPos[]) => {
    const neu = neueEinkauf(db, pos).length;
    const akt = geaenderteEinkauf(db, pos).length;
    update(einkaufAufListe(pos));
    const teile: string[] = [];
    if (neu > 0) teile.push(`${neu} neu`);
    if (akt > 0) teile.push(`${akt} Menge aktualisiert`);
    showToast(teile.length ? `Einkaufsliste 🛒 — ${teile.join(", ")}` : "Alle Zutaten stehen schon auf der Liste ✔");
  };
  const rezepteImport = () => {
    const neu = neueRezepte(db, REZEPTE).length;
    update(rezepteUebernehmen(REZEPTE));
    showToast(neu > 0 ? `${neu} Rezepte in RED Rezepte übernommen 🍳` : "Alle Rezepte sind schon in RED Rezepte ✔");
  };

  const chip = (aktiv: boolean): React.CSSProperties => ({ fontSize: 12.5, fontWeight: aktiv ? 800 : 500, padding: "5px 12px", borderRadius: 20, opacity: aktiv ? 1 : 0.75, outline: aktiv ? `1px solid ${AKZENT}` : "none", background: aktiv ? "rgba(221,127,110,0.14)" : "transparent" });

  const MakroBalken = ({ label, wert, ziel, einheit }: { label: string; wert: number; ziel: number; einheit: string }) => {
    const pct = Math.min(100, Math.round((wert / ziel) * 100));
    return (
      <div style={{ flex: "1 1 130px", minWidth: 120 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
          <span style={{ opacity: 0.75 }}>{label}</span>
          <span><strong>{Math.round(wert)}</strong>/{Math.round(ziel)} {einheit}</span>
        </div>
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} ${pct}%`}
          style={{ height: 7, borderRadius: 20, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: AKZENT, borderRadius: 20 }} />
        </div>
      </div>
    );
  };

  const MahlzeitKarte = ({ m }: { m: Mahlzeit }) => (
    <div className="wow-card" style={{ padding: 12, display: "grid", gap: 6, borderLeft: m.position === "Makro-Finisher" ? `3px solid ${AKZENT}` : undefined }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18 }} aria-hidden>{POS_ICON[m.position] ?? "🍽"}</span>
        <strong style={{ fontSize: 14 }}>{m.position}</strong>
        <span style={{ opacity: 0.85 }}>{m.name}</span>
        <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.7 }}>{m.kcal} kcal · {Math.round(m.protein)} P · {Math.round(m.kh)} KH · {Math.round(m.fett)} F</span>
      </div>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, opacity: 0.9, columns: m.zutaten.length > 4 ? 2 : 1 }}>
        {m.zutaten.map((zt, i) => <li key={i}>{zt}</li>)}
      </ul>
      {m.prep && <div style={{ fontSize: 12, opacity: 0.65, fontStyle: "italic" }}>👩‍🍳 {m.prep}</div>}
    </div>
  );

  const prepHeute = useMemo(() => {
    const wd = new Date().getDay();
    if (wd !== 0 && wd !== 3) return null;
    const woLetter = istWocheA(tag.tag) ? "A" : "B";
    const wdName = WOCHENTAG[wd];
    return MEAL_PREP.find((p) => p.zeitpunkt.startsWith(`${wdName} · Woche ${woLetter}`)) ?? null;
  }, [tag]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 28px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🍽 Ernährungsplan</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>4000-kcal-Meal-Prep-Plan · noch <strong>{rest}</strong> Tage bis 31.12.2026 · 14-Tage-Zyklus fortlaufend</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
          {([["heute", "🎯 Heute"], ["woche", "📆 Woche"], ["alle", "🗓 Alle Tage"], ["rezepte", "🍳 Rezepte"], ["einkauf", "🛒 Einkauf"], ["prep", "🧑‍🍳 Meal Prep"]] as [ErnaehrungAnsicht, string][]).map(([a, l]) => (
            <button key={a} onClick={() => waehleAnsicht(a)} aria-pressed={ansicht === a} style={chip(ansicht === a)}>{l}</button>
          ))}
        </div>

        {ansicht === "heute" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                <strong style={{ fontSize: 16 }}>{WOCHENTAG[new Date().getDay()]}, {dfmt(heuteDatum).slice(4)}{heuteDatum.slice(0, 4)}</strong>
                <span style={{ fontSize: 12.5, padding: "2px 9px", borderRadius: 20, background: "rgba(221,127,110,0.16)", color: AKZENT, fontWeight: 700 }}>Zyklustag {tag.tag}/14 · Woche {istWocheA(tag.tag) ? "A" : "B"}</span>
                {!inPlan && <span style={{ fontSize: 12, opacity: 0.6 }}>(außerhalb 23.07.–31.12.)</span>}
              </div>
              <div style={{ fontSize: 12.5, opacity: 0.8, marginBottom: 10 }}>🥦 Gemüse-/Obst-Fokus heute: {tag.fokus}</div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <MakroBalken label="Kalorien" wert={tag.summe.kcal} ziel={z.kcal} einheit="kcal" />
                <MakroBalken label="Protein" wert={tag.summe.protein} ziel={z.protein} einheit="g" />
                <MakroBalken label="Kohlenhydrate" wert={tag.summe.kh} ziel={z.kh} einheit="g" />
                <MakroBalken label="Fett" wert={tag.summe.fett} ziel={z.fett} einheit="g" />
              </div>
            </div>

            {prepHeute && (
              <div className="wow-card" style={{ padding: 12, borderLeft: `3px solid ${AKZENT}` }}>
                <strong style={{ fontSize: 13.5 }}>🧑‍🍳 Heute ist Meal-Prep-Tag ({prepHeute.zeitpunkt})</strong>
                <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 4 }}>{prepHeute.ablauf}</div>
                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>KH: {prepHeute.kohlenhydrat} · Protein: {prepHeute.protein} · Gemüse/Obst: {prepHeute.gemuese}</div>
              </div>
            )}

            <h2 style={{ margin: "2px 0 0", fontWeight: 700, fontSize: 13.5 }}>Das isst du heute</h2>
            {tag.mahlzeiten.map((m, i) => <MahlzeitKarte key={i} m={m} />)}

            <div className="wow-card" style={{ padding: 12, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 12.5, opacity: 0.75, marginRight: 4 }}>Übernehmen:</span>
              <button className="wow-btn" onClick={() => kalenderUebernehmen([woche[0] ?? { datum: heuteDatum, tag, heute: true }], "Tag")}>📅 Heute in Kalender</button>
              <button className="wow-btn" onClick={() => kalenderUebernehmen(woche, "Tage")}>📅 Ganze Woche in Kalender</button>
              <button className="wow-btn" onClick={() => einkaufUebernehmen(einkaufFuer(heuteDatum).positionen)}>🛒 Wochen-Einkauf → Liste</button>
              <button className="wow-btn" onClick={() => onNavigate("kalender")}>Zum Kalender →</button>
            </div>
          </div>
        )}

        {ansicht === "woche" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 2 }}>
              <span style={{ fontSize: 13, opacity: 0.8 }}>Diese 7 Tage ab heute</span>
              <button className="wow-btn" onClick={() => kalenderUebernehmen(woche, "Tage")} style={{ marginLeft: "auto" }}>📅 Woche in Kalender</button>
            </div>
            {woche.map((e) => (
              <div key={e.datum} className="wow-card" style={{ padding: 12, outline: e.heute ? `1px solid ${AKZENT}` : "none" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <strong>{dfmt(e.datum)}</strong>
                  {e.heute && <span style={{ fontSize: 11, color: AKZENT, fontWeight: 700 }}>HEUTE</span>}
                  <span style={{ fontSize: 11.5, opacity: 0.6 }}>Tag {e.tag.tag}/14</span>
                  <span style={{ marginLeft: "auto", fontSize: 11.5, opacity: 0.7 }}>{Math.round(e.tag.summe.kcal)} kcal · {Math.round(e.tag.summe.protein)} g P</span>
                </div>
                <div style={{ display: "grid", gap: 3, fontSize: 12.5 }}>
                  {hauptmahlzeiten(e.tag).map((m, i) => <div key={i}><span style={{ opacity: 0.6 }}>{POS_ICON[m.position]} {m.position}:</span> {m.name}</div>)}
                </div>
              </div>
            ))}
          </div>
        )}

        {ansicht === "alle" && (
          <div style={{ display: "grid", gap: 6 }}>
            <div style={{ fontSize: 12.5, opacity: 0.75, marginBottom: 2 }}>{alle.length} Tage bis 31.12.2026 — jedes Datum ist einem Zyklustag 1–14 zugeordnet.</div>
            {alle.map((e) => (
              <div key={e.datum} className="wow-card" style={{ padding: "8px 12px", display: "flex", gap: 10, alignItems: "center", outline: e.heute ? `1px solid ${AKZENT}` : "none" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, minWidth: 62 }}>{dfmt(e.datum)}</span>
                {e.heute && <span style={{ fontSize: 10, fontWeight: 800, color: AKZENT, minWidth: 40 }}>HEUTE</span>}
                <span style={{ fontSize: 11, opacity: 0.65, minWidth: 40 }}>T{e.tag.tag}</span>
                <span style={{ fontSize: 12, opacity: 0.85, flex: 1, minWidth: 0 }}>{hauptmahlzeiten(e.tag).map((m) => m.name).join(" · ")}</span>
              </div>
            ))}
          </div>
        )}

        {ansicht === "rezepte" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, opacity: 0.8 }}>{REZEPTE.length} Rezepte des Plans</span>
              <button className="wow-btn" onClick={rezepteImport} style={{ marginLeft: "auto" }}>🍳 In RED Rezepte übernehmen</button>
              <button className="wow-btn" onClick={() => onNavigate("rezepte")}>Zu RED Rezepte →</button>
            </div>
            {REZEPTE.map((r) => (
              <div key={r.code} className="wow-card" style={{ padding: 12, display: "grid", gap: 5 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: AKZENT }}>{r.code}</span>
                  <strong style={{ fontSize: 14 }}>{r.name}</strong>
                  <span style={{ fontSize: 11.5, opacity: 0.6 }}>{r.kategorie}</span>
                  <span style={{ marginLeft: "auto", fontSize: 11.5, opacity: 0.75 }}>{r.kcal} kcal · {Math.round(r.protein)} P · {Math.round(r.kh)} KH · {Math.round(r.fett)} F</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, opacity: 0.9, columns: r.zutaten.length > 4 ? 2 : 1 }}>
                  {r.zutaten.map((zt, i) => <li key={i}>{zt}</li>)}
                </ul>
                <div style={{ fontSize: 12, opacity: 0.7 }}>👩‍🍳 {r.zubereitung}</div>
              </div>
            ))}
          </div>
        )}

        {ansicht === "einkauf" && (() => {
          const pos = einkWoche === "A" ? EINKAUF_A : EINKAUF_B;
          const hakenKey = (name: string) => `${einkWoche}:${name}`;
          const offen = pos.filter((p) => !haken[hakenKey(p.name)]).length;
          return (
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <button onClick={() => setEinkWoche("A")} aria-pressed={einkWoche === "A"} style={chip(einkWoche === "A")}>Woche A (Tag 1–7)</button>
                <button onClick={() => setEinkWoche("B")} aria-pressed={einkWoche === "B"} style={chip(einkWoche === "B")}>Woche B (Tag 8–14)</button>
                <span style={{ fontSize: 12, opacity: 0.7, marginLeft: "auto" }} role="status">{offen} von {pos.length} noch zu kaufen</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="wow-btn" onClick={() => einkaufUebernehmen(pos)}>🛒 Alles auf RED Einkaufsliste</button>
                <button className="wow-btn" onClick={() => onNavigate("einkaufsliste")}>Zur Einkaufsliste →</button>
                <button className="wow-btn" onClick={() => { zuruecksetzenHaken(); setHaken({}); }}>↺ Häkchen zurücksetzen</button>
              </div>
              <div className="wow-card" style={{ padding: 8, display: "grid", gap: 2 }}>
                {pos.map((p) => {
                  const k = hakenKey(p.name);
                  return (
                    <label key={p.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 6px", fontSize: 13, opacity: haken[k] ? 0.5 : 1, cursor: "pointer" }}>
                      <input type="checkbox" checked={!!haken[k]} onChange={() => toggleHaken(k)} aria-label={`${p.name} als gekauft markieren`} />
                      <span style={{ flex: 1, textDecoration: haken[k] ? "line-through" : "none" }}>{p.name}</span>
                      <span style={{ fontSize: 12, opacity: 0.7 }}>{p.menge} {p.einheit}</span>
                      {p.hinweis && <span style={{ fontSize: 11, opacity: 0.65 }}>· {p.hinweis}</span>}
                    </label>
                  );
                })}
              </div>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Mengen für 7 Tage. Reis, Nudeln, Fleisch/Fisch = gegarte/essfertige Mengen; Haferflocken/Cerealien = Trockengewicht.</div>
            </div>
          );
        })()}

        {ansicht === "prep" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div className="wow-card" style={{ padding: 12 }}>
              <h2 style={{ margin: 0, fontSize: 13.5 }}>So funktioniert der Plan</h2>
              <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 4 }}>Ziel pro Tag: <strong>{z.kcal} kcal</strong> · {z.protein} g Protein · {z.fett} g Fett · {z.kh} g Kohlenhydrate. 14-Tage-Zyklus, fortlaufend ab 23.07.2026. Sonntag und Mittwoch vorkochen; kalte Toppings und Saucen getrennt halten. Makro-Finisher (Whey/Honig/Öl) exakt abwiegen.</div>
            </div>
            {MEAL_PREP.map((p, i) => (
              <div key={i} className="wow-card" style={{ padding: 12, display: "grid", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 13.5 }}>{p.zeitpunkt}</strong>
                  <span style={{ fontSize: 11.5, opacity: 0.6 }}>{p.fuerTage}</span>
                </div>
                <div style={{ fontSize: 12.5, opacity: 0.85 }}>{p.ablauf}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>🍚 {p.kohlenhydrat} · 🍗 {p.protein} · 🥦 {p.gemuese}</div>
              </div>
            ))}
            <div className="wow-card" style={{ padding: 12 }}>
              <h2 style={{ margin: 0, fontSize: 13 }}>Quellen &amp; Hinweise</h2>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 12, opacity: 0.8 }}>
                {QUELLEN.map((q, i) => <li key={i} style={{ marginBottom: 3 }}><strong>{q.quelle}</strong> — {q.verwendung}{q.hinweis ? ` (${q.hinweis})` : ""}</li>)}
              </ul>
              <div style={{ fontSize: 11, opacity: 0.65, marginTop: 6 }}>Makros sind Näherungen. Produkte in deiner Tracking-App hinterlegen; bei Abweichungen zuerst Honig/Öl um 5–10 g anpassen. Kein Ersatz für individuelle Ernährungsberatung.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
