/* Minimaler localStorage-Shim für Unit-Tests in node — der DBStore wird beim
 * Import instanziiert und liest localStorage. Kein jsdom nötig (reine Logik). */
const speicher = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => speicher.get(k) ?? null,
  setItem: (k: string, v: string) => { speicher.set(k, String(v)); },
  removeItem: (k: string) => { speicher.delete(k); },
  clear: () => { speicher.clear(); },
  key: (i: number) => [...speicher.keys()][i] ?? null,
  get length() { return speicher.size; },
};
