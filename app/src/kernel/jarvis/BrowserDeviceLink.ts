import { CHUNK_SIZE, DeviceMessage, TRANSFER_LIMIT, readPairingCode, type DeviceDescription, type RemoteFileInfo } from "./deviceProtocol";

interface LinkState {
  status: "idle" | "pairing" | "connected" | "closed";
  remote: DeviceDescription | null;
  files: readonly RemoteFileInfo[];
  sharedCount: number;
  receiving: string | null;
  received: { file: RemoteFileInfo; blob: Blob } | null;
  error: string;
  sharingScreen: boolean;
  remoteScreen: MediaStream | null;
}

/** Manual, single-peer, encrypted WebRTC connection. No server or background
 * discovery. No STUN/TURN: intended for reachable peers in the same LAN.
 * Opening a connection alone exposes NO filenames or file contents.
 */
export class BrowserDeviceLink {
  private state: LinkState = { status: "idle", remote: null, files: [], sharedCount: 0, receiving: null, received: null, error: "", sharingScreen: false, remoteScreen: null };
  private listeners = new Set<() => void>();
  private pc: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;
  private session = "";
  private expires = 0;
  private closed = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private shared = new Map<string, File>();
  private shareGeneration = 0;
  private catalog: RemoteFileInfo[] | null = null;
  private incoming: { file: RemoteFileInfo; chunks: ArrayBuffer[]; size: number; started: boolean } | null = null;
  private downloadTimer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private video: RTCRtpTransceiver | null = null;
  private remoteVideo: MediaStream | null = null;
  private remoteScreenEnabled = false;
  private screenGeneration = 0;
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private publish(patch: Partial<LinkState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach((listener) => listener()); }

