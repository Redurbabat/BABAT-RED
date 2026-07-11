import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { TabId } from "../../../../app/redOsSpaces";
import { iso } from "../../../../utils/date";
import { FaecherListe, FachDetail } from "./SchuleNoten";
import { Stundenplan, Hausaufgaben } from "./SchuleWoche";
import { Todos, Bericht, Pruefungen } from "./SchuleListen";

/* 🎓 Schule — schlanker Modus-Router. Die Unteransichten leben in eigenen
 * Dateien (SchuleNoten/SchuleWoche/SchuleListen — REGEL 33.3: <500 Zeilen). */

interface SchuleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  /** App-Navigation (optional): Karten-Session/Klausur-Simulation verlinken. */
  onNavigate?: (t: TabId) => void;
}

type Mode = "faecher" | "stundenplan" | "hausaufgaben" | "todos" | "bericht" | "pruefungen";

export function SchuleView({ showToast, onNavigate }: SchuleViewProps) {
  const [db] = useDB();
  const today = iso(new Date());
  const [mode, setMode] = useState<Mode>("faecher");
  const [openFach, setOpenFach] = useState<string | null>(null);

  const faecher = db.faecher;
  const f = faecher.find((x) => x.id === openFach) || null;

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#67e8f9" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🎓 Schule</h1>
        </div>
      </section>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["faecher", "stundenplan", "hausaufgaben", "todos", "bericht", "pruefungen"] as Mode[]).map((m) => (
          <button
            key={m}
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setOpenFach(null);
            }}
            style={{ fontWeight: mode === m ? 800 : 400 }}
          >
            {m === "faecher" ? "🏆 Noten" : m === "stundenplan" ? "🕐 Stundenplan" : m === "hausaufgaben" ? "📚 Hausaufgaben" : m === "todos" ? "✅ To-Do" : m === "bericht" ? "📊 Bericht" : "✏️ Prüfungen"}
          </button>
        ))}
      </div>

      <WochenReview today={today} />

      {mode === "faecher" && !f && <FaecherListe showToast={showToast} onOpen={setOpenFach} />}
      {mode === "faecher" && f && <FachDetail fach={f} showToast={showToast} onBack={() => setOpenFach(null)} />}
      {mode === "stundenplan" && <Stundenplan showToast={showToast} />}
      {mode === "hausaufgaben" && <Hausaufgaben showToast={showToast} today={today} />}
      {mode === "todos" && <Todos showToast={showToast} />}
      {mode === "bericht" && <Bericht onNoten={() => { setMode("faecher"); setOpenFach(null); }} />}
      {mode === "pruefungen" && <Pruefungen showToast={showToast} today={today} onNavigate={onNavigate} />}
    </div>
  );
}

/** 500er #173: Wochen-Review am Wochenende — was lief, was steht an.
 * Rein abgeleitet (Noten/Hausaufgaben der letzten 7 Tage, Prüfungen der nächsten 7). */
function WochenReview({ today }: { today: string }) {
  const [db] = useDB();
  const tag = new Date().getDay(); // 0 = So, 6 = Sa
  if (tag !== 0 && tag !== 6) return null;
  const vor7 = new Date();
  vor7.setDate(vor7.getDate() - 7);
  const in7 = new Date();
  in7.setDate(in7.getDate() + 7);
  const vor7s = iso(vor7), in7s = iso(in7);
  const notenWoche = db.faecher.flatMap((f) => f.noten.filter((n) => n.datum >= vor7s && n.datum <= today).map((n) => ({ ...n, fach: f.name })));
  const haErledigt = db.hausaufgaben.filter((h) => h.done).length;
  const haOffen = db.hausaufgaben.filter((h) => !h.done && h.faellig <= in7s).length;
  const pruefungenBald = db.pruefungen.filter((p) => p.date >= today && p.date <= in7s);
  if (notenWoche.length === 0 && haOffen === 0 && pruefungenBald.length === 0) return null;
  return (
    <div className="wow-card" style={{ padding: 12 }} data-e2e="wochen-review">
      <b style={{ fontSize: 13 }}>🗓 Wochen-Review</b>
      <div style={{ fontSize: 12.5, marginTop: 6, display: "grid", gap: 4 }}>
        {notenWoche.length > 0 && (
          <div>🏆 {notenWoche.length} neue Note{notenWoche.length === 1 ? "" : "n"}: {notenWoche.map((n) => `${n.wert} (${n.fach})`).join(" · ")}</div>
        )}
        {haOffen > 0 && <div>📚 {haOffen} Hausaufgabe{haOffen === 1 ? "" : "n"} in den nächsten 7 Tagen fällig{haErledigt ? ` (schon ${haErledigt} erledigt — weiter so)` : ""}</div>}
        {pruefungenBald.length > 0 && <div>✏️ Nächste Woche: {pruefungenBald.map((p) => `${p.titel || "Prüfung"} am ${p.date.slice(0, 10)}`).join(" · ")}</div>}
      </div>
    </div>
  );
}
