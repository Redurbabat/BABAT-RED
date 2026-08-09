/* 🔄 SW-Update-Banner (500er #448): meldet dem Nutzer sichtbar, wenn eine neue
 * App-Version bereitsteht — statt still auf den nächsten Voll-Reload zu warten.
 * Bewusst rein DOM-basiert (kein React-Coupling), damit es auch ausserhalb des
 * App-Baums greift. Wird nur bei einem ECHTEN Update gezeigt (nicht beim
 * Erstbesuch): Bedingung ist ein bereits aktiver Controller. */

let bannerGezeigt = false;

function zeigeBanner(
  reg: ServiceWorkerRegistration,
  updateWorker: ServiceWorker | null = reg.waiting,
): void {
  if (bannerGezeigt || document.getElementById("red-sw-update")) return;
  bannerGezeigt = true;
  const bar = document.createElement("div");
  bar.id = "red-sw-update";
  bar.setAttribute("role", "status");
  const text = document.createElement("span");
  text.textContent = "Neue BABAT RED Version verfügbar.";
  const laden = document.createElement("button");
  laden.type = "button";
  laden.className = "red-sw-laden";
  laden.textContent = "Jetzt neu laden";
  laden.addEventListener("click", () => {
    const worker = reg.waiting ?? updateWorker;
    if (!worker) return;
    laden.disabled = true;
    // Eingaben mit onBlur-Commit (Beträge, Messwerte, Settings) zuerst lokal
    // abschließen. Passwort- und Dateifelder werden niemals angefasst.
    const active = document.activeElement;
    if (active instanceof HTMLInputElement && !["password", "file"].includes(active.type)) active.blur();
    else if (active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement) active.blur();
    window.dispatchEvent(new CustomEvent("red-before-app-update"));
    laden.textContent = "Wird geladen …";
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => location.reload(),
      { once: true },
    );
    worker.postMessage({ type: "SKIP_WAITING" });
  });
  const spaeter = document.createElement("button");
  spaeter.type = "button";
  spaeter.className = "red-sw-x";
  spaeter.setAttribute("aria-label", "Später");
  spaeter.textContent = "✕";
  spaeter.addEventListener("click", () => bar.remove());
  bar.append(text, laden, spaeter);
  document.body.appendChild(bar);
}

export function ueberwacheSwUpdate(reg: ServiceWorkerRegistration): void {
  // War beim Öffnen des Tabs schon ein neuer Worker installiert? → sofort melden.
  if (reg.waiting && reg.active) zeigeBanner(reg);
  reg.addEventListener("updatefound", () => {
    // A controller can belong to another scope (for example the root worker).
    // Only an active worker in this registration proves this is an update.
    const warUpdate = Boolean(reg.active);
    const neu = reg.installing;
    if (!neu) return;
    neu.addEventListener("statechange", () => {
      // „installed" + es gab schon einen Controller = echtes Update (kein Erstbesuch).
      if (neu.state === "installed" && warUpdate) {
        zeigeBanner(reg, neu);
      }
    });
  });
}
