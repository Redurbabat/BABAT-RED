/* ============================================================
 * 🖐 Gesten-Detektoren (Teil B, Gesten-Welle 1) — REINE Zustandsmaschinen,
 * ohne Web-APIs, damit die Erkennungs-Mathematik unit-testbar ist (Vitest).
 * Die Sensor-Anbindung (Mikro-Analyser, DeviceMotion) lebt im GestenService.
 *
 * Empfindlichkeit 1 (streng) · 2 (normal) · 3 (locker) skaliert die Schwellen.
 * ============================================================ */

export type Empfindlichkeit = 1 | 2 | 3;

const FAKTOR: Record<Empfindlichkeit, number> = { 1: 1.35, 2: 1, 3: 0.75 };

/** 👏 B18: Doppel-Klatschen = 2 kurze Laut-Transienten im Abstand 120–700 ms.
 * schritt() bekommt den Mikro-RMS (0..1) + Zeitstempel und meldet true GENAU
 * beim zweiten Klatschen. Refraktärzeit verhindert Dauerfeuer. */
export class KlatschDetektor {
  private letzterKlatsch = 0;
  private letzteAusloesung = -100000; // weit zurück — sonst blockt die Refraktärzeit den Start
  private vorherLaut = false;
  private empfindlichkeit: Empfindlichkeit;

  constructor(empfindlichkeit: Empfindlichkeit = 2) { this.empfindlichkeit = empfindlichkeit; }
  setzeEmpfindlichkeit(e: Empfindlichkeit) { this.empfindlichkeit = e; }

  schritt(rms: number, jetzt: number): boolean {
    const schwelle = 0.22 * FAKTOR[this.empfindlichkeit];
    const laut = rms >= schwelle;
    // steigende Flanke = ein Klatschen (Transient)
    const klatsch = laut && !this.vorherLaut;
    this.vorherLaut = laut;
    if (!klatsch) return false;
    if (jetzt - this.letzteAusloesung < 1200) return false; // Refraktär
    const abstand = jetzt - this.letzterKlatsch;
    this.letzterKlatsch = jetzt;
    if (abstand >= 120 && abstand <= 700) {
      this.letzteAusloesung = jetzt;
      this.letzterKlatsch = 0;
      return true; // 👏👏 erkannt
    }
    return false;
  }
}

/** 🎵 B17: Pfeifen = ein DOMINANTER schmalbandiger Ton zwischen ~900–3200 Hz,
 * der über mehrere Frames anhält. schritt() bekommt das Frequenz-Spektrum
 * (Uint8Array), die Bin-Breite in Hz und den Zeitstempel. */
export class PfeifDetektor {
  private seit = 0;
  private empfindlichkeit: Empfindlichkeit;

  constructor(empfindlichkeit: Empfindlichkeit = 2) { this.empfindlichkeit = empfindlichkeit; }
  setzeEmpfindlichkeit(e: Empfindlichkeit) { this.empfindlichkeit = e; }

  schritt(spektrum: Uint8Array | number[], binHz: number, jetzt: number): boolean {
    const von = Math.floor(900 / binHz);
    const bis = Math.min(spektrum.length - 1, Math.ceil(3200 / binHz));
    let peak = 0;
    let peakWert = 0;
    let summe = 0;
    for (let i = 0; i < spektrum.length; i++) {
      summe += spektrum[i];
      if (i >= von && i <= bis && spektrum[i] > peakWert) { peakWert = spektrum[i]; peak = i; }
    }
    const mittel = summe / spektrum.length;
    const stark = peakWert > 150 * FAKTOR[this.empfindlichkeit];
    // schmalbandig: der Peak muss den Durchschnitt DEUTLICH überragen (Ton, kein Rauschen)
    const dominant = mittel > 0 ? peakWert / mittel > 4.5 : false;
    const imBand = peak >= von && peak <= bis;
    if (stark && dominant && imBand) {
      if (!this.seit) this.seit = jetzt;
      if (jetzt - this.seit >= 350) {
        this.seit = 0;
        return true; // 🎵 anhaltendes Pfeifen erkannt
      }
    } else {
      this.seit = 0;
    }
    return false;
  }
}

/** 📳 B15: Schütteln = ≥3 starke Beschleunigungs-Spitzen innerhalb von 1,2 s.
 * schritt() bekommt den Betrag der Beschleunigung (m/s², ohne Gravitation). */
export class SchuettelDetektor {
  private spitzen: number[] = [];
  private letzteAusloesung = -100000; // weit zurück — sonst blockt die Sperrzeit den Start
  private vorherStark = false;
  private empfindlichkeit: Empfindlichkeit;

  constructor(empfindlichkeit: Empfindlichkeit = 2) { this.empfindlichkeit = empfindlichkeit; }
  setzeEmpfindlichkeit(e: Empfindlichkeit) { this.empfindlichkeit = e; }

  schritt(betrag: number, jetzt: number): boolean {
    const schwelle = 14 * FAKTOR[this.empfindlichkeit];
    const stark = betrag >= schwelle;
    const spitze = stark && !this.vorherStark;
    this.vorherStark = stark;
    if (spitze) this.spitzen.push(jetzt);
    this.spitzen = this.spitzen.filter((t) => jetzt - t <= 1200);
    if (this.spitzen.length >= 3 && jetzt - this.letzteAusloesung > 2000) {
      this.letzteAusloesung = jetzt;
      this.spitzen = [];
      return true; // 📳 geschüttelt
    }
    return false;
  }
}
