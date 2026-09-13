import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import { BrowserDeviceLink } from "../../kernel/jarvis/BrowserDeviceLink";
import type { DeviceDescription } from "../../kernel/jarvis/deviceProtocol";
import { LocalDeviceAccess, previewKind } from "../../kernel/jarvis/LocalDeviceAccess";
import { formatNumber } from "../../utils/format";

function ReceivedFile({ link }: { link: BrowserDeviceLink }) {
  const state = useSyncExternalStore(link.subscribe, link.getSnapshot);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!state.received) { setUrl(""); return; }
    const objectUrl = URL.createObjectURL(state.received.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [state.received]);
  if (!state.received || !url) return null;
  const kind = previewKind(state.received.file.type);
  return <figure className="red-device-preview">
    <figcaption>{state.received.file.name}<button type="button" onClick={() => link.clearReceived()}>Vorschau schliessen</button></figcaption>
    {kind === "image" && <img src={url} alt={state.received.file.name} />}
    {kind === "video" && <video src={url} controls playsInline preload="metadata" aria-label={state.received.file.name} />}
    <a href={url} download={state.received.file.name.replace(/[\\/\u0000-\u001f]/g, "_")}>Datei auf diesem Gerät speichern</a>
    <p>Nur erwartete Dateien öffnen. Gespeicherte Kopien bleiben auch nach dem Ende der Freigabe erhalten.</p>
  </figure>;
}

function RemoteScreen({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.srcObject = stream;
    return () => { video.srcObject = null; };
  }, [stream]);
  return <video ref={ref} autoPlay muted controls playsInline aria-label="Bildschirm des verbundenen Geräts" />;
}

