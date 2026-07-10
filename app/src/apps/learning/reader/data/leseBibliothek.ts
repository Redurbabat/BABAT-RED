/* 📚 Lese-Bibliothek (LX-073): kurze, SELBST VERFASSTE Kurmancî-Lesetexte
 * (A1–A2), aufbauend auf dem Starter-Vokabular — eigene kuratierte Inhalte,
 * kein Lizenz-Risiko. Der Reader lädt sie 1-Klick; das Klick-Wörterbuch
 * und die Bekannt-Quote (LX-034) funktionieren sofort darauf. */

export interface LeseText {
  id: string;
  titel: string;
  niveau: "A1" | "A2" | "B1" | "B2";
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
    text: `Her mirovê xewnek heye. Xewna min ew e ku ez rojekê pirtûkekê binivîsim.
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
  /* 500er #132: 4 B2-Texte (selbst verfasst) — Arbeit, Gesellschaft, Geschichte, Technik. */
  {
    id: "kar-u-mafên-karkeran", titel: "Kar û mafên karkeran", niveau: "B2",
    text: `Karkirin beşek girîng a jiyana mirovan e, lê divê mirov mafên xwe jî baş bizanibe.
Li gelek welatan qanûn diyar dikin ka karker çend saetan dikare bixebite,
û çi heqê wî yê betlaneyê û sîgorteyê heye.
Dema ku karvan û karker li hev nekin, sendîka dikevin navberê û bi navê karkeran diaxivin.
Peymaneke nivîskî ya kar divê şert û mercan zelal bike:
meaş, dema xebatê, û divê çi bê kirin heke pirsgirêkek derkeve.
Karkerekî ku mafên xwe nas dike, dikare bi rûmet bixebite —
ne ji tirsê, lê ji ber ku dizane ligel wî qanûn heye.`,
    hinweis: "Arbeit & Recht: Passivkonstruktionen (bê kirin), Bedingungssätze mit heke.",
  },
  {
    id: "civak-u-guherîn", titel: "Civak û guherîn", niveau: "B2",
    text: `Her civak bi demê re diguhere. Tiştên ku berî sed salî ne mumkin bûn, îro asayî ne.
Berê gundî li gund diman û piraniya wan cotkar bûn;
îro gelek kes koçî bajaran dikin û li kargeh an nivîsxaneyan dixebitin.
Ev guherîn tenê aborî nîne — ew awayê ramana mirovan jî diguhere.
Nifşê nû azadtir difikire, lê carinan girêdana bi kevneşopiyê re jî lawaz dibe.
Pirsa girîng ev e: em ê çawa tiştên nû hembêz bikin
bêyî ku em nirxên xwe yên baş ji bîr bikin?
Ku em bikaribin herduyan bi hev re bimeşînin, wê civak hem geş hem jî bi rêz be.`,
    hinweis: "Gesellschaft: abstrakte Nomen, Gegenüberstellung berê/îro, Fragesätze.",
  },
  {
    id: "dîroka-kurdî-kurt", titel: "Xebernameyek ji dîrokê", niveau: "B2",
    text: `Dîrok ne tenê navnîşana bûyerên borî ye — ew ders e ji bo îro û sibehê.
Gelê kurd bi hezaran salan li herêmeke çiyayî ya di navbera gelek dewletan de jiyaye.
Ji ber vê rewşê, ziman û çanda wan carinan di bin zextê de maye,
lê tu carî bi temamî winda nebûye.
Helbestvan û dengbêjan dîrok bi devkî ji nifşekê derbasî nifşê din kiriye;
bi vî awayî çîrok û stran gihîştine roja me.
Îro nifşê nû hewl dide ku vê mîrateyê bi nivîs, bi dibistan û bi teknolojiyê biparêze.
Kesê ku dîroka xwe nizanibe, wek dareke bê rehê ye.`,
    hinweis: "Geschichte: Perfektformen (jiyaye, maye), Passiv, Sprichwort am Ende.",
  },
  {
    id: "teknolojî-u-jiyan", titel: "Teknolojî û jiyana rojane", niveau: "B2",
    text: `Teknolojî di van bîst salên dawî de jiyana me bi temamî guhertiye.
Berê ji bo peyamekê rojek diçû; îro di çirkeyekê de peyam digihîje aliyê din ê cîhanê.
Telefonên jîr ne tenê amûrên axaftinê ne — ew nexşe, ferheng, bank û dibistan in.
Lê her tişt ne baş e: gelek kes îro pir wextê xwe li ber ekranê winda dikin
û têkiliyên rûbirû lawaz dibin.
Aqilê çêkirî (AI) dikare gelek karan hêsantir bike,
lê divê em jê bikar bînin, ne ku em bibin koleyên wê.
Teknolojî amûrek e: bi destê mirovekî aqilmend dibe alîkar,
bi destê yekî bêhay dibe ziyan.`,
    hinweis: "Technik: Vergleiche berê/îro, Warnung mit divê, Metapher (amûrek).",
  },
];