  private create() {
    if (this.pc || this.closed) throw new Error("Bitte eine neue Verbindung anlegen.");
    this.pc = new RTCPeerConnection({ iceServers: [] });
    this.pc.ontrack = (event) => {
      if (event.track.kind !== "video") return;
      this.remoteVideo = new MediaStream([event.track]);
      if (this.remoteScreenEnabled) this.publish({ remoteScreen: this.remoteVideo });
      event.track.onended = () => this.publish({ remoteScreen: null });
    };
    this.pc.onconnectionstatechange = () => {
      if (["failed", "disconnected", "closed"].includes(this.pc?.connectionState ?? "")) this.close();
    };
    this.timer = setTimeout(() => this.close(), 10 * 60_000);
    this.publish({ status: "pairing" });
    return this.pc;
  }
  private wire(channel: RTCDataChannel) {
    if (this.channel) { channel.close(); return; }
    this.channel = channel;
    channel.binaryType = "arraybuffer";
    channel.onopen = () => {
      if (this.closed || Date.now() > this.expires) { this.close(); return; }
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.close(), 30 * 60_000);
      this.publish({ status: "connected" });
    };
    channel.onclose = () => this.close();
    channel.onerror = () => this.close();
    channel.onmessage = (event) => {
      try { this.receive(event.data); }
      catch { this.close(); this.publish({ error: "Verbindung wegen ungültiger Daten beendet." }); }
    };
  }
  private async code(local: DeviceDescription): Promise<string> {
    const pc = this.pc!;
    if (pc.iceGatheringState !== "complete") await new Promise<void>((resolve, reject) => {
      const finish = () => { clearTimeout(timeout); pc.removeEventListener("icegatheringstatechange", changed); };
      const changed = () => { if (pc.iceGatheringState === "complete") { finish(); resolve(); } };
      const timeout = setTimeout(() => { finish(); reject(new Error("Keine Netzwerkadresse gefunden. Bitte erneut verbinden.")); }, 8_000);
      pc.addEventListener("icegatheringstatechange", changed);
    });
    if (this.closed || !pc.localDescription) throw new Error("Die Verbindung wurde beendet.");
    return JSON.stringify({ protocol: "red-device-1", session: this.session, ...local, expires: this.expires, type: pc.localDescription.type, sdp: pc.localDescription.sdp });
  }
  async offer(local: DeviceDescription) {
    const pc = this.create();
    this.video = pc.addTransceiver("video", { direction: "sendrecv" });
    this.session = crypto.randomUUID(); this.expires = Date.now() + 10 * 60_000;
    this.wire(pc.createDataChannel("red-files", { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer());
    return this.code(local);
  }
  async answer(text: string, local: DeviceDescription) {
    const offer = readPairingCode(text);
    if (offer.type !== "offer") throw new Error("Hier wird der Einladungscode des anderen Geräts benötigt.");
    const pc = this.create();
    this.session = offer.session; this.expires = offer.expires;
    this.publish({ remote: { name: offer.name, kind: offer.kind } });
    pc.ondatachannel = (event) => this.wire(event.channel);
    await pc.setRemoteDescription({ type: offer.type, sdp: offer.sdp });
    this.video = pc.getTransceivers().find((item) => item.receiver.track.kind === "video") ?? null;
    if (this.video) this.video.direction = "sendrecv";
    await pc.setLocalDescription(await pc.createAnswer());
    return this.code(local);
  }
  async finish(text: string) {
    const answer = readPairingCode(text);
    if (!this.pc || this.pc.signalingState !== "have-local-offer" || answer.type !== "answer" || answer.session !== this.session || answer.expires !== this.expires) throw new Error("Die Antwort gehört nicht zu dieser Einladung.");
    this.publish({ remote: { name: answer.name, kind: answer.kind } });
    await this.pc.setRemoteDescription({ type: answer.type, sdp: answer.sdp });
  }
  private send(message: object) {
    if (this.channel?.readyState !== "open" || this.closed) throw new Error("Das Gerät ist nicht verbunden.");
    this.channel.send(JSON.stringify(message));
  }
  private async drain() {
    const start = Date.now();
    while (this.channel && this.channel.bufferedAmount > 256 * 1024) {
      if (this.closed || Date.now() - start > 15_000) throw new Error("Die Übertragung wurde unterbrochen.");
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    if (this.closed || this.channel?.readyState !== "open") throw new Error("Verbindung beendet.");
  }

  /** Explicit recipient-specific consent, separate from local file selection. */
  async shareFiles(files: ReadonlyMap<string, File>) {
    if (this.state.status !== "connected") throw new Error("Zuerst das Gerät verbinden.");
    if (files.size > 20_000) throw new Error("Zu viele Dateien.");
    const generation = ++this.shareGeneration;
    this.shared = new Map(files);
    this.publish({ sharedCount: files.size });
    this.send({ type: "catalog-start" });
    for (const [id, file] of files) {
      await this.drain();
      if (generation !== this.shareGeneration) return;
      this.send({ type: "file", file: { id, name: file.name, path: file.webkitRelativePath || file.name, size: file.size, type: file.type } });
    }
    if (generation === this.shareGeneration) this.send({ type: "catalog-end" });
  }
  revokeFiles() {
    this.shareGeneration += 1; this.shared.clear();
    this.publish({ sharedCount: 0 });
    if (this.channel?.readyState === "open" && !this.closed) this.send({ type: "revoke" });
  }
  async shareScreen(stream: MediaStream) {
    if (this.state.status !== "connected" || !this.video) throw new Error("Bildschirmverbindung nicht verfügbar.");
    const track = stream.getVideoTracks().find((item) => item.readyState === "live");
    if (!track) throw new Error("Zuerst lokal einen Bildschirm auswählen.");
    const generation = ++this.screenGeneration;
    await this.video.sender.replaceTrack(track);
    if (generation !== this.screenGeneration || this.closed) return;
    this.send({ type: "screen", enabled: true });
    this.publish({ sharingScreen: true });
    track.addEventListener("ended", () => {
      if (generation === this.screenGeneration) this.stopSharingScreen();
    }, { once: true });
  }
  stopSharingScreen() {
    this.screenGeneration += 1;
    // Call replaceTrack synchronously so queued replacements retain ordering.
    void this.video?.sender.replaceTrack(null).catch(() => this.close());
    if (this.channel?.readyState === "open" && !this.closed) this.send({ type: "screen", enabled: false });
    this.publish({ sharingScreen: false });
  }
  request(id: string) {
    const file = this.state.files.find((item) => item.id === id);
    if (!file || this.incoming) throw new Error("Datei fehlt oder eine Übertragung läuft bereits.");
    if (file.size > TRANSFER_LIMIT) throw new Error("Die Browser-Übertragung ist auf 128 MiB pro Datei begrenzt.");
    this.send({ type: "request", id });
    this.incoming = { file, chunks: [], size: 0, started: false };
    this.publish({ receiving: id, received: null, error: "" });
    this.downloadTimer = setTimeout(() => {
      this.close(); this.publish({ error: "Übertragung nach zwei Minuten ohne Abschluss beendet." });
    }, 120_000);
  }
  clearReceived() { this.publish({ received: null }); }
  private clearIncoming() { this.incoming = null; clearTimeout(this.downloadTimer); this.publish({ receiving: null }); }
  private receive(data: unknown) {
    if (this.closed) return;
    if (data instanceof ArrayBuffer) {
      if (!this.incoming?.started || data.byteLength > CHUNK_SIZE || data.byteLength === 0 || this.incoming.size + data.byteLength > this.incoming.file.size) throw new Error("Ungültiger Dateiblock.");
      this.incoming.chunks.push(data); this.incoming.size += data.byteLength;
      return;
    }
    if (typeof data !== "string" || data.length > 16_384) throw new Error("Ungültige Nachricht.");
    const message = DeviceMessage.parse(JSON.parse(data));
    switch (message.type) {
      case "catalog-start": this.clearIncoming(); this.catalog = []; this.publish({ files: [], received: null }); break;
      case "file":
        if (!this.catalog || this.catalog.length >= 20_000) throw new Error("Ungültiger Katalog.");
        this.catalog.push(message.file); break;
      case "catalog-end":
        if (!this.catalog || new Set(this.catalog.map((file) => file.id)).size !== this.catalog.length) throw new Error("Ungültiger Katalog.");
        this.publish({ files: this.catalog }); this.catalog = null; break;
      case "revoke": this.clearIncoming(); this.catalog = null; this.publish({ files: [], received: null }); break;
      case "request": void this.sendFile(message.id).catch(() => this.close()); break;
      case "start":
        if (!this.incoming || this.incoming.file.id !== message.id || this.incoming.started) throw new Error("Unerwartete Datei.");
        this.incoming.started = true; break;
      case "end": {
        const incoming = this.incoming;
        if (!incoming?.started || incoming.file.id !== message.id || incoming.size !== incoming.file.size) throw new Error("Unvollständige Datei.");
        this.publish({ received: { file: incoming.file, blob: new Blob(incoming.chunks, { type: incoming.file.type }) } });
        this.clearIncoming(); break;
      }
      case "unavailable":
        if (this.incoming?.file.id === message.id) { this.clearIncoming(); this.publish({ error: "Diese Datei ist nicht mehr freigegeben oder zu gross." }); }
        break;
      case "screen":
        this.remoteScreenEnabled = message.enabled;
        this.publish({ remoteScreen: message.enabled ? this.remoteVideo : null }); break;
    }
  }
  private async sendFile(id: string) {
    const file = this.shared.get(id);
    if (!file || file.size > TRANSFER_LIMIT || this.sending) { this.send({ type: "unavailable", id }); return; }
    this.sending = true;
    const generation = this.shareGeneration;
    try {
      this.send({ type: "start", id });
      for (let offset = 0; offset < file.size; offset += CHUNK_SIZE) {
        const chunk = await file.slice(offset, offset + CHUNK_SIZE).arrayBuffer();
        await this.drain();
        if (this.closed || generation !== this.shareGeneration || !this.shared.has(id)) return;
        this.channel!.send(chunk);
      }
      if (!this.closed && generation === this.shareGeneration) this.send({ type: "end", id });
    } finally { this.sending = false; }
  }
  close = () => {
    if (!this.pc && this.state.status === "idle") return;
    if (this.closed) return;
    this.closed = true; this.shareGeneration += 1; this.screenGeneration += 1;
    this.shared.clear(); this.catalog = null; this.clearIncoming(); clearTimeout(this.timer);
    this.channel?.close(); this.pc?.close();
    this.remoteVideo = null;
    this.publish({ status: "closed", files: [], sharedCount: 0, received: null, sharingScreen: false, remoteScreen: null });
  };
}
