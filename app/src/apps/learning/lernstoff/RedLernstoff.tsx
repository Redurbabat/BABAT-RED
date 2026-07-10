import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import type { TabId } from "../../../app/redOsSpaces";
import { addKartenAusVorschlaegen, type KartenVorschlag } from "../lernen/services/KartenVorschlagService";
import {
  QUELLEN, type QuelleTyp, fasseZusammen, transkribiereFoto, macheKarten, alsNotiz, istVisionFaehig,
} from "./services/LernstoffService";
import { addNode, getNodes } from "../lexisgraph/services/LexisGraphService";

const AKZENT = "#7dd3fc";

/* 📥 RED Lernstoff: beliebige Quelle → KI-Zusammenfassung → Notiz + Karten. */
export function RedLernstoff({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const [quelle, setQuelle] = useState<QuelleTyp>("text");
  const [text, setText] = useState("");
  const [titel, setTitel] = useState("");
  const [summary, setSummary] = useState("");
  const [karten, setKarten] = useState<KartenVorschlag[]>([]);
  const [busy, setBusy] = useState<null | "ocr" | "summary" | "karten">(null);
  const [zielFach, setZielFach] = useState<string>(""); // Audit-Fix: Ziel-Fach für Karten

  const info = QUELLEN.find((q) => q.id === quelle)!;
  const vision = istVisionFaehig(db);

  const fotoLaden = async (file: File | undefined) => {
    if (!file) return;
    setBusy("ocr");
    try {
      const dataUrl = await new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.onerror = () => rej(new Error("Datei konnte nicht gelesen werden."));
        r.readAsDataURL(file);
      });
      const erkannt = await transkribiereFoto(dbStore.getSnapshot(), dataUrl);
      setText(erkannt);
      showToast("📷 Text aus dem Foto erkannt — jetzt zusammenfassen.");
    } catch (e) {
      showToast((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const zusammenfassen = async () => {
    setBusy("summary"); setSummary(""); setKarten([]);
    try {
      const s = await fasseZusammen(dbStore.getSnapshot(), text, quelle);
      setSummary(s);
      if (!titel.trim()) setTitel(s.split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 60) || "Lernstoff");
      showToast("✨ Zusammengefasst.");
    } catch (e) {
      showToast((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const speichern = () => {
    if (!summary.trim()) return;
    const { mutator } = alsNotiz(titel, summary);
    dbStore.update(mutator);
    showToast(`📝 Als Notiz „${titel || "Lernstoff"}" gespeichert.`);
  };

  const kartenErzeugen = async () => {
    setBusy("karten");
    try {
      const k = await macheKarten(dbStore.getSnapshot(), titel || "Lernstoff", summary || text);
      setKarten(k);
      showToast(`🎴 ${k.length} Karten-Vorschläge.`);
    } catch (e) {
      showToast((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const kartenUebernehmen = () => {
    if (!karten.length) return;
    // Audit-Fix: gewähltes Ziel-Fach statt leerem fachId (sonst „verwaiste Karten")
    dbStore.update(addKartenAusVorschlaegen(zielFach, karten));
    showToast(`🎴 ${karten.length} Karten ins Lernsystem übernommen.`);
    setKarten([]);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={AKZENT} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: AKZENT }}>📥 RED LERNSTOFF</p>
          <h1>Jede Quelle → Zusammenfassung → Karten</h1>
          <p>
            Füge Text, einen Buch-Auszug oder ein YouTube-Transkript ein — oder fotografiere deine
            Notizen. RED fasst zusammen, speichert es als Notiz und macht daraus Karteikarten fürs
            SM-2-Lernsystem. Nur der eingegebene Lernstoff geht an die KI.
          </p>
        </div>
      </section>

      {/* Quellen-Wähler */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
        {QUELLEN.map((q) => (
          <button key={q.id} className={quelle === q.id ? "wow-btn primary" : "wow-btn"}
            onClick={() => { setQuelle(q.id); setSummary(""); setKarten([]); }}>
            {q.emoji} {q.label}
          </button>
        ))}
      </div>
      <p style={{ color: "var(--wow-muted)", fontSize: 12.5, margin: "8px 2px 0" }}>{info.hinweis}</p>

      <TiltCard intensity={4} glow={false} style={{ ["--wow-card-accent" as string]: AKZENT, marginTop: 12 }}>
        {quelle === "foto" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!vision && (
              <div style={{ fontSize: 12.5, color: "#fbbf24", background: "rgba(251,191,36,.08)", borderRadius: 8, padding: "8px 10px" }}>
                ⚠️ Foto-Erkennung braucht ein Vision-Modell. Stelle in <button className="wow-chip" onClick={() => onNavigate("redai")}>RED AI</button> Claude (Anthropic) oder GPT-4o ein.
              </div>
            )}
            <input type="file" accept="image/*" disabled={busy !== null || !vision}
              onChange={(e) => fotoLaden(e.target.files?.[0])} />
            {busy === "ocr" && <span style={{ color: "var(--wow-muted)", fontSize: 13 }}>📷 erkenne Text…</span>}
          </div>
        ) : null}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Lernstoff-Text"
          placeholder={quelle === "foto" ? "Erkannter Text erscheint hier — oder direkt einfügen…" : "Lernstoff hier einfügen…"}
          rows={8}
          style={{ width: "100%", marginTop: quelle === "foto" ? 10 : 0, resize: "vertical", fontSize: 13.5 }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          <button className="wow-btn primary" disabled={busy !== null || text.trim().length < 20} onClick={zusammenfassen}>
            {busy === "summary" ? "✨ fasse zusammen…" : "✨ Zusammenfassen"}
          </button>
          <span style={{ color: "var(--wow-muted)", fontSize: 12, alignSelf: "center" }}>{text.length} Zeichen</span>
        </div>
      </TiltCard>

      {summary && (
        <TiltCard intensity={3} glow style={{ ["--wow-card-accent" as string]: AKZENT, marginTop: 14 }}>
          <input value={titel} onChange={(e) => setTitel(e.target.value)} placeholder="Titel der Notiz" aria-label="Titel der Notiz"
            style={{ width: "100%", fontSize: 15, fontWeight: 600, marginBottom: 8 }} />
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 13.5, lineHeight: 1.5, margin: 0, fontFamily: "inherit" }}>{summary}</pre>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button className="wow-btn primary" onClick={speichern}>📝 Als Notiz speichern</button>
            <button className="wow-btn" disabled={busy !== null} onClick={kartenErzeugen}>
              {busy === "karten" ? "🎴 erzeuge…" : "🎴 Karten erzeugen"}
            </button>
            {/* 500er #162: Lernstoff-Kapitel als Micro-Topic in den Lern-Graph */}
            <button className="wow-btn" data-e2e="lernstoff-ins-netz" onClick={() => {
              const t = (titel || "Lernstoff").trim();
              if (getNodes(db).some((n) => n.type === "thema" && n.title === t)) {
                showToast("🕸 Dieses Thema ist schon im Lern-Netz");
                return;
              }
              dbStore.update(addNode({
                type: "thema", title: t,
                description: summary.replace(/^#+\s*/gm, "").replace(/\s+/g, " ").trim().slice(0, 160),
                language: "schule", level: "—", tags: ["lernstoff"], mastery: 0,
              }));
              showToast(`🕸 „${t}“ als Thema ins Lern-Netz aufgenommen`);
            }}>🕸 Ins Lern-Netz</button>
            <button className="wow-btn" onClick={() => onNavigate("wissen")}>Zu den Notizen →</button>
          </div>
        </TiltCard>
      )}

      {karten.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <h3 className="wow-section-title">🎴 Karten-Vorschläge · {karten.length}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {karten.map((k, i) => (
              <div key={i} className="atlas-ceo-zeile" style={{ padding: "10px 12px", borderRadius: 10, flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
                <strong style={{ color: AKZENT, fontSize: 13.5 }}>{k.front}</strong>
                <span style={{ color: "var(--wow-muted)", fontSize: 13 }}>{k.back}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
            {/* Audit-Fix: Ziel-Fach wählen */}
            <select value={zielFach} onChange={(e) => setZielFach(e.target.value)} aria-label="Ziel-Fach der Karten" style={{ fontSize: 13 }}>
              <option value="">Kein Fach</option>
              {db.faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <button className="wow-btn primary" onClick={kartenUebernehmen}>🎴 Alle {karten.length} übernehmen</button>
            <button className="wow-btn" onClick={() => onNavigate("lernen")}>Zum Lernen →</button>
          </div>
        </div>
      )}
    </div>
  );
}
