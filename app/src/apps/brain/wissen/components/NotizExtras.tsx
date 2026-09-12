import { useRef, useState } from "react";
import type React from "react";
import { useEffect } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { regexEscape } from "../../../../utils/text";
import { htmlZuMarkdown, siehtNachHtmlAus } from "../../../../utils/htmlZuMarkdown";
import { fmtDate } from "../../../../utils/date";
import { dailyStreakInfo } from "../services/WissenService";
import { useFocusTrap } from "../../../../hooks/useFocusTrap";
import { Markdown } from "./Markdown";

/* ============================================================
 * 🧩 Notiz-Extras (500er #201/#217/#221) — bewusst eigene Datei,
 * damit WissenView nicht weiter wächst (REGEL 10).
 * - LeseModus: sauber gesetzter Vollbild-Lesemodus (Editor aus)
 * - SuchenErsetzen: in EINER Notiz suchen & alle Treffer ersetzen
 * - VorlagenGalerie: Vorlagen sichtbar als Karten im Leerzustand
 * ============================================================ */

/** 500er #221: Vollbild-Lesemodus — Inhalt sauber gesetzt, Esc/✕ schließt. */
export function LeseModus({ notiz, onClose, onWikilink }: {
  notiz: WissenNotiz;
  onClose: () => void;
  onWikilink: (titel: string) => void;
}) {
  const [scroll, setScroll] = useState(0); // neu #8: Scroll-Fortschritt
  const trapRef = useFocusTrap<HTMLDivElement>(true); // neu #31: Focus-Trap
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  // neu #4: Task-Fortschritt (erledigte Häkchen)
  const done = (notiz.inhalt.match(/^\s*[-*] \[[xX]\]/gm) ?? []).length;
  const offen = (notiz.inhalt.match(/^\s*[-*] \[ \]/gm) ?? []).length;
  const total = done + offen;

  return (
    <div
      ref={trapRef}
      role="dialog" aria-modal="true" aria-label={`Lesemodus: ${notiz.titel}`} data-e2e="lesemodus"
      onScroll={(e) => {
        const el = e.currentTarget;
        const max = el.scrollHeight - el.clientHeight;
        setScroll(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0);
      }}
      style={{ position: "fixed", inset: 0, zIndex: 220, background: "var(--bg-c, #0b0d12)", overflowY: "auto", padding: "clamp(16px, 5vw, 48px) 16px" }}
    >
      {/* neu #8: Scroll-Fortschrittsbalken oben */}
      <div aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "transparent", zIndex: 2 }}>
        <div data-e2e="lese-fortschritt" style={{ height: "100%", width: `${scroll}%`, background: "var(--accent-c)", transition: "width .1s linear" }} />
      </div>
      <div style={{ maxWidth: "var(--red-b-schmal)", margin: "0 auto", fontSize: 15.5, lineHeight: 1.75 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>{notiz.titel}</h1>
          <button onClick={onClose} aria-label="Lesemodus schließen" title="Lesemodus schließen" style={{ fontSize: 14 }}>✕</button>
        </div>
        {/* neu #4: Aufgaben-Fortschritt der Notiz */}
        {total > 0 && (
          <div style={{ marginBottom: 16 }} data-e2e="task-fortschritt">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.7, marginBottom: 4 }}>
              <span>✅ Aufgaben</span><span>{done}/{total}{done === total ? " · fertig 🎉" : ""}</span>
            </div>
            <div role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}
              style={{ height: 6, borderRadius: 3, background: "var(--panel-2, rgba(255,255,255,0.08))", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(done / total) * 100}%`, background: done === total ? "#34d399" : "var(--accent-c)", transition: "width .2s" }} />
            </div>
          </div>
        )}
        <Markdown text={notiz.inhalt || "*Leer.*"} onWikilink={(t) => { onClose(); onWikilink(t); }} />
      </div>
    </div>
  );
}

/** 500er #217: Suchen & Ersetzen in einer Notiz (alle Treffer, Groß/Klein egal). */
export function SuchenErsetzen({ inhalt, onErsetze, showToast }: {
  inhalt: string;
  onErsetze: (neu: string) => void;
  showToast: (m: string) => void;
}) {
  const [suchen, setSuchen] = useState("");
  const [ersetzen, setErsetzen] = useState("");
  const treffer = suchen ? (inhalt.match(new RegExp(regexEscape(suchen), "gi")) ?? []).length : 0;

  const los = () => {
    if (!suchen || !treffer) return;
    onErsetze(inhalt.replace(new RegExp(regexEscape(suchen), "gi"), ersetzen));
    showToast(`🔁 ${treffer} Treffer ersetzt.`);
    setSuchen("");
  };

  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }} data-e2e="suchen-ersetzen">
      <input value={suchen} onChange={(e) => setSuchen(e.target.value)} placeholder="Suchen…"
        aria-label="In der Notiz suchen" style={{ fontSize: 12, padding: "3px 8px", width: 130 }} />
      <input value={ersetzen} onChange={(e) => setErsetzen(e.target.value)} placeholder="Ersetzen durch…"
        aria-label="Ersetzen durch" style={{ fontSize: 12, padding: "3px 8px", width: 130 }} />
      <button onClick={los} disabled={!treffer} style={{ fontSize: 12 }}>
        🔁 Ersetzen{suchen ? ` (${treffer})` : ""}
      </button>
    </div>
  );
}

/** 500er #203: Textarea mit [[Wikilink]]-Autocomplete. Tippt man `[[teil`,
 * erscheinen passende Notiz-Titel (nach Häufigkeit/MemoryRank vorsortiert vom
 * Aufrufer); Klick/Enter vervollständigt. Sonst normale Textarea. */
export function NotizTextarea({ value, onChange, titelVorschlaege, onAuswahlKarte, ...rest }: {
  value: string;
  onChange: (v: string) => void;
  titelVorschlaege: string[];
  /** 🃏 500er #183: markierte Textstelle als Lernkarte übernehmen. */
  onAuswahlKarte?: (auswahl: string) => void;
} & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [treffer, setTreffer] = useState<string[]>([]);
  const [aktiv, setAktiv] = useState(0);
  const [auswahl, setAuswahl] = useState(""); // #183: aktuelle Markierung
  const merkeAuswahl = (el: HTMLTextAreaElement) =>
    setAuswahl(el.value.slice(el.selectionStart, el.selectionEnd));

  const pruefe = (el: HTMLTextAreaElement) => {
    const bisCursor = el.value.slice(0, el.selectionStart);
    const m = bisCursor.match(/\[\[([^\]\n[]*)$/); // offenes [[ ohne schließendes ]]
    if (!m) { setTreffer([]); return; }
    const q = m[1].toLowerCase();
    const gefunden = titelVorschlaege
      .filter((t) => t.toLowerCase().includes(q) && t.toLowerCase() !== q)
      .slice(0, 6);
    setTreffer(gefunden);
    setAktiv(0);
  };

  const einsetzen = (titel: string) => {
    const el = ref.current;
    if (!el) return;
    const pos = el.selectionStart;
    const vor = value.slice(0, pos);
    const m = vor.match(/\[\[([^\]\n[]*)$/);
    if (!m) return;
    const start = pos - m[1].length;
    const neu = value.slice(0, start) + titel + "]]" + value.slice(pos);
    onChange(neu);
    setTreffer([]);
    // Cursor hinter ]] setzen (nach dem Re-Render)
    const cursor = start + titel.length + 2;
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = cursor; el.focus(); });
  };

  // neu #5/#7: an Cursor-Position einfügen, Cursor um `cursorRel` verschieben
  const anCursor = (el: HTMLTextAreaElement, einfuegen: string, cursorRel: number) => {
    const s = el.selectionStart, e2 = el.selectionEnd;
    const neu = value.slice(0, s) + einfuegen + value.slice(e2);
    onChange(neu);
    const cursor = s + cursorRel;
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = cursor; el.focus(); });
  };

  return (
    <div style={{ position: "relative" }}>
      {/* 🃏 #183: erscheint nur bei aktiver Markierung (≥3 Zeichen) */}
      {onAuswahlKarte && auswahl.trim().length >= 3 && (
        <button className="wow-chip" data-e2e="auswahl-karte"
          style={{ position: "absolute", top: -30, right: 0, fontSize: 11, zIndex: 2 }}
          title={'Markierten Text als Lernkarte übernehmen (Muster „Begriff: Erklärung" wird erkannt)'}
          onMouseDown={(e) => e.preventDefault() /* Auswahl nicht verlieren */}
          onClick={() => { onAuswahlKarte(auswahl.trim()); setAuswahl(""); }}>
          🃏 Karte aus Auswahl
        </button>
      )}
      <textarea
        ref={ref} value={value} aria-label="Notiz-Inhalt"
        onChange={(e) => { onChange(e.target.value); pruefe(e.target); }}
        /* Scout TOP 5 #2: HTML aus der Zwischenablage (Web/Word) wird beim
         * Einfügen zu sauberem Markdown — einfacher Text bleibt Standard-Paste. */
        onPaste={(e) => {
          const html = e.clipboardData?.getData("text/html");
          if (!html || !siehtNachHtmlAus(html)) return;
          e.preventDefault();
          const md = htmlZuMarkdown(html);
          anCursor(e.currentTarget, md, md.length);
        }}
        onClick={(e) => pruefe(e.currentTarget)}
        onSelect={(e) => merkeAuswahl(e.currentTarget)}
        onKeyUp={(e) => { if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) pruefe(e.currentTarget); }}
        onKeyDown={(e) => {
          const el = e.currentTarget;
          // Autocomplete-Navigation hat Vorrang, wenn die Liste offen ist
          if (treffer.length) {
            if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => (a + 1) % treffer.length); return; }
            if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => (a - 1 + treffer.length) % treffer.length); return; }
            if (e.key === "Enter") { e.preventDefault(); einsetzen(treffer[aktiv]); return; }
            if (e.key === "Escape") { setTreffer([]); return; }
          }
          // neu #5: Tab rückt ein, statt den Fokus zu wechseln
          if (e.key === "Tab" && el.selectionStart === el.selectionEnd) {
            e.preventDefault();
            anCursor(el, "  ", 2);
            return;
          }
          // neu #7: Auto-Paar für `code` (nur bei leerer Auswahl). [[ wird NICHT
          // gepaart — das würde mit der Wikilink-Autocomplete kollidieren, die
          // ihrerseits „]]" ergänzt (sonst doppelte Klammern).
          if (el.selectionStart === el.selectionEnd && e.key === "`") {
            e.preventDefault(); anCursor(el, "``", 1); return;
          }
        }}
        {...rest}
      />
      {treffer.length > 0 && (
        <div className="wow-card" data-e2e="wikilink-autocomplete" style={{
          position: "absolute", zIndex: 30, left: 8, bottom: 8, padding: 4,
          maxWidth: 240, boxShadow: "0 6px 24px rgba(0,0,0,0.4)",
        }}>
          {treffer.map((t, i) => (
            <button key={t} onMouseDown={(e) => { e.preventDefault(); einsetzen(t); }}
              style={{
                display: "block", width: "100%", textAlign: "left", border: "none",
                background: i === aktiv ? "var(--accent-c)" : "transparent",
                color: i === aktiv ? "#fff" : "inherit", padding: "4px 8px", borderRadius: 6, fontSize: 12.5, cursor: "pointer",
              }}>
              [[{t}]]
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 500er #206: Notiz-Zusammenführen — eine andere Notiz in die aktuelle mergen. */
export function NotizMerge({ aktuell, alle, onMerge }: {
  aktuell: WissenNotiz;
  alle: WissenNotiz[];
  onMerge: (quelleId: string) => void;
}) {
  const [offen, setOffen] = useState(false);
  const [wahl, setWahl] = useState("");
  const kandidaten = alle.filter((n) => n.id !== aktuell.id && !n.vorlage && n.ordner !== "archive");
  if (!kandidaten.length) return null;

  return (
    <div style={{ marginBottom: 6 }} data-e2e="notiz-merge">
      <button onClick={() => setOffen((v) => !v)} aria-expanded={offen} style={{ fontSize: 12 }}>🔗 Zusammenführen {offen ? "▴" : "▾"}</button>
      {offen && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
          <select value={wahl} onChange={(e) => setWahl(e.target.value)} aria-label="Notiz zum Zusammenführen wählen" style={{ fontSize: 12, maxWidth: 220 }}>
            <option value="">Notiz wählen…</option>
            {kandidaten.map((n) => <option key={n.id} value={n.id}>{n.titel}</option>)}
          </select>
          <button disabled={!wahl} style={{ fontSize: 12 }}
            onClick={() => { if (wahl) { onMerge(wahl); setWahl(""); setOffen(false); } }}>
            → in diese Notiz übernehmen
          </button>
          <span style={{ fontSize: 11, opacity: 0.55 }}>Die Quelle wandert ins Archiv, die alte Fassung ist als Version gesichert.</span>
        </div>
      )}
    </div>
  );
}

/** 500er #212: Daily-Note-Streak + Mini-Kalender (welche Tage haben Daily Notes). */
export function DailyStreakKalender({ notizen, onTag }: {
  notizen: WissenNotiz[];
  onTag?: (iso: string) => void;
}) {
  const { tage, streak } = dailyStreakInfo(notizen);
  return (
    <div className="panel" style={{ padding: 10, marginBottom: 10 }} data-e2e="daily-streak">
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <strong style={{ fontSize: 12.5 }}>📅 Daily-Serie</strong>
        <span style={{ fontSize: 12, color: streak > 0 ? "var(--red-ink-warn)" : "var(--muted-c)" }}>
          {streak > 0 ? `🔥 ${streak} Tag${streak === 1 ? "" : "e"} in Folge` : "noch keine Serie"}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
        {tage.map((t) => (
          <button key={t.iso} title={`${fmtDate(t.iso)}${t.hat ? " · Daily vorhanden" : ""}`}
            onClick={() => onTag?.(t.iso)}
            style={{
              aspectRatio: "1", border: "none", borderRadius: 4, cursor: onTag ? "pointer" : "default",
              background: t.hat ? "var(--accent-c)" : "var(--panel-2)",
              opacity: t.hat ? 1 : 0.4, fontSize: 8,
            }} aria-label={`${fmtDate(t.iso)}${t.hat ? " Daily vorhanden" : " keine Daily"}`} />
        ))}
      </div>
    </div>
  );
}

const REVIEW_FRAGEN = [
  { key: "erfolg", q: "🏆 Was war dein größter Erfolg diese Woche?" },
  { key: "huerde", q: "🧗 Was war die größte Hürde?" },
  { key: "gelernt", q: "💡 Was hast du gelernt?" },
  { key: "dankbar", q: "🙏 Wofür bist du dankbar?" },
  { key: "fokus", q: "🎯 Was ist dein Fokus für nächste Woche?" },
];

/** 500er #225: Wochen-Review-Assistent — 5 Fragen → Weekly-Note-Abschnitt. */
export function WochenReview({ onFertig, onSchliessen }: {
  onFertig: (markdown: string) => void;
  onSchliessen: () => void;
}) {
  const [i, setI] = useState(0);
  const [antworten, setAntworten] = useState<Record<string, string>>({});
  const trapRef = useFocusTrap<HTMLDivElement>(true); // neu #31: Focus-Trap
  // ⎋ 500er #43: Escape schließt das Review (der Trap fängt nur Tab)
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") onSchliessen(); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const frage = REVIEW_FRAGEN[i];
  const letzte = i === REVIEW_FRAGEN.length - 1;

  const weiter = () => {
    if (letzte) {
      const md = "\n## 🔄 Wochen-Review\n\n" + REVIEW_FRAGEN
        .map((f) => `**${f.q}**\n${(antworten[f.key] ?? "").trim() || "—"}`).join("\n\n") + "\n";
      onFertig(md);
    } else setI((v) => v + 1);
  };

  return (
    <div ref={trapRef} role="dialog" aria-modal="true" aria-label="Wochen-Review"
      style={{ position: "fixed", inset: 0, zIndex: 220, background: "rgba(4,4,10,0.72)", display: "grid", placeItems: "center", padding: 16 }}
      data-e2e="wochen-review">
      <div className="wow-card" style={{ padding: 22, maxWidth: 480, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <strong>Wochen-Review · {i + 1}/{REVIEW_FRAGEN.length}</strong>
          <button onClick={onSchliessen} aria-label="Schließen" title="Schließen" style={{ fontSize: 13 }}>✕</button>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: "var(--panel-2)", marginBottom: 14 }}>
          <div style={{ height: "100%", width: `${((i + 1) / REVIEW_FRAGEN.length) * 100}%`, background: "var(--accent-c)", borderRadius: 2, transition: "width .2s" }} />
        </div>
        <label style={{ fontSize: 14, fontWeight: 600, display: "block", marginBottom: 8 }}>{frage.q}</label>
        <textarea autoFocus value={antworten[frage.key] ?? ""}
          onChange={(e) => setAntworten((a) => ({ ...a, [frage.key]: e.target.value }))}
          placeholder="Deine Antwort… (darf leer bleiben)" aria-label="Deine Antwort"
          style={{ width: "100%", minHeight: 90, resize: "vertical", fontSize: 13 }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
          <button onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} style={{ fontSize: 13 }}>← Zurück</button>
          <button onClick={weiter} style={{ background: "var(--accent-c)", color: "#fff", fontWeight: 600 }} data-e2e="review-weiter">
            {letzte ? "✓ In Weekly-Note übernehmen" : "Weiter →"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 500er #201: Vorlagen-Galerie — bisher versteckt hinter dem Sidebar-Filter. */
export function VorlagenGalerie({ vorlagen, onWaehle }: {
  vorlagen: WissenNotiz[];
  onWaehle: (vorlage: WissenNotiz) => void;
}) {
  if (!vorlagen.length) return null;
  return (
    <div style={{ marginTop: 16 }} data-e2e="vorlagen-galerie">
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>📐 Aus Vorlage starten</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        {vorlagen.slice(0, 8).map((v) => (
          <button key={v.id} onClick={() => onWaehle(v)} style={{ fontSize: 12 }}
            title={v.inhalt.split("\n").slice(0, 3).join(" · ").slice(0, 120)}>
            {v.titel.replace(/^Vorlage:\s*/i, "")}
          </button>
        ))}
      </div>
    </div>
  );
}
