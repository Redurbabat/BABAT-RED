export const PWA_VISIT_KEY = "red:pwa:visits";
export const PWA_DISMISSED_KEY = "red:pwa:install-dismissed";

export function nextPwaVisit(previous: string | null): number {
  const parsed = Number.parseInt(previous ?? "0", 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) + 1 : 1;
}

export function mayOfferPwaInstall(visits: number, dismissed: boolean, standalone: boolean): boolean {
  return visits >= 3 && !dismissed && !standalone;
}
