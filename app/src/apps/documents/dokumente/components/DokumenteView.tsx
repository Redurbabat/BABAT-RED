import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import {
  putFile,
  getFile,
  deleteFile,
  neueDokumentMeta,
  addDokument,
  deleteDokument,
  filterDokumente,
  alleTags,
  formatSize,
  parseTags,
  dokumenteStatistik,
} from "../services/DokumenteService";

export function DokumenteView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [suche, setSuche] = useState("");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [notizInput, setNotizInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sortierung, setSortierung] = useState<"datum" | "name" | "groesse">("datum");

  const docs = db.dokumente || [];
  const tags = alleTags(docs);
  const stat = dokumenteStatistik(docs);
  const gefiltert = filterDokumente(docs, suche, tagFilter).sort((a, b) =>
    sortierung === "name" ? a.name.localeCompare(b.name)
      : sortierung === "groesse" ? b.size - a.size
        : b.datum.localeCompare(a.datum));

  const hochladen = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        if (file.size > 25 * 1024 * 1024) {
          showToast(`⚠️ „${file.name}" übersprungen (größer als 25 MB).`);
          continue;
        }
        const meta = neueDokumentMeta(file.name, file.type || "application/octet-stream", file.size, parseTags(tagsInput), notizInput.trim());
        await putFile(meta.id, file);
        update(addDokument(meta));
      }
      showToast("✅ Dokument(e) gespeichert.");
      setTagsInput("");
      setNotizInput("");
    } catch (e) {
      console.error("Dokument-Upload fehlgeschlagen", e);
      showToast("❌ Speichern fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const oeffnen = async (id: string, name: string) => {
    const blob = await getFile(id);
    if (!blob) { showToast("❌ Datei nicht gefunden."); return; }
    const url = URL.createObjectURL(blob);
    const w = window.open(url, "_blank");
    if (!w) {
      // Popup blockiert → als Download anbieten
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const herunterladen = async (id: string, name: string) => {
    const blob = await getFile(id);
    if (!blob) { showToast("❌ Datei nicht gefunden."); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const loeschen = async (id: string, name: string) => {
    if (!window.confirm(`„${name}" löschen?`)) return;
    await deleteFile(id).catch(() => {});
    update(deleteDokument(id));
  };

  const typIcon = (mime: string) =>
    mime.includes("pdf") ? "📕" : mime.startsWith("image/") ? "🖼️" : mime.startsWith("text/") ? "📄" : "📎";

  return (
    <div className="wow-view">
      <AuroraBackground accent="#e0404d" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Documents</p>
          <h1 style={{ margin: 0 }}>▧ Dokumente</h1>
        </div>
      </section>

      {/* Kennzahlen-Streifen (App-Home, REGEL 36.2) */}
      {docs.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {[
            { k: "Dokumente", v: String(stat.anzahl) },
            { k: "Speicher", v: formatSize(stat.gesamtGroesse) },
            { k: "Tags", v: String(stat.tagAnzahl) },
          ].map((z) => (
            <div key={z.k} className="panel" style={{ flex: "1 1 120px", padding: "10px 14px" }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{z.v}</div>
              <div style={{ fontSize: 11, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{z.k}</div>
            </div>
          ))}
        </div>
      )}

      {/* Upload */}
      <div className="panel" style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
          Hinzufügen
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <input placeholder="Tags (kommagetrennt, z.B. Rechnung, 2026)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
          <input placeholder="Notiz (optional)" value={notizInput} onChange={(e) => setNotizInput(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
          <label style={{ display: "inline-block" }}>
            <span
              style={{
                display: "inline-block", padding: "7px 13px", borderRadius: 8, cursor: "pointer",
                background: "var(--accent-c)", color: "#fff", fontSize: 13, fontWeight: 500, opacity: busy ? 0.6 : 1,
              }}
            >
              {busy ? "Speichert…" : "＋ Dateien wählen"}
            </span>
            <input type="file" multiple disabled={busy} style={{ display: "none" }} onChange={(e) => { hochladen(e.target.files); e.target.value = ""; }} />
          </label>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>
          PDFs, Bilder & Co. werden lokal auf diesem Gerät gespeichert (IndexedDB, max. 25 MB pro Datei).
        </div>
      </div>

      {/* Suche + Tag-Filter */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <input placeholder="🔍 Suchen (Name, Tag, Notiz)…" aria-label="Dokumente durchsuchen" value={suche} onChange={(e) => setSuche(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <select aria-label="Sortierung" value={sortierung} onChange={(e) => setSortierung(e.target.value as "datum" | "name" | "groesse")} style={{ width: "auto" }} title="Sortieren nach">
          <option value="datum">⌚ Neueste zuerst</option>
          <option value="name">🔤 Name (A–Z)</option>
          <option value="groesse">⬍ Größe (groß zuerst)</option>
        </select>
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setTagFilter(tagFilter === t ? null : t)}
            style={tagFilter === t ? { background: "var(--accent-c)", color: "#fff", borderColor: "transparent" } : undefined}
          >
            #{t}
          </button>
        ))}
      </div>

      {/* Liste */}
      {gefiltert.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {gefiltert.map((d) => (
            <div key={d.id} className="panel" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px" }}>
              <div style={{ fontSize: 20 }}>{typIcon(d.mime)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 550, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
                  {fmtDate(d.datum)} · {formatSize(d.size)}
                  {d.tags.length > 0 && <> · {d.tags.map((t) => `#${t}`).join(" ")}</>}
                  {d.notiz && <> · {d.notiz}</>}
                </div>
              </div>
              <button onClick={() => oeffnen(d.id, d.name)}>Öffnen</button>
              <button onClick={() => herunterladen(d.id, d.name)} aria-label="Herunterladen" title="Herunterladen">⬇</button>
              <button onClick={() => loeschen(d.id, d.name)} aria-label="Löschen" title="Löschen">✕</button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ color: "var(--muted-c)", fontSize: 13, padding: "24px 0", textAlign: "center" }}>
          {docs.length ? "Keine Treffer für diese Suche." : "Noch keine Dokumente. Lade oben deine erste Datei hoch."}
        </div>
      )}
    </div>
  );
}
