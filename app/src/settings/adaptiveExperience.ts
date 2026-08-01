export type AdaptiveSignals = {
  saveData?: boolean;
  effectiveType?: string;
  batteryLevel?: number;
  batteryCharging?: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  viewportWidth?: number;
};

export function shouldReduceExperience(signals: AdaptiveSignals): boolean {
  if (signals.saveData) return true;
  if (signals.effectiveType === "slow-2g" || signals.effectiveType === "2g") return true;
  if (signals.batteryCharging === false && (signals.batteryLevel ?? 1) <= 0.2) return true;
  return false;
}

export function isConstrainedExperience(signals: AdaptiveSignals): boolean {
  return shouldReduceExperience(signals)
    || (signals.viewportWidth ?? 9999) <= 480
    || (signals.deviceMemory ?? 8) <= 2
    || (signals.hardwareConcurrency ?? 8) <= 2;
}

export function adaptiveCanvasDpr(signals: AdaptiveSignals, maximum = 2): number {
  let cap = maximum;
  if ((signals.viewportWidth ?? 9999) <= 640) cap = Math.min(cap, 1.25);
  if ((signals.deviceMemory ?? 8) <= 4 || (signals.hardwareConcurrency ?? 8) <= 4) cap = Math.min(cap, 1.25);
  if (shouldReduceExperience(signals)) cap = Math.min(cap, 1);
  return Math.max(1, Math.min(signals.viewportWidth === 0 ? 1 : globalThis.devicePixelRatio || 1, cap));
}

export function browserAdaptiveSignals(): AdaptiveSignals {
  const navigatorWithHints = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return {
    saveData: navigatorWithHints.connection?.saveData,
    effectiveType: navigatorWithHints.connection?.effectiveType,
    deviceMemory: navigatorWithHints.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    viewportWidth: window.innerWidth,
  };
}

export function adaptiveCanvasDprForBrowser(maximum = 2): number {
  return adaptiveCanvasDpr(browserAdaptiveSignals(), maximum);
}
