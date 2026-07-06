/* 📖 Konjugation Kurmancî (Vision 2.0, Säule 10 — Sprachlabor).
 *
 * EHRLICHER Ansatz: Kurmancî-Präsensstämme sind unregelmäßig (xwarin →
 * di-xw-im, dîtin → di-bîn-im) — deshalb KURATIERTE Stämme je Verb statt
 * riskanter Auto-Ableitung. Die Personal-Endungen sind regelmäßig und
 * werden per Regel angehängt: -im, -î, -e, -in, -in, -in (Präsens mit
 * di-Präfix; Präfix-Verben wie ve-xwarin schieben di- HINTER den Präfix).
 * Präteritum: Vergangenheitsstamm = Infinitiv ohne -in/-n.
 * ⚠️ Ergativ: Transitive Verben richten sich im Präteritum nach dem
 * OBJEKT (min sêv xwar) — die Tabelle zeigt das ehrlich an.
 * Kuratiert v1 (18 Kernverben) — Korrekturen willkommen. */

export type Konjugation = {
  inf: string;
  ue: string;
  stamm: string;          // Präsensstamm
  praefix?: string;       // z. B. "ve" (vexwarin → ve-di-xw-im)
  transitiv: boolean;
  praesens?: string[];    // Override für unregelmäßige Verben (6 Formen)
  bemerkung?: string;
};

export const PRONOMEN = ["ez", "tu", "ew", "em", "hûn", "ew"];
export const ERGATIV_PRONOMEN = ["min", "te", "wî/wê", "me", "we", "wan"];
const ENDUNGEN = ["im", "î", "e", "in", "in", "in"];

export const KONJUGATIONEN: Konjugation[] = [
  { inf: "kirin", ue: "machen, tun", stamm: "k", transitiv: true },
  { inf: "xwarin", ue: "essen", stamm: "xw", transitiv: true },
  { inf: "vexwarin", ue: "trinken", stamm: "xw", praefix: "ve", transitiv: true },
  { inf: "çûn", ue: "gehen", stamm: "ç", transitiv: false },
  { inf: "hatin", ue: "kommen", stamm: "ê", transitiv: false,
    praesens: ["têm", "têyî", "tê", "tên", "tên", "tên"], bemerkung: "Unregelmäßig: di+ê verschmilzt zu tê." },
  { inf: "dîtin", ue: "sehen", stamm: "bîn", transitiv: true },
  { inf: "zanîn", ue: "wissen, kennen", stamm: "zan", transitiv: true },
  { inf: "xwendin", ue: "lesen, lernen", stamm: "xwîn", transitiv: true },
  { inf: "nivîsîn", ue: "schreiben", stamm: "nivîs", transitiv: true },
  { inf: "gotin", ue: "sagen", stamm: "bêj", transitiv: true },
  { inf: "dan", ue: "geben", stamm: "d", transitiv: true },
  { inf: "girtin", ue: "nehmen, fangen", stamm: "gir", transitiv: true },
  { inf: "ketin", ue: "fallen", stamm: "kev", transitiv: false },
  { inf: "man", ue: "bleiben", stamm: "mîn", transitiv: false },
  { inf: "kirîn", ue: "kaufen", stamm: "kir", transitiv: true },
  { inf: "firotin", ue: "verkaufen", stamm: "firoş", transitiv: true },
  { inf: "xwestin", ue: "wollen, wünschen", stamm: "xwaz", transitiv: true },
  { inf: "karîn", ue: "können", stamm: "kar", transitiv: true },
];

export type KonjugationsTabelle = {
  inf: string;
  ue: string;
  transitiv: boolean;
  bemerkung?: string;
  praesens: { pronomen: string; form: string }[];
  praeteritum: { pronomen: string; form: string }[];
};

/** Vollständige Tabellen für ein Verb — null, wenn nicht kuratiert. */
export function konjugiere(infinitiv: string): KonjugationsTabelle | null {
  const k = KONJUGATIONEN.find((x) => x.inf === infinitiv.trim().toLowerCase());
  if (!k) return null;
  const praesens = (k.praesens
    ?? ENDUNGEN.map((e) => `${k.praefix ?? ""}di${k.stamm}${e}`))
    .map((form, i) => ({ pronomen: PRONOMEN[i], form }));
  // Vergangenheitsstamm: Infinitiv ohne -in bzw. -n
  const vStamm = k.inf.endsWith("in") ? k.inf.slice(0, -2) : k.inf.slice(0, -1);
  // Endungen im Präteritum: nach Konsonant -im/-î/–/-in, nach Vokal -m/-yî/–/-n
  const vokal = /[aeêiîouû]$/.test(vStamm);
  const vEndungen = vokal ? ["m", "yî", "", "n", "n", "n"] : ["im", "î", "", "in", "in", "in"];
  const praeteritum = k.transitiv
    // Ergativ: Subjekt in Obliquus-Form, Verb richtet sich nach dem Objekt
    ? ERGATIV_PRONOMEN.map((p) => ({ pronomen: p, form: `… ${vStamm}` }))
    : vEndungen.map((e, i) => ({ pronomen: PRONOMEN[i], form: `${vStamm}${e}` }));
  return { inf: k.inf, ue: k.ue, transitiv: k.transitiv, bemerkung: k.bemerkung, praesens, praeteritum };
}
