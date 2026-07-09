/* 📚 Lese-Bibliothek (LX-073): kurze, SELBST VERFASSTE Kurmancî-Lesetexte
 * (A1–A2), aufbauend auf dem Starter-Vokabular — eigene kuratierte Inhalte,
 * kein Lizenz-Risiko. Der Reader lädt sie 1-Klick; das Klick-Wörterbuch
 * und die Bekannt-Quote (LX-034) funktionieren sofort darauf. */

export interface LeseText {
  id: string;
  titel: string;
  niveau: "A1" | "A2";
  text: string;
  hinweis?: string;
}

export const LESE_BIBLIOTHEK: LeseText[] = [
  {
    id: "malbata-min", titel: "Malbata min", niveau: "A1",
    text: `Navê min Azad e. Ez bîst salî me.
Malbata min mezin e. Bavê min karker e û diya min mamoste ye.
Birayê min Rojhat e. Ew deh salî ye.
Xwişka min Berfîn e. Ew xwendekar e.
Em li malê bi hev re nan dixwin. Ez malbata xwe pir hez dikim.`,
    hinweis: "Familie vorstellen: Namen, Alter, Berufe.",
  },
  {
    id: "roja-min", titel: "Roja min", niveau: "A1",
    text: `Ez sibehê zû radibim. Ez av vedixwim û nan dixwim.
Paşê ez diçim kar. Karê min baş e.
Nîvro ez bi hevalan re nan dixwim.
Êvarê ez vedigerim malê. Ez pirtûkê dixwînim.
Şevê ez zû radizêm. Roja min xweş e.`,
    hinweis: "Tagesablauf mit Präsens-Verben (di- + Endung).",
  },
  {
    id: "li-bazare", titel: "Li bazarê", niveau: "A1",
    text: `Îro ez diçim bazarê. Bazar mezin e.
Ez sêv û nan dikirim. Sêv sor in û şîrîn in.
Nan germ e. Ez du kîlo sêv dixwazim.
Ev çend pere ye? Deh lîre ye.
Spas, bi xatirê te!`,
    hinweis: "Einkaufen: Zahlen, Preise, Höflichkeit.",
  },
  {
    id: "hewa", titel: "Hewa îro", niveau: "A1",
    text: `Îro hewa xweş e. Roj heye û ezman şîn e.
Duh baran barî. Hewa sar bû.
Sibê belkî berf dibare. Zivistan tê.
Ez zivistanê hez dikim, lê havîn xweştir e.
Havînê em diçin çiyê.`,
    hinweis: "Wetter und Jahreszeiten.",
  },
  {
    id: "newroz", titel: "Newroz", niveau: "A2",
    text: `Newroz cejna kurdan e. Ew di bîst û yekê adarê de tê pîrozkirin.
Mirov agir vêdixin û li dora agir govend digirin.
Jin û mêr cilên rengîn li xwe dikin.
Zarok jî pir kêfxweş in, ji ber ku dibistan girtî ye.
Newroz destpêka biharê ye. Her tişt ji nû ve şîn dibe.
Newroz pîroz be!`,
    hinweis: "Kultur: das Neujahrsfest — Vergangenheit + Passiv-Formen tauchen auf.",
  },
  {
    id: "hevale-min", titel: "Hevalê min", niveau: "A2",
    text: `Hevalê min ê herî baş Şivan e. Em ji zarokatiyê ve hev nas dikin.
Şivan li bajarekî din dijî, lê em her hefte bi telefonê diaxivin.
Par ez çûm ba wî. Me bi hev re gerek kir û pir ken.
Ew aşpêjekî baş e — wî ji min re xwarina kurdî çêkir.
Hevaltî tiştekî pir giranbiha ye.`,
    hinweis: "Freundschaft: Vergangenheit mit Ergativ (min/wî …).",
  },
  {
    id: "rewitiya-min", titel: "Rêwîtiya min", niveau: "A2",
    text: `Havîna par ez çûm Amedê. Rêwîtî dirêj bû, lê pir xweş bû.
Min sûrên Amedê dîtin. Ew pir kevn û bilind in.
Li çayxaneyê min çaya kurdî vexwar.
Mirovên bajêr pir dilgerm bûn. Wan alîkariya min kir.
Ez dixwazim sala tê dîsa biçim.`,
    hinweis: "Reisebericht: Präteritum, Ortsnamen, Ergativ.",
  },
  {
    id: "xwarina-kurdi", titel: "Xwarina kurdî", niveau: "A2",
    text: `Xwarina kurdî pir bi tam e. Xwarina min a hezkirî dolme ye.
Diya min dolmeyê bi birinc û sebze çêdike.
Em nanê germ bi penîr û zeytûnan dixwin.
Piştî xwarinê em çayê vedixwin. Çay li cem me pir girîng e.
Mêvan her tim li ser sifreyê cih digirin — ev kevneşopiya me ye.`,
    hinweis: "Essen & Gastfreundschaft — Ezafe-Ketten (xwarina min a hezkirî).",
  },
];