export function RedJarvisDeviceLink({ access, local, onRemove }: { access: LocalDeviceAccess; local: DeviceDescription; onRemove: () => void }) {
  const [link] = useState(() => new BrowserDeviceLink());
  const state = useSyncExternalStore(link.subscribe, link.getSnapshot);
  const localAccess = useSyncExternalStore(access.subscribe, access.getSnapshot);
  const localFiles = localAccess.files;
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [isOffer, setIsOffer] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(40);
  const [kopierStatus, setKopierStatus] = useState("");
  const codeRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    let previous = access.getSnapshot().files;
    let previousScreen = access.getSnapshot().screen;
    const unsubscribe = access.subscribe(() => {
      const files = access.getSnapshot().files;
      if (files !== previous) { previous = files; link.revokeFiles(); }
      const screen = access.getSnapshot().screen;
      if (screen !== previousScreen) { previousScreen = screen; link.stopSharingScreen(); }
    });
    window.addEventListener("pagehide", link.close);
    return () => { unsubscribe(); window.removeEventListener("pagehide", link.close); link.close(); };
  }, [link, access]);
  const run = async (action: () => Promise<void>) => {
    setError(""); setBusy(true);
    try { await action(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Verbindung fehlgeschlagen."); }
    finally { setBusy(false); }
  };
  const files = state.files.filter((file) =>
    (filter === "all" || (filter === "other" ? !previewKind(file.type) : previewKind(file.type) === filter)) &&
    file.path.toLocaleLowerCase("de-CH").includes(query.toLocaleLowerCase("de-CH")));
  const Icon = state.remote?.kind === "phone" ? Smartphone : state.remote?.kind === "tablet" ? Tablet : Laptop;
  return <article className="red-peer" aria-label={state.remote?.name || "Neue Geräteverbindung"}>
    <header><Icon size={22} aria-hidden="true" /><div><h3>{state.remote?.name || "Gerät verbinden"}</h3>
      <small role="status">{{ idle: "Noch nicht gekoppelt", pairing: "Kopplung läuft · Code gilt 10 Minuten", connected: "Verbunden · Sitzung maximal 30 Minuten", closed: "Verbindung beendet" }[state.status]}</small></div>
      <button type="button" onClick={onRemove}>{state.status === "connected" ? "Trennen" : "Entfernen"}</button></header>
    {state.status === "idle" && <>
      <p>Auf beiden Geräten: Einstellungen → Geräte. Tausche Codes nur mit deinem eigenen Gerät im gleichen Netzwerk aus. RED prüft kein Benutzerkonto.</p>
      <button type="button" disabled={busy || !local.name.trim()} onClick={() => void run(async () => { setIsOffer(true); setCode(await link.offer(local)); })}>Einladung erstellen</button>
    </>}
    {(state.status === "idle" || state.status === "pairing") && <>
      {code && <label className="red-peer-code">{isOffer ? "1. Diesen Einladungscode am anderen Gerät einfügen" : "2. Diesen Antwortcode an das erste Gerät zurückgeben"}
        <textarea ref={codeRef} readOnly value={code} rows={3} spellCheck={false} />
        <button type="button" onClick={() => {
          codeRef.current?.focus(); codeRef.current?.select();
          if (!navigator.clipboard?.writeText) { setKopierStatus("Code markiert. Bitte über das Kopiermenü kopieren."); return; }
          void navigator.clipboard.writeText(code).then(() => setKopierStatus("Verbindungscode kopiert."), () => setKopierStatus("Code markiert. Bitte über das Kopiermenü kopieren."));
        }}>Code kopieren</button>
        {kopierStatus && <small role="status">{kopierStatus}</small>}
        <small>Vertraulich: Der Code enthält Netzwerk-Verbindungsdaten. Nicht öffentlich teilen.</small>
      </label>}
      {(!code || isOffer) && <label className="red-peer-code">{isOffer && code ? "3. Antwortcode des anderen Geräts" : "Oder: Einladungscode des anderen Geräts"}
        <textarea value={input} rows={3} spellCheck={false} maxLength={65_536} onChange={(event) => setInput(event.target.value)} />
        <button type="button" disabled={busy || !input.trim() || !local.name.trim()} onClick={() => void run(async () => {
          if (isOffer && code) { await link.finish(input); setInput(""); }
          else { setIsOffer(false); setCode(await link.answer(input, local)); setInput(""); }
        })}>{isOffer && code ? "Verbindung bestätigen" : "Einladung annehmen und Antwort erstellen"}</button>
      </label>}
      <p>Kein Online-Relay eingerichtet. Wenn die Verbindung nicht zustande kommt, können WLAN-Isolation, Firewall oder Browser die direkte Verbindung verhindern.</p>
    </>}
    {state.status === "connected" && <>
      <p>Du entscheidest für <strong>{state.remote?.name}</strong>, welche Daten dieses Gerät sehen darf.</p>
      <div className="red-device-actions">
        <button type="button" disabled={busy || !localFiles.length} onClick={() => void run(() => link.shareFiles(access.selectedForSharing()))}>
          {formatNumber(localFiles.length)} ausgewählte Dateien für dieses Gerät freigeben</button>
        {!!state.sharedCount && <button type="button" onClick={() => link.revokeFiles()}>Dateifreigabe widerrufen</button>}
      </div>
      <p>{formatNumber(state.sharedCount)} eigene Dateien freigegeben · {formatNumber(state.files.length)} Dateien vom anderen Gerät</p>
      {!localFiles.length && <p>Eigene Dateien wählst du unten unter „Dateien, Fotos und Videos“ aus.</p>}
      <div className="red-device-filter">
        <label>Auf diesem Gerät suchen<input type="search" value={query} placeholder="Datei oder Ordner …" onChange={(event) => { setQuery(event.target.value); setShown(40); }} /></label>
        <label>Dateityp<select value={filter} onChange={(event) => { setFilter(event.target.value); setShown(40); }}><option value="all">Alles</option><option value="image">Fotos</option><option value="video">Videos</option><option value="other">Andere Dateien</option></select></label>
      </div>
      {!state.files.length && <p>Hier erscheint erst etwas, wenn du auf dem anderen Gerät Dateien für diese Verbindung freigibst.</p>}
      <ul className="red-device-files">{files.slice(0, shown).map((file) => <li key={file.id}>
        <div><strong>{file.name}</strong><small>{file.path} · {formatNumber(file.size / 1024, { maximumFractionDigits: 1 })} KiB</small></div>
        <button type="button" disabled={!!state.receiving || file.size > 128 * 1024 * 1024} title={file.size > 128 * 1024 * 1024 ? "Maximal 128 MiB pro Datei" : undefined}
          onClick={() => { try { link.request(file.id); } catch (reason) { setError(reason instanceof Error ? reason.message : "Datei nicht verfügbar."); } }}>
          {state.receiving === file.id ? "Wird übertragen …" : "Datei abrufen"}</button>
      </li>)}</ul>
      {files.length > shown && <button type="button" onClick={() => setShown(shown + 40)}>Weitere Dateien anzeigen</button>}
      <ReceivedFile link={link} />
      <h3>Bildschirm</h3>
      <div className="red-device-actions">
        <button type="button" disabled={busy || !localAccess.screen || state.sharingScreen} onClick={() => void run(() => link.shareScreen(localAccess.screen!))}>Bildschirm für dieses Gerät freigeben</button>
        {state.sharingScreen && <button type="button" onClick={() => link.stopSharingScreen()}>Bildschirmfreigabe widerrufen</button>}
      </div>
      {!localAccess.screen && <p>Zum Teilen zuerst unten einen Bildschirm lokal auswählen. Auf Handy und Tablet ist Bildschirmaufnahme nicht in jedem Browser verfügbar; einen freigegebenen Laptop-Bildschirm kannst du hier ansehen.</p>}
      {state.remoteScreen && <div className="red-device-preview"><RemoteScreen stream={state.remoteScreen} /></div>}
      <p>Nur ansehen: Maus und Tastatur werden nicht fernbedient.</p>
    </>}
    {(error || state.error) && <p role="alert" className="red-device-error">{error || state.error}</p>}
  </article>;
}
