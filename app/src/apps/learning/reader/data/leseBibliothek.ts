/* 📚 Lese-Bibliothek (LX-073): kurze, SELBST VERFASSTE Kurmancî-Lesetexte
 * (A1–A2), aufbauend auf dem Starter-Vokabular — eigene kuratierte Inhalte,
 * kein Lizenz-Risiko. Der Reader lädt sie 1-Klick; das Klick-Wörterbuch
 * und die Bekannt-Quote (LX-034) funktionieren sofort darauf. */

export interface LeseText {
  id: string;
  titel: string;
  niveau: "A1" | "A2" | "B1";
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
Em li malê bi hev re nan dixwin. Ez ji malbata xwe pir hez dikim.`,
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
Par ez çûm ba wî. Me bi hev re ger kir û em pir kenîn.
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
  {
    id: "li-dibistane", titel: "Li dibistanê", niveau: "A1",
    text: `Ez diçim dibistanê. Dibistana min nêzîkî malê ye.
Mamosteya min pir baş e. Navê wê Zîn e.
Em dixwînin û dinivîsin. Ez hînî tiştên nû dibim.
Hevalên min li dibistanê ne. Em bi hev re dilîzin.
Piştî dibistanê ez vedigerim malê.`,
    hinweis: "Schule: Grundverben xwendin/nivîsîn/hîn bûn.",
  },
  {
    id: "bajare-min", titel: "Bajarê min", niveau: "A2",
    text: `Ez li bajarekî mezin dijîm. Bajarê min kevn û xweş e.
Li navenda bajêr bazarek heye. Her roj mirov lê pir in.
Nêzîkî mala me parkek heye. Êvaran em li wir digerin.
Otobus û trên di bajêr de diçin û tên.
Ez bajarê xwe hez dikim, lê carinan deng pir zêde ye.`,
    hinweis: "Stadt & Orte: heye/hene, Präpositionen li/di…de.",
  },
  {
    id: "tendurusti", titel: "Tenduristî", niveau: "A2",
    text: `Tenduristî ji her tiştî girîngtir e.
Ez her roj av vedixwim û fêkî dixwim.
Sibehan ez werzîşê dikim. Ez nîv saetê dibezim.
Şevê ez heşt saetan radizêm. Xew pir girîng e.
Eger ez nexweş bibim, ez diçim ba bijîşk.
Laşê saxlem, hişê saxlem!`,
    hinweis: "Gesundheit: Komparativ (girîngtir), Konditional (eger).",
  },
  {
    id: "cejna-dawet", titel: "Dawetek li gund", niveau: "A2",
    text: `Hefteya borî em çûn dawetekê li gund.
Bûk û zava pir bedew bûn. Hemû gund hat.
Mirovan govend girt û stran gotin.
Dahol û zirne heta nîvê şevê lêdan.
Me xwarinên xweş xwarin û çay vexwar.
Dawet cejna hevgirtinê ye — her kes kêfxweş bû.`,
    hinweis: "Feste: Vergangenheit Plural, Kultur-Vokabular (govend, dahol).",
  },
  {
    id: "salen-zarokatiye", titel: "Salên zarokatiyê", niveau: "B1",
    text: `Dema ez zarok bûm, em li gundekî biçûk dijiyan.
Havînan em heta êvarê li derve dilîstin. Kesî li saetê nedinêrî.
Dapîra min her şev ji me re çîrok digotin. Dengê wê hê jî di guhê min de ye.
Zivistanan berf dibarî û rê digirtin. Wê demê gund ji dinyayê qut dibû,
lê em qet ne tenê bûn — mala me her tim tijî mirov bû.
Îro ez li bajêr dijîm, lê dilê min hê jî li wî gundî ye.`,
    hinweis: "Erinnerungen: Imperfekt (di-…-in in der Vergangenheit), Nebensätze mit dema.",
  },
  {
    id: "xewna-min", titel: "Xewna min", niveau: "B1",
    text: `Her mirovî xewnek heye. Xewna min ew e ku ez rojekê pirtûkekê binivîsim.
Ez dixwazim çîrokên gundê xwe, yên dapîra xwe û yên zimanê xwe binivîsim,
da ku ew neyên jibîrkirin.
Ji bo vê yekê ez her roj hînî zimanê xwe dibim û nivîsandinê diceribînim.
Rê dirêj e û carinan zehmet e, lê ez bawer im:
Kî ku dest pê bike, ew ê rojekê bigihîje armanca xwe.`,
    hinweis: "Ziele & Träume: Konjunktiv (bi-), Finalsätze mit da ku / ji bo.",
  },
  {
    id: "reya-avahi", titel: "Rê û rêwî", niveau: "B1",
    text: `Rêwîtiya bi trênê ya herî xweş e, dibêjin — û ez bawer dikim.
Meha borî ez bi trênê çûm bajarekî dûr. Li pencereyê çiya, deşt û gund derbas dibûn.
Li kêleka min pîrejinek rûniştibû. Me dest bi axaftinê kir.
Wê ji min re got ku ew çil sal in her sal heman rêwîtiyê dike,
ji ber ku keça wê li wî bajarî dijî.
Dema em gihîştin, me xatir ji hev xwest. Rêwîtî ne tenê rê ye — mirov jî ne.`,
    hinweis: "Erzählung: Plusquamperfekt (rûniştibû), indirekte Rede mit ku.",
  },
  {
    id: "ziman-u-nasname", titel: "Ziman û nasname", niveau: "B1",
    text: `Ziman ne tenê amûrek axaftinê ye — ew nasnameya mirov e.
Kesê ku zimanê xwe hîn dibe, dîroka xwe, çanda xwe û malbata xwe nas dike.
Her peyvek çîrokek e: „av", „agir", „mal" — ev peyv bi hezaran sal in tên gotin.
Îro em dikarin bi alîkariya pirtûk, muzîk û teknolojiyê hînî zimanê xwe bibin.
Girîng ew e ku em her roj piçekê pêş ve biçin.
Dilo, zimanê te xezîneya te ye — wê biparêze!`,
    hinweis: "Sprache & Identität: Relativsätze mit ku, Imperativ (biparêze).",
  },
  /* ===== Inhalts-Welle L7 (2026-07-19): 8 weitere selbst verfasste Texte ===== */
  {
    id: "werzis", titel: "Werzîş", niveau: "A1",
    text: `Ez ji werzîşê hez dikim. Her roj ez dibezim.
Birayê min futbolê dilîze. Ew pir bilez e.
Em bi hev re diçin parkê. Li parkê hewa paqij e.
Piştî werzîşê ez av vedixwim.
Werzîş ji bo tenduristiyê pir baş e.`,
    hinweis: "Sport: einfache Präsens-Sätze, ji bo (für).",
  },
  {
    id: "mala-me", titel: "Mala me", niveau: "A1",
    text: `Mala me piçûk e, lê pir xweş e.
Du ode hene. Odeya min biçûktir e.
Li odeya min maseyek û kursiyek heye.
Diya min li metbexê xwarinê çêdike. Bêhna xwarinê xweş e.
Ez li mala xwe kêfxweş im.`,
    hinweis: "Wohnung: heye/hene (es gibt), Steigerung mit -tir.",
  },
  {
    id: "kare-elektrike", titel: "Karê elektrîkê", niveau: "A2",
    text: `Ez elektrîkvan im. Ez li şantiyê dixebitim.
Sibehê ez amûrên xwe hildigirim û diçim kar.
Ez kabloyan datînim û lampeyan girêdidim.
Ewlehî pir girîng e: berî kar, em elektrîkê digirin û kontrol dikin.
Karê min carinan dijwar e, lê ez jê hez dikim.
Êvarê ez westiyayî me, lê dilxweş im — ronahî bi destê min vêdikeve.`,
    hinweis: "Beruf Elektriker: Werkzeuge, Sicherheit zuerst — Wortschatz der Baustelle.",
  },
  {
    id: "muzika-kurdi", titel: "Muzîka kurdî", niveau: "A2",
    text: `Muzîka kurdî pir dewlemend e.
Dengbêj çîrokên kevn bi stranan dibêjin.
Sazên kurdî saz, def û zirne ne.
Li dawetan mirov govend digirin û stranan dibêjin.
Ez her roj muzîkê guhdarî dikim.
Strana ku ez jê pir hez dikim, strana dayika min e.`,
    hinweis: "Kultur: Dengbêj-Tradition, Relativsatz mit ku.",
  },
  {
    id: "car-demsal", titel: "Çar demsal", niveau: "A2",
    text: `Sal çar demsal in: bihar, havîn, payîz û zivistan.
Biharê dar şîn dibin û kulîlk vedibin.
Havînê roj germ e. Em diçin ber avê.
Payîzê pelên daran zer dibin û dikevin.
Zivistanê berf dibare. Zarok bi berfê dilîzin.
Her demsalê xweşiya xwe heye.`,
    hinweis: "Jahreszeiten: Zeit-Adverbiale (Biharê, Havînê …) am Satzanfang.",
  },
  {
    id: "ciyayen-kurdistane", titel: "Çiyayên Kurdistanê", niveau: "B1",
    text: `Kurdistan welatê çiyayan e.
Çiyayên bilind bi berfê spî ne û di nav wan de gelî û çem hene.
Mirovên gund biharê bi keriyên xwe derdikevin zozanan.
Li zozanan jiyan sade ye: konê reş, şîr, penîr û hewa paqij.
Gava payîz tê, ew vedigerin gundên xwe.
Ev jiyana kevn îro hêdî hêdî diguhere, lê bîranîna wê di stranan de dijî.`,
    hinweis: "Landeskunde: Almwirtschaft (zozan), gava (wenn/als), Wandel.",
  },
  {
    id: "teknoloji-u-jiyan", titel: "Teknolojî û jiyana me", niveau: "B1",
    text: `Teknolojiyê jiyana me pir guherandiye.
Berê mirovan name dinivîsandin û bi rojan li bendê diman.
Îro em bi telefonê di çirkeyekê de digihîjin hev.
Lê her tişt ne baş e: carinan em pir li ekranê dinêrin û hindik bi hev re diaxivin.
Divê em teknolojiyê bi aqil bi kar bînin.
Amûr ji bo mirovan in — ne mirov ji bo amûran.`,
    hinweis: "Erörterung: Perfekt (guherandiye), Imperfekt (dinivîsandin), divê + Konjunktiv.",
  },
  {
    id: "xwendina-pirtukan", titel: "Xwendina pirtûkan", niveau: "B1",
    text: `Xwendin pencereya cîhanê ye.
Bi pirtûkan em diçin welatên dûr û demên kevn.
Kesê ku dixwîne, tenê namîne: hezar heval û hezar jiyan bi wî re ne.
Her êvar ez nîv saetê dixwînim. Hêdî hêdî zimanê min dewlemendtir dibe.
Pirtûkeke baş wek hevalekî baş e: her carê tiştekî nû dide te.`,
    hinweis: "Lesen als Thema: bildhafte Sprache, Ezafe-Ketten, wek (wie).",
  },
];
