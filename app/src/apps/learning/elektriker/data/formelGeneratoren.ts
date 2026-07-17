import type { FormelAufgabe } from "../services/ElektrikerService";

/* ============================================================
 * ⚡ Zusätzliche Formeltrainer-Generatoren (Team Lernwerk) — vertiefen den
 * bestehenden Trainer um 10 prüfungsnahe Themen (Kosten, Wirkungsgrad, Trafo,
 * Spannungsteiler, Wechselstrom, Leiterwiderstand, Ladung, Kondensator,
 * Frequenz). Reine Logik, gleiche FormelAufgabe-Form; wird in ElektrikerService
 * zum bestehenden Pool gemerged. `pruefeFormelAntwort` gilt unverändert (1 %).
 * ============================================================ */

function pick<T>(werte: T[]): T {
  return werte[Math.floor(Math.random() * werte.length)];
}

export const FORMEL_GENERATOREN_PLUS: (() => FormelAufgabe)[] = [
  () => { // Stromkosten
    const P = pick([1000, 1500, 2000, 2500]), t = pick([2, 4, 6, 8]), preis = pick([0.2, 0.25, 0.3]);
    const kWh = (P / 1000) * t, kosten = kWh * preis;
    return { thema: "Stromkosten", frage: `Ein ${P}-W-Gerät läuft ${t} h bei ${preis} CHF/kWh. Was kostet der Betrieb?`, einheit: "CHF", loesung: kosten, weg: `Kosten = (P÷1000)·t·Preis = ${kWh} kWh · ${preis} = ${kosten.toFixed(2)} CHF` };
  },
  () => { // Wirkungsgrad
    const Pab = pick([800, 1200, 1500]), Pzu = Pab + pick([100, 200, 300]);
    const eta = (Pab / Pzu) * 100;
    return { thema: "Wirkungsgrad", frage: `Ein Motor nimmt ${Pzu} W auf und gibt ${Pab} W ab. Wie gross ist der Wirkungsgrad η (in %)?`, einheit: "%", loesung: eta, weg: `η = Pab ÷ Pzu · 100 % = ${Pab} ÷ ${Pzu} · 100 = ${eta.toFixed(1)} %` };
  },
  () => { // Transformator: U2
    const U1 = pick([230, 400]), N1 = pick([500, 1000]), N2 = pick([50, 100, 250]);
    const U2 = (U1 * N2) / N1;
    return { thema: "Transformator", frage: `Primär ${U1} V bei ${N1} Windungen, sekundär ${N2} Windungen. Welche Sekundärspannung U2?`, einheit: "V", loesung: U2, weg: `U2 = U1 · N2 ÷ N1 = ${U1} · ${N2} ÷ ${N1} = ${U2.toFixed(1)} V` };
  },
  () => { // Spannungsteiler (unbelastet)
    const Ue = pick([12, 24, 230]), R1 = pick([100, 220, 470]), R2 = pick([100, 330, 680]);
    const Ua = (Ue * R2) / (R1 + R2);
    return { thema: "Spannungsteiler", frage: `Unbelasteter Teiler: Ue = ${Ue} V, R1 = ${R1} Ω, R2 = ${R2} Ω. Welche Spannung Ua fällt über R2 ab?`, einheit: "V", loesung: Ua, weg: `Ua = Ue · R2 ÷ (R1+R2) = ${Ue} · ${R2} ÷ ${R1 + R2} = ${Ua.toFixed(2)} V` };
  },
  () => { // Scheinleistung
    const U = 230, I = pick([2, 5, 8]);
    const S = U * I;
    return { thema: "Scheinleistung", frage: `Einphasig ${U} V, ${I} A. Wie gross ist die Scheinleistung S?`, einheit: "VA", loesung: S, weg: `S = U · I = ${U} · ${I} = ${S} VA` };
  },
  () => { // Leistungsfaktor cosφ
    const P = pick([800, 1200, 1600]), S = P + pick([200, 400, 600]);
    const cos = P / S;
    return { thema: "Leistungsfaktor", frage: `Wirkleistung ${P} W, Scheinleistung ${S} VA. Wie gross ist cosφ?`, einheit: "", loesung: cos, weg: `cosφ = P ÷ S = ${P} ÷ ${S} = ${cos.toFixed(3)}` };
  },
  () => { // Leiterwiderstand
    const rho = 0.0178, l = pick([50, 100, 150]), A = pick([1.5, 2.5, 4]);
    const R = (rho * l) / A;
    return { thema: "Leiterwiderstand", frage: `Kupferleiter (ρ = 0.0178 Ω·mm²/m), Länge ${l} m, Querschnitt ${A} mm². Welchen Widerstand R hat er?`, einheit: "Ω", loesung: R, weg: `R = ρ · l ÷ A = 0.0178 · ${l} ÷ ${A} = ${R.toFixed(3)} Ω` };
  },
  () => { // Ladung Q = I·t
    const I = pick([2, 5, 10]), t = pick([10, 30, 60]);
    const Q = I * t;
    return { thema: "Ladung", frage: `${I} A fliessen ${t} s lang. Welche Ladung Q wird transportiert?`, einheit: "C", loesung: Q, weg: `Q = I · t = ${I} · ${t} = ${Q} C` };
  },
  () => { // Kondensator-Ladung
    const C = pick([100, 220, 470]), U = pick([10, 24, 50]);
    const Q = C * U;
    return { thema: "Kondensator", frage: `Kondensator ${C} µF an ${U} V. Welche Ladung Q speichert er (in µC)?`, einheit: "µC", loesung: Q, weg: `Q = C · U = ${C} µF · ${U} V = ${Q} µC` };
  },
  () => { // Frequenz f = 1/T
    const T = pick([0.02, 0.01, 0.04]);
    const f = 1 / T;
    return { thema: "Frequenz", frage: `Eine Schwingung hat die Periodendauer T = ${T} s. Wie gross ist die Frequenz f?`, einheit: "Hz", loesung: f, weg: `f = 1 ÷ T = 1 ÷ ${T} = ${f.toFixed(0)} Hz` };
  },
  () => { // Kondensatoren in Reihe
    const c1 = pick([10, 22, 47]), c2 = pick([10, 33, 100]);
    const c = 1 / (1 / c1 + 1 / c2);
    return { thema: "Kondensator-Reihe", frage: `Zwei Kondensatoren ${c1} µF und ${c2} µF in Reihe. Gesamtkapazität?`, einheit: "µF", loesung: c, weg: `1/C = 1/${c1} + 1/${c2} → C = ${c.toFixed(2)} µF` };
  },
  () => { // Kondensatoren parallel
    const c1 = pick([10, 22, 47]), c2 = pick([10, 33, 100]);
    return { thema: "Kondensator-Parallel", frage: `Zwei Kondensatoren ${c1} µF und ${c2} µF parallel. Gesamtkapazität?`, einheit: "µF", loesung: c1 + c2, weg: `C = C1 + C2 = ${c1} + ${c2} = ${c1 + c2} µF` };
  },
  () => { // Kapazitiver Blindwiderstand
    const c = pick([4.7, 10, 22]);
    const xc = 1 / (2 * Math.PI * 50 * c * 1e-6);
    return { thema: "Kapazitiver Blindwiderstand", frage: `Kondensator ${c} µF an 50 Hz. Wie gross ist der Blindwiderstand XC?`, einheit: "Ω", loesung: xc, weg: `XC = 1 ÷ (2·π·f·C) = 1 ÷ (2·π·50·${c}·10⁻⁶) = ${xc.toFixed(1)} Ω` };
  },
  () => { // Induktiver Blindwiderstand
    const l = pick([50, 100, 200]);
    const xl = 2 * Math.PI * 50 * l * 1e-3;
    return { thema: "Induktiver Blindwiderstand", frage: `Spule ${l} mH an 50 Hz. Wie gross ist der Blindwiderstand XL?`, einheit: "Ω", loesung: xl, weg: `XL = 2·π·f·L = 2·π·50·${l}·10⁻³ = ${xl.toFixed(1)} Ω` };
  },
  () => { // Sternschaltung: Strangspannung
    const ul = pick([400, 230]);
    const uph = ul / Math.sqrt(3);
    return { thema: "Sternschaltung", frage: `Aussenleiterspannung ${ul} V. Wie gross ist die Strangspannung im Stern?`, einheit: "V", loesung: uph, weg: `U_strang = U_L ÷ √3 = ${ul} ÷ 1.732 = ${uph.toFixed(1)} V` };
  },
  () => { // Wärmemenge Wasser
    const m = pick([1, 2, 5]), dT = pick([20, 40, 60]);
    const q = m * 4.187 * dT;
    return { thema: "Wärmemenge", frage: `${m} kg Wasser (c = 4.187 kJ/(kg·K)) um ${dT} K erwärmen. Welche Wärmemenge Q (in kJ)?`, einheit: "kJ", loesung: q, weg: `Q = m·c·ΔT = ${m}·4.187·${dT} = ${q.toFixed(1)} kJ` };
  },
  () => { // Blindleistung aus S und P (3-4-5-Muster)
    const p = pick([600, 800, 1200]), s = p * 1.25;
    const qBlind = Math.sqrt(s * s - p * p);
    return { thema: "Blindleistung", frage: `Wirkleistung ${p} W, Scheinleistung ${s} VA. Wie gross ist die Blindleistung Q?`, einheit: "var", loesung: qBlind, weg: `Q = √(S² − P²) = √(${s}² − ${p}²) = ${qBlind.toFixed(0)} var` };
  },
  () => { // Wirkungsgrad-Kette
    const p1 = pick([80, 90, 95]), p2 = pick([70, 85, 90]);
    const eta = (p1 * p2) / 100;
    return { thema: "Wirkungsgrad-Kette", frage: `Zwei Stufen mit η1 = ${p1}% und η2 = ${p2}%. Wie gross ist der Gesamtwirkungsgrad (in %)?`, einheit: "%", loesung: eta, weg: `η_ges = η1·η2 = ${p1}%·${p2}% = ${eta.toFixed(1)} %` };
  },
];
