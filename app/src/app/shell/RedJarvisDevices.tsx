import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { File, FolderOpen, Image, Monitor, MousePointer2, ShieldCheck, Square, Video } from "lucide-react";
import { LocalDeviceAccess, previewKind, type DeviceFile } from "../../kernel/jarvis/LocalDeviceAccess";
import { formatNumber } from "../../utils/format";
import "./red-jarvis-devices.css";
import { RedJarvisDeviceLink } from "./RedJarvisDeviceLink";
import type { DeviceDescription } from "../../kernel/jarvis/deviceProtocol";

const PAGE_SIZE = 40;

function LocalPreview({ file, access }: { file: DeviceFile; access: LocalDeviceAccess }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let objectUrl = "";
    try { objectUrl = access.preview(file.id); setUrl(objectUrl); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Vorschau nicht verfügbar."); }
    return () => { if (objectUrl) access.releasePreview(objectUrl); };
  }, [access, file.id]);
  if (error) return <p role="alert">{error}</p>;
  if (!url) return <p role="status">Vorschau wird geöffnet …</p>;
  return previewKind(file.type) === "image"
    ? <img src={url} alt={file.name} onError={() => setError("Dieses Bild konnte nicht gelesen werden.")} />
    : <video src={url} controls playsInline preload="metadata" aria-label={file.name}
        onError={() => setError("Dieses Videoformat wird vom Browser nicht unterstützt.")} />;
}

function ScreenPreview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.srcObject = stream;
    return () => { video.srcObject = null; };
  }, [stream]);
  return <video ref={ref} autoPlay muted playsInline controls aria-label="Lokale Bildschirmvorschau" />;
}

/** A local preparation surface, explicitly NOT a connected-device list. */
interface RedJarvisDevicesProps {
  /**
   * Eingebettet unter einer Seite, die bereits „Deine Geräte" als Titel trägt.
   * Dann entfällt der eigene Seitenkopf — sonst stünde die Überschrift zweimal
   * und die Gliederung liefe h1 → h2 → h2 statt h1 → h2 → h3.
   * Standard `false`: alleinstehend bleibt die Fläche unverändert.
   */
  eingebettet?: boolean;
  /** DeviceRegistry remains the only saved source for this device's name. */
  beschreibung?: DeviceDescription;
}

