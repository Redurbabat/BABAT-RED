import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { BaustelleEintrag } from "../../../../database/schema";
import {
  addEintrag,
  deleteEintrag,
  entryHours,
  addSite,
  renameSite,
  deleteSite,
  stempelStart,
  stempelEnde,
} from "../services/BaustelleService";
import { iso, fmtDate } from "../../../../utils/date";
import { formatCHF } from "../../../../utils/format";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";
import { BaustelleMaterial } from "./BaustelleMaterial";

interface BaustelleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const TYP_ICONS: Record<BaustelleEintrag["typ"], string> = {
  arbeit: "🔨",
  krank: "🤒",
  urlaub: "🏖️",
  feiertag: "🎉",
};

export function BaustelleView({ showToast }: BaustelleViewProps) {
  const [db, update] = useDB();
  const [typ, setTyp] = useState<BaustelleEintrag["typ"]>("arbeit");
  const [datum, setDatum] = useState(iso(new Date()));
  const [start, setStart] = useState("");
  const [ende, setEnde] = useState("");
  const [pause, setPause] = useState("30");
  const [baustelleId, setBaustelleId] = useState(db.baustellen[0]?.id || "");
  const [km, setKm] = useState("");
  const [spesen, setSpesen] = useState("");
  const [wetter, setWetter] = useState("");
  const [taetigkeit, setTaetigkeit] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [newSite, setNewSite] = useState("");

  const eintraege = [...db.baustelle].sort((a, b) => (b.datum + b.start).localeCompare(a.datum + a.start));
  const arbeitTage = new Set(eintraege.filter((e) => e.typ === "arbeit").map((e) => e.datum));
  const totalStunden = eintraege.reduce((s, e) => s + entryHours(e), 0);
  const totalKm = eintraege.reduce((s, e) => s + (e.km || 0), 0);
  const totalSpesen = eintraege.reduce((s, e) => s + (e.spesen || 0), 0);
  const avgProTag = arbeitTage.size ? totalStunden / arbeitTage.size : 0;

  function siteName(id: string) {
    return db.baustellen.find((b) => b.id === id)?.name || "–";
  }

  function handleAdd() {
    if (!datum) {
      showToast("Bitte Datum eingeben.");
      return;
    }
    update(
      addEintrag({
        typ,
        datum,
        start,
        ende,
        pause: parseInt(pause) || 0,
        baustelleId,
        km: parseFloat(km) || 0,
        spesen: parseFloat(spesen) || 0,
        wetter,
        taetigkeit,
        fotoUrl: fotoUrl.trim() || undefined,
      }),
    );
    setStart("");
    setEnde("");
    setKm("");
    setSpesen("");
    setWetter("");
    setTaetigkeit("");
    setFotoUrl("");
    showToast("Eintrag gespeichert!");
  }

  function handleStempelStart() {
    setStart(stempelStart());
    showToast("Start erfasst!");
  }

  function handleStempelEnde() {
    const t = stempelEnde();
    if (!t) {
      showToast("Kein Start erfasst.");
      return;
    }
    setEnde(t);
    showToast("Ende erfasst!");
  }

  function handleAddSite() {
    if (!newSite) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    update(addSite(newSite));
    setNewSite("");
  }

  function handleRenameSite(id: string, current: string) {
    const n = window.prompt("Name der Baustelle:", current);
    if (n) update(renameSite(id, n));
  }

  function handleDeleteSite(id: string) {
    if (db.baustellen.length <= 1) {
      window.alert("Mindestens eine Baustelle nötig.");
      return;
    }
    if (!window.confirm("Baustelle löschen?")) return;
    update(deleteSite(id));
    if (baustelleId === id) setBaustelleId(db.baustellen.find((b) => b.id !== id)?.id || "");
  }

  // Bautagebuch-Vorlage (500er #342): Formular-Stand als Brain-Notiz
  function handleBautagebuch() {
    const { mutator } = neueNotiz(
      `🚧 Bautagebuch ${fmtDate(datum)}`,
      "inbox",
      [
        "#bautagebuch",
        "",
        `**Baustelle:** ${siteName(baustelleId)}`,
        `**Zeit:** ${start || "–"}–${ende || "–"} (Pause ${pause || 0} min)`,
        wetter ? `**Wetter:** ${wetter}` : "",
        taetigkeit ? `**Arbeiten:** ${taetigkeit}` : "**Arbeiten:** ",
        fotoUrl ? `**Fotos:** ${fotoUrl}` : "**Fotos:** ",
        "",
        "**Besonderes / Material / Absprachen:**",
        "- ",
      ].filter((z) => z !== "").join("\n"),
    );
    update(mutator);
    showToast("📓 Bautagebuch-Notiz erstellt (Brain → Inbox).");
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#38bdf8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>🚧 Baustelle</h1>
        </div>
      </section>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 100 }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{totalStunden.toFixed(1)} h</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Gesamt Stunden</div>
        </div>
        <div style={{ flex: 1, minWidth: 100 }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{arbeitTage.size}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Arbeitstage</div>
        </div>
        <div style={{ flex: 1, minWidth: 100 }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{avgProTag.toFixed(1)} h</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Ø pro Tag</div>
        </div>
        <div style={{ flex: 1, minWidth: 100 }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{totalKm.toFixed(0)} km</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Kilometer</div>
        </div>
        <div style={{ flex: 1, minWidth: 100 }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{formatCHF(totalSpesen)}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Spesen</div>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>＋ Arbeitstag erfassen</h3>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <button onClick={handleStempelStart}>▶️ Start stempeln</button>
          <button onClick={handleStempelEnde}>⏹️ Ende stempeln</button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <select value={typ} onChange={(e) => setTyp(e.target.value as BaustelleEintrag["typ"])}>
            <option value="arbeit">🔨 Arbeit</option>
            <option value="krank">🤒 Krank</option>
            <option value="urlaub">🏖️ Urlaub</option>
            <option value="feiertag">🎉 Feiertag</option>
          </select>
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
          <select value={baustelleId} onChange={(e) => setBaustelleId(e.target.value)}>
            {db.baustellen.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} placeholder="Start" />
          <input type="time" value={ende} onChange={(e) => setEnde(e.target.value)} placeholder="Ende" />
          <input type="number" placeholder="Pause (Min)" value={pause} onChange={(e) => setPause(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Kilometer" value={km} onChange={(e) => setKm(e.target.value)} />
          <input type="number" step="0.01" placeholder="Spesen (CHF)" value={spesen} onChange={(e) => setSpesen(e.target.value)} />
          <input placeholder="Wetter" value={wetter} onChange={(e) => setWetter(e.target.value)} />
        </div>
        <textarea
          placeholder="Tätigkeit"
          value={taetigkeit}
          onChange={(e) => setTaetigkeit(e.target.value)}
          style={{ width: "100%", marginBottom: 8 }}
        />
        <input
          placeholder="📷 Foto-URL (Link zu Cloud-Album, optional)"
          value={fotoUrl}
          onChange={(e) => setFotoUrl(e.target.value)}
          style={{ width: "100%", marginBottom: 8 }}
          title="Foto-Notiz per Link (500er #342) — bewusst kein Upload"
        />
        <button onClick={handleAdd}>＋ Speichern</button>{" "}
        <button onClick={handleBautagebuch} title="Formular-Stand als Bautagebuch-Notiz ins Brain schreiben">📓 Bautagebuch-Notiz</button>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>🏗️ Baustellen verwalten</h3>
        {db.baustellen.map((b) => (
          <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <div style={{ flex: 1 }}>{b.name}</div>
            <button onClick={() => handleRenameSite(b.id, b.name)}>✏️</button>
            <button onClick={() => handleDeleteSite(b.id)}>✕</button>
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <input placeholder="Neue Baustelle" value={newSite} onChange={(e) => setNewSite(e.target.value)} />
          <button onClick={handleAddSite}>＋</button>
        </div>
      </div>

      {eintraege.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Verlauf</h3>
          {eintraege.slice(0, 30).map((e) => (
            <div key={e.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <div style={{ fontSize: 22 }}>{TYP_ICONS[e.typ]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>
                  {fmtDate(e.datum)} {e.typ === "arbeit" ? `· ${entryHours(e).toFixed(1)} h · ${siteName(e.baustelleId)}` : ""}
                </div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  {e.start && e.ende ? `${e.start}–${e.ende} ` : ""}
                  {e.km ? `· ${e.km} km ` : ""}
                  {e.spesen ? `· ${formatCHF(e.spesen)} ` : ""}
                  {e.wetter ? `· ${e.wetter} ` : ""}
                  {e.taetigkeit ? `· ${e.taetigkeit}` : ""}
                </div>
                {e.fotoUrl && (
                  <a href={e.fotoUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>📷 Fotos</a>
                )}
              </div>
              <button onClick={() => { if (window.confirm("Eintrag löschen?")) update(deleteEintrag(e.id)); }}>✕</button>
            </div>
          ))}
        </div>
      )}

      <BaustelleMaterial showToast={showToast} />

      {eintraege.length === 0 && <p>🚧 Noch keine Einträge.</p>}
    </div>
  );
}
