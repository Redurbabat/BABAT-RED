/** Session-only browser access. No uploads, persistence, AI access or OS input.
 * The file picker and getDisplayMedia remain mandatory local consent surfaces.
 * Remote pairing must not reuse this local preview as a remote authorization.
 */
export interface DeviceFile {
  id: string;
  name: string;
  path: string;
  size: number;
  type: string;
}

export interface DeviceAccessSnapshot {
  files: readonly DeviceFile[];
  screen: MediaStream | null;
  choosingScreen: boolean;
  revision: number;
}

export const MAX_SELECTED_FILES = 20_000;
export const MAX_PREVIEW_BYTES = 128 * 1024 * 1024;

export function previewKind(type: string): "image" | "video" | null {
  // No HTML, SVG, PDF, or active documents in the preview surface.
  if (/^image\/(png|jpeg|webp|gif|avif|bmp)$/.test(type)) return "image";
  if (/^video\/(mp4|webm|ogg|quicktime)$/.test(type)) return "video";
  return null;
}

export class LocalDeviceAccess {
  private state: DeviceAccessSnapshot = { files: [], screen: null, choosingScreen: false, revision: 0 };
  private files = new Map<string, File>();
  private urls = new Set<string>();
  private listeners = new Set<() => void>();
  private generation = 0;

  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private publish(patch: Partial<DeviceAccessSnapshot>) {
    this.state = { ...this.state, ...patch, revision: this.state.revision + 1 };
    this.listeners.forEach((listener) => listener());
  }

  /** Called only from a file-input change event, never from a remote message. */
  selectFiles(selected: readonly File[]) {
    if (selected.length > MAX_SELECTED_FILES) throw new Error("Bitte einen kleineren Ordner mit höchstens 20'000 Dateien auswählen.");
    this.revokeFiles();
    const files = selected.map((file): DeviceFile => {
      const id = crypto.randomUUID();
      this.files.set(id, file);
      return { id, name: file.name, path: file.webkitRelativePath || file.name, size: file.size, type: file.type };
    });
    this.publish({ files });
  }

  /** Snapshot only for an explicit, recipient-specific Share click. */
  selectedForSharing(): ReadonlyMap<string, File> { return new Map(this.files); }

  /** Only a raster image or video chosen on this device can get a blob URL. */
  preview(id: string): string {
    const file = this.files.get(id);
    if (!file) throw new Error("Diese Dateiauswahl ist nicht mehr verfügbar.");
    if (!previewKind(file.type)) throw new Error("Für diesen Dateityp gibt es keine sichere Vorschau.");
    if (file.size > MAX_PREVIEW_BYTES) throw new Error("Diese Datei ist für die lokale Vorschau zu gross (maximal 128 MiB).");
    const url = URL.createObjectURL(file);
    this.urls.add(url);
    return url;
  }
  releasePreview(url: string) {
    if (this.urls.delete(url)) URL.revokeObjectURL(url);
  }
  revokeFiles() {
    this.files.clear();
    this.urls.forEach((url) => URL.revokeObjectURL(url));
    this.urls.clear();
    this.publish({ files: [] });
  }

  /** Invoke synchronously from a local click to preserve transient activation. */
  async startScreen(capture: () => Promise<MediaStream>): Promise<void> {
    if (this.state.choosingScreen || this.state.screen) return;
    const generation = this.generation;
    this.publish({ choosingScreen: true });
    try {
      const stream = await capture();
      // Closing the panel or hitting Stop invalidates pending OS dialogs too.
      if (generation !== this.generation) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const tracks = stream.getVideoTracks();
      if (!tracks.length || tracks.every((track) => track.readyState === "ended")) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error("Der Browser hat keinen aktiven Bildschirm freigegeben.");
      }
      this.publish({ screen: stream });
      tracks.forEach((track) => track.addEventListener("ended", () => {
        if (this.state.screen === stream) this.stopScreen();
      }, { once: true }));
    } finally {
      if (generation === this.generation) this.publish({ choosingScreen: false });
    }
  }
  stopScreen() {
    this.generation += 1;
    const stream = this.state.screen;
    this.publish({ screen: null, choosingScreen: false });
    stream?.getTracks().forEach((track) => track.stop());
  }
  stopAll() {
    this.stopScreen();
    this.revokeFiles();
  }
}