export function RedJarvisDevices({ eingebettet = false, beschreibung }: RedJarvisDevicesProps = {}) {
  const [access] = useState(() => new LocalDeviceAccess());
  const state = useSyncExternalStore(access.subscribe, access.getSnapshot);
  const filesRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [filePickerKey, setFilePickerKey] = useState(0);
  const [connections, setConnections] = useState<string[]>([]);
  const [eigeneBeschreibung, setDevice] = useState<DeviceDescription>({ name: "Mein Laptop", kind: "laptop" });
  const device = beschreibung ?? eigeneBeschreibung;
  const [dateienOffen, setDateienOffen] = useState(false);
  const [bildschirmOffen, setBildschirmOffen] = useState(false);
  const captureSupported = window.isSecureContext && !!navigator.mediaDevices?.getDisplayMedia;
  const filtered = useMemo(() => state.files.filter((file) =>
    file.path.toLocaleLowerCase("de-CH").includes(query.toLocaleLowerCase("de-CH")) &&
    (kind === "all" || previewKind(file.type) === kind)), [state.files, query, kind]);
  const current = state.files.find((file) => file.id === selected);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageIndex = Math.min(page, pageCount - 1);

  useEffect(() => {
    folderRef.current?.setAttribute("webkitdirectory", "");
  }, [filePickerKey]);
  useEffect(() => {
    const stop = () => access.stopAll();
    window.addEventListener("pagehide", stop);
    return () => { window.removeEventListener("pagehide", stop); stop(); };
  }, [access]);

  const stopAll = () => {
    setConnections([]);
    access.stopAll(); setSelected(null); setError("");
    // Discard the input nodes too: a late picker change must not revive access.
    setFilePickerKey((value) => value + 1);
  };
  const chooseFiles = (files: FileList | null) => {
    if (!files?.length) return;
    try { access.selectFiles(Array.from(files)); setSelected(null); setPage(0); setError(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Die Auswahl konnte nicht gelesen werden."); }
  };
  const screen = () => {
    setError("");
    void access.startScreen(() => navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }))
      .catch((reason: unknown) => {
        setError(reason instanceof DOMException && ["NotAllowedError", "AbortError"].includes(reason.name)
          ? "Bildschirm nicht freigegeben. Deine Dateien bleiben unverändert."
          : "Bildschirmvorschau nicht möglich. Prüfe die Browserrechte und versuche es erneut.");
      });
  };

  return <section className="red-device" aria-label="Geräte und Freigaben">
    {!eingebettet && <div className="red-device-intro">
      <Monitor size={24} aria-hidden="true" />
      <div><h2>Deine Geräte. Klar geordnet.</h2><p>Laptop, Tablet und Handy – jedes Gerät mit seinen eigenen freigegebenen Dateien.</p></div>
    </div>}
    <p className="red-device-safety"><ShieldCheck size={17} aria-hidden="true" />
      Nur deine Auswahl wird geteilt, nie mit einer KI. Beim Verlassen dieser Seite enden alle Verbindungen.</p>
    <div className="red-device-bar">
      <span role="status">{connections.length ? `${connections.length} Gerätesitzung(en) angelegt` : state.files.length || state.screen || state.choosingScreen ? "Lokaler Zugriff aktiv" : "Kein Zugriff aktiv"}</span>
      <button type="button" onClick={stopAll} disabled={!connections.length && !state.files.length && !state.screen && !state.choosingScreen}>
        <Square size={14} aria-hidden="true" /> Alles stoppen</button>
    </div>

    <section className="red-device-section" aria-labelledby="device-list-title">
      <h3 id="device-list-title">Direkte Gerätesitzungen</h3>
      {!beschreibung && <div className="red-device-filter">
        <label>Name dieses Geräts<input value={device.name} maxLength={48} disabled={connections.length > 0} onChange={(event) => setDevice({ ...device, name: event.target.value })} /></label>
        <label>Gerätetyp<select value={device.kind} disabled={connections.length > 0} onChange={(event) => setDevice({ ...device, kind: event.target.value as DeviceDescription["kind"] })}>
          <option value="laptop">Laptop / PC</option><option value="tablet">Tablet</option><option value="phone">Handy</option>
        </select></label>
      </div>}
      <p>Verbindungen von {device.name || "diesem Gerät"}. Eine Sitzung teilt erst nach deiner zusätzlichen Freigabe Dateien oder Bildschirm.</p>
      <button id="red-device-connect" type="button" disabled={connections.length >= 4 || !device.name.trim() || typeof RTCPeerConnection === "undefined" || !window.isSecureContext}
        onClick={() => setConnections((items) => [...items, crypto.randomUUID()])}>Gerät verbinden</button>
      <p>Bis zu vier direkte Verbindungen im gleichen Netzwerk. Auf Handy und Tablet muss RED geöffnet bleiben. Ordner- und Bildschirmfreigaben hängen vom Browser ab.</p>
      {connections.map((id) => <RedJarvisDeviceLink key={id} access={access} local={device} onRemove={() => setConnections((items) => items.filter((item) => item !== id))} />)}
    </section>
    <details className="red-device-section" open={dateienOffen} onToggle={(event) => setDateienOffen(event.currentTarget.open)}>
      <summary id="device-files-title"><FolderOpen size={18} aria-hidden="true" /> Dateien, Fotos und Videos <small>{state.files.length ? `${formatNumber(state.files.length)} ausgewählt` : "Nichts ausgewählt"}</small></summary>
      <p>Wähle einzelne Dateien oder einen Ordner auf diesem Gerät. RED liest nur diese Auswahl und verändert keine Originale.</p>
      <div className="red-device-actions">
        <button type="button" onClick={() => filesRef.current?.click()}>Dateien auswählen</button>
        <button type="button" onClick={() => folderRef.current?.click()}>Ordner auswählen</button>
        {!!state.files.length && <button type="button" onClick={() => { access.revokeFiles(); setSelected(null); setFilePickerKey((value) => value + 1); }}>Auswahl aufheben</button>}
      </div>
      <input key={`files-${filePickerKey}`} ref={filesRef} type="file" multiple hidden onChange={(event) => { chooseFiles(event.target.files); event.target.value = ""; }} />
      <input key={`folder-${filePickerKey}`} ref={folderRef} type="file" multiple hidden onChange={(event) => { chooseFiles(event.target.files); event.target.value = ""; }} />
      {!!state.files.length && <>
        <div className="red-device-filter">
          <label>Dateien suchen<input value={query} type="search" onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Name oder Ordner …" /></label>
          <label>Ansicht<select value={kind} onChange={(event) => { setKind(event.target.value); setPage(0); }}>
            <option value="all">Alle Dateien</option><option value="image">Fotos</option><option value="video">Videos</option>
          </select></label>
        </div>
        <p>{formatNumber(filtered.length)} von {formatNumber(state.files.length)} Dateien · nur auf diesem Gerät</p>
        <ul className="red-device-files">
          {filtered.slice(pageIndex * PAGE_SIZE, (pageIndex + 1) * PAGE_SIZE).map((file) => {
            const type = previewKind(file.type);
            const Icon = type === "image" ? Image : type === "video" ? Video : File;
            return <li key={file.id}><Icon size={18} aria-hidden="true" /><div><strong>{file.name}</strong><small>{file.path} · {formatNumber(file.size / 1024, { maximumFractionDigits: 1 })} KiB</small></div>
              {type ? <button type="button" aria-label={`Vorschau: ${file.name}`} onClick={() => setSelected(file.id)}>Ansehen</button> : <small>Keine Vorschau</small>}
            </li>;
          })}
        </ul>
        {!filtered.length && <p>Keine Dateien passen zu deiner Suche.</p>}
        {pageCount > 1 && <div className="red-device-actions"><button type="button" disabled={pageIndex === 0} onClick={() => setPage(pageIndex - 1)}>Zurück</button><span>Seite {pageIndex + 1} / {pageCount}</span><button type="button" disabled={pageIndex + 1 === pageCount} onClick={() => setPage(pageIndex + 1)}>Nächste Seite</button></div>}
      </>}
      {current && <figure className="red-device-preview"><figcaption>{current.name}<button type="button" onClick={() => setSelected(null)}>Vorschau schliessen</button></figcaption><LocalPreview key={current.id} file={current} access={access} /></figure>}
    </details>

    <details className="red-device-section" open={bildschirmOffen} onToggle={(event) => setBildschirmOffen(event.currentTarget.open)}>
      <summary id="device-screen-title"><Monitor size={18} aria-hidden="true" /> Bildschirm ansehen <small>{state.screen ? "Lokale Vorschau aktiv" : "Nicht aktiv"}</small></summary>
      <p>Dein Browser fragt jedes Mal nach dem Fenster oder Bildschirm. Ohne Ton und ohne Aufnahme. Erst die zusätzliche Freigabe im Geräteeintrag überträgt die Vorschau.</p>
      <div className="red-device-actions">
        <button type="button" disabled={!captureSupported || !!state.screen || state.choosingScreen} onClick={screen}>{state.choosingScreen ? "Im Browser auswählen …" : "Bildschirm auswählen"}</button>
        {(state.screen || state.choosingScreen) && <button type="button" onClick={() => access.stopScreen()}>Bildschirm stoppen</button>}
      </div>
      {!captureSupported && <p>Hier nicht verfügbar. Verwende einen unterstützten Desktop-Browser über HTTPS oder localhost.</p>}
      {state.screen && <div className="red-device-preview"><ScreenPreview stream={state.screen} /></div>}
    </details>

    <details className="red-device-section">
      <summary id="device-control-title"><MousePointer2 size={18} aria-hidden="true" /> Fernsteuerung und Grenzen <small>Noch nicht eingerichtet</small></summary>
      <p>Für Maus und Tastatur braucht der andere Laptop eine Windows-Begleit-App mit eigener Freigabe. Die Browser-Verbindung erlaubt nur Dateien und Bildschirmansicht.</p>
      <button type="button" disabled aria-describedby="device-control-reason">Fernsteuerung nicht eingerichtet</button>
      <small id="device-control-reason">Windows-Begleit-App und Fernsteuerung sind noch nicht implementiert.</small>
    </details>
    {error && <p className="red-device-error" role="alert">{error}</p>}
  </section>;
}
