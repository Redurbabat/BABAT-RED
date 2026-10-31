import { Map, Marker, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";

// Nur die tatsächlich verwendeten Laufzeit-Exporte laden. Der Worker wird von
// Vite versioniert und separat bei Kartenbedarf geladen, nicht mit der Shell.
// Kein CDN, keine neue Abhängigkeit und keine aufgeweichte CSP.
const runtime = { Map, Marker, NavigationControl, Popup };
export type MaplibreRuntime = typeof runtime;
let workerReady: Promise<void> | undefined;

export async function loadMaplibre(): Promise<MaplibreRuntime> {
  workerReady ??= import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url")
    .then(({ default: workerUrl }) => { setWorkerUrl(workerUrl); })
    .catch(error => { workerReady = undefined; throw error; });
  await workerReady;
  return runtime;
}
