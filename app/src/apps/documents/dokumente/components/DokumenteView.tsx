import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileText, MoreHorizontal, Plus, Search, X } from "lucide-react";
import type { DokumentMeta } from "../../../../database/schema";
import { RedPage, RedPageGrid, RedPageMetric } from "../../../../components/standard/RedPage";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { BottomSheet } from "../../../../shared/ui/BottomSheet";
import { useFocusTrap } from "../../../../hooks/useFocusTrap";
import { useVisualIntensity } from "../../../../settings/visualIntensity";
import "./DokumenteView.css";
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
  const intensity = useVisualIntensity();
  const [db, update] = useDB();
  const [suche, setSuche] = useState("");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [notizInput, setNotizInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [actions, setActions] = useState<DokumentMeta | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [sortierung, setSortierung] = useState<"datum" | "name" | "groesse">("datum");
  const [vorschau, setVorschau] = useState<{ id: string; mime: string; name: string; art: "pdf" | "bild" | "text"; url?: string; text?: string } | null>(null);
  const vorschauUrl = useRef<string | null>(null);
  const previewRequest = useRef(0);
  const previewOpen = vorschau !== null;
  const previewRef = useFocusTrap<HTMLDivElement>(previewOpen);
  useEffect(() => {
    if (!previewOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [previewOpen]);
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
  const gefiltert = filterDokumente(docs, suche, tagFilter).sort((a, b) =>
    sortierung === "name" ? a.name.localeCompare(b.name)
      : sortierung === "groesse" ? b.size - a.size
        : b.datum.localeCompare(a.datum));

  const hochladen = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    let saved = 0;
    let skipped = 0;
    try {
      for (const file of Array.from(files)) {
        if (file.size > 25 * 1024 * 1024) {
          skipped++;
          showToast(`⚠️ „${file.name}" übersprungen (größer als 25 MB).`);
          continue;
        }
        const meta = neueDokumentMeta(file.name, file.type || "application/octet-stream", file.size, parseTags(tagsInput), notizInput.trim());
        await putFile(meta.id, file);
        await quelle.hinzufuegen(meta);
        saved++;
      }
      showToast(saved ? `${saved} Datei${saved === 1 ? "" : "en"} gespeichert${skipped ? ` · ${skipped} übersprungen` : ""}.` : "Keine Datei gespeichert. Die gewählten Dateien sind zu groß.");
      setTagsInput("");
      setNotizInput("");
      if (saved) setUploadOpen(false);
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
    const request = ++previewRequest.current;
    setLadeText(`Lade „${name}"…`);
    try {
      const blob = await getFile(id);
      if (!blob) throw new Error("Datei nicht in IndexedDB gefunden");
      const text = art === "text" ? await blob.text() : undefined;
      if (request !== previewRequest.current) return;
      if (vorschauUrl.current) { URL.revokeObjectURL(vorschauUrl.current); vorschauUrl.current = null; }
      if (art === "text") {
        setVorschau({ id, mime, name, art, text });
      } else {
        vorschauUrl.current = URL.createObjectURL(blob);
        setVorschauStatus("laedt");
        setVorschau({ id, mime, name, art, url: vorschauUrl.current });
      }
    } catch (e) {
      if (request !== previewRequest.current) return;
      console.error("Dokument-Vorschau fehlgeschlagen", e);
      setDateiFehler({ text: `„${name}" konnte nicht geöffnet werden.`, retry: () => oeffnen(id, name, mime) });
    } finally {
      if (request === previewRequest.current) setLadeText(null);
    }
  };

  const schliesseVorschau = () => {
    previewRequest.current++;
    setLadeText(null);
    if (vorschauUrl.current) { URL.revokeObjectURL(vorschauUrl.current); vorschauUrl.current = null; }
    setVorschau(null);
  };

  // Escape schließt die Vorschau; Blob-URL beim Unmount freigeben (kein Leak).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      previewRequest.current++;
      setLadeText(null);
      if (vorschauUrl.current) { URL.revokeObjectURL(vorschauUrl.current); vorschauUrl.current = null; }
      setVorschau(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      previewRequest.current++;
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
    setActions(null);
  };

  const typIcon = (mime: string) =>
    mime.includes("pdf") ? "📕" : mime.startsWith("image/") ? "🖼️" : mime.startsWith("text/") ? "📄" : "📎";

  return (
    <div className="red-documents-calm">
      <RedPage variant="workspace" title="Dokumentbibliothek" lead="Deine Dateien, lokal auf diesem Gerät."
        actions={<button type="button" className="red-documents-primary" onClick={() => setUploadOpen(true)} disabled={busy}><Plus size={18} aria-hidden="true" />{busy ? "Speichert …" : "Dateien hinzufügen"}</button>}>
      <div className="red-documents-search">
        <Search size={18} aria-hidden="true" />
        <input type="search" placeholder="Dateien, Tags oder Notizen suchen" aria-label="Dokumente durchsuchen" value={suche} onChange={(e) => setSuche(e.target.value)} />
        {tagFilter && <button type="button" onClick={() => setTagFilter(null)} aria-label="Tag-Filter entfernen">#{tagFilter} <X size={14} aria-hidden="true" /></button>}
      </div>
      <RedDisclosure title="Filter und Sortierung" hint={`${tagFilter ? "#" + tagFilter + " · " : ""}${sortierung === "datum" ? "Neueste zuerst" : sortierung === "name" ? "Name A–Z" : "Größte zuerst"}`}>
        <div className="red-documents-filters">
          <label>Sortierung<select aria-label="Sortierung" value={sortierung} onChange={(e) => setSortierung(e.target.value as "datum" | "name" | "groesse")}>
            <option value="datum">Neueste zuerst</option><option value="name">Name (A–Z)</option><option value="groesse">Größe (groß zuerst)</option>
          </select></label>
          <div className="red-documents-tags" aria-label="Tags">
            {tagWolke.map(({ tag, anzahl }) => <button type="button" key={tag} onClick={() => setTagFilter(tagFilter === tag ? null : tag)} aria-pressed={tagFilter === tag} title={`${anzahl} Dokumente`}>#{tag} <small>{anzahl}</small></button>)}
            {!tagWolke.length && <p>Noch keine Tags vergeben.</p>}
          </div>
        </div>
      </RedDisclosure>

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

      {/* The document stays the same object; only its presentation is quieter. */}
      {quelle.laedt ? <StatusMessage busy>Dokumente werden geladen …</StatusMessage> : gefiltert.length ? (
        <div className="red-documents-list" aria-label="Dokumentliste">
          {gefiltert.map((d) => <article key={d.id} className="red-document-row">
            <button type="button" className="red-document-open" onClick={() => oeffnen(d.id, d.name, d.mime)} aria-label={`${d.name} öffnen`}>
              <span className="red-document-type" aria-hidden="true">{typIcon(d.mime)}</span>
              <span><strong>{d.name}</strong><small>{fmtDate(d.datum)} · {formatSize(d.size)}{d.tags.length > 0 && <> · {d.tags.map((t) => "#" + t).join(" ")}</>}</small>{d.notiz && <small>{d.notiz}</small>}</span>
            </button>
            <button type="button" className="red-document-more" onClick={() => setActions(d)} aria-label={`Aktionen für ${d.name}`}><MoreHorizontal size={20} aria-hidden="true" /></button>
          </article>)}
        </div>
      ) : <div className="red-documents-empty">
        <FileText size={28} aria-hidden="true" />
        <p>{docs.length ? "Keine Treffer für diese Suche." : "Noch keine Dokumente. Füge deine erste Datei hinzu."}</p>
        {docs.length ? <button type="button" onClick={() => { setSuche(""); setTagFilter(null); }}>Filter zurücksetzen</button> : <button type="button" onClick={() => setUploadOpen(true)}>Dateien hinzufügen</button>}
      </div>}
      <RedDisclosure title="Speicherübersicht" hint="Dokumentzahl, Speicher und Tags">
        <RedPageGrid min="160px"><RedPageMetric label="Dokumente" value={String(stat.anzahl)} /><RedPageMetric label="Speicher" value={formatSize(stat.gesamtGroesse)} /><RedPageMetric label="Tags" value={String(stat.tagAnzahl)} /></RedPageGrid>
      </RedDisclosure>
      </RedPage>

      {createPortal(<div className="red-document-portals red-themed-portal" data-red-design="morph" data-theme-mode={db.theme.mode || "dunkel"} data-red-effects={intensity}>
        <BottomSheet open={uploadOpen} title="Dateien hinzufügen" description="Lokal auf diesem Gerät · maximal 25 MB pro Datei" onClose={() => setUploadOpen(false)}>
          <div className="red-documents-upload">
            <p>Wähle PDFs, Bilder, Textdateien oder andere Unterlagen. Deine Originaldateien werden nicht verändert.</p>
            <RedDisclosure title="Tags und Notiz" hint="Optional für die ausgewählten Dateien">
              <label>Tags<input value={tagsInput} disabled={busy} onChange={(event) => setTagsInput(event.target.value)} placeholder="Zum Beispiel Rechnung, 2026" /></label>
              <label>Notiz<input value={notizInput} disabled={busy} onChange={(event) => setNotizInput(event.target.value)} placeholder="Optional" /></label>
            </RedDisclosure>
            <input ref={fileInput} type="file" multiple disabled={busy} hidden aria-label="Dateien auswählen" onChange={(event) => { void hochladen(event.target.files); event.target.value = ""; }} />
            <button type="button" className="red-documents-primary" disabled={busy} onClick={() => fileInput.current?.click()}>{busy ? "Speichert …" : "Dateien wählen"}</button>
            {busy && <p role="status">Dateien werden gespeichert …</p>}
          </div>
        </BottomSheet>
        <BottomSheet open={actions !== null} title="Dateiaktionen" description={actions?.name} onClose={() => setActions(null)}>
          {actions && <div className="red-documents-tools">
            <button type="button" onClick={() => { void herunterladen(actions.id, actions.name); setActions(null); }}>Herunterladen</button>
            <button type="button" className="red-document-danger" onClick={() => { void loeschen(actions.id, actions.name).catch(() => showToast("Löschen fehlgeschlagen. Bitte erneut versuchen.")); }}>Löschen</button>
          </div>}
        </BottomSheet>
      </div>, document.body)}

      {/* In-App-Vorschau (PDF/Bild/Text) — sonst Download. Escape/Klick außerhalb schließt. */}
      {vorschau && createPortal(
        <div
          ref={previewRef} className="red-document-preview red-themed-portal" data-red-design="morph" data-theme-mode={db.theme.mode || "dunkel"} data-red-effects={intensity}
          role="dialog" aria-modal="true" aria-label={`Vorschau: ${vorschau.name}`}
          onClick={schliesseVorschau}
        >
          <header onClick={(event) => event.stopPropagation()}><span>{vorschau.name}</span><button type="button" onClick={schliesseVorschau} aria-label="Vorschau schließen"><X size={20} aria-hidden="true" />Schließen</button></header>
          <div className="red-document-paper" onClick={(e) => e.stopPropagation()}>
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
        </div>, document.body
      )}
    </div>
  );
}
