import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import { StatusMessage } from "../../../../shared/ui";
import {
  putFile,
  getFile,
  deleteFile,
  neueDokumentMeta,
  filterDokumente,
  tagHaeufigkeit,
  formatSize,
  parseTags,
  dokumenteStatistik,
  vorschauArt,
} from "../services/DokumenteService";
import { useDokumenteMeta } from "../services/useDokumenteMeta";

export function DokumenteView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [suche, setSuche] = useState("");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [notizInput, setNotizInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sortierung, setSortierung] = useState<"datum" | "name" | "groesse">("datum");
  const [vorschau, setVorschau] = useState<{ id: string; mime: string; name: string; art: "pdf" | "bild" | "text"; url?: string; text?: string } | null>(null);
  const vorschauUrl = useRef<string | null>(null);
  // Welle B (REGEL 36.4): sichtbarer Lade-/Fehlerzustand für IDB-Zugriffe —
  // statt stillem Nichtstun gibt es Status, Fehlertext und einen Retry-Knopf.
  const [ladeText, setLadeText] = useState<string | null>(null);
  const [dateiFehler, setDateiFehler] = useState<{ text: string; retry: () => void } | null>(null);
  const [vorschauStatus, setVorschauStatus] = useState<"laedt" | "ok" | "fehler">("ok");

  // Wo die Metadaten liegen, entscheidet der Migrationsmarker — nicht diese
  // Ansicht (Master-Audit Nr. 30, `docs/audit/MIGRATIONSVERFAHREN.md`).
  const quelle = useDokumenteMeta(db, update);
  const docs = quelle.docs;
  const stat = dokumenteStatistik(docs);
  const tagWolke = tagHaeufigkeit(docs);
  const maxTag = Math.max(1, ...tagWolke.map((t) => t.anzahl));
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
        await quelle.hinzufuegen(meta);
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

  const oeffnen = async (id: string, name: string, mime: string) => {
    const art = vorschauArt(mime);
    if (art === "download") { herunterladen(id, name); return; }
    setDateiFehler(null);
    setLadeText(`Lade „${name}"…`);
    try {
      const blob = await getFile(id);
      if (!blob) throw new Error("Datei nicht in IndexedDB gefunden");
      if (art === "text") {
        setVorschau({ id, mime, name, art, text: await blob.text() });
      } else {
        vorschauUrl.current = URL.createObjectURL(blob);
        setVorschauStatus("laedt");
        setVorschau({ id, mime, name, art, url: vorschauUrl.current });
      }
    } catch (e) {
      console.error("Dokument-Vorschau fehlgeschlagen", e);
      setDateiFehler({ text: `„${name}" konnte nicht geöffnet werden.`, retry: () => oeffnen(id, name, mime) });
    } finally {
      setLadeText(null);
    }
  };

  const schliesseVorschau = () => {
    if (vorschauUrl.current) { URL.revokeObjectURL(vorschauUrl.current); vorschauUrl.current = null; }
    setVorschau(null);
  };

  // Escape schließt die Vorschau; Blob-URL beim Unmount freigeben (kein Leak).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (vorschauUrl.current) { URL.revokeObjectURL(vorschauUrl.current); vorschauUrl.current = null; }
      setVorschau(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (vorschauUrl.current) URL.revokeObjectURL(vorschauUrl.current);
    };
  }, []);

  const herunterladen = async (id: string, name: string) => {
    setDateiFehler(null);
    setLadeText(`Lade „${name}"…`);
    try {
      const blob = await getFile(id);
      if (!blob) throw new Error("Datei nicht in IndexedDB gefunden");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) {
      console.error("Dokument-Download fehlgeschlagen", e);
      setDateiFehler({ text: `„${name}" konnte nicht heruntergeladen werden.`, retry: () => herunterladen(id, name) });
    } finally {
      setLadeText(null);
    }
  };

  const loeschen = async (id: string, name: string) => {
    if (!window.confirm(`„${name}" löschen?`)) return;
    // Fehler beim Blob-Löschen NICHT verschlucken: Eintrag bleibt weg,
    // aber der Nutzer erfährt, dass in IndexedDB etwas zurückblieb.
    await deleteFile(id).catch((e) => {
      console.error("Dokument-Blob-Löschen fehlgeschlagen", e);
      showToast(`⚠️ „${name}": Datei-Inhalt konnte nicht gelöscht werden (Eintrag wurde entfernt).`);
    });
    await quelle.entfernen(id);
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
              role="status" aria-live="polite" aria-busy={busy}
              style={{
                display: "inline-block", padding: "7px 13px", borderRadius: 8, cursor: "pointer",
                background: "#8f2d38", color: "#fff8f1", fontSize: 13, fontWeight: 600, opacity: busy ? 0.6 : 1,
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
        {tagWolke.map(({ tag, anzahl }) => {
          const aktiv = tagFilter === tag;
          const gewicht = anzahl / maxTag;
          return (
            <button
              key={tag}
              onClick={() => setTagFilter(aktiv ? null : tag)}
              aria-pressed={aktiv}
              title={`${anzahl} Dokument${anzahl === 1 ? "" : "e"}`}
              style={{
                fontSize: `${(0.85 + 0.5 * gewicht).toFixed(2)}em`,
                ...(aktiv
                  ? { background: "var(--accent-c)", color: "#fff", borderColor: "transparent" }
                  : { opacity: 0.6 + 0.4 * gewicht }),
              }}
            >
              #{tag} <span style={{ opacity: 0.6, fontSize: "0.8em" }}>{anzahl}</span>
            </button>
          );
        })}
      </div>

      {/* Ein abgebrochener Migrationslauf darf nicht still bleiben (Nr. 29/30):
          die Dokumente sind vollständig da, sie liegen nur noch am alten Ort. */}
      {quelle.migrationsFehler && (
        <div className="panel" role="alert" data-e2e="dokumente-migration-fehler"
          style={{ padding: "10px 14px", marginBottom: 12, borderLeft: "3px solid #c9a227" }}>
          ⚠️ Umzug der Dokumentenliste in den grösseren Speicher abgebrochen — deine Dokumente
          sind vollständig vorhanden und werden weiter aus dem bisherigen Speicher gelesen.
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 4 }}>{quelle.migrationsFehler}</div>
        </div>
      )}

      {/* Lade-/Fehlerzustand für Öffnen/Download (Welle B, REGEL 36.4) */}
      {ladeText && <StatusMessage busy>⏳ {ladeText}</StatusMessage>}
      {dateiFehler && (
        <div className="panel" role="alert" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", marginBottom: 12, borderLeft: "3px solid #e0404d" }}>
          <span style={{ flex: 1 }}>❌ {dateiFehler.text}</span>
          <button onClick={dateiFehler.retry}>🔁 Nochmal versuchen</button>
          <button onClick={() => setDateiFehler(null)} aria-label="Fehlermeldung schließen" title="Schließen">✕</button>
        </div>
      )}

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
              <button onClick={() => oeffnen(d.id, d.name, d.mime)}>Öffnen</button>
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

      {/* In-App-Vorschau (PDF/Bild/Text) — sonst Download. Escape/Klick außerhalb schließt. */}
      {vorschau && (
        <div
          role="dialog" aria-modal="true" aria-label={`Vorschau: ${vorschau.name}`}
          onClick={schliesseVorschau}
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.72)", display: "flex", flexDirection: "column", padding: 16 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 10, color: "#fff" }}>
            <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{vorschau.name}</span>
            <button onClick={schliesseVorschau} aria-label="Vorschau schließen">✕ Schließen</button>
          </div>
          <div onClick={(e) => e.stopPropagation()} style={{ flex: 1, minHeight: 0, background: "#fff", borderRadius: 10, overflow: "auto", position: "relative" }}>
            {vorschau.art !== "text" && vorschauStatus === "laedt" && (
              <div role="status" aria-live="polite" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#555", fontSize: 14 }}>
                ⏳ Vorschau lädt…
              </div>
            )}
            {vorschau.art !== "text" && vorschauStatus === "fehler" && (
              <div role="alert" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#8f2d38", fontSize: 14, textAlign: "center", padding: 16 }}>
                <div>
                  ❌ Vorschau konnte nicht geladen werden.
                  <div style={{ marginTop: 10 }}>
                    <button onClick={() => { const v = vorschau; schliesseVorschau(); void oeffnen(v.id, v.name, v.mime); }}>
                      🔁 Nochmal versuchen
                    </button>
                  </div>
                </div>
              </div>
            )}
            {vorschau.art === "pdf" && (
              <iframe title={vorschau.name} src={vorschau.url} style={{ width: "100%", height: "100%", border: 0 }}
                onLoad={() => setVorschauStatus("ok")} onError={() => setVorschauStatus("fehler")} />
            )}
            {vorschau.art === "bild" && (
              <img src={vorschau.url} alt={vorschau.name} style={{ display: "block", maxWidth: "100%", margin: "0 auto" }}
                onLoad={() => setVorschauStatus("ok")} onError={() => setVorschauStatus("fehler")} />
            )}
            {vorschau.art === "text" && <pre style={{ margin: 0, padding: 16, whiteSpace: "pre-wrap", wordBreak: "break-word", color: "#111", fontSize: 13 }}>{vorschau.text}</pre>}
          </div>
        </div>
      )}
    </div>
  );
}
