/* ===== SPRACHEN / SPRACHLERN-MODULE ===== */
let _spLang=null,_spView="liste",_spKontext="alltag";
let _spGramThema=null,_spQuizQ=[],_spQuizIdx=0,_spQuizSess={r:0,f:0};
let _spVokabList=[],_spVokabIdx=0,_spFlipped=false,_spSessionStart=null;
let _spWritingSelected=null,_spWritingResult=null;

/* ===== KONFIGURATION ===== */
const SP_CONF={
  de:{name:"Deutsch",flag:"🇩🇪",farbe:"#1a1a2e",hauptsprache:true},
  en:{name:"Englisch",flag:"🇬🇧",farbe:"#012169"},
  fr:{name:"Französisch",flag:"🇫🇷",farbe:"#0037a5"},
  es:{name:"Spanisch",flag:"🇪🇸",farbe:"#c60b1e"},
  ru:{name:"Russisch",flag:"🇷🇺",farbe:"#003580"},
  ku:{name:"Kurdî (Kurmancî)",flag:"🏳️",farbe:"#22c55e",gesprochen:true},
};
const NIVEAUS=["A1","A2","B1","B2","C1","C2"];
const NIV_LABEL={A1:"Anfänger",A2:"Grundlegend",B1:"Mittelstufe",B2:"Geh. Mittelstufe",C1:"Fortgeschritten",C2:"Meister"};
const NIV_FARBE={A1:"#22c55e",A2:"#84cc16",B1:"#eab308",B2:"#f97316",C1:"#ef4444",C2:"#8b5cf6"};

/* ===== GRAMMATIK-THEMEN ===== */
const GRAMM={
  A1:[
    {id:"a1_artikel",name:"Nomen & Artikel",ico:"📝",
     erkl:"Drei bestimmte Artikel: <strong>der</strong> (mask.) · <strong>die</strong> (fem.) · <strong>das</strong> (neutr.)<br>Unbestimmt: <strong>ein · eine · ein</strong> | Verneinung: <strong>kein · keine · kein</strong>",
     bsp:["<u>Der</u> Mann ist nett.","<u>Die</u> Frau arbeitet.","<u>Das</u> Kind spielt.","Ich habe <u>einen</u> Hund."],
     übung:[{f:"___ Mann kommt aus Deutschland.",a:["Der","Die","Das","Ein"],r:0},{f:"___ Frau heißt Anna.",a:["Die","Der","Das","Eine"],r:0},{f:"___ Kind ist müde.",a:["Das","Die","Der","Ein"],r:0},{f:"Ich habe ___ Bruder.",a:["einen","eine","ein","der"],r:0}]},
    {id:"a1_nominativ",name:"Nominativ",ico:"🏷️",
     erkl:"Nominativ = <strong>Wer oder was?</strong> → das Subjekt des Satzes.<br>mask.: der/ein | fem.: die/eine | neutr.: das/ein | Pl.: die",
     bsp:["<u>Der Hund</u> bellt.","<u>Die Lehrerin</u> erklärt.","<u>Das Haus</u> ist groß.","<u>Die Kinder</u> spielen."],
     übung:[{f:"___ (der Lehrer) erklärt die Regel.",a:["Der Lehrer","Den Lehrer","Dem Lehrer","Des Lehrers"],r:0},{f:"___ (die Schülerin) lernt gut.",a:["Die Schülerin","Der Schülerin","Den Schüler","Dem Lehrer"],r:0},{f:"Wer bellt? → ___ Hund bellt.",a:["Der","Den","Dem","Des"],r:0}]},
    {id:"a1_akkusativ",name:"Akkusativ (Einführung)",ico:"🎯",
     erkl:"Akkusativ = <strong>Wen? Was?</strong> → das direkte Objekt.<br>mask.: der→<strong>den</strong> / ein→<strong>einen</strong> | fem.+neutr. unverändert",
     bsp:["Ich sehe <u>den</u> Mann.","Sie kauft <u>die</u> Zeitung.","Er trinkt <u>den</u> Kaffee.","Ich brauche <u>einen</u> Stift."],
     übung:[{f:"Ich kaufe ___ Buch. (das Buch)",a:["das","dem","der","des"],r:0},{f:"Er sieht ___ Mann. (der Mann)",a:["den","dem","der","des"],r:0},{f:"Sie braucht ___ Stift. (ein Stift)",a:["einen","eine","ein","einem"],r:0},{f:"Ich mag ___ Frau. (die Frau)",a:["die","der","dem","den"],r:0}]},
    {id:"a1_pronomen_nom",name:"Personalpronomen (Nominativ)",ico:"👤",
     erkl:"<strong>ich · du · er/sie/es · wir · ihr · sie · Sie</strong><br>Sie (groß) = Höflichkeitsform für Singular und Plural",
     bsp:["<u>Ich</u> lerne Deutsch.","<u>Du</u> bist mein Freund.","<u>Er</u> arbeitet viel.","<u>Wir</u> lernen zusammen."],
     übung:[{f:"___ (1. Pers. Sg.) lerne Deutsch.",a:["Ich","Du","Er","Wir"],r:0},{f:"___ (2. Pers. Pl.) lernt gut.",a:["Ihr","Sie","Wir","Du"],r:0},{f:"Maria ist müde. ___ schläft.",a:["Sie","Er","Es","Ich"],r:0},{f:"Das Buch ist neu. ___ kostet 20€.",a:["Es","Er","Sie","Ich"],r:0}]},
    {id:"a1_pronomen_akk",name:"Personalpronomen (Akkusativ)",ico:"👤",
     erkl:"ich→<strong>mich</strong> · du→<strong>dich</strong> · er→<strong>ihn</strong> · sie→<strong>sie</strong> · es→<strong>es</strong> · wir→<strong>uns</strong> · ihr→<strong>euch</strong> · sie→<strong>sie</strong>",
     bsp:["Er liebt <u>mich</u>.","Ich kenne <u>dich</u>.","Wir sehen <u>ihn</u>.","Sie ruft <u>uns</u> an."],
     übung:[{f:"Er kennt ___ (ich).",a:["mich","mir","ich","mein"],r:0},{f:"Ich sehe ___ (du) jeden Tag.",a:["dich","dir","du","dein"],r:0},{f:"Sie liebt ___ (er).",a:["ihn","ihm","er","sein"],r:0},{f:"Wir besuchen ___ (ihr) morgen.",a:["euch","ihr","ihnen","euer"],r:0}]},
    {id:"a1_possessiv",name:"Possessivpronomen",ico:"🏠",
     erkl:"<strong>mein · dein · sein/ihr/sein · unser · euer · ihr/Ihr</strong><br>Endung: Nom.mask.: - | Nom.fem.+Pl.: -e | Akk.mask.: -en",
     bsp:["<u>Mein</u> Bruder wohnt in Bern.","<u>Deine</u> Mutter ist nett.","<u>Sein</u> Auto ist neu.","<u>Unser</u> Haus ist groß."],
     übung:[{f:"Das ist ___ (ich) Buch. (das Buch, Nom.)",a:["mein","meine","meinen","meiner"],r:0},{f:"Wie heißt ___ (du) Mutter? (die Mutter)",a:["deine","dein","deinen","deiner"],r:0},{f:"Er fährt mit ___ (er) Auto. (Dat.)",a:["seinem","sein","seine","seinen"],r:0}]},
    {id:"a1_praesens",name:"Präsens (regelmäßig)",ico:"⏰",
     erkl:"Verbstamm + Endung:<br>ich <strong>-e</strong> · du <strong>-st</strong> · er/sie/es <strong>-t</strong> · wir/sie <strong>-en</strong> · ihr <strong>-t</strong>",
     bsp:["Ich <u>lerne</u> Deutsch.","Du <u>gehst</u> zur Arbeit.","Er <u>arbeitet</u> viel.","Wir <u>spielen</u> Fußball."],
     übung:[{f:"Ich ___ (lernen) jeden Tag.",a:["lerne","lernst","lernt","lernen"],r:0},{f:"Du ___ (gehen) zur Schule.",a:["gehst","gehe","geht","gehen"],r:0},{f:"Er ___ (arbeiten) heute.",a:["arbeitet","arbeitest","arbeite","arbeiten"],r:0},{f:"Wir ___ (spielen) Fußball.",a:["spielen","spielst","spiele","spielt"],r:0}]},
    {id:"a1_sein_haben",name:"sein & haben (Präsens)",ico:"🔑",
     erkl:"<strong>sein:</strong> ich bin · du bist · er ist · wir sind · ihr seid · sie sind<br><strong>haben:</strong> ich habe · du hast · er hat · wir haben · ihr habt · sie haben",
     bsp:["Ich <u>bin</u> müde.","Er <u>hat</u> einen Hund.","Wir <u>sind</u> in Zürich.","Ihr <u>habt</u> Glück."],
     übung:[{f:"Ich ___ Hunger.",a:["habe","bin","hat","ist"],r:0},{f:"Du ___ sehr nett.",a:["bist","hast","ist","sind"],r:0},{f:"Wir ___ in der Schule.",a:["sind","haben","bist","ist"],r:0},{f:"Er ___ 20 Jahre alt.",a:["ist","hat","bin","bist"],r:0}]},
    {id:"a1_imperativ",name:"Imperativ",ico:"📢",
     erkl:"<strong>du:</strong> Stamm (kein 'du'): Komm! Mach! Geh!<br><strong>ihr:</strong> Kommt! Macht! <strong>Sie:</strong> Kommen Sie! Machen Sie!",
     bsp:["<u>Komm</u> her!","<u>Macht</u> die Aufgaben!","<u>Sprechen Sie</u> langsam, bitte!","<u>Iss</u> dein Gemüse!"],
     übung:[{f:"___ (du/kommen) bitte her!",a:["Komm","Kommst","Kommen","Kommt"],r:0},{f:"___ (ihr/machen) die Aufgaben!",a:["Macht","Machen","Mach","Macht ihr"],r:0},{f:"___ (Sie/sprechen) langsamer, bitte.",a:["Sprechen Sie","Sprecht","Sprich","Spreche"],r:0}]},
    {id:"a1_jafragen",name:"Ja/Nein-Fragen",ico:"✅",
     erkl:"Verb an <strong>erster Stelle</strong>: Verb + Subjekt + ...?",
     bsp:["<u>Kommst</u> du heute?","<u>Ist</u> er müde?","<u>Haben</u> Sie Zeit?","<u>Arbeitet</u> sie in Zürich?"],
     übung:[{f:"___ du heute zur Schule? (kommen)",a:["Kommst","Kommt","Komme","Kommen"],r:0},{f:"___ er ein Buch? (haben)",a:["Hat","Habe","Hast","Haben"],r:0},{f:"___ Sie Herr Müller? (sein)",a:["Sind","Ist","Bist","Seid"],r:0}]},
    {id:"a1_wfragen",name:"W-Fragen",ico:"❓",
     erkl:"<strong>Wer? Was? Wo? Wann? Warum? Wie? Wohin? Woher? Wie viel?</strong><br>W-Wort → Verb → Subjekt → Rest",
     bsp:["<u>Wie</u> heißt du?","<u>Was</u> machst du?","<u>Wo</u> wohnst du?","<u>Wann</u> kommst du?"],
     übung:[{f:"___ heißt du?",a:["Wie","Was","Wer","Wo"],r:0},{f:"___ wohnst du?",a:["Wo","Wer","Was","Wann"],r:0},{f:"___ ist das?",a:["Was","Wo","Wie","Wann"],r:0},{f:"___ kommst du? (Herkunft)",a:["Woher","Wohin","Wann","Wie"],r:0}]},
    {id:"a1_satzbau",name:"Satzbau & V2-Regel",ico:"📐",
     erkl:"Im Hauptsatz steht das Verb <strong>immer an 2. Stelle</strong>.<br>Steht etwas anderes vorne → Inversion: Verb vor Subjekt.",
     bsp:["<u>Ich</u> <u>lerne</u> Deutsch.","<u>Heute</u> <u>gehe</u> ich zur Arbeit.","<u>Morgen</u> <u>kommt</u> er."],
     übung:[{f:"Heute ___ ich zur Arbeit. (gehen)",a:["gehe","ich gehe","geht","gehen"],r:0},{f:"Das ___ ein gutes Buch. (sein)",a:["ist","bin","bist","sind"],r:0},{f:"Morgen ___ er nach Hause. (kommen)",a:["kommt","er kommt","kommen","kommst"],r:0}]},
    {id:"a1_dativpraep",name:"Dativpräpositionen",ico:"📍",
     erkl:"Immer Dativ: <strong>mit · bei · nach · seit · von · zu · aus · gegenüber · außer</strong>",
     bsp:["Ich fahre <u>mit dem</u> Zug.","Er kommt <u>aus der</u> Schweiz.","Ich wohne <u>bei meiner</u> Mutter.","<u>Seit einem</u> Jahr lerne ich Deutsch."],
     übung:[{f:"Ich fahre mit ___ Zug.",a:["dem","den","der","die"],r:0},{f:"Er kommt aus ___ Schweiz.",a:["der","die","dem","den"],r:0},{f:"Sie wohnt bei ___ Großmutter.",a:["der","die","dem","das"],r:0},{f:"Seit ___ Jahr lerne ich Deutsch.",a:["einem","ein","eine","einer"],r:0}]},
    {id:"a1_akkpraep",name:"Akkusativpräpositionen",ico:"➡️",
     erkl:"Immer Akkusativ: <strong>durch · für · gegen · ohne · um · bis · entlang</strong>",
     bsp:["Das Geschenk ist <u>für dich</u>.","Er fährt <u>durch den</u> Tunnel.","<u>Ohne meinen</u> Kaffee kann ich nicht arbeiten."],
     übung:[{f:"Das Geschenk ist für ___ (du).",a:["dich","dir","du","dein"],r:0},{f:"Er fährt durch ___ Tunnel. (der Tunnel)",a:["den","dem","der","das"],r:0},{f:"Ohne ___ Kaffee geht es nicht. (der Kaffee)",a:["den","dem","der","ein"],r:0}]},
    {id:"a1_zahlen",name:"Kardinalzahlen",ico:"🔢",
     erkl:"0 null · 1 eins · 2 zwei · 3 drei · 5 fünf · 10 zehn · 11 elf · 12 zwölf · 20 zwanzig · 21 einundzwanzig · 100 hundert · 1000 tausend",
     bsp:["Ich bin <u>dreiundzwanzig</u> Jahre alt.","Das kostet <u>fünfzehn</u> Franken.","<u>Zwölf</u> Monate hat ein Jahr."],
     übung:[{f:"Wie schreibt man 15?",a:["fünfzehn","füngzehn","vierzehn","sechzehn"],r:0},{f:"Wie schreibt man 21?",a:["einundzwanzig","zwanzigein","einzwanzig","zwanzigeins"],r:0},{f:"Wie schreibt man 100?",a:["hundert","hunderd","einhundred","tausend"],r:0}]},
    {id:"a1_modalverben_einf",name:"Modalverben (Einführung)",ico:"🎯",
     erkl:"<strong>können · müssen · wollen · dürfen · sollen · möchten</strong><br>Formel: Modalverb (Pos. 2) + Infinitiv (am Ende)<br>ich <em>kann, muss, will, darf, soll, möchte</em>",
     bsp:["Ich <u>kann</u> gut kochen.","Du <u>musst</u> lernen.","Er <u>will</u> nach Deutschland fahren.","Ich <u>möchte</u> Kaffee, bitte."],
     übung:[{f:"Ich ___ gut Deutsch sprechen.",a:["kann","muss","will","darf"],r:0},{f:"Du ___ jetzt schlafen. Es ist spät.",a:["musst","kannst","willst","sollst"],r:0},{f:"Er ___ einen Kaffee haben.",a:["möchte","muss","kann","darf"],r:0},{f:"Hier ___ man nicht rauchen.",a:["darf","kann","will","muss"],r:0}]},
  ],
  A2:[
    {id:"a2_dativ",name:"Dativ (vollständig)",ico:"📍",
     erkl:"Dativ = <strong>Wem?</strong><br>mask./neutr.: <strong>dem/einem</strong> | fem.: <strong>der/einer</strong> | Pl.: <strong>den</strong> (+n am Nomen)<br>Präpositionen: mit, bei, nach, seit, von, zu, aus",
     bsp:["Ich helfe <u>dem</u> Mann.","Das gehört <u>der</u> Frau.","Ich gebe <u>dem</u> Kind das Buch.","Ich helfe <u>den</u> Kindern."],
     übung:[{f:"Ich helfe ___ alten Mann.",a:["dem","den","der","des"],r:0},{f:"Das Buch gehört ___ Frau.",a:["der","die","dem","den"],r:0},{f:"Er gibt ___ Kindern Süßigkeiten.",a:["den","die","der","dem"],r:0},{f:"Sie dankt ___ Lehrerin.",a:["der","die","dem","das"],r:0}]},
    {id:"a2_artikel_uebers",name:"Artikelformen (Übersicht)",ico:"📊",
     erkl:"<strong>mask.:</strong> Nom. der/ein | Akk. den/einen | Dat. dem/einem<br><strong>fem.:</strong> Nom./Akk. die/eine | Dat. der/einer<br><strong>neutr.:</strong> Nom./Akk. das/ein | Dat. dem/einem<br><strong>Pl.:</strong> Nom./Akk. die | Dat. den",
     bsp:["Nom.: <u>Der</u> Hund bellt.","Akk.: Ich sehe <u>den</u> Hund.","Dat.: Ich spiele mit <u>dem</u> Hund."],
     übung:[{f:"Ich sehe ___ Hund. (der Hund – Akk.)",a:["den","der","dem","das"],r:0},{f:"Ich spiele mit ___ Kind. (das Kind – Dat.)",a:["dem","das","der","den"],r:0},{f:"Er gibt ___ Frau das Geld. (die Frau – Dat.)",a:["der","die","dem","den"],r:0}]},
    {id:"a2_pronomen_dat",name:"Personalpronomen (Dativ)",ico:"👤",
     erkl:"ich→<strong>mir</strong> · du→<strong>dir</strong> · er→<strong>ihm</strong> · sie→<strong>ihr</strong> · es→<strong>ihm</strong> · wir→<strong>uns</strong> · ihr→<strong>euch</strong> · sie→<strong>ihnen</strong>",
     bsp:["Er hilft <u>mir</u>.","Ich gebe <u>dir</u> das Buch.","Sie dankt <u>ihm</u>.","Das gehört <u>uns</u>."],
     übung:[{f:"Er hilft ___ (ich).",a:["mir","mich","ich","mein"],r:0},{f:"Ich gebe ___ (du) das Buch.",a:["dir","dich","du","dein"],r:0},{f:"Das gehört ___ (wir).",a:["uns","wir","unser","euch"],r:0},{f:"Sie dankt ___ (ihr, Pl.).",a:["ihnen","sie","ihr","euch"],r:0}]},
    {id:"a2_perfekt",name:"Perfekt",ico:"✅",
     erkl:"Perfekt = <strong>haben/sein + Partizip II</strong><br>Regelmäßig: ge- + Stamm + -t → gemacht, gelernt<br>Unregelmäßig: ge- + Stamm + -en → gegangen, gegessen<br>Bewegung/Zustandswechsel → <strong>sein</strong>",
     bsp:["Ich <u>habe</u> Deutsch <u>gelernt</u>.","Er <u>ist</u> nach Hause <u>gegangen</u>.","Wir <u>haben</u> <u>gegessen</u>.","Sie <u>ist</u> <u>gefahren</u>."],
     übung:[{f:"Ich ___ Deutsch gelernt.",a:["habe","bin","hat","ist"],r:0},{f:"Er ___ nach Hause gegangen.",a:["ist","hat","bin","habe"],r:0},{f:"Wir ___ das Buch gelesen.",a:["haben","sind","habe","ist"],r:0},{f:"Sie ___ Auto gefahren.",a:["ist","hat","bin","sind"],r:0}]},
    {id:"a2_praet_sein_haben",name:"Präteritum: sein & haben",ico:"📜",
     erkl:"<strong>sein:</strong> ich war · du warst · er war · wir waren · ihr wart · sie waren<br><strong>haben:</strong> ich hatte · du hattest · er hatte · wir hatten · ihr hattet · sie hatten",
     bsp:["Gestern <u>war</u> ich müde.","Wir <u>hatten</u> keine Zeit.","Er <u>war</u> krank.","<u>Hattest</u> du Hunger?"],
     übung:[{f:"Gestern ___ ich sehr müde.",a:["war","hatte","bin","habe"],r:0},{f:"Wir ___ keine Zeit.",a:["hatten","waren","haben","sind"],r:0},{f:"___ du gestern in der Schule?",a:["Warst","Hattest","Bist","Hast"],r:0}]},
    {id:"a2_modalverben_praet",name:"Modalverben (Präteritum)",ico:"🎯",
     erkl:"können→<strong>konnte</strong> · müssen→<strong>musste</strong> · wollen→<strong>wollte</strong> · dürfen→<strong>durfte</strong> · sollen→<strong>sollte</strong> · mögen→<strong>mochte</strong>",
     bsp:["Ich <u>konnte</u> nicht kommen.","Er <u>musste</u> früh aufstehen.","Wir <u>wollten</u> helfen.","Sie <u>durfte</u> nicht gehen."],
     übung:[{f:"Ich ___ (können) gestern nicht schlafen.",a:["konnte","kann","könnte","gekonnt"],r:0},{f:"Er ___ (müssen) früh aufstehen.",a:["musste","muss","müsste","gemusst"],r:0},{f:"Sie ___ (dürfen) nicht rauchen.",a:["durfte","darf","dürfte","gedurft"],r:0}]},
    {id:"a2_trennbar",name:"Trennbare Verben",ico:"✂️",
     erkl:"Im Hauptsatz: konjugiertes Verb an Pos. 2, <strong>Präfix ans Satzende</strong>.<br>Häufige Präfixe: auf-, an-, aus-, ein-, mit-, um-, ab-, zu-",
     bsp:["Ich <u>stehe</u> um 6 Uhr <u>auf</u>.","Er <u>ruft</u> mich <u>an</u>.","Wir <u>machen</u> das Licht <u>aus</u>."],
     übung:[{f:"Ich ___ um 7 Uhr ___. (aufstehen)",a:["stehe...auf","aufstehe","aufstehen","stehauf"],r:0},{f:"Er ___ mich um 8 Uhr ___. (anrufen)",a:["ruft...an","anruft","ruftan","anrufen"],r:0},{f:"Wir ___ das Licht ___. (ausschalten)",a:["schalten...aus","ausschalten","schaltaus","schalten"],r:0}]},
    {id:"a2_reflexiv",name:"Reflexivverben",ico:"🔁",
     erkl:"Reflexivpronomen Akkusativ:<br>ich <strong>mich</strong> · du <strong>dich</strong> · er/sie/es <strong>sich</strong> · wir <strong>uns</strong> · ihr <strong>euch</strong> · sie <strong>sich</strong>",
     bsp:["Ich <u>wasche mich</u>.","Du <u>freust dich</u>.","Er <u>erinnert sich</u>.","Wir <u>treffen uns</u>."],
     übung:[{f:"Ich ___ (sich freuen) über die Note.",a:["freue mich","freue","freue dich","freuen sich"],r:0},{f:"Er ___ (sich erinnern) nicht daran.",a:["erinnert sich","erinnert","erinnert dich","erinnern sich"],r:0},{f:"Wir ___ (sich treffen) um 18 Uhr.",a:["treffen uns","treffen","treffe uns","treffen sich"],r:0}]},
    {id:"a2_komparativ",name:"Komparativ & Superlativ",ico:"📈",
     erkl:"<strong>Komparativ:</strong> Adj. + -er (als) | <strong>Superlativ:</strong> am + Adj. + -sten<br>Sonderformen: gut→besser→am besten | viel→mehr→am meisten | groß→größer→am größten",
     bsp:["Er ist <u>schneller</u> als ich.","Sie ist <u>am schnellsten</u>.","Das ist das <u>beste</u> Buch.","Er hat <u>mehr</u> Geld."],
     übung:[{f:"Er ist ___ (schnell) als ich.",a:["schneller","am schnellsten","schnellste","schnellst"],r:0},{f:"Sie ist ___ (groß) von allen. (Superlativ)",a:["am größten","größer","die Größte","am großen"],r:0},{f:"Das ist ___ (gut) Café hier.",a:["das beste","besser","am besten","gut"],r:0}]},
    {id:"a2_wechselpraep",name:"Wechselpräpositionen",ico:"🔄",
     erkl:"<strong>an · auf · hinter · in · neben · über · unter · vor · zwischen</strong><br>Wo? (Lage) → <strong>Dativ</strong> | Wohin? (Bewegung) → <strong>Akkusativ</strong>",
     bsp:["Das Buch liegt <u>auf dem</u> Tisch. (Wo?)","Leg das Buch <u>auf den</u> Tisch. (Wohin?)","Er sitzt <u>an der</u> Wand.","Hänge das Bild <u>an die</u> Wand."],
     übung:[{f:"Das Heft liegt ___ Tisch. (Wo? – der Tisch)",a:["auf dem","auf den","auf der","an den"],r:0},{f:"Leg das Heft ___ Tisch. (Wohin? – der Tisch)",a:["auf den","auf dem","auf der","an den"],r:0},{f:"Das Auto steht ___ Garage. (Wo? – die Garage)",a:["in der","in die","in dem","an der"],r:0},{f:"Fahr das Auto ___ Garage. (Wohin?)",a:["in die","in der","in dem","an die"],r:0}]},
    {id:"a2_adjdekl_best",name:"Adjektivdeklination (bestimmter Artikel)",ico:"🔤",
     erkl:"Nach bestimmtem Artikel: schwache Endungen (-e / -en)<br>Nom.mask.: der alt<strong>e</strong> Mann | Akk.mask.: den alt<strong>en</strong> | Dat.mask.: dem alt<strong>en</strong><br>Pl. alle Fälle: -en",
     bsp:["<u>Der alte</u> Mann arbeitet.","Ich kenne <u>den alten</u> Mann.","Ich helfe <u>dem alten</u> Mann.","<u>Die alten</u> Männer sitzen hier."],
     übung:[{f:"Ich sehe ___ (alt) Mann. (Akk., mask.)",a:["den alten","der alte","dem alten","den alter"],r:0},{f:"Das ist ___ (neu) Buch. (Nom., neutr.)",a:["das neue","das neues","dem neuen","den neuen"],r:0},{f:"Ich helfe ___ (klein) Kindern. (Dat., Pl.)",a:["den kleinen","die kleinen","der kleinen","dem kleinen"],r:0}]},
    {id:"a2_adjdekl_unbest",name:"Adjektivdeklination (unbestimmter Artikel)",ico:"🔤",
     erkl:"Nach unbestimmtem Artikel: gemischte Endungen<br>Nom.mask.: ein alt<strong>er</strong> | Nom.fem.: eine alt<strong>e</strong> | Nom.neutr.: ein alt<strong>es</strong><br>Akk.mask.: einen alt<strong>en</strong>",
     bsp:["Ein <u>alter</u> Mann kommt.","Ich sehe einen <u>alten</u> Mann.","Eine <u>neue</u> Lehrerin kommt.","Ein <u>gutes</u> Buch ist wichtig."],
     übung:[{f:"Ein ___ (gut) Mann hilft. (Nom., mask.)",a:["guter","gute","gutes","guten"],r:0},{f:"Ich lese ein ___ (interessant) Buch. (Akk., neutr.)",a:["interessantes","interessante","interessanter","interessanten"],r:0},{f:"Ich treffe eine ___ (nett) Kollegin. (Akk., fem.)",a:["nette","netter","nettes","netten"],r:0}]},
    {id:"a2_nebensaetze_einf",name:"Nebensätze (Einführung)",ico:"🔗",
     erkl:"Nebensatz-Konjunktionen: <strong>weil · dass · wenn · obwohl</strong><br>Das Verb steht am <strong>Ende</strong> des Nebensatzes!",
     bsp:["Ich lerne, <u>weil</u> ich gut sprechen <u>will</u>.","Er sagt, <u>dass</u> er krank <u>ist</u>.","Ich gehe, <u>wenn</u> du kommst."],
     übung:[{f:"Ich lerne, ___ ich einen guten Job will.",a:["weil","dass","obwohl","wenn"],r:0},{f:"Er sagt, ___ er morgen kommt.",a:["dass","weil","obwohl","damit"],r:0},{f:"___ es regnet, bleibe ich zuhause.",a:["Wenn","Weil","Dass","Obwohl"],r:0}]},
    {id:"a2_konj_koordin",name:"Koordinierende Konjunktionen",ico:"🔀",
     erkl:"Verbinden Sätze/Satzteile: <strong>und · oder · aber · denn · sondern</strong><br>Verb bleibt an Pos. 2 (keine Inversion nach diesen Konjunktionen).",
     bsp:["Ich lerne <u>und</u> er schläft.","Kommst du <u>oder</u> bleibst du?","Er ist müde, <u>aber</u> er arbeitet.","Ich bleibe, <u>denn</u> es regnet."],
     übung:[{f:"Er ist müde, ___ er arbeitet weiter.",a:["aber","und","oder","denn"],r:0},{f:"Ich kaufe das Buch, ___ es interessant ist.",a:["denn","aber","oder","und"],r:0},{f:"Er kommt nicht früh, ___ spät.",a:["sondern","aber","denn","oder"],r:0}]},
    {id:"a2_futur",name:"Futur I (werden + Infinitiv)",ico:"🔮",
     erkl:"<strong>werden + Infinitiv</strong> → Zukunftspläne, Versprechen, Prognosen.<br>ich werde · du wirst · er wird · wir werden · ihr werdet · sie werden",
     bsp:["Ich <u>werde</u> das schaffen.","Er <u>wird</u> wohl kommen.","Wir <u>werden</u> pünktlich sein.","Das <u>wird</u> schwierig."],
     übung:[{f:"Ich ___ (werden) morgen lernen.",a:["werde","bin","habe","will"],r:0},{f:"Er ___ (werden) pünktlich kommen.",a:["wird","ist","hat","wird sein"],r:0},{f:"Sie ___ (werden) das verstehen.",a:["wird","wird sein","ist","soll"],r:0}]},
    {id:"a2_da_wo",name:"Da-/Wo-Komposita (Einführung)",ico:"🔗",
     erkl:"Ersatz für Präp. + Pronomen bei Sachen:<br><strong>da(r)-</strong> + Präp. → darüber, damit, dafür, darauf<br><strong>wo(r)-</strong> + Präp. → worüber, womit, wofür, worauf<br>-r- vor Vokal: dar<u>a</u>uf, wor<u>ü</u>ber",
     bsp:["Ich denke <u>daran</u>. (an es)","<u>Womit</u> schreibst du? – Mit dem Stift.","<u>Worüber</u> sprichst du? – Über das Wetter."],
     übung:[{f:"Ich freue mich ___. (auf das Konzert)",a:["darauf","daran","davon","dafür"],r:0},{f:"___ schreibst du? (Womit?)",a:["Womit","Wofür","Worauf","Wovon"],r:0},{f:"Ich denke ___. (an den Urlaub)",a:["daran","davon","dabei","dazu"],r:0}]},
  ],
  B1:[
    {id:"b1_genitiv",name:"Genitiv",ico:"📎",
     erkl:"Genitiv = <strong>Wessen?</strong> → Besitz/Zugehörigkeit<br>mask./neutr.: des Mann<u>es</u>/eines Mann<u>es</u> | fem./Pl.: der Frau/einer Frau",
     bsp:["Das ist das Auto <u>des Mannes</u>.","Die Tasche <u>der Frau</u> ist schön.","Das Haus <u>meines Vaters</u> ist groß."],
     übung:[{f:"Das Auto ___ (der Chef) ist neu.",a:["des Chefs","dem Chef","den Chef","der Chef"],r:0},{f:"Die Tasche ___ (die Lehrerin) ist rot.",a:["der Lehrerin","die Lehrerin","der Lehrer","dem Lehrer"],r:0},{f:"Das Zimmer ___ (das Kind) ist klein.",a:["des Kindes","dem Kind","das Kind","den Kindes"],r:0}]},
    {id:"b1_genitiv_praep",name:"Genitivpräpositionen",ico:"📍",
     erkl:"Immer Genitiv: <strong>wegen · trotz · während · statt/anstatt · außerhalb · innerhalb · aufgrund · mithilfe</strong>",
     bsp:["<u>Wegen</u> des Regens blieben wir zuhause.","<u>Trotz</u> der Müdigkeit arbeitete er weiter.","<u>Während</u> des Unterrichts war er still.","<u>Statt</u> des Kaffees trank er Tee."],
     übung:[{f:"___ des Regens blieb ich zuhause.",a:["Wegen","Trotz","Während","Statt"],r:0},{f:"___ der Kälte ging er ohne Jacke.",a:["Trotz","Wegen","Während","Außerhalb"],r:0},{f:"___ der Prüfung war er nervös.",a:["Während","Wegen","Trotz","Statt"],r:0}]},
    {id:"b1_n_deklination",name:"N-Deklination",ico:"🔤",
     erkl:"Einige mask. Nomen bekommen in allen Fällen außer Nom. das Suffix <strong>-en/-n</strong>:<br>der Student → den/dem/des Student<strong>en</strong><br>der Mensch · der Kollege · der Herr · der Name",
     bsp:["Ich kenne <u>den Studenten</u>.","Ich helfe <u>dem Kollegen</u>.","Das Auto <u>des Herrn</u> ist da."],
     übung:[{f:"Ich treffe ___ (der Kollege) morgen.",a:["den Kollegen","der Kollege","dem Kollegen","des Kollegen"],r:0},{f:"Er hilft ___ (der Student).",a:["dem Studenten","den Studenten","der Student","des Studenten"],r:0},{f:"Das ist das Büro ___ (der Herr).",a:["des Herrn","dem Herrn","den Herrn","der Herr"],r:0}]},
    {id:"b1_demonstrativ",name:"Demonstrativpronomen",ico:"👆",
     erkl:"<strong>dieser · diese · dieses · diese (Pl.)</strong><br>Deklination ähnlich bestimmtem Artikel. Auch: <em>derjenige · derselbe · jener</em>",
     bsp:["<u>Dieser</u> Mann ist mein Kollege.","<u>Diese</u> Aufgabe ist schwierig.","<u>Dieses</u> Buch ist gut.","<u>Diese</u> Kinder lernen gut."],
     übung:[{f:"___ Mann ist sehr nett. (mask., Nom.)",a:["Dieser","Diese","Dieses","Diesen"],r:0},{f:"Ich lese ___ Buch. (neutr., Akk.)",a:["dieses","diesem","dieser","diese"],r:0},{f:"Ich danke ___ Frau. (fem., Dat.)",a:["dieser","diese","diesem","diesen"],r:0}]},
    {id:"b1_relativsaetze",name:"Relativsätze (Einführung)",ico:"🔗",
     erkl:"Relativpronomen = Artikel + Flexion:<br>mask.: der/den/dem/dessen | fem.: die/der/der/deren | neutr.: das/das/dem/dessen<br>Verb ans <strong>Ende</strong>!",
     bsp:["Das ist der Mann, <u>der</u> mir geholfen hat.","Das Buch, <u>das</u> ich lese, ist interessant.","Die Frau, <u>die</u> hier arbeitet, heißt Anna."],
     übung:[{f:"Das ist der Kollege, ___ sehr gut arbeitet. (Nom.)",a:["der","den","dem","dessen"],r:0},{f:"Das Buch, ___ ich lese, ist toll. (Akk.)",a:["das","der","dem","den"],r:0},{f:"Die Frau, ___ ich geholfen habe. (Dat.)",a:["der","die","dem","deren"],r:0}]},
    {id:"b1_adjdekl_alle",name:"Adjektivdeklination (alle Typen)",ico:"🔤",
     erkl:"<strong>Stark</strong> (ohne Art.): alt<strong>er</strong> Wein, alt<strong>e</strong> Milch, alt<strong>es</strong> Brot<br><strong>Schwach</strong> (nach best. Art.): der alt<strong>e</strong> Wein<br><strong>Gemischt</strong> (nach unbest. Art.): ein alt<strong>er</strong> Wein",
     bsp:["<u>Frischer</u> Kaffee schmeckt gut. (stark)","Der <u>frische</u> Kaffee ist gut. (schwach)","Ein <u>frischer</u> Kaffee bitte. (gemischt)"],
     übung:[{f:"___ Kaffee schmeckt gut. (frisch, stark, mask., Nom.)",a:["Frischer","Frische","Frisches","Frischen"],r:0},{f:"Der ___ Kaffee ist kalt. (frisch, schwach, mask., Nom.)",a:["frische","frischer","frisches","frischen"],r:0},{f:"Ich trinke einen ___ Kaffee. (frisch, gemischt, mask., Akk.)",a:["frischen","frischer","frische","frisches"],r:0}]},
    {id:"b1_partizip_adj",name:"Partizip I & II als Adjektiv",ico:"📝",
     erkl:"<strong>Partizip I</strong> (-end) = aktiv/gleichzeitig: schlaf<u>end</u>es Kind<br><strong>Partizip II</strong> = Ergebnis/passiv: das repar<u>ierte</u> Auto<br>Als Adjektiv erhalten sie Adjektivendungen!",
     bsp:["Das <u>schlafende</u> Kind. (Part. I)","Das <u>reparierte</u> Auto. (Part. II)","Die <u>fließende</u> Musik.","Die <u>geöffnete</u> Tür."],
     übung:[{f:"Das ___ (schlafen) Kind ist süß. (Part. I, Nom., neutr.)",a:["schlafende","schlafendes","schlafender","schlafenden"],r:0},{f:"Das ___ (reparieren) Auto. (Part. II, Nom., neutr.)",a:["reparierte","reparierten","repariertes","repariertem"],r:0},{f:"Die ___ (öffnen) Tür. (Part. II, Nom., fem.)",a:["geöffnete","geöffneter","geöffnetes","geöffneten"],r:0}]},
    {id:"b1_praeteritum",name:"Präteritum (alle Verben)",ico:"📜",
     erkl:"<strong>Regelmäßig:</strong> Stamm + -te, -test, -te, -ten...<br><strong>Unregelmäßig (Ablaut):</strong> gehen→ging, kommen→kam, trinken→trank, schreiben→schrieb",
     bsp:["Ich <u>machte</u> die Hausaufgaben.","Er <u>kam</u> spät nach Hause.","Wir <u>tranken</u> Kaffee.","Sie <u>schrieb</u> einen Brief."],
     übung:[{f:"Ich ___ (machen) die Aufgaben gestern.",a:["machte","gemacht","mache","habe"],r:0},{f:"Er ___ (kommen) spät an.",a:["kam","kommt","ist","ist gekommen"],r:0},{f:"Wir ___ (trinken) Tee.",a:["tranken","trankten","hatten getrunken","haben"],r:0}]},
    {id:"b1_plusquam",name:"Plusquamperfekt",ico:"⏮️",
     erkl:"Vorzeitigkeit in der Vergangenheit: etwas war <strong>bereits abgeschlossen</strong>, bevor etwas anderes passierte.<br>Formel: <strong>hatte/war + Partizip II</strong>",
     bsp:["Als er ankam, <u>hatte</u> ich schon <u>gegessen</u>.","Nachdem sie <u>gegangen war</u>, rief er an.","Ich <u>hatte</u> das Buch schon <u>gelesen</u>."],
     übung:[{f:"Als sie ankam, ___ ich schon ___. (essen)",a:["hatte...gegessen","habe...gegessen","war...gegessen","hatte...essen"],r:0},{f:"Nachdem er ___ (einschlafen), klingelte das Telefon.",a:["eingeschlafen war","einschlief","hat eingeschlafen","eingeschlafen hat"],r:0},{f:"Ich ___ das schon ___ (sehen), als er kam.",a:["hatte...gesehen","habe...gesehen","war...gesehen","hatte...sehen"],r:0}]},
    {id:"b1_futur1",name:"Futur I (Prognosen & Vermutungen)",ico:"🔮",
     erkl:"<strong>werden + Infinitiv</strong> → Prognosen, Vermutungen (mit <em>wohl/wahrscheinlich</em>), Versprechen.<br>ich werde · du wirst · er wird · wir werden · ihr werdet · sie werden",
     bsp:["Ich <u>werde</u> das schaffen.","Er <u>wird wohl</u> krank sein.","Wir <u>werden</u> pünktlich ankommen."],
     übung:[{f:"Ich ___ das Projekt abschließen.",a:["werde","bin","will","soll"],r:0},{f:"Er ___ wohl Erfolg haben.",a:["wird","ist","hat","soll"],r:0},{f:"Sie ___ das verstehen.",a:["wird","wird sein","ist","soll"],r:0}]},
    {id:"b1_konjunktiv2",name:"Konjunktiv II (Grundlagen)",ico:"💭",
     erkl:"Für Höflichkeit, Wünsche & irreale Situationen.<br>Häufigste Formen: <strong>würde</strong> + Inf., <strong>wäre · hätte · könnte · müsste · dürfte · sollte</strong>",
     bsp:["Ich <u>würde</u> gerne helfen.","Das <u>wäre</u> schön.","Ich <u>hätte</u> gerne einen Kaffee.","<u>Könntest</u> du mir helfen?"],
     übung:[{f:"Ich ___ gerne mehr lernen.",a:["würde","werde","bin","habe"],r:0},{f:"Das ___ sehr schön.",a:["wäre","ist","wird","hat"],r:0},{f:"___ du mir bitte helfen?",a:["Könntest","Kannst","Wirst","Hast"],r:0},{f:"Er ___ gerne kommen.",a:["würde gerne kommen","will kommen","möchte kommen","wäre kommen"],r:0}]},
    {id:"b1_passiv",name:"Vorgangspassiv",ico:"🔄",
     erkl:"Passiv = <strong>werden + Partizip II</strong> → Fokus auf Handlung, nicht Täter.<br>Präs.: wird gemacht | Prät.: wurde gemacht | Perf.: ist gemacht worden",
     bsp:["Das Buch <u>wird gelesen</u>. (Präs.)","Das Haus <u>wurde gebaut</u>. (Prät.)","Die Tür <u>ist geöffnet worden</u>. (Perf.)"],
     übung:[{f:"Das Essen ___ zubereitet. (Präsens)",a:["wird","ist","hat","hat sich"],r:0},{f:"Der Brief ___ gestern geschrieben. (Prät.)",a:["wurde","hat","ist","war"],r:0},{f:"Das Gebäude ___ 1980 gebaut ___. (Perf.)",a:["ist...worden","hat...worden","wurde...worden","ist...geworden"],r:0}]},
    {id:"b1_verben_praep",name:"Verben mit Präpositionen",ico:"🔗",
     erkl:"Verben verlangen feste Präpositionen:<br>denken <strong>an</strong>+Akk. · warten <strong>auf</strong>+Akk. · sich freuen <strong>über</strong>+Akk.<br>sich erinnern <strong>an</strong>+Akk. · sprechen <strong>über</strong>+Akk.<br>Ersatz: Da-Komposita: <em>daran, darauf, darüber</em>",
     bsp:["Ich denke <u>an meinen</u> Urlaub.","Er wartet <u>auf den</u> Bus.","Ich freue mich <u>über das</u> Geschenk."],
     übung:[{f:"Ich denke ___ meinen Urlaub.",a:["an","auf","über","von"],r:0},{f:"Er wartet ___ den Bus.",a:["auf","an","über","für"],r:0},{f:"Ich freue mich ___ das Geschenk.",a:["über","auf","von","an"],r:0},{f:"Wir sprechen ___ die Situation.",a:["über","von","an","auf"],r:0}]},
    {id:"b1_inf_zu",name:"Infinitiv mit zu",ico:"➕",
     erkl:"Nach bestimmten Verben/Ausdrücken: <strong>zu + Infinitiv</strong><br>versuchen · vergessen · planen · anfangen · aufhören · bitten<br>es ist wichtig/schön/schwierig · ich habe vor<br>Trennbar: <em>aufzu-machen</em>",
     bsp:["Ich versuche, <u>zu lernen</u>.","Er vergisst, <u>anzurufen</u>.","Es ist wichtig, <u>pünktlich zu sein</u>."],
     übung:[{f:"Ich versuche, ___ (lernen).",a:["zu lernen","lernen","lerne","zu lerne"],r:0},{f:"Er vergisst, ___ (anrufen).",a:["anzurufen","zu anrufen","anrufen","anzurufe"],r:0},{f:"Es ist wichtig, ___ (pünktlich sein).",a:["pünktlich zu sein","zu pünktlich sein","pünktlich sein","zu sein pünktlich"],r:0}]},
    {id:"b1_tekamolo",name:"TeKaMoLo-Regel",ico:"📐",
     erkl:"Reihenfolge der Adverbialien:<br><strong>Te</strong>mporal (wann?) → <strong>Ka</strong>usal (warum?) → <strong>Mo</strong>dal (wie?) → <strong>Lo</strong>kal (wo?)",
     bsp:["Ich fahre <u>morgen</u> <u>wegen der Arbeit</u> <u>mit dem Zug</u> <u>nach Zürich</u>.","Er geht <u>jeden Abend</u> <u>schnell</u> <u>zum Park</u>."],
     übung:[{f:"Richtige Reihenfolge: [mit dem Auto] [morgen] [nach Bern]",a:["morgen mit dem Auto nach Bern","nach Bern morgen mit dem Auto","mit dem Auto morgen nach Bern","morgen nach Bern mit dem Auto"],r:0},{f:"Was steht laut TeKaMoLo an dritter Stelle?",a:["Modal (wie?)","Temporal (wann?)","Lokal (wo?)","Kausal (warum?)"],r:0}]},
    {id:"b1_konditionalsatz",name:"Konditionalsätze (real & irreal)",ico:"🔀",
     erkl:"<strong>Real (Typ 1):</strong> Wenn ich Zeit habe, komme ich.<br><strong>Irreal Gegenwart (Typ 2):</strong> Wenn ich Zeit hätte, käme ich.<br><strong>Irreal Vergang. (Typ 3):</strong> Wenn ich Zeit gehabt hätte, wäre ich gekommen.",
     bsp:["Wenn ich Zeit <u>habe</u>, <u>komme</u> ich.","Wenn ich Zeit <u>hätte</u>, <u>käme</u> ich.","Wenn er Zeit <u>gehabt hätte</u>, <u>wäre</u> er <u>gekommen</u>."],
     übung:[{f:"Wenn ich Zeit ___, komme ich. (Typ 1)",a:["habe","hätte","gehabt hätte","haben"],r:0},{f:"Wenn ich mehr Geld ___, ___ ich ein Auto kaufen. (Typ 2)",a:["hätte...würde","hätte...werde","habe...würde","gehabt hätte...würde"],r:0}]},
    {id:"b1_nebensaetze",name:"Nebensätze (Erweiterung)",ico:"🔗",
     erkl:"Erweiterte Konjunktionen: <strong>weil · dass · wenn · obwohl · damit · bevor · nachdem · während · als · ob · da</strong><br>Immer: Verb ans Ende!",
     bsp:["Ich lerne, <u>damit</u> ich die Prüfung <u>bestehe</u>.","<u>Als</u> er ankam, <u>war</u> ich schon weg.","Er fragt, <u>ob</u> ich kommen <u>kann</u>."],
     übung:[{f:"Ich lerne viel, ___ ich die Prüfung bestehe.",a:["damit","weil","dass","wenn"],r:0},{f:"___ ich ankam, war das Essen fertig.",a:["Als","Wenn","Weil","Dass"],r:0},{f:"Er fragt, ___ du mitkommen kannst.",a:["ob","dass","wenn","damit"],r:0}]},
  ],
  B2:[
    {id:"b2_konj2_verg",name:"Konjunktiv II (Vergangenheit)",ico:"💭",
     erkl:"Irreales in der Vergangenheit:<br><strong>hätte + Partizip II</strong> (haben-Verben)<br><strong>wäre + Partizip II</strong> (sein-Verben)",
     bsp:["Ich <u>hätte</u> das nicht <u>gemacht</u>.","Er <u>wäre</u> früher <u>gegangen</u>.","Wenn ich Zeit <u>gehabt hätte</u>..."],
     übung:[{f:"Ich ___ das nicht ___. (machen – Konj. II Verg.)",a:["hätte...gemacht","wäre...gemacht","habe...gemacht","hatte...gemacht"],r:0},{f:"Er ___ früher ___. (gehen – Konj. II Verg.)",a:["wäre...gegangen","hätte...gegangen","ist...gegangen","war...gegangen"],r:0},{f:"Wenn ich Zeit ___ ___... (haben – Konj. II Verg.)",a:["gehabt hätte","hatte gehabt","hätte gehabt","haben hätte"],r:0}]},
    {id:"b2_passiv_zeiten",name:"Passiv (alle Zeiten)",ico:"🔄",
     erkl:"<strong>Präsens:</strong> wird gemacht | <strong>Präteritum:</strong> wurde gemacht<br><strong>Perfekt:</strong> ist gemacht worden | <strong>Plusquam.:</strong> war gemacht worden<br><strong>Futur I:</strong> wird gemacht werden",
     bsp:["Das Haus <u>wird gebaut</u>. (Präs.)","Das Haus <u>wurde gebaut</u>. (Prät.)","Das Haus <u>ist gebaut worden</u>. (Perf.)","Das Haus <u>wird gebaut werden</u>. (Fut.)"],
     übung:[{f:"Das Buch ___ gerade ___. (lesen, Passiv Präs.)",a:["wird...gelesen","wurde...gelesen","ist...gelesen worden","wird...lesen"],r:0},{f:"Der Brief ___ gestern ___. (schreiben, Passiv Prät.)",a:["wurde...geschrieben","wird...geschrieben","ist...geschrieben","war...geschrieben"],r:0},{f:"Das Problem ___ gelöst ___. (Passiv Perf.)",a:["ist...worden","hat...worden","wurde...worden","ist...geworden"],r:0}]},
    {id:"b2_passiv_modal",name:"Passiv mit Modalverben",ico:"🔄",
     erkl:"Modal + Passiv: <strong>Modal + Partizip II + werden</strong><br>Das muss gemacht werden. | Das kann verbessert werden.<br>Prät.: Das musste gemacht werden.",
     bsp:["Das <u>muss gemacht werden</u>.","Das <u>kann verbessert werden</u>.","Das Problem <u>soll gelöst werden</u>.","Das <u>musste sofort repariert werden</u>."],
     übung:[{f:"Das Problem ___ gelöst ___. (müssen, Präsens)",a:["muss...werden","wird...müssen","ist...werden","muss...sein"],r:0},{f:"Die Installation ___ überprüft ___. (sollen)",a:["soll...werden","wird...sollen","sollte...sein","sollen...werden"],r:0},{f:"Das ___ früher gemacht ___. (müssen, Prät.)",a:["musste...werden","müsste...werden","muss...werden","musste...sein"],r:0}]},
    {id:"b2_zustandspassiv",name:"Zustandspassiv vs. Vorgangspassiv",ico:"⚖️",
     erkl:"<strong>Vorgangspassiv</strong> (Prozess): <em>werden</em>+Part.II → Die Tür <u>wird geöffnet</u>.<br><strong>Zustandspassiv</strong> (Ergebnis): <em>sein</em>+Part.II → Die Tür <u>ist geöffnet</u>.",
     bsp:["Die Tür <u>wird geöffnet</u>. (Vorgang)","Die Tür <u>ist geöffnet</u>. (Zustand)","Das Auto <u>wird repariert</u>. vs. Das Auto <u>ist repariert</u>."],
     übung:[{f:"Die Tür ist ___. (Zustandspassiv → Ergebnis)",a:["geöffnet","geöffnet worden","offen geworden","öffnen"],r:0},{f:"Die Tür ___ gerade ___. (Vorgangspassiv Präsens)",a:["wird...geöffnet","ist...geöffnet","wird...geöffnet sein","war...geöffnet"],r:0},{f:"Das Fenster ist ___. (schließen – Zustandsp.)",a:["geschlossen","geschlossen worden","schließend","zu schließen"],r:0}]},
    {id:"b2_konjunktiv1",name:"Konjunktiv I (Indirekte Rede)",ico:"📰",
     erkl:"Konjunktiv I = <strong>indirekte Rede</strong> in formellen Texten/Medien.<br>Bildung: Infinitivstamm + Endung: er <em>sei, habe, komme, gehe</em><br>sein: ich sei · er sei | haben: er habe",
     bsp:["Er sagt, er <u>sei</u> müde. (= ist)","Sie behauptet, sie <u>habe</u> keine Zeit. (= hat)","Der Zeuge sagte, er <u>kenne</u> den Mann. (= kennt)"],
     übung:[{f:"Er sagt, er ___ (sein) krank.",a:["sei","ist","wäre","war"],r:0},{f:"Sie berichtet, sie ___ (haben) keine Zeit.",a:["habe","hat","hätte","hatte"],r:0},{f:"Er erklärt, er ___ (kommen) morgen.",a:["komme","kommt","käme","kam"],r:0}]},
    {id:"b2_ind_rede",name:"Indirekte Rede (vollständig)",ico:"💬",
     erkl:"<strong>Konj. I</strong> (formal): Er sagt, er <u>sei</u> krank.<br><strong>Konj. II</strong> (wenn Konj. I = Indikativ): Er sagt, er <u>käme</u>.<br>Einleitende Verben: sagen, berichten, erklären, behaupten, meinen",
     bsp:["'Ich bin müde.' → Er sagt, er <u>sei</u> müde.","'Wir haben fertig.' → Sie sagen, sie <u>hätten</u> fertig."],
     übung:[{f:"'Ich bin krank.' → Er sagt, er ___ krank.",a:["sei","ist","wäre","war"],r:0},{f:"'Wir haben keine Zeit.' → Sie sagen, sie ___ keine Zeit.",a:["hätten","haben","hätte","hatten"],r:0},{f:"'Er kommt morgen.' → Sie berichtet, er ___ morgen.",a:["komme","kommt","käme","werde kommen"],r:0}]},
    {id:"b2_relativsaetze",name:"Relativsätze (mit Präpositionen)",ico:"🔗",
     erkl:"Relativsatz mit Präposition: Präp. + Relativpronomen<br>mask.: mit dem | fem.: mit der | neutr.: mit dem | Pl.: mit denen<br>Genitiv: der Mann, <em>dessen</em> Auto...",
     bsp:["Die Frau, <u>mit der</u> ich spreche, ist meine Chefin.","Der Mann, <u>dessen</u> Auto kaputt ist, wartet.","Das Projekt, <u>an dem</u> wir arbeiten, ist groß."],
     übung:[{f:"Die Frau, ___ ich spreche, ist nett. (mit – fem.)",a:["mit der","mit dem","mit die","mit den"],r:0},{f:"Der Mann, ___ Auto kaputt ist. (Genitiv, mask.)",a:["dessen","deren","dem","der"],r:0},{f:"Das Projekt, ___ wir arbeiten. (an – neutr.)",a:["an dem","an der","an den","an die"],r:0}]},
    {id:"b2_nominalisierung",name:"Nominalisierung",ico:"🔠",
     erkl:"Verben/Adjektive → Nomen:<br>lernen → <strong>das Lernen</strong> | verbessern → <strong>die Verbesserung</strong><br>schnell → <strong>die Schnelligkeit</strong> | aufbauen → <strong>der Aufbau</strong>",
     bsp:["<u>Das Lernen</u> macht mir Spaß.","<u>Die Verbesserung</u> ist wichtig.","<u>Der Aufbau</u> dauert lang.","<u>Die Planung</u> war gut."],
     übung:[{f:"___ (lernen) macht Spaß.",a:["Das Lernen","Lernen","Der Lern","Die Lernung"],r:0},{f:"___ (verbessern) des Systems war nötig.",a:["Die Verbesserung","Das Verbessern","Verbessern","Der Verbesser"],r:0},{f:"___ (installieren) dauerte 2 Stunden.",a:["Die Installation","Das Installieren","Der Install","Installieren"],r:0}]},
    {id:"b2_konnektoren",name:"Konnektoren & Satzverbinder",ico:"🔀",
     erkl:"<strong>Gegensatz:</strong> trotzdem · dennoch · jedoch · allerdings · hingegen<br><strong>Abwägung:</strong> einerseits...andererseits<br><strong>Folge:</strong> daher · deshalb · infolgedessen · folglich<br><strong>Kontrast:</strong> wohingegen · während",
     bsp:["Es regnete. <u>Trotzdem</u> gingen wir.","<u>Einerseits</u> ist es teuer, <u>andererseits</u> sehr gut.","<u>Infolgedessen</u> mussten wir umplanen."],
     übung:[{f:"Es regnete. ___ gingen wir spazieren. (Gegensatz)",a:["Trotzdem","Deshalb","Weil","Wenn"],r:0},{f:"Er ist müde, ___ arbeitet er weiter.",a:["dennoch","weil","wenn","damit"],r:0},{f:"Der Preis stieg, ___ sank die Nachfrage.",a:["infolgedessen","trotzdem","einerseits","dennoch"],r:0}]},
    {id:"b2_zeitkonj",name:"Zeitliche Konjunktionen",ico:"⏱️",
     erkl:"<strong>nachdem</strong> (Vorzeitigkeit) · <strong>sobald</strong> (unmittelbar danach) · <strong>seitdem/seit</strong> (ab Zeitpunkt) · <strong>bevor</strong> (vorher) · <strong>während</strong> (gleichzeitig) · <strong>bis</strong>",
     bsp:["<u>Nachdem</u> er gegessen hatte, schlief er ein.","<u>Sobald</u> ich fertig bin, rufe ich an.","<u>Seitdem</u> ich hier wohne, gefällt es mir."],
     übung:[{f:"___ er gegessen hatte, schlief er. (Vorzeitigkeit)",a:["Nachdem","Seitdem","Sobald","Während"],r:0},{f:"___ ich fertig bin, rufe ich an. (sofort danach)",a:["Sobald","Nachdem","Bis","Seitdem"],r:0},{f:"___ er hier wohnt, ist er glücklicher. (ab Zeitpunkt)",a:["Seitdem","Sobald","Bevor","Bis"],r:0}]},
    {id:"b2_konzessiv",name:"Konzessive Konjunktionen",ico:"⚖️",
     erkl:"Trotz eines Umstandes...<br><strong>obwohl</strong> (häufig) | <strong>obschon/obgleich/wenngleich</strong> (formell) | <strong>auch wenn</strong><br>Verb ans Ende im Nebensatz!",
     bsp:["Ich gehe, <u>obwohl</u> es regnet.","<u>Wenngleich</u> er müde war, arbeitete er weiter.","<u>Auch wenn</u> es schwierig ist, versuche ich es."],
     übung:[{f:"Ich komme, ___ ich müde bin. (gebräuchlichste Form)",a:["obwohl","obschon","wenngleich","auch wenn"],r:0},{f:"___ die Kosten hoch waren, führten wir das Projekt durch. (formell)",a:["Wenngleich","Obwohl","Auch wenn","Obschon"],r:0}]},
    {id:"b2_konsekutiv",name:"Konsekutive Konjunktionen",ico:"➡️",
     erkl:"Folge/Ergebnis: <strong>sodass</strong> (Nebensatz) · <strong>deshalb/daher/deswegen/folglich</strong> (Hauptsatz) · <strong>so...dass</strong> (Intensität+Folge)",
     bsp:["Es regnete stark, <u>sodass</u> wir nass wurden.","Er arbeitet viel, <u>deshalb</u> ist er erfolgreich.","Er war <u>so</u> müde, <u>dass</u> er sofort einschlief."],
     übung:[{f:"Es war kalt, ___ wir drinnen blieben.",a:["sodass","deshalb","obwohl","damit"],r:0},{f:"Er lernt viel, ___ ist er gut in der Schule.",a:["deshalb","obwohl","wenn","sodass"],r:0},{f:"Sie war ___ müde, ___ sie sofort schlief.",a:["so...dass","sodass...","so...wie","deshalb...dass"],r:0}]},
    {id:"b2_konditionalsatz_alle",name:"Konditionalsätze (alle Typen)",ico:"🔀",
     erkl:"<strong>Typ 1 – real:</strong> Wenn ich Zeit habe, komme ich.<br><strong>Typ 2 – irreal Ggw.:</strong> Wenn ich Zeit hätte, käme ich.<br><strong>Typ 3 – irreal Verg.:</strong> Wenn ich Zeit gehabt hätte, wäre ich gekommen.",
     bsp:["Wenn ich Zeit <u>habe</u>, <u>komme</u> ich. (Typ 1)","Wenn ich Zeit <u>hätte</u>, <u>käme</u> ich. (Typ 2)","Wenn ich Zeit <u>gehabt hätte</u>, <u>wäre</u> ich <u>gekommen</u>. (Typ 3)"],
     übung:[{f:"Wenn ich Zeit ___, komme ich. (Typ 1 – real)",a:["habe","hätte","gehabt hätte","haben"],r:0},{f:"Wenn ich mehr Geld ___, ___ ich ein Auto kaufen. (Typ 2)",a:["hätte...würde","hätte...werde","habe...würde","gehabt hätte...würde"],r:0},{f:"Wenn er früher ___, ___ er den Zug. (Typ 3)",a:["gegangen wäre...hätte bekommen","wäre gegangen...bekäme","ging...hätte","geht...bekam"],r:0}]},
    {id:"b2_kausale_konj",name:"Kausale Konjunktionen",ico:"🔍",
     erkl:"<strong>weil</strong> (mündl.+schriftl.) | <strong>da</strong> (formell, Nebensatz meist voran) | <strong>denn</strong> (Hauptsatz, keine Inversion) | <strong>zumal</strong> (besonders da...)",
     bsp:["Ich bleibe, <u>weil</u> es regnet.","<u>Da</u> es regnet, bleibe ich.","Ich bleibe, <u>denn</u> es regnet.","Ich arbeite schnell, <u>zumal</u> die Frist naht."],
     übung:[{f:"Ich bleibe zuhause, ___ es regnet. (mündlich + schriftlich)",a:["weil","da","denn","zumal"],r:0},{f:"___ er krank ist, kommt er nicht. (formell, Nebensatz voran)",a:["Da","Weil","Denn","Zumal"],r:0},{f:"Er kommt nicht, ___ er ist krank. (Hauptsatz, keine Inversion)",a:["denn","weil","da","zumal"],r:0}]},
    {id:"b2_relativsaetze_adv",name:"Erweitertes Partizipialattribut",ico:"📝",
     erkl:"Statt Relativsatz: erweitertes Partizipialattribut (schriftsprachlich):<br>der Mann, der schnell läuft → <strong>der schnell laufende Mann</strong><br>das Haus, das gebaut wurde → <strong>das gebaute Haus</strong>",
     bsp:["<u>Der schnell laufende</u> Mann","<u>Das frisch renovierte</u> Gebäude","<u>Die bereits abgeschlossene</u> Arbeit"],
     übung:[{f:"Der Mann, der schnell fährt → ___",a:["der schnell fahrende Mann","der fahrende schnelle Mann","der Mann fahrend schnell","schnell fahrend der Mann"],r:0},{f:"Das Buch, das empfohlen wurde → ___",a:["das empfohlene Buch","das Buch empfohlen","empfohlen das Buch","das empfohlen Buch"],r:0}]},
    {id:"b2_fachsprache",name:"Fachsprache Elektriker",ico:"⚡",
     erkl:"Berufsdeutsch Elektroinstallation: Fachbegriffe, Arbeitsrapporte, Kundengespräche, Sicherheitsvorschriften (SN 411000 / VDE)",
     bsp:["Der <u>Stromkreis</u> wurde überprüft.","Die <u>Sicherung</u> ist durchgebrannt.","Der <u>Schaltplan</u> muss aktualisiert werden."],
     übung:[{f:"Das Gerät muss ___ werden.",a:["geerdet","elektrisiert","geladen","gespart"],r:0},{f:"Die ___ beträgt 230 Volt.",a:["Spannung","Stärke","Leistung","Kapazität"],r:0},{f:"Der ___ zeigt alle elektrischen Verbindungen.",a:["Schaltplan","Arbeitsrapport","Lieferschein","Kostenvoranschlag"],r:0},{f:"Die ___ muss nach Norm ausgeführt werden.",a:["Installation","Arbeit","Planung","Lieferung"],r:0}]},
  ],
  C1:[
    {id:"c1_nominalisierung_erw",name:"Erweiterte Nominalisierung",ico:"🔠",
     erkl:"Suffixe: <strong>-ung · -heit · -keit · -schaft · -tum · -nis · -tion · -ität</strong><br>Adj. als Nomen: das Gute, ein Fremder<br>Hochsprachliche Formen: die Berücksichtigung, das Bewusstsein",
     bsp:["<u>Die Berücksichtigung</u> aller Faktoren ist nötig.","<u>Die Herausforderung</u> liegt im Detail.","<u>Das Bewusstsein</u> für Nachhaltigkeit wächst."],
     übung:[{f:"Ersetze 'sich verbessern' → Nominalisierung:",a:["die Verbesserung","das Verbessern","der Verbesser","verbessern"],r:0},{f:"Ersetze 'sich bewusst sein' → formell:",a:["das Bewusstsein","die Bewusstheit","der Bewusstsein","bewusst"],r:0},{f:"'Fremde kommen an.' → formell mit nominalisertem Adj.:",a:["Fremde kommen an.","Fremden kommen an.","Ein Fremde kommt.","Der Fremd kommt."],r:0}]},
    {id:"c1_inf_konstr",name:"Komplexe Infinitivkonstruktionen",ico:"➕",
     erkl:"<strong>um...zu</strong> (Zweck) | <strong>ohne...zu</strong> (ohne diese Handlung) | <strong>anstatt...zu</strong> (stattdessen)<br>Gleiches Subjekt wie Hauptsatz! Trennbar: auf<em>zu</em>stehen",
     bsp:["Ich lerne, <u>um</u> die Prüfung <u>zu bestehen</u>.","Er ging, <u>ohne</u> etwas <u>zu sagen</u>.","<u>Anstatt zu</u> lernen, schläft er."],
     übung:[{f:"Ich lerne, ___ die Prüfung ___ bestehen.",a:["um...zu","damit...zu","ohne...zu","anstatt...zu"],r:0},{f:"Er ging, ___ etwas ___ sagen.",a:["ohne...zu","um...zu","damit...zu","anstatt...zu"],r:0},{f:"___ zu lernen, spielte er.",a:["Anstatt","Um","Ohne","Damit"],r:0}]},
    {id:"c1_partizipial",name:"Partizipialausdrücke",ico:"📝",
     erkl:"Ersetzen Nebensätze (schriftsprachlich):<br><strong>Part. I</strong> (gleichzeitig, aktiv): laut singend betrat er den Raum<br><strong>Part. II</strong> (abgeschlossen): erschöpft von der Arbeit, schlief er ein",
     bsp:["<u>Laut singend</u> betrat er den Raum. (= während er sang)","<u>Erschöpft von der Arbeit</u>, schlief er sofort ein.","<u>Von allen gelobt</u>, hielt er seine Rede."],
     übung:[{f:"'Während er sang, betrat er den Raum.' → Partizipialausdruck:",a:["Singend betrat er den Raum.","Gesungen betrat er den Raum.","Er singt, betrat er.","Er betrat singend."],r:0},{f:"'Da er erschöpft war, schlief er.' → Partizipialausdruck:",a:["Erschöpft schlief er.","Erschöpfend schlief er.","Erschöpft sein, schlief er.","Er schläft erschöpft."],r:0}]},
    {id:"c1_konj_alle",name:"Konjunktiv I & II (alle Kontexte)",ico:"💭",
     erkl:"<strong>Konj. I:</strong> Indirekte Rede (Medien): er sei, habe, komme<br><strong>Konj. II:</strong> Irreales/Wünsche: er wäre, hätte, käme<br><strong>Konj. II Verg.:</strong> er wäre gekommen, hätte gemacht",
     bsp:["Er sagt, er <u>könne</u> kommen. (Konj. I)","Wenn ich König <u>wäre</u>... (Konj. II irreal)","<u>Hätte</u> ich Zeit <u>gehabt</u>, wäre ich gekommen."],
     übung:[{f:"Medien: 'Der Minister sagt, er ___ die Lage im Griff.'",a:["habe","hat","hätte","hatte"],r:0},{f:"Wunsch/Irreal: 'Wenn ich reich ___...'",a:["wäre","bin","war","sei"],r:0},{f:"Irreal Verg.: 'Wenn ich früher ___ ___, hätte ich es geschafft.'",a:["angefangen hätte","hätte angefangen","angefangen habe","angefangen bin"],r:0}]},
    {id:"c1_doppelt_inf",name:"Doppelter Infinitiv",ico:"🔁",
     erkl:"Mit <strong>lassen, sehen, hören, fühlen</strong> und Modalverben im Perfekt: <strong>Doppel-Infinitiv</strong> statt Partizip II:<br>Ich habe ihn <em>kommen lassen</em>. (nicht: *gelassen)<br>Er hat es <em>machen können</em>. (nicht: *gekonnt)",
     bsp:["Ich habe ihn <u>kommen lassen</u>.","Er hat es <u>machen können</u>.","Ich habe sie <u>singen hören</u>.","Wir haben das <u>machen müssen</u>."],
     übung:[{f:"Ich habe ihn kommen ___. (lassen – Perf.)",a:["lassen","gelassen","lasst","zu lassen"],r:0},{f:"Er hat das nicht machen ___. (können – Perf.)",a:["können","gekonnt","gekonnt haben","kann"],r:0},{f:"Wir haben sie singen ___. (hören – Perf.)",a:["hören","gehört","höre","zu hören"],r:0}]},
    {id:"c1_korrelatkonj",name:"Korrelative Konjunktionen",ico:"🔀",
     erkl:"<strong>je...desto/umso</strong> (Proportion) | <strong>sowohl...als auch</strong> (Addition) | <strong>weder...noch</strong> (doppelte Negation) | <strong>entweder...oder</strong> (Alternative) | <strong>zwar...aber</strong> (Einschränkung)",
     bsp:["<u>Je</u> mehr ich lerne, <u>desto</u> besser werde ich.","<u>Sowohl</u> Deutsch <u>als auch</u> Englisch sind wichtig.","Er kommt <u>weder</u> heute <u>noch</u> morgen."],
     übung:[{f:"___ mehr du übst, ___ besser wirst du.",a:["Je...desto","Sowohl...als auch","Zwar...aber","Entweder...oder"],r:0},{f:"___ Grammatik ___ Vokabeln sind wichtig.",a:["Sowohl...als auch","Weder...noch","Je...desto","Entweder...oder"],r:0},{f:"Er spricht ___ Deutsch ___ Englisch. (keines von beiden)",a:["weder...noch","sowohl...als auch","entweder...oder","zwar...aber"],r:0}]},
    {id:"c1_wissenschaft",name:"Wissenschaftlicher Schreibstil",ico:"🔬",
     erkl:"Merkmale: unpersönlich · Passiv · Nominalisierungen · Fachjargon · komplexe Satzgefüge<br>Typisch: <em>Es lässt sich feststellen · Im Rahmen der Untersuchung · Es sei darauf hingewiesen</em>",
     bsp:["Im Rahmen dieser Studie <u>wurde untersucht</u>...","Es <u>lässt sich feststellen</u>, dass...","<u>Es sei darauf hingewiesen</u>, dass..."],
     übung:[{f:"Welcher Satz ist am wissenschaftlichsten?",a:["Im Rahmen der Untersuchung wurde festgestellt...","Man hat rausgefunden...","Wir haben gesehen...","Das zeigt..."],r:0},{f:"Ersetze 'Man hat bewiesen' → formell:",a:["Es wurde nachgewiesen","Man bewies","Wir haben bewiesen","Es ist klar"],r:0},{f:"Welcher Ausdruck ist typisch wissenschaftlich?",a:["darüber hinaus","auch noch","außerdem halt","und dann auch"],r:0}]},
    {id:"c1_argumentation",name:"Argumentation & Diskurs",ico:"⚖️",
     erkl:"Struktur: <strong>These → Argumente → Gegenargumente → Widerlegung → Schluss</strong><br>Marker: <em>erstens · zweitens · außerdem · jedoch · dennoch · zusammenfassend · abschließend</em>",
     bsp:["<u>Die These lautet:</u>...","<u>Ein weiteres Argument ist</u>...","<u>Jedoch muss man bedenken</u>...","<u>Zusammenfassend lässt sich sagen</u>..."],
     übung:[{f:"Was leitet ein Gegenargument ein?",a:["Jedoch","Außerdem","Erstens","Deshalb"],r:0},{f:"Was kommt in der Argumentation zuerst?",a:["Die These","Der Schluss","Das Gegenargument","Die Beispiele"],r:0},{f:"Wähle den Schluss-Marker:",a:["Zusammenfassend lässt sich sagen","Außerdem","Erstens","Jedoch"],r:0}]},
    {id:"c1_stilistik",name:"Stilistik & Stilmittel",ico:"✍️",
     erkl:"<strong>Metapher:</strong> Das Leben ist ein Spiel. | <strong>Vergleich:</strong> stark wie ein Löwe | <strong>Ironie:</strong> Lob als Kritik | <strong>Hyperbel:</strong> tausendmal gesagt | <strong>Personifikation:</strong> Der Wind seufzte. | <strong>Alliteration:</strong> Milch macht müde Männer munter.",
     bsp:["Das Leben <u>ist ein Traum</u>. (Metapher)","<u>Stark wie ein Bär</u>. (Vergleich)","<u>Wunderbar</u>, dass du so spät kommst. (Ironie)"],
     übung:[{f:"'Das Leben ist ein Spiel' ist eine...",a:["Metapher","Vergleich","Ironie","Alliteration"],r:0},{f:"'Er ist stark wie ein Bär' ist ein...",a:["Vergleich","Metapher","Ironie","Hyperbel"],r:0},{f:"'Ich habe dir das tausendmal gesagt!' ist eine...",a:["Hyperbel","Metapher","Ironie","Alliteration"],r:0},{f:"'Der Mond lächelte.' ist eine...",a:["Personifikation","Metapher","Vergleich","Ironie"],r:0}]},
    {id:"c1_register",name:"Register & Sprachvariation",ico:"🎭",
     erkl:"Register = Sprachebene je nach Situation:<br><strong>Formell/Schriftlich:</strong> wenngleich, hinsichtlich, infolgedessen<br><strong>Neutral:</strong> obwohl, deshalb, trotzdem<br><strong>Umgangssprachlich:</strong> halt, doch mal, eigentlich",
     bsp:["Formell: <em>Infolgedessen</em> mussten wir...","Neutral: <em>Deshalb</em> mussten wir...","Umgspr.: <em>Deswegen</em> haben wir halt..."],
     übung:[{f:"Welches Wort gehört zum formellen Register?",a:["wenngleich","obwohl","aber","doch"],r:0},{f:"'Das ist halt so.' – welches Register?",a:["Umgangssprache","Formell","Wissenschaftlich","Neutral"],r:0},{f:"Formellste Variante für 'weil':",a:["da / aufgrund","weil halt","deshalb weil","und zwar"],r:0}]},
    {id:"c1_relativ_selt",name:"Seltene Relativkonstruktionen",ico:"🔗",
     erkl:"<strong>was</strong> nach Indefinitpronomen/Superlativen: 'Alles, <em>was</em> er sagt...' | 'Das Beste, <em>was</em> ich je...'<br><strong>wer</strong> ohne Bezugsnomen: '<em>Wer</em> lernt, wird Erfolg haben.'",
     bsp:["Alles, <u>was</u> er sagt, stimmt.","Das Schönste, <u>was</u> ich je gesehen habe.","<u>Wer</u> nicht wagt, der nicht gewinnt."],
     übung:[{f:"Alles, ___ er sagt, ist wichtig.",a:["was","das","dem","der"],r:0},{f:"Das Beste, ___ ich je gegessen habe.",a:["was","das","dem","das was"],r:0},{f:"___ früh aufsteht, hat mehr vom Tag.",a:["Wer","Der","Was","Dem"],r:0}]},
    {id:"c1_satzgefuege",name:"Hochkomplexe Satzgefüge",ico:"🕸️",
     erkl:"C1: Mehrfach eingebettete Nebensätze, Parenthesen, Appositionen.<br><strong>Parenthese</strong> = Einschub in Kommas: 'Er sagte – was mich überraschte – dass...'<br><strong>Apposition</strong> = erklärende Nomen-Erweiterung",
     bsp:["Wir müssen beachten, dass die Lösung, die wir vorschlagen, <u>obwohl komplex, durchführbar</u> ist.","Der Plan, <u>der, wie bereits erläutert, mehrere Phasen umfasst</u>, wurde genehmigt."],
     übung:[{f:"Was ist eine Parenthese?",a:["Ein Einschub in Kommas","Ein Hauptsatz","Ein Relativsatz","Eine Konjunktion"],r:0},{f:"Was ist eine Apposition?",a:["Eine erklärende Nomen-Erweiterung","Ein Adverb","Ein Relativsatz","Ein Partizipialausdruck"],r:0}]},
  ],
  C2:[
    {id:"c2_akademisch",name:"Akademische Sprache",ico:"🎓",
     erkl:"Hochakademisch: Konzessivkonstruktionen · Parenthesen · Passiv durchgehend · elaborierte Satzgefüge<br>Typisch: <em>wenngleich, unbeschadet, unter Berücksichtigung, es sei darauf hingewiesen</em>",
     bsp:["<u>Wenngleich</u> dieser Ansatz Vorteile bietet...","<u>Unter Berücksichtigung</u> aller Faktoren...","<u>Es sei darauf hingewiesen</u>, dass..."],
     übung:[{f:"Ersetze 'obwohl' hochakademisch:",a:["wenngleich","aber","trotzdem","doch"],r:0},{f:"Welche Formulierung ist am akademischsten?",a:["Es sei darauf hingewiesen","Man sollte wissen","Es ist wichtig","Beachte:"],r:0},{f:"Akademisch für 'Das zeigt, dass...':",a:["Dies legt nahe, dass...","Das zeigt halt...","Man sieht, dass...","Es ist klar:"],r:0}]},
    {id:"c2_literatur",name:"Literatur & Textanalyse",ico:"📚",
     erkl:"Gattungen: <strong>Epik · Lyrik · Dramatik</strong><br>Analyse: Erzählperspektive (auktorial/personal/Ich) · Motiv · Symbol · Struktur · Ton · Stil<br>Epochen: Romantik · Realismus · Expressionismus · Moderne",
     bsp:["Der <u>auktoriale Erzähler</u> weiß alles.","Das <u>Motiv</u> der Einsamkeit zieht sich durch den Text.","Das <u>Symbol</u> des Lichts steht für Hoffnung."],
     übung:[{f:"'Er dachte, niemand würde ihn verstehen' – welche Perspektive?",a:["Personal / auktorial","Ich-Erzähler","Neutral","Keine"],r:0},{f:"Was ist ein 'Leitmotiv'?",a:["Wiederkehrendes Thema","Hauptfigur","Schlussfolgerung","Einleitung"],r:0},{f:"Ein 14-zeiliges Gedicht mit Reimschema ist ein...",a:["Sonett","Novelle","Ballade","Essay"],r:0}]},
    {id:"c2_nuancen",name:"Sprachliche Nuancen & Synonymik",ico:"🎨",
     erkl:"Feine Bedeutungsunterschiede:<br><em>mögen/lieben</em> (Intensität) · <em>sagen/behaupten/erläutern/konstatieren</em> (Ton)<br><em>aber/jedoch/allerdings/dennoch/gleichwohl</em> (Register)",
     bsp:["Ich <u>mag</u> Kaffee. / Ich <u>liebe</u> Kaffee. (Intensität)","Er <u>sagt</u> vs. <u>behauptet</u> vs. <u>konstatiert</u>. (Ton)","<u>gut/hervorragend/ausgezeichnet</u> (Grad)"],
     übung:[{f:"Formellste Variante für 'aber':",a:["allerdings","jedoch","dennoch","aber"],r:0},{f:"Stärkere Behauptung: 'Er sagt' vs. '___':",a:["Er behauptet","Er meint","Er denkt","Er sagt halt"],r:0},{f:"Welches Wort ist am stärksten positiv?",a:["ausgezeichnet","gut","okay","befriedigend"],r:0},{f:"'Ich mag ihn' vs. 'Ich liebe ihn' – Unterschied:",a:["Intensität","Kasus","Zeit","Register"],r:0}]},
    {id:"c2_ellipsen",name:"Elliptische Konstruktionen",ico:"✂️",
     erkl:"Ellipse = Auslassung eines ersetzbaren Elements:<br>'Ich komme heute, du morgen.' (= du kommst morgen)<br>Häufig in Literatur, Rhetorik, Alltagssprache",
     bsp:["Ich esse Pizza, er [isst] Pasta.","'Kommst du?' – 'Ja [ich komme].'","Heute [gehe ich] ins Kino, morgen ins Theater."],
     übung:[{f:"Was wird in einer Ellipse ausgelassen?",a:["Sprachlich ersetzbares Element","Das Subjekt immer","Das Verb immer","Der Artikel"],r:0},{f:"'Ich fahre Zug, er Auto.' – Was fehlt?",a:["fährt","das Auto","ist","er fährt"],r:0}]},
    {id:"c2_archaisch",name:"Seltene & archaische Formen",ico:"📜",
     erkl:"In klassischer Literatur/gehobener Sprache:<br><strong>Genitiv des Namens:</strong> Goethes Faust<br><strong>Erstarrte Formeln:</strong> sei es dass, es sei denn, man hätte meinen können",
     bsp:["<u>Sei es</u>, wie es sei.","<u>Es sei denn</u>, er kommt nicht.","Man hätte <u>meinen</u> können..."],
     übung:[{f:"Was bedeutet 'es sei denn'?",a:["außer wenn / wenn nicht","deshalb","weil","obwohl"],r:0},{f:"'Goethes Faust' – welcher Kasus?",a:["Genitiv","Akkusativ","Dativ","Nominativ"],r:0}]},
    {id:"c2_konjunktiv_meister",name:"Konjunktiv (Meisterschaft)",ico:"💎",
     erkl:"Vollständige Beherrschung Konj. I+II in allen Zeiten:<br>Zeitungsberichte · literarische Wünsche · hypothetische Debatten · Konj. II Fut. vs. Prät.",
     bsp:["Die Zeitung berichtet, er <u>habe</u> das Projekt geleitet.","Wenn ich doch <u>käme</u>! (Wunsch)","Er <u>würde</u> helfen, wenn er <u>könnte</u>."],
     übung:[{f:"Zeitung: 'Das Unternehmen ___ Rekordgewinne ___ (erzielen).'",a:["habe...erzielt","hat...erzielt","hätte...erzielt","hatte...erzielt"],r:0},{f:"Wunsch: 'Wenn ich nur früher ___ (kommen)!'",a:["gekommen wäre","kommen würde","käme","komme"],r:0},{f:"'Er ___ kommen, wenn er ___ (können).'",a:["würde...könnte","wird...kann","würde...kann","wird...könnte"],r:0}]},
    {id:"c2_rhetorik",name:"Rhetorische Stilmittel",ico:"🎤",
     erkl:"<strong>Anapher:</strong> Wiederholung am Satzanfang | <strong>Klimax:</strong> Steigerung (Veni, vidi, vici) | <strong>Chiasmus:</strong> überkreuzte Struktur | <strong>Euphemismus:</strong> beschönigende Umschreibung | <strong>Litotes:</strong> 'nicht schlecht' = sehr gut",
     bsp:["<u>Nicht schlecht!</u> (Litotes)","<u>Ich kam, ich sah, ich siegte.</u> (Klimax)","<u>Ich habe einen Traum, ich habe einen Traum...</u> (Anapher)"],
     übung:[{f:"'Nicht schlecht!' (= sehr gut) ist eine...",a:["Litotes","Metapher","Hyperbel","Ironie"],r:0},{f:"'Ich kam, ich sah, ich siegte' (Steigerung) ist eine...",a:["Klimax","Anapher","Chiasmus","Alliteration"],r:0},{f:"Wiederholung am Satzanfang heißt...",a:["Anapher","Chiasmus","Litotes","Euphemismus"],r:0}]},
    {id:"c2_diskurs",name:"Diskurs & Textkohärenz",ico:"🕸️",
     erkl:"<strong>Kohärenz</strong> = sinnvoller Zusammenhang aller Textteile.<br><strong>Kohäsionsmittel:</strong> Pronomen, Konnektoren, Synonyme, Ellipsen, Tempus<br><strong>Thema-Rhema:</strong> Bekanntes zuerst → Neues hinten",
     bsp:["<em>Er kam. <u>Der Mann</u> (=er) war müde.</em> (Referenz)","<em>Erstens... Zweitens... Abschließend...</em> (Konnektoren)"],
     übung:[{f:"Was ist Textkohärenz?",a:["Sinnvoller Zusammenhang aller Textteile","Grammatisch korrekte Sätze","Richtiges Vokabular","Kurze Sätze"],r:0},{f:"'Thema-Rhema' bedeutet:",a:["Bekanntes → Neues","Neues → Bekanntes","Frage → Antwort","Anfang → Ende"],r:0}]},
    {id:"c2_semantik",name:"Semantische Nuancen",ico:"🔬",
     erkl:"Bedeutungsfeinheiten in der Hochsprache:<br><strong>Synonyme:</strong> sagen/mitteilen/verkünden/konstatieren<br><strong>Kollokationen:</strong> einen Beschluss <em>fassen</em> (nicht: machen)<br><strong>Valenz:</strong> welche Argumente verlangt ein Verb?",
     bsp:["Er <u>fällte</u> eine Entscheidung. (nicht: *machte)","Sie <u>hegt</u> Zweifel. (nicht: *hat Zweifel)","Er <u>erhebt</u> Einspruch. (nicht: *macht Einspruch)"],
     übung:[{f:"Richtige Kollokation: eine Entscheidung ___.",a:["treffen/fällen","machen","tun","haben"],r:0},{f:"Richtige Kollokation: einen Beschluss ___.",a:["fassen","machen","tun","nehmen"],r:0},{f:"Richtige Kollokation: Einspruch ___.",a:["erheben","machen","sagen","sprechen"],r:0}]},
  ],
};

/* ===== VOKABELN STARTER-PACK ===== */
const VOKAB_STARTER={de:[
  // A1 Alltag
  {wort:"das Haus",übers:"the house",niveau:"A1",kontext:"alltag",bsp:"Ich wohne in einem Haus."},
  {wort:"essen",übers:"to eat",niveau:"A1",kontext:"alltag",bsp:"Ich esse um 12 Uhr zu Mittag."},
  {wort:"trinken",übers:"to drink",niveau:"A1",kontext:"alltag",bsp:"Ich trinke Kaffee."},
  {wort:"schlafen",übers:"to sleep",niveau:"A1",kontext:"alltag",bsp:"Ich schlafe 8 Stunden."},
  {wort:"die Familie",übers:"the family",niveau:"A1",kontext:"alltag",bsp:"Meine Familie wohnt in Zürich."},
  {wort:"der Freund",übers:"the friend (m)",niveau:"A1",kontext:"alltag",bsp:"Er ist mein bester Freund."},
  {wort:"gut",übers:"good",niveau:"A1",kontext:"alltag",bsp:"Das ist eine gute Idee."},
  {wort:"groß",übers:"big / tall",niveau:"A1",kontext:"alltag",bsp:"Er ist sehr groß."},
  {wort:"das Geld",übers:"the money",niveau:"A1",kontext:"alltag",bsp:"Ich habe kein Geld."},
  {wort:"kaufen",übers:"to buy",niveau:"A1",kontext:"alltag",bsp:"Ich kaufe Brot."},
  // A1 Beruf
  {wort:"die Arbeit",übers:"the work / job",niveau:"A1",kontext:"beruf",bsp:"Ich gehe zur Arbeit."},
  {wort:"der Kollege",übers:"the colleague (m)",niveau:"A1",kontext:"beruf",bsp:"Mein Kollege hilft mir."},
  {wort:"das Werkzeug",übers:"the tool",niveau:"A1",kontext:"beruf",bsp:"Ich brauche das Werkzeug."},
  {wort:"der Chef",übers:"the boss (m)",niveau:"A1",kontext:"beruf",bsp:"Der Chef ist zufrieden."},
  {wort:"die Baustelle",übers:"the construction site",niveau:"A1",kontext:"beruf",bsp:"Wir arbeiten auf der Baustelle."},
  // A1 Schule
  {wort:"das Buch",übers:"the book",niveau:"A1",kontext:"schule",bsp:"Ich lese ein Buch."},
  {wort:"lernen",übers:"to learn / to study",niveau:"A1",kontext:"schule",bsp:"Ich lerne Deutsch."},
  {wort:"der Lehrer",übers:"the teacher (m)",niveau:"A1",kontext:"schule",bsp:"Der Lehrer erklärt die Grammatik."},
  {wort:"schreiben",übers:"to write",niveau:"A1",kontext:"schule",bsp:"Ich schreibe einen Brief."},
  {wort:"die Aufgabe",übers:"the task / homework",niveau:"A1",kontext:"schule",bsp:"Ich mache meine Aufgaben."},
  // B2 Alltag
  {wort:"die Herausforderung",übers:"the challenge",niveau:"B2",kontext:"alltag",bsp:"Das ist eine große Herausforderung."},
  {wort:"berücksichtigen",übers:"to consider / take into account",niveau:"B2",kontext:"alltag",bsp:"Man muss alle Aspekte berücksichtigen."},
  {wort:"dennoch",übers:"nevertheless",niveau:"B2",kontext:"alltag",bsp:"Es war schwierig, dennoch habe ich es geschafft."},
  {wort:"einerseits",übers:"on the one hand",niveau:"B2",kontext:"alltag",bsp:"Einerseits ist es teuer, andererseits sehr gut."},
  {wort:"die Verbesserung",übers:"the improvement",niveau:"B2",kontext:"alltag",bsp:"Es gibt immer Raum für Verbesserungen."},
  {wort:"aufgrund",übers:"due to / because of",niveau:"B2",kontext:"alltag",bsp:"Aufgrund des Wetters blieben wir zuhause."},
  {wort:"trotzdem",übers:"nevertheless / anyway",niveau:"B2",kontext:"alltag",bsp:"Es regnete, trotzdem gingen wir spazieren."},
  {wort:"vielmehr",übers:"rather / instead",niveau:"B2",kontext:"alltag",bsp:"Es ist vielmehr eine Frage der Zeit."},
  {wort:"infolgedessen",übers:"consequently / as a result",niveau:"B2",kontext:"alltag",bsp:"Infolgedessen mussten wir umplanen."},
  {wort:"wohingegen",übers:"whereas / while",niveau:"B2",kontext:"alltag",bsp:"Er ist ruhig, wohingegen sie sehr laut ist."},
  // B2 Beruf Elektriker
  {wort:"die Elektroinstallation",übers:"electrical installation",niveau:"B2",kontext:"beruf",bsp:"Die Elektroinstallation wird nach Norm geprüft."},
  {wort:"der Schaltplan",übers:"circuit/wiring diagram",niveau:"B2",kontext:"beruf",bsp:"Ich lese den Schaltplan genau."},
  {wort:"die Sicherung",übers:"fuse",niveau:"B2",kontext:"beruf",bsp:"Die Sicherung ist durchgebrannt."},
  {wort:"der Stromkreis",übers:"electric circuit",niveau:"B2",kontext:"beruf",bsp:"Der Stromkreis ist unterbrochen."},
  {wort:"die Spannung",übers:"voltage",niveau:"B2",kontext:"beruf",bsp:"Die Spannung beträgt 230 Volt."},
  {wort:"erden",übers:"to ground (electrical)",niveau:"B2",kontext:"beruf",bsp:"Das Gerät muss geerdet werden."},
  {wort:"der Kabelkanal",übers:"cable duct / conduit",niveau:"B2",kontext:"beruf",bsp:"Die Kabel werden im Kabelkanal verlegt."},
  {wort:"der Arbeitsrapport",übers:"work report / job sheet",niveau:"B2",kontext:"beruf",bsp:"Ich schreibe täglich einen Arbeitsrapport."},
  {wort:"die Sicherheitsvorschrift",übers:"safety regulation",niveau:"B2",kontext:"beruf",bsp:"Alle Sicherheitsvorschriften müssen eingehalten werden."},
  {wort:"die Fehlersuche",übers:"troubleshooting",niveau:"B2",kontext:"beruf",bsp:"Die Fehlersuche hat zwei Stunden gedauert."},
  {wort:"der Kostenvoranschlag",übers:"cost estimate / quote",niveau:"B2",kontext:"beruf",bsp:"Ich erstelle einen Kostenvoranschlag für den Kunden."},
  {wort:"die Abnahme",übers:"acceptance inspection",niveau:"B2",kontext:"beruf",bsp:"Die Abnahme durch den Elektromeister ist nötig."},
  {wort:"verlegen",übers:"to lay / to install (cables)",niveau:"B2",kontext:"beruf",bsp:"Wir verlegen die Kabel im Keller."},
  {wort:"anschließen",übers:"to connect",niveau:"B2",kontext:"beruf",bsp:"Ich schließe das Gerät an die Steckdose an."},
  // B2 Schule
  {wort:"der Aufsatz",übers:"the essay",niveau:"B2",kontext:"schule",bsp:"Ich schreibe einen Aufsatz über die Umwelt."},
  {wort:"das Referat",übers:"the presentation / paper",niveau:"B2",kontext:"schule",bsp:"Ich halte ein Referat über die Schweiz."},
  {wort:"die Zusammenfassung",übers:"the summary",niveau:"B2",kontext:"schule",bsp:"Ich schreibe eine Zusammenfassung des Textes."},
  {wort:"erläutern",übers:"to explain / to elaborate",niveau:"B2",kontext:"schule",bsp:"Der Lehrer erläutert den Sachverhalt."},
  {wort:"begründen",übers:"to justify / to give reasons",niveau:"B2",kontext:"schule",bsp:"Ich muss meine Meinung begründen."},
  // C1 Alltag
  {wort:"wenngleich",übers:"although / even though",niveau:"C1",kontext:"alltag",bsp:"Wenngleich es schwierig ist, versuche ich es."},
  {wort:"die Schlussfolgerung",übers:"the conclusion",niveau:"C1",kontext:"alltag",bsp:"Die Schlussfolgerung ist eindeutig."},
  {wort:"differenziert",übers:"differentiated / nuanced",niveau:"C1",kontext:"alltag",bsp:"Das ist eine differenzierte Betrachtung."},
  {wort:"unbeschadet",übers:"without prejudice to / notwithstanding",niveau:"C1",kontext:"alltag",bsp:"Unbeschadet dessen bleibt die Situation kritisch."},
  {wort:"sich vergewissern",übers:"to make sure / to ascertain",niveau:"C1",kontext:"alltag",bsp:"Ich muss mich vergewissern, dass alles korrekt ist."},
  // C1 Beruf
  {wort:"der Sachverständige",übers:"the expert / assessor",niveau:"C1",kontext:"beruf",bsp:"Der Sachverständige prüft die Anlage."},
  {wort:"die Gewährleistung",übers:"the warranty / guarantee",niveau:"C1",kontext:"beruf",bsp:"Die Gewährleistung beträgt zwei Jahre."},
  {wort:"normkonform",übers:"standards-compliant",niveau:"C1",kontext:"beruf",bsp:"Die Installation muss normkonform sein."},
]};

/* ===== DB HELPER ===== */
function spDB(lang){
  if(!DB.sprachen)DB.sprachen={};
  if(!DB.sprachen[lang]){
    const def=VOKAB_STARTER[lang]||[];
    DB.sprachen[lang]={
      niveau:"B2",ziel:"C2",streak:0,letzterLerntag:null,lernzeitMin:0,
      niveauFortschritt:{A1:100,A2:100,B1:100,B2:10,C1:0,C2:0},
      vokabeln:def.map(v=>({...v,id:uid(),tries:0,richtig:0,letzteWdh:0})),
      grammatikErledigt:[],fehler:[],
      tagesplanErledigt:{datum:"",ids:[]},
      stats:{wörterGelernt:0,übungen:0,quizRichtig:0,quizTotal:0},
      abzeichen:[],eigeneWörter:[]
    };
  }
  return DB.sprachen[lang];
}

function spStreakUpdate(lang){
  const d=spDB(lang);
  const today=iso(new Date());
  if(d.letzterLerntag===today)return;
  const yesterday=iso(addDays(new Date(),-1));
  d.streak=d.letzterLerntag===yesterday?(d.streak||0)+1:1;
  d.letzterLerntag=today;
}

/* ===== MAIN ENTRY ===== */
function renderSprachen(){
  const el=document.getElementById("view-sprachen");
  if(!el)return;
  if(_spLang&&_spView!=="liste"){renderSpView(el);}else{renderSpListe(el);}
}

function renderSpView(el){
  const map={dashboard:renderSpDashboard,vokabular:renderSpVokabular,flashcard:renderSpFlashcard,grammatik:renderSpGrammatik,grammatikthema:renderSpGrammThema,quiz:renderSpQuiz,statistiken:renderSpStatistiken,fehler:renderSpFehler,writing:renderSpWriting};
  (map[_spView]||renderSpDashboard)(el);
}

function spGo(view,extra){
  _spView=view;
  if(extra)Object.assign(window,extra);
  renderSprachen();
  window.scrollTo({top:0,behavior:"smooth"});
}

function spBack(){
  const map={vokabular:"dashboard",flashcard:"vokabular",grammatik:"dashboard",grammatikthema:"grammatik",quiz:"dashboard",statistiken:"dashboard",fehler:"dashboard",writing:"dashboard"};
  _spView=map[_spView]||"dashboard";
  renderSprachen();
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ===== SPRACHEN-LISTE ===== */
function renderSpListe(el){
  const aktivLangs=Object.keys(SP_CONF).filter(k=>DB.sprachen&&DB.sprachen[k]);
  el.innerHTML=`
<div style="background:linear-gradient(135deg,#22c55e,#059669);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:200px;height:200px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="font-size:13px;opacity:.8;font-weight:600;margin-bottom:4px">🌍 SPRACHSCHULE</div>
  <div style="font-size:28px;font-weight:800;margin-bottom:4px">Meine Sprachen</div>
  <div style="font-size:13px;opacity:.75">Wähle eine Sprache zum Lernen</div>
</div>
<div style="padding:0 0 16px">
${Object.entries(SP_CONF).map(([code,conf])=>{
  const d=DB.sprachen?.[code];
  const pct=d?Math.round(NIVEAUS.reduce((s,n)=>s+(d.niveauFortschritt?.[n]||0),0)/600*100):0;
  const streak=d?.streak||0;
  const aktiv=!!d;
  return`<div onclick="spOpenLang('${code}')" style="display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;background:var(--card);margin-bottom:10px;cursor:pointer;border:2px solid ${aktiv?"var(--accent)":"var(--border)"};box-shadow:var(--shadow);transition:transform .15s,box-shadow .15s" onmousedown="this.style.transform='scale(.98)'" onmouseup="this.style.transform=''">
  <div style="font-size:36px;line-height:1">${conf.flag}</div>
  <div style="flex:1;min-width:0">
    <div style="font-weight:800;font-size:16px">${conf.name}${conf.hauptsprache?' <span style="font-size:10px;background:#22c55e22;color:#22c55e;border-radius:99px;padding:2px 8px;font-weight:700">HAUPTZIEL</span>':conf.gesprochen?' <span style="font-size:10px;background:#f59e0b22;color:#f59e0b;border-radius:99px;padding:2px 8px;font-weight:700">GESPROCHEN</span>':''}</div>
    ${aktiv?`<div style="font-size:12px;color:var(--muted);margin-top:3px">${d.niveau} → ${d.ziel} · 🔥 ${streak} Tage</div>
    <div style="height:4px;background:var(--border);border-radius:99px;margin-top:6px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#22c55e;border-radius:99px;transition:width .5s"></div></div>`:`<div style="font-size:12px;color:var(--muted);margin-top:3px">Noch nicht gestartet</div>`}
  </div>
  <div style="font-size:22px;color:var(--muted)">${aktiv?"▶":"＋"}</div>
</div>`;
}).join("")}
<button onclick="spAddLangModal()" style="width:100%;padding:16px;border-radius:18px;border:2px dashed var(--border);background:transparent;color:var(--muted);font-size:14px;font-weight:600;cursor:pointer;margin-top:4px">➕ Weitere Sprache hinzufügen</button>
</div>`;
}

function spOpenLang(code){
  _spLang=code;
  _spView="dashboard";
  if(!DB.sprachen?.[code])spDB(code); // initialize
  spStreakUpdate(code);
  save();
  renderSprachen();
}

function spAddLangModal(){
  const vorhanden=new Set(Object.keys(DB.sprachen||{}));
  const fehlende=Object.entries(SP_CONF).filter(([k])=>!vorhanden.has(k));
  if(!fehlende.length){showToast("Alle Sprachen sind bereits hinzugefügt!");return;}
  const root=document.getElementById("modalRoot");
  root.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:360px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🌍 Sprache hinzufügen</h2><button class="icon" onclick="closeModal()">✕</button></div>
  ${fehlende.map(([code,c])=>`<div onclick="spInitLang('${code}');closeModal()" style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;background:var(--panel2);margin-bottom:8px;cursor:pointer"><span style="font-size:28px">${c.flag}</span><span style="font-weight:700;font-size:15px">${c.name}</span></div>`).join("")}
</div></div>`;
}

function spInitLang(code){
  spDB(code);
  if(code!=="de"){
    DB.sprachen[code].vokabeln=[];
    DB.sprachen[code].niveauFortschritt={A1:0,A2:0,B1:0,B2:0,C1:0,C2:0};
    DB.sprachen[code].niveau="A1";
  }
  save();
  spOpenLang(code);
}

/* ===== SPRACH-DASHBOARD ===== */
function renderSpDashboard(el){
  const conf=SP_CONF[_spLang]||{};
  const d=spDB(_spLang);
  const today=iso(new Date());
  const nivIdx=NIVEAUS.indexOf(d.niveau);
  const pct=d.niveauFortschritt?.[d.niveau]||0;
  const streak=d.streak||0;
  const wörter=d.vokabeln?.length||0;
  const erledigt=d.tagesplanErledigt?.datum===today?d.tagesplanErledigt.ids:[];
  const plan=buildTagesplan(d);
  const alleGramm=Object.values(GRAMM).flat();
  const offGramm=alleGramm.filter(t=>!(d.grammatikErledigt||[]).includes(t.id)&&NIVEAUS.indexOf(t.id.split("_")[0].toUpperCase())<=nivIdx+1).slice(0,3);

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#22c55e,#059669);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:200px;height:200px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <button onclick="_spLang=null;_spView='liste';renderSprachen()" style="background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;margin-bottom:14px">← Alle Sprachen</button>
  <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">
    <div style="font-size:44px">${conf.flag}</div>
    <div>
      <div style="font-size:24px;font-weight:800">${conf.name}</div>
      <div style="font-size:13px;opacity:.8">${d.niveau} → ${d.ziel} · ${NIV_LABEL[d.niveau]||""}</div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px">
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:26px;font-weight:800">🔥 ${streak}</div>
      <div style="font-size:11px;opacity:.8;margin-top:2px">Tage Serie</div>
    </div>
    <div onclick="spGo('vokabular')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:26px;font-weight:800">${wörter}</div>
      <div style="font-size:11px;opacity:.8;margin-top:2px">Wörter</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:26px;font-weight:800">${d.lernzeitMin||0}<span style="font-size:14px">m</span></div>
      <div style="font-size:11px;opacity:.8;margin-top:2px">Lernzeit</div>
    </div>
  </div>
  <div style="background:rgba(255,255,255,.15);border-radius:12px;padding:10px 14px">
    <div style="display:flex;justify-content:space-between;font-size:12px;opacity:.9;margin-bottom:6px">
      <span>${d.niveau} Fortschritt</span><span>${pct}%</span>
    </div>
    <div style="height:6px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden">
      <div style="height:100%;width:${pct}%;background:rgba(255,255,255,.9);border-radius:99px;transition:width .8s"></div>
    </div>
  </div>
</div>

<!-- Schnell-Aktionen -->
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px">
  <button onclick="spGo('vokabular')" style="padding:16px;border-radius:16px;background:var(--card);border:2px solid var(--border);cursor:pointer;text-align:left;box-shadow:var(--shadow)">
    <div style="font-size:24px;margin-bottom:6px">📚</div>
    <div style="font-weight:700;font-size:14px">Vokabular</div>
    <div style="font-size:12px;color:var(--muted)">${wörter} Wörter</div>
  </button>
  <button onclick="spGo('grammatik')" style="padding:16px;border-radius:16px;background:var(--card);border:2px solid var(--border);cursor:pointer;text-align:left;box-shadow:var(--shadow)">
    <div style="font-size:24px;margin-bottom:6px">📖</div>
    <div style="font-weight:700;font-size:14px">Grammatik</div>
    <div style="font-size:12px;color:var(--muted)">${d.grammatikErledigt?.length||0} abgeschlossen</div>
  </button>
  <button onclick="spStartQuiz()" style="padding:16px;border-radius:16px;background:var(--card);border:2px solid var(--border);cursor:pointer;text-align:left;box-shadow:var(--shadow)">
    <div style="font-size:24px;margin-bottom:6px">🎯</div>
    <div style="font-weight:700;font-size:14px">Quiz</div>
    <div style="font-size:12px;color:var(--muted)">Wissen testen</div>
  </button>
  <button onclick="spGo('statistiken')" style="padding:16px;border-radius:16px;background:var(--card);border:2px solid var(--border);cursor:pointer;text-align:left;box-shadow:var(--shadow)">
    <div style="font-size:24px;margin-bottom:6px">📊</div>
    <div style="font-weight:700;font-size:14px">Statistiken</div>
    <div style="font-size:12px;color:var(--muted)">Fortschritt sehen</div>
  </button>
  <button onclick="_spWritingSelected=null;_spWritingResult=null;spGo('writing')" style="padding:16px;border-radius:16px;background:linear-gradient(135deg,rgba(79,91,213,.12),rgba(150,47,191,.12));border:2px solid #4f5bd555;cursor:pointer;text-align:left;box-shadow:var(--shadow);grid-column:span 2">
    <div style="display:flex;align-items:center;gap:10px">
      <div style="font-size:28px">✍️</div>
      <div><div style="font-weight:700;font-size:14px">Schreiben mit KI-Feedback</div><div style="font-size:12px;color:var(--muted)">Text schreiben · Claude korrigiert · Fehler speichern</div></div>
      <div style="margin-left:auto;font-size:18px;color:#4f5bd5">→</div>
    </div>
  </button>
</div>

<!-- Tagesplan -->
<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">☀️ HEUTE EMPFOHLEN</span>
    <span style="font-size:11px;color:#22c55e;font-weight:600">${erledigt.length}/${plan.length} erledigt</span>
  </div>
  ${plan.map(t=>{const done=erledigt.includes(t.id);return`<div onclick="${t.action}" style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;background:${done?"rgba(34,197,94,.1)":"var(--panel2)"};margin-bottom:8px;cursor:pointer;border:1.5px solid ${done?"rgba(34,197,94,.4)":"transparent"}">
    <div style="width:36px;height:36px;border-radius:10px;background:${done?"#22c55e":"var(--border)"};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${done?"✓":t.ico}</div>
    <div style="flex:1"><div style="font-weight:700;font-size:13px;${done?"text-decoration:line-through;opacity:.6":""}">${t.lbl}</div><div style="font-size:11px;color:var(--muted)">${t.min} Min. · ${t.typ}</div></div>
  </div>`}).join("")}
</div>

<!-- Niveau-Pfad -->
<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:14px">🗺️ LERNPFAD</div>
  <div style="display:flex;flex-direction:column;gap:8px">
  ${NIVEAUS.map((n,i)=>{
    const p=d.niveauFortschritt?.[n]||0;
    const done=p>=100;
    const current=n===d.niveau;
    const locked=i>NIVEAUS.indexOf(d.niveau)+1&&!done;
    return`<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:${current?"rgba(34,197,94,.1)":"var(--panel2)"};border:1.5px solid ${current?"#22c55e":"transparent"}">
      <div style="width:36px;height:36px;border-radius:10px;background:${done?"#22c55e":current?NIV_FARBE[n]:"var(--border)"};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;flex-shrink:0">${done?"✓":locked?"🔒":n}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:13px">${n} <span style="font-size:11px;color:var(--muted);font-weight:500">${NIV_LABEL[n]}</span></div>
        ${!locked?`<div style="height:4px;background:var(--border);border-radius:99px;margin-top:4px;overflow:hidden"><div style="height:100%;width:${p}%;background:${NIV_FARBE[n]};border-radius:99px"></div></div>`:""}
      </div>
      <span style="font-size:12px;font-weight:700;color:${done?"#22c55e":locked?"var(--muted)":NIV_FARBE[n]}">${done?"✅":locked?"🔒":p+"%"}</span>
    </div>`;
  }).join("")}
  </div>
</div>

<!-- Kontext wählen -->
<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:12px">🎯 LERNKONTEXT</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    ${[{id:"alltag",ico:"🏠",lbl:"Alltag"},{id:"beruf",ico:"⚡",lbl:"Beruf"},{id:"schule",ico:"🎓",lbl:"Schule"}].map(k=>`<button onclick="_spKontext='${k.id}';renderSprachen()" style="padding:12px 8px;border-radius:14px;border:2px solid ${_spKontext===k.id?"#22c55e":"var(--border)"};background:${_spKontext===k.id?"rgba(34,197,94,.1)":"var(--card)"};cursor:pointer;font-size:13px;font-weight:700;color:${_spKontext===k.id?"#22c55e":"var(--txt)"}"><div style="font-size:20px;margin-bottom:4px">${k.ico}</div>${k.lbl}</button>`).join("")}
  </div>
</div>

<!-- Offene Grammatikthemen -->
${offGramm.length?`<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📖 OFFENE GRAMMATIK</span>
    <span onclick="spGo('grammatik')" style="font-size:12px;color:#22c55e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${offGramm.map(t=>`<div onclick="_spGramThema=t_${t.id};spGo('grammatikthema')" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px;cursor:pointer">
    <span style="font-size:22px">${t.ico}</span>
    <div style="flex:1"><div style="font-weight:700;font-size:13px">${t.name}</div><div style="font-size:11px;color:var(--muted)">${t.id.split("_")[0].toUpperCase()}</div></div>
    <span style="font-size:13px;color:var(--muted)">→</span>
  </div>`).join("")}
</div>`:""}

<!-- Fehlerbuch Link -->
${(d.fehler||[]).length?`<div onclick="spGo('fehler')" class="card" style="padding:14px 16px;margin-bottom:16px;cursor:pointer;border:2px solid #ef444433">
  <div style="display:flex;align-items:center;gap:12px">
    <span style="font-size:24px">❌</span>
    <div><div style="font-weight:700">Fehlerbuch</div><div style="font-size:12px;color:var(--muted)">${d.fehler.length} gespeicherte Fehler</div></div>
    <span style="margin-left:auto;color:var(--muted)">→</span>
  </div>
</div>`:""}

<!-- Niveau einstellen -->
<div class="card" style="padding:14px 16px;margin-bottom:32px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">⚙️ EINSTELLUNGEN</div>
  <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">
    <span style="font-size:13px;font-weight:600;flex:1">Aktuelles Niveau</span>
    <select onchange="spSetNiveau('${_spLang}',this.value)" style="padding:8px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt)">
      ${NIVEAUS.map(n=>`<option value="${n}"${n===d.niveau?" selected":""}>${n} – ${NIV_LABEL[n]}</option>`).join("")}
    </select>
  </div>
  <div style="display:flex;gap:8px;align-items:center">
    <span style="font-size:13px;font-weight:600;flex:1">Ziel</span>
    <select onchange="spSetZiel('${_spLang}',this.value)" style="padding:8px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt)">
      ${NIVEAUS.map(n=>`<option value="${n}"${n===d.ziel?" selected":""}>${n} – ${NIV_LABEL[n]}</option>`).join("")}
    </select>
  </div>
</div>`;
  // Wire up grammar theme clicks
  el.querySelectorAll('[onclick*="t_"]').forEach(btn=>{
    const id=btn.getAttribute("onclick").match(/t_([^;]+)/)?.[1];
    if(id){
      const thema=Object.values(GRAMM).flat().find(t=>t.id===id);
      if(thema)btn.onclick=()=>{_spGramThema=thema;spGo("grammatikthema");};
    }
  });
}

function buildTagesplan(d){
  const niv=d.niveau||"B2";
  const wdhFällig=d.vokabeln?.filter(v=>Date.now()-v.letzteWdh>24*60*60*1000).length||0;
  const plan=[
    {id:"vokab",ico:"📚",lbl:`10 neue Wörter auf ${niv}`,min:10,typ:"Vokabular",action:"spGo('vokabular')"},
    {id:"gramm",ico:"📖",lbl:`Grammatik: ${getNextGrammName(d)}`,min:15,typ:"Grammatik",action:"spGo('grammatik')"},
    {id:"quiz",ico:"🎯",lbl:"Schnell-Quiz (10 Fragen)",min:5,typ:"Quiz",action:"spStartQuiz()"},
    {id:"writing",ico:"✍️",lbl:"Schreiben mit KI-Feedback",min:10,typ:"Schreiben",action:"_spWritingSelected=null;_spWritingResult=null;spGo('writing')"},
  ];
  if(wdhFällig>0)plan.push({id:"wdh",ico:"🔄",lbl:`${Math.min(wdhFällig,20)} Wörter wiederholen`,min:8,typ:"Wiederholung",action:"spStartWiederholung()"});
  return plan;
}

function getNextGrammName(d){
  const erledigt=d.grammatikErledigt||[];
  const niv=d.niveau||"B2";
  const nivIdx=NIVEAUS.indexOf(niv);
  for(let i=Math.max(0,nivIdx-1);i<=Math.min(5,nivIdx+1);i++){
    const n=NIVEAUS[i];
    const t=(GRAMM[n]||[]).find(t=>!erledigt.includes(t.id));
    if(t)return t.name;
  }
  return "Wiederholung";
}

function spSetNiveau(lang,val){spDB(lang).niveau=val;save();renderSprachen();}
function spSetZiel(lang,val){spDB(lang).ziel=val;save();renderSprachen();}

/* ===== VOKABULAR ===== */
function renderSpVokabular(el){
  const d=spDB(_spLang);
  const alle=d.vokabeln||[];
  const kontext=_spKontext;
  const niv=d.niveau;
  const filtered=alle.filter(v=>v.kontext===kontext);
  const nachNiveau=NIVEAUS.map(n=>({n,list:filtered.filter(v=>v.niveau===n)})).filter(x=>x.list.length);
  const wdhFällig=alle.filter(v=>Date.now()-v.letzteWdh>24*60*60*1000);

  el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<h2 style="margin:0 0 4px">📚 Vokabular</h2>
<div style="font-size:13px;color:var(--muted);margin-bottom:16px">Kontext: <strong>${{alltag:"🏠 Alltag",beruf:"⚡ Beruf",schule:"🎓 Schule"}[kontext]}</strong></div>

<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px">
  ${[{id:"alltag",ico:"🏠",lbl:"Alltag"},{id:"beruf",ico:"⚡",lbl:"Beruf"},{id:"schule",ico:"🎓",lbl:"Schule"}].map(k=>`<button onclick="_spKontext='${k.id}';renderSprachen()" style="padding:10px 4px;border-radius:12px;border:2px solid ${kontext===k.id?"#22c55e":"var(--border)"};background:${kontext===k.id?"rgba(34,197,94,.1)":"var(--card)"};cursor:pointer;font-size:12px;font-weight:700;color:${kontext===k.id?"#22c55e":"var(--txt)"}">${k.ico} ${k.lbl}</button>`).join("")}
</div>

<div style="display:flex;gap:10px;margin-bottom:16px">
  <button onclick="spStartLernen('${kontext}')" style="flex:1;padding:13px;border-radius:14px;background:#22c55e;color:#fff;border:none;font-size:14px;font-weight:700;cursor:pointer">▶ Lernen (${kontext})</button>
  ${wdhFällig.length?`<button onclick="spStartWiederholung()" style="flex:0;padding:13px 16px;border-radius:14px;background:#f97316;color:#fff;border:none;font-size:13px;font-weight:700;cursor:pointer">🔄 ${wdhFällig.length}</button>`:""}
</div>

${nachNiveau.map(({n,list})=>`<div class="card" style="padding:14px;margin-bottom:12px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;font-weight:700;letter-spacing:.06em;color:${NIV_FARBE[n]}">${n} – ${NIV_LABEL[n]}</span>
    <span style="font-size:12px;color:var(--muted)">${list.length} Wörter</span>
  </div>
  ${list.map(v=>{const pct=v.tries>0?Math.round(v.richtig/v.tries*100):null;return`<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:7px">
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:14px">${esc(v.wort)}</div>
      <div style="font-size:12px;color:var(--muted)">${esc(v.übers||"")}</div>
      ${v.bsp?`<div style="font-size:11px;color:var(--muted);font-style:italic;margin-top:2px">${esc(v.bsp)}</div>`:""}
    </div>
    ${pct!==null?`<div style="text-align:center;flex-shrink:0"><div style="font-size:16px;font-weight:800;color:${pct>=70?"#22c55e":pct>=40?"#f59e0b":"#ef4444"}">${pct}%</div><div style="font-size:10px;color:var(--muted)">${v.tries}×</div></div>`:""}
  </div>`}).join("")}
</div>`).join("")}

${!filtered.length?`<div class="card" style="text-align:center;padding:32px;color:var(--muted)"><div style="font-size:40px;margin-bottom:8px">📚</div><div style="margin-bottom:12px">Keine Wörter für diesen Kontext.</div></div>`:""}

<!-- Eigenes Wort hinzufügen -->
<div class="card" style="padding:16px;margin-bottom:32px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:12px">➕ WORT HINZUFÜGEN</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
    <input id="sp_wort" placeholder="Deutsch" style="padding:10px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt)">
    <input id="sp_übers" placeholder="Übersetzung" style="padding:10px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt)">
  </div>
  <input id="sp_bsp" placeholder="Beispielsatz (optional)" style="width:100%;padding:10px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt);margin-bottom:8px;box-sizing:border-box">
  <div style="display:flex;gap:8px">
    <select id="sp_niv" style="flex:1;padding:10px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;color:var(--txt)">
      ${NIVEAUS.map(n=>`<option value="${n}"${n===d.niveau?" selected":""}>${n}</option>`).join("")}
    </select>
    <button onclick="spAddWort()" style="flex:1;padding:10px;border-radius:10px;background:#22c55e;color:#fff;border:none;font-weight:700;cursor:pointer">Hinzufügen</button>
  </div>
</div>`;
}

function spAddWort(){
  const wort=document.getElementById("sp_wort")?.value.trim();
  const übers=document.getElementById("sp_übers")?.value.trim();
  const bsp=document.getElementById("sp_bsp")?.value.trim();
  const niv=document.getElementById("sp_niv")?.value||"B2";
  if(!wort)return;
  spDB(_spLang).vokabeln.push({id:uid(),wort,übers,bsp,niveau:niv,kontext:_spKontext,tries:0,richtig:0,letzteWdh:0});
  save();
  renderSprachen();
}

function spStartLernen(kontext){
  const d=spDB(_spLang);
  _spVokabList=(d.vokabeln||[]).filter(v=>v.kontext===kontext);
  if(!_spVokabList.length){showToast("Keine Wörter in diesem Kontext.");return;}
  _spVokabIdx=0; _spFlipped=false; _spSessionStart=Date.now();
  _spView="flashcard"; renderSprachen();
}

function spStartWiederholung(){
  const d=spDB(_spLang);
  _spVokabList=(d.vokabeln||[]).filter(v=>Date.now()-v.letzteWdh>24*60*60*1000).sort(()=>Math.random()-.5).slice(0,20);
  if(!_spVokabList.length){showToast("Alle Wörter sind aktuell!");return;}
  _spVokabIdx=0; _spFlipped=false; _spSessionStart=Date.now();
  _spView="flashcard"; renderSprachen();
}

/* ===== FLASHCARD ===== */
function renderSpFlashcard(el){
  if(!_spVokabList.length||_spVokabIdx>=_spVokabList.length){spFlashcardDone(el);return;}
  const v=_spVokabList[_spVokabIdx];
  const total=_spVokabList.length;
  const pct=Math.round((_spVokabIdx/total)*100);

  el.innerHTML=`
<button onclick="spFlashcardDone(document.getElementById('view-sprachen'))" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:13px;padding:0 0 12px">✕ Beenden</button>
<div style="font-size:11px;color:var(--muted);margin-bottom:6px;display:flex;justify-content:space-between"><span>${_spVokabIdx+1} / ${total}</span><span>${v.niveau} · ${_spKontext}</span></div>
<div style="height:4px;background:var(--border);border-radius:99px;margin-bottom:20px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#22c55e;border-radius:99px;transition:width .3s"></div></div>

<div onclick="spFlip()" style="background:var(--card);border-radius:24px;padding:48px 24px;text-align:center;cursor:pointer;margin-bottom:20px;border:2px solid var(--border);box-shadow:var(--shadow);min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .1s" onmousedown="this.style.transform='scale(.97)'" onmouseup="this.style.transform=''">
  ${_spFlipped?`
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">Übersetzung</div>
    <div style="font-size:22px;font-weight:800;margin-bottom:12px">${esc(v.übers||"")}</div>
    ${v.bsp?`<div style="font-size:13px;color:var(--muted);font-style:italic;max-width:280px">${esc(v.bsp)}</div>`:""}
  `:`
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">Wort</div>
    <div style="font-size:28px;font-weight:800;margin-bottom:8px">${esc(v.wort)}</div>
    <div style="font-size:13px;color:var(--muted)">Antippen zum Umdrehen</div>
  `}
</div>

${_spFlipped?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
  <button onclick="spVokabAntwort(false)" style="padding:16px;border-radius:16px;background:#ef4444;color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer">❌ Falsch</button>
  <button onclick="spVokabAntwort(true)" style="padding:16px;border-radius:16px;background:#22c55e;color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer">✅ Richtig</button>
</div>`:`<button onclick="spFlip()" style="width:100%;padding:16px;border-radius:16px;background:var(--accent);color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer">Karte umdrehen</button>`}`;
}

function spFlip(){_spFlipped=!_spFlipped;renderSprachen();}

function spVokabAntwort(richtig){
  const v=_spVokabList[_spVokabIdx];
  const d=spDB(_spLang);
  const real=d.vokabeln.find(x=>x.id===v.id);
  if(real){real.tries++;if(richtig){real.richtig++;real.letzteWdh=Date.now();}else{d.fehler=(d.fehler||[]).concat({id:uid(),typ:"Vokabel",inhalt:v.wort,datum:iso(new Date())});}}
  if(richtig&&real?.tries===1)d.stats.wörterGelernt=(d.stats.wörterGelernt||0)+1;
  save();
  _spVokabIdx++;_spFlipped=false;renderSprachen();
}

function spFlashcardDone(el){
  const min=Math.round((Date.now()-(_spSessionStart||Date.now()))/60000);
  const d=spDB(_spLang);
  d.lernzeitMin=(d.lernzeitMin||0)+min;
  spMarkTagesplan("vokab");
  save();
  _spView="vokabular";
  el.innerHTML=`<div style="text-align:center;padding:60px 20px">
    <div style="font-size:64px;margin-bottom:16px">🎉</div>
    <h2>Gut gemacht!</h2>
    <div style="color:var(--muted);margin-bottom:24px">${_spVokabIdx} Karten · ${min} Minuten</div>
    <button onclick="spGo('dashboard')" style="background:#22c55e;color:#fff;border:none;padding:16px 32px;border-radius:14px;font-weight:700;font-size:15px;cursor:pointer">✓ Zum Dashboard</button>
  </div>`;
}

/* ===== GRAMMATIK ===== */
function renderSpGrammatik(el){
  const d=spDB(_spLang);
  const erledigt=d.grammatikErledigt||[];
  const niv=d.niveau;
  const nivIdx=NIVEAUS.indexOf(niv);

  el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<h2 style="margin:0 0 16px">📖 Grammatik</h2>
${NIVEAUS.map((n,i)=>{
  const themen=GRAMM[n]||[];
  const zugänglich=i<=nivIdx+1;
  if(!themen.length)return"";
  return`<div style="margin-bottom:16px">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
    <div style="width:32px;height:32px;border-radius:8px;background:${NIV_FARBE[n]};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:12px">${n}</div>
    <span style="font-weight:700;font-size:14px">${NIV_LABEL[n]}</span>
    <span style="font-size:12px;color:var(--muted)">${erledigt.filter(id=>themen.some(t=>t.id===id)).length}/${themen.length}</span>
    ${!zugänglich?'<span style="margin-left:auto;font-size:12px;color:var(--muted)">🔒 Gesperrt</span>':""}
  </div>
  <div style="display:flex;flex-direction:column;gap:8px">
  ${themen.map(t=>{const done=erledigt.includes(t.id);return`<div onclick="${zugänglich?`_spGramThema=null;spOpenGramm('${t.id}')`:""}" style="display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:${done?"rgba(34,197,94,.08)":"var(--card)"};border:1.5px solid ${done?"rgba(34,197,94,.3)":"var(--border)"};cursor:${zugänglich?"pointer":"not-allowed"};opacity:${zugänglich?1:.5};box-shadow:var(--shadow)">
    <div style="font-size:24px">${t.ico}</div>
    <div style="flex:1"><div style="font-weight:700;font-size:14px">${t.name}</div></div>
    ${done?'<span style="color:#22c55e;font-weight:700;font-size:14px">✓</span>':'<span style="color:var(--muted);font-size:13px">→</span>'}
  </div>`}).join("")}
  </div></div>`;
}).join("")}`;
}

function spOpenGramm(id){
  _spGramThema=Object.values(GRAMM).flat().find(t=>t.id===id);
  if(_spGramThema)spGo("grammatikthema");
}

function renderSpGrammThema(el){
  const t=_spGramThema;
  if(!t){spGo("grammatik");return;}
  const d=spDB(_spLang);
  const done=(d.grammatikErledigt||[]).includes(t.id);

  el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
  <span style="font-size:32px">${t.ico}</span>
  <div><h2 style="margin:0">${t.name}</h2><span style="font-size:12px;color:var(--muted)">${t.id.split("_")[0].toUpperCase()} · ${NIV_LABEL[t.id.split("_")[0].toUpperCase()]||""}</span></div>
</div>

<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">💡 ERKLÄRUNG</div>
  <div style="font-size:14px;line-height:1.7">${t.erkl}</div>
</div>

<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">📝 BEISPIELE</div>
  ${t.bsp.map(b=>`<div style="display:flex;gap:10px;padding:10px;border-radius:10px;background:var(--panel2);margin-bottom:7px;font-size:14px"><span style="color:#22c55e;font-weight:700">→</span>${b}</div>`).join("")}
</div>

<div class="card" style="padding:16px;margin-bottom:16px" id="sp_übung_box">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:14px">✏️ ÜBUNGEN</div>
  ${t.übung.map((u,i)=>`<div style="margin-bottom:16px" id="sp_u${i}">
    <div style="font-weight:600;font-size:14px;margin-bottom:8px">${i+1}. ${esc(u.f)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
      ${u.a.map((a,j)=>`<button id="sp_u${i}_a${j}" onclick="spCheckAntwort(${i},${j},${u.r})" style="padding:10px 8px;border-radius:10px;border:1.5px solid var(--border);background:var(--panel2);font-size:13px;cursor:pointer;text-align:left;color:var(--txt)">${esc(a)}</button>`).join("")}
    </div>
    <div id="sp_u${i}_res" style="font-size:13px;margin-top:6px;min-height:18px"></div>
  </div>`).join("")}
</div>

<div style="display:flex;gap:10px;margin-bottom:32px">
  <button onclick="spGrammMarkDone('${t.id}')" style="flex:1;padding:14px;border-radius:14px;background:${done?"var(--panel2)":"#22c55e"};color:${done?"var(--muted)":"#fff"};border:none;font-size:14px;font-weight:700;cursor:pointer">${done?"✓ Bereits abgeschlossen":"✅ Als abgeschlossen markieren"}</button>
</div>`;
}

function spCheckAntwort(uIdx,aIdx,richtig){
  const d=spDB(_spLang);
  const t=_spGramThema;
  const btns=document.querySelectorAll(`#sp_u${uIdx}_a0,#sp_u${uIdx}_a1,#sp_u${uIdx}_a2,#sp_u${uIdx}_a3`);
  btns.forEach((b,i)=>{b.disabled=true;b.style.background=i===richtig?"#22c55e22":i===aIdx&&aIdx!==richtig?"#ef444422":"";b.style.borderColor=i===richtig?"#22c55e":i===aIdx&&aIdx!==richtig?"#ef4444":"var(--border)";b.style.color=i===richtig?"#22c55e":i===aIdx&&aIdx!==richtig?"#ef4444":"var(--muted)";});
  const res=document.getElementById(`sp_u${uIdx}_res`);
  if(res){res.textContent=aIdx===richtig?"✅ Richtig!":"❌ Leider falsch.";res.style.color=aIdx===richtig?"#22c55e":"#ef4444";}
  d.stats.übungen=(d.stats.übungen||0)+1;
  if(aIdx!==richtig&&t)d.fehler=(d.fehler||[]).concat({id:uid(),typ:"Grammatik",inhalt:`${t.name}: ${t.übung[uIdx]?.f||""}`,datum:iso(new Date())});
  save();
}

function spGrammMarkDone(id){
  const d=spDB(_spLang);
  if(!(d.grammatikErledigt||[]).includes(id)){
    d.grammatikErledigt=(d.grammatikErledigt||[]).concat(id);
    const nivIdx=NIVEAUS.indexOf(d.niveau);
    const themenInNiv=(GRAMM[d.niveau]||[]).length;
    const erledigtInNiv=(d.grammatikErledigt||[]).filter(eid=>(GRAMM[d.niveau]||[]).some(t=>t.id===eid)).length;
    if(themenInNiv>0){
      d.niveauFortschritt[d.niveau]=Math.min(100,Math.round((erledigtInNiv/themenInNiv)*80+((d.stats?.wörterGelernt||0)>20?20:0)));
    }
    spMarkTagesplan("gramm");
    save();
    showToast("✅ Grammatikthema abgeschlossen!");
  }
  spGo("grammatik");
}

/* ===== QUIZ ===== */
function spStartQuiz(){
  const d=spDB(_spLang);
  const vokabeln=d.vokabeln||[];
  const alle=Object.values(GRAMM).flat();
  const q=[];
  // Vokabel-Quiz
  const voks=vokabeln.filter(v=>v.niveau<=d.niveau||true).sort(()=>Math.random()-.5).slice(0,7);
  voks.forEach(v=>{
    const falsche=vokabeln.filter(x=>x.id!==v.id).sort(()=>Math.random()-.5).slice(0,3).map(x=>x.übers||x.wort);
    const antworten=[v.übers,...falsche].sort(()=>Math.random()-.5);
    q.push({typ:"vokabel",frage:`Was bedeutet "${v.wort}"?`,antworten,richtig:antworten.indexOf(v.übers),vokId:v.id});
  });
  // Grammatik-Quiz (3 Fragen)
  const rndThemen=alle.sort(()=>Math.random()-.5).slice(0,3);
  rndThemen.forEach(t=>{
    const rndÜ=t.übung[Math.floor(Math.random()*t.übung.length)];
    if(rndÜ)q.push({typ:"grammatik",frage:rndÜ.f,antworten:rndÜ.a,richtig:rndÜ.r,thema:t.name});
  });
  if(!q.length){showToast("Keine Quizfragen verfügbar. Füge zuerst Vokabeln hinzu.");return;}
  _spQuizQ=q.sort(()=>Math.random()-.5);
  _spQuizIdx=0;
  _spQuizSess={r:0,f:0};
  _spView="quiz";
  renderSprachen();
}

function renderSpQuiz(el){
  if(_spQuizIdx>=_spQuizQ.length){spQuizDone(el);return;}
  const q=_spQuizQ[_spQuizIdx];
  const pct=Math.round((_spQuizIdx/_spQuizQ.length)*100);
  el.innerHTML=`
<button onclick="spFlashcardDone(document.getElementById('view-sprachen'));_spView='dashboard'" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:13px;padding:0 0 12px">✕ Beenden</button>
<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px"><span>${_spQuizIdx+1} / ${_spQuizQ.length}</span><span>✅ ${_spQuizSess.r} · ❌ ${_spQuizSess.f}</span></div>
<div style="height:4px;background:var(--border);border-radius:99px;margin-bottom:24px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#22c55e;border-radius:99px;transition:width .3s"></div></div>
<div style="font-size:12px;color:var(--muted);margin-bottom:8px">${q.typ==="vokabel"?"📚 Vokabular":"📖 "+q.thema}</div>
<div style="font-weight:800;font-size:18px;margin-bottom:24px;line-height:1.4">${esc(q.frage)}</div>
<div style="display:flex;flex-direction:column;gap:10px" id="sp_quiz_btns">
  ${q.antworten.map((a,i)=>`<button id="sp_qa${i}" onclick="spQuizAntwort(${i})" style="padding:16px;border-radius:14px;border:2px solid var(--border);background:var(--card);font-size:14px;font-weight:600;cursor:pointer;text-align:left;color:var(--txt)">${esc(a)}</button>`).join("")}
</div>
<div id="sp_quiz_res" style="margin-top:16px;min-height:24px"></div>`;
}

function spQuizAntwort(aIdx){
  const q=_spQuizQ[_spQuizIdx];
  const richtig=aIdx===q.richtig;
  const d=spDB(_spLang);
  document.querySelectorAll('[id^="sp_qa"]').forEach((b,i)=>{b.disabled=true;b.style.background=i===q.richtig?"#22c55e22":i===aIdx&&!richtig?"#ef444422":"";b.style.borderColor=i===q.richtig?"#22c55e":i===aIdx&&!richtig?"#ef4444":"var(--border)";});
  const res=document.getElementById("sp_quiz_res");
  if(richtig){_spQuizSess.r++;if(res){res.innerHTML=`<div style="color:#22c55e;font-weight:700;font-size:15px">✅ Richtig!</div>`;}}
  else{_spQuizSess.f++;if(res){res.innerHTML=`<div style="color:#ef4444;font-weight:700;font-size:15px">❌ Falsch – richtig: ${esc(q.antworten[q.richtig])}</div>`;}}
  d.stats.quizRichtig=(d.stats.quizRichtig||0)+(richtig?1:0);
  d.stats.quizTotal=(d.stats.quizTotal||0)+1;
  if(!richtig)d.fehler=(d.fehler||[]).concat({id:uid(),typ:"Quiz",inhalt:q.frage,datum:iso(new Date())});
  save();
  setTimeout(()=>{_spQuizIdx++;renderSprachen();},1200);
}

function spQuizDone(el){
  const d=spDB(_spLang);
  const total=_spQuizSess.r+_spQuizSess.f;
  const pct=total>0?Math.round(_spQuizSess.r/total*100):0;
  spMarkTagesplan("quiz");
  save();
  el.innerHTML=`<div style="text-align:center;padding:48px 20px">
    <div style="font-size:64px;margin-bottom:16px">${pct>=80?"🏆":pct>=60?"🎉":"💪"}</div>
    <h2>${pct>=80?"Ausgezeichnet!":pct>=60?"Gut gemacht!":"Weiter üben!"}</h2>
    <div style="font-size:48px;font-weight:800;color:${pct>=70?"#22c55e":"#f97316"};margin:16px 0">${pct}%</div>
    <div style="color:var(--muted);margin-bottom:8px">✅ ${_spQuizSess.r} richtig · ❌ ${_spQuizSess.f} falsch</div>
    <div style="display:flex;gap:12px;justify-content:center;margin-top:24px">
      <button onclick="spStartQuiz()" style="background:#22c55e;color:#fff;border:none;padding:14px 24px;border-radius:14px;font-weight:700;font-size:14px;cursor:pointer">🔄 Nochmal</button>
      <button onclick="spGo('dashboard')" style="background:var(--panel2);color:var(--txt);border:1.5px solid var(--border);padding:14px 24px;border-radius:14px;font-weight:700;font-size:14px;cursor:pointer">← Dashboard</button>
    </div>
  </div>`;
}

/* ===== STATISTIKEN ===== */
function renderSpStatistiken(el){
  const d=spDB(_spLang);
  const conf=SP_CONF[_spLang];
  const alle=NIVEAUS.map(n=>({n,p:d.niveauFortschritt?.[n]||0}));
  const gesamtPct=Math.round(alle.reduce((s,x)=>s+x.p,0)/600*100);
  const fehler=(d.fehler||[]).slice().reverse().slice(0,5);

  el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<h2 style="margin:0 0 20px">📊 Statistiken ${conf.flag}</h2>

<div style="background:linear-gradient(135deg,#22c55e,#059669);border-radius:20px;padding:20px;color:#fff;margin-bottom:16px;text-align:center">
  <div style="font-size:13px;opacity:.8;margin-bottom:4px">GESAMTFORTSCHRITT</div>
  <div style="font-size:52px;font-weight:800">${gesamtPct}%</div>
  <div style="font-size:13px;opacity:.8">${d.niveau} → ${d.ziel}</div>
</div>

<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px">
  <div class="card" style="padding:14px;text-align:center"><div style="font-size:28px;font-weight:800;color:#22c55e">🔥 ${d.streak||0}</div><div style="font-size:12px;color:var(--muted)">Tage Lernserie</div></div>
  <div class="card" style="padding:14px;text-align:center"><div style="font-size:28px;font-weight:800;color:#4f5bd5">⏱ ${d.lernzeitMin||0}</div><div style="font-size:12px;color:var(--muted)">Minuten gesamt</div></div>
  <div class="card" style="padding:14px;text-align:center"><div style="font-size:28px;font-weight:800;color:#f59e0b">📚 ${d.stats?.wörterGelernt||0}</div><div style="font-size:12px;color:var(--muted)">Wörter gelernt</div></div>
  <div class="card" style="padding:14px;text-align:center"><div style="font-size:28px;font-weight:800;color:#962fbf">🎯 ${d.stats?.quizTotal?Math.round(d.stats.quizRichtig/d.stats.quizTotal*100):0}%</div><div style="font-size:12px;color:var(--muted)">Quiz-Quote</div></div>
</div>

<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:14px">📈 NIVEAU-FORTSCHRITT</div>
  ${NIVEAUS.map(n=>{const p=d.niveauFortschritt?.[n]||0;return`<div style="margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="font-size:13px;font-weight:600">${n} <span style="color:var(--muted);font-weight:400">${NIV_LABEL[n]}</span></span><span style="font-size:13px;font-weight:700;color:${NIV_FARBE[n]}">${p}%</span></div>
    <div style="height:8px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${p}%;background:${NIV_FARBE[n]};border-radius:99px;transition:width .5s"></div></div>
  </div>`;}).join("")}
</div>

<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:12px">📚 GRAMMATIK</div>
  <div style="font-size:13px;color:var(--muted)">Abgeschlossen: <strong style="color:var(--txt)">${d.grammatikErledigt?.length||0} / ${Object.values(GRAMM).flat().length}</strong> Themen</div>
  <div style="height:8px;background:var(--border);border-radius:99px;margin-top:8px;overflow:hidden"><div style="height:100%;width:${Math.round((d.grammatikErledigt?.length||0)/Object.values(GRAMM).flat().length*100)}%;background:#4f5bd5;border-radius:99px"></div></div>
</div>

${fehler.length?`<div class="card" style="padding:16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">❌ LETZTE FEHLER</span>
    <span onclick="spGo('fehler')" style="font-size:12px;color:#22c55e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${fehler.map(f=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:10px;background:var(--panel2);margin-bottom:6px">
    <span style="font-size:18px">${f.typ==="Vokabel"?"📚":f.typ==="Grammatik"?"📖":"🎯"}</span>
    <div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.inhalt)}</div><div style="font-size:11px;color:var(--muted)">${fmtDate(f.datum)}</div></div>
  </div>`).join("")}
</div>`:""}`;
}

/* ===== FEHLERBUCH ===== */
function renderSpFehler(el){
  const d=spDB(_spLang);
  const fehler=(d.fehler||[]).slice().reverse();
  el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
  <h2 style="margin:0">❌ Fehlerbuch</h2>
  ${fehler.length?`<button onclick="spClearFehler()" style="background:none;border:1.5px solid #ef4444;color:#ef4444;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer">Leeren</button>`:""}
</div>
${fehler.length?fehler.map(f=>`<div style="display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:14px;background:var(--card);border:1.5px solid var(--border);margin-bottom:10px;box-shadow:var(--shadow)">
  <span style="font-size:22px">${f.typ==="Vokabel"?"📚":f.typ==="Grammatik"?"📖":"🎯"}</span>
  <div style="flex:1;min-width:0">
    <div style="font-size:11px;color:var(--muted);font-weight:600;margin-bottom:2px">${f.typ}</div>
    <div style="font-size:14px;font-weight:600">${esc(f.inhalt)}</div>
    <div style="font-size:11px;color:var(--muted);margin-top:2px">${fmtDate(f.datum)}</div>
  </div>
</div>`).join(""):
`<div style="text-align:center;padding:48px 20px;color:var(--muted)"><div style="font-size:48px;margin-bottom:8px">✅</div><div>Keine Fehler gespeichert.</div></div>`}`;
}

function spClearFehler(){if(confirm("Alle Fehler löschen?")){spDB(_spLang).fehler=[];save();renderSprachen();}}

/* ===== TAGESPLAN HELPER ===== */
function spMarkTagesplan(id){
  const d=spDB(_spLang);
  const today=iso(new Date());
  if(d.tagesplanErledigt?.datum!==today)d.tagesplanErledigt={datum:today,ids:[]};
  if(!d.tagesplanErledigt.ids.includes(id))d.tagesplanErledigt.ids.push(id);
}

/* ===== SCHREIB-PROMPTS ===== */
const WRITING_PROMPTS={
  A1:{
    alltag:[
      {id:"a1_al_1",titel:"Mein Tag",aufgabe:"Beschreibe deinen typischen Tag. Was machst du morgens, mittags und abends?",tipps:"Nutze Zeitwörter: morgens, dann, danach, abends. Schreibe Verben im Präsens: ich esse, ich gehe, ich schlafe."},
      {id:"a1_al_2",titel:"Meine Familie",aufgabe:"Schreibe über deine Familie. Wer gehört dazu? Wie sind sie?",tipps:"Nutze Possessivpronomen: mein/meine. Beschreibe mit Adjektiven: Er ist groß. Sie ist nett."},
      {id:"a1_al_3",titel:"Meine Stadt",aufgabe:"Beschreibe die Stadt oder den Ort, wo du wohnst. Was gibt es dort?",tipps:"Nutze: Es gibt, Ich wohne in, Die Stadt ist, Man kann"},
    ],
    beruf:[
      {id:"a1_be_1",titel:"Mein Beruf",aufgabe:"Beschreibe deinen Beruf. Was machst du bei der Arbeit? Wann arbeitest du?",tipps:"Nutze: Ich arbeite als ..., Ich beginne um ..., Ich mache ..."},
      {id:"a1_be_2",titel:"Mein Arbeitsplatz",aufgabe:"Beschreibe deinen Arbeitsplatz. Wie ist es dort? Was brauchst du für die Arbeit?",tipps:"Nutze: Der/Die/Das ... ist, Ich brauche, Es gibt"},
    ],
    schule:[
      {id:"a1_sc_1",titel:"Meine Schule",aufgabe:"Beschreibe deine Schule. Was lernst du? Wann hast du Unterricht?",tipps:"Nutze: In der Schule lerne ich, Mein Lehrer/Meine Lehrerin heißt, Der Unterricht beginnt um"},
      {id:"a1_sc_2",titel:"Mein Lieblingsfach",aufgabe:"Was ist dein Lieblingsfach? Warum magst du es?",tipps:"Nutze: Ich mag ..., weil ..., Das Fach ist ... (interessant/schwierig/leicht)"},
    ],
  },
  A2:{
    alltag:[
      {id:"a2_al_1",titel:"Mein letztes Wochenende",aufgabe:"Erzähle von deinem letzten Wochenende. Was hast du gemacht? Mit wem?",tipps:"Nutze Perfekt: Ich habe ... gemacht, Ich bin ... gegangen. Zeitangaben: Am Samstag, dann, danach, abends."},
      {id:"a2_al_2",titel:"Ein Einkauf",aufgabe:"Beschreibe einen Einkauf. Wohin bist du gegangen? Was hast du gekauft und warum?",tipps:"Nutze Perfekt: Ich habe ... gekauft. Konjunktion weil: Ich habe ... gekauft, weil es ... war."},
      {id:"a2_al_3",titel:"Mein Freund / Meine Freundin",aufgabe:"Beschreibe einen guten Freund oder eine gute Freundin. Wie sieht er/sie aus? Was macht ihr zusammen?",tipps:"Nutze Adjektivdeklination: ein netter Freund, eine gute Freundin. Reflexivverben: Wir treffen uns"},
    ],
    beruf:[
      {id:"a2_be_1",titel:"Gestern auf der Arbeit",aufgabe:"Beschreibe was du gestern bei der Arbeit gemacht hast. Was war einfach? Was war schwierig?",tipps:"Nutze Perfekt für Handlungen: Ich habe ... installiert/repariert/geprüft. Komparativ: Es war schwieriger als ..."},
      {id:"a2_be_2",titel:"Mein Kollege",aufgabe:"Schreibe über einen Kollegen oder eine Kollegin. Was macht er/sie? Wie ist er/sie?",tipps:"Nutze Relativsätze einfach: Er ist ein Kollege, der ... Reflexivverben: Er erinnert sich"},
    ],
    schule:[
      {id:"a2_sc_1",titel:"Eine Prüfung",aufgabe:"Beschreibe eine Prüfung oder einen Test. Wie war sie? Was war schwierig oder einfach?",tipps:"Nutze Perfekt und Vergangenheitsform: Die Prüfung war, Ich habe ... geschrieben. Komparativ: Es war schwieriger als"},
      {id:"a2_sc_2",titel:"Meine Lernroutine",aufgabe:"Wie lernst du Deutsch? Wann lernst du? Was machst du zum Üben?",tipps:"Nutze Modalverben: Ich muss, Ich kann, Ich will. Häufigkeitsadverbien: täglich, oft, manchmal"},
    ],
  },
  B1:{
    alltag:[
      {id:"b1_al_1",titel:"Meine Freizeitaktivitäten",aufgabe:"Schreibe über deine Hobbys und Freizeitaktivitäten. Warum magst du sie? Wann und wie oft machst du sie?",tipps:"Nutze: Relativsätze (die/der/das ... ist), Konjunktionen weil/obwohl/wenn, Infinitiv mit zu"},
      {id:"b1_al_2",titel:"Eine Reise planen",aufgabe:"Du planst eine Reise. Wohin möchtest du fahren? Was willst du dort machen? Warum hast du dieses Ziel gewählt?",tipps:"Nutze: Futur I (werde ... machen), Modalverben (möchte, will, soll), Infinitiv mit zu, Kausalsätze"},
      {id:"b1_al_3",titel:"Ein Problem und eine Lösung",aufgabe:"Beschreibe ein Problem in deinem Alltag und erkläre, wie du es gelöst hast oder lösen würdest.",tipps:"Nutze: Konjunktiv II (würde, hätte, wäre), Plusquamperfekt (hatte ... gemacht), Konnektoren (deswegen, obwohl)"},
    ],
    beruf:[
      {id:"b1_be_1",titel:"Ein Kundengespräch",aufgabe:"Schreibe einen kurzen Bericht über ein Gespräch mit einem Kunden. Was wollte der Kunde? Was hast du gemacht?",tipps:"Nutze: Indirekte Rede (Er sagte, dass ...), Perfekt und Präteritum, Modalverben im Kontext"},
      {id:"b1_be_2",titel:"Warum ich meinen Beruf gewählt habe",aufgabe:"Erkläre warum du deinen Beruf gewählt hast. Was sind die Vor- und Nachteile?",tipps:"Nutze: einerseits ... andererseits, weil / da, Konjunktiv II für Wünsche (Ich hätte gerne ...)"},
    ],
    schule:[
      {id:"b1_sc_1",titel:"Eine Zusammenfassung",aufgabe:"Schreibe eine kurze Zusammenfassung über ein Thema, das du kürzlich gelernt oder gelesen hast.",tipps:"Nutze: Konnektoren (zunächst, dann, schließlich), Passiv einfach (wird ... gemacht), Kausalsätze"},
      {id:"b1_sc_2",titel:"Vergleich: Früher und heute",aufgabe:"Vergleiche dein Leben von vor 5 Jahren mit heute. Was hat sich verändert und warum?",tipps:"Nutze: Komparativ/Superlativ, Plusquamperfekt für Vergangenheit, Kontrast-Konnektoren (während, wohingegen)"},
    ],
  },
  B2:{
    alltag:[
      {id:"b2_al_1",titel:"Pro und Contra: Social Media",aufgabe:"Diskutiere die Vor- und Nachteile von Social Media. Nenne mindestens 3 Argumente für jede Seite und ziehe ein Fazit.",tipps:"Nutze: Konnektoren (einerseits/andererseits, dennoch, wohingegen, infolgedessen), Nominalisierungen, Konzessivkonstruktionen"},
      {id:"b2_al_2",titel:"Stellungnahme: Stadt oder Land",aufgabe:"Viele Menschen ziehen vom Land in die Stadt. Analysiere die Gründe, Folgen und nimm eine Stellung ein.",tipps:"Nutze: Passiv (wird gemacht/wurde durchgeführt), Konjunktiv II für Hypothesen, elaborierte Kausalsätze"},
      {id:"b2_al_3",titel:"Ein unvergessliches Erlebnis",aufgabe:"Beschreibe ein unvergessliches Erlebnis aus deinem Leben. Was ist passiert? Was hast du dabei gefühlt und gelernt?",tipps:"Nutze: Erzähltempus (Präteritum), Relativsätze mit Präpositionen (mit dem/der/denen), Konjunktiv I für Gedanken"},
    ],
    beruf:[
      {id:"b2_be_1",titel:"Professioneller Arbeitsrapport",aufgabe:"Schreibe einen professionellen Arbeitsrapport über eine Elektroinstallation, die du durchgeführt hast. Beschreibe Vorgehen, verwendete Materialien und Ergebnis.",tipps:"Nutze: Fachbegriffe (Schaltplan, Sicherung, Stromkreis, Spannung, Kabelkanal), Passiv durchgehend, Nominalisierungen"},
      {id:"b2_be_2",titel:"Bewerbungsschreiben",aufgabe:"Schreibe ein formelles Bewerbungsschreiben für eine Stelle als Elektriker oder Elektroinstallateur.",tipps:"Nutze: Formelle Anrede (Sehr geehrte Damen und Herren), Konjunktiv II für höfliche Formulierungen, Nominalisierungen"},
      {id:"b2_be_3",titel:"Antwort auf Kundenbeschwerde",aufgabe:"Ein Kunde hat sich über einen Mangel bei einer Elektroinstallation beschwert. Schreibe eine professionelle Antwort.",tipps:"Nutze: Konzessive Konnektoren (wenngleich, dennoch, trotzdem), Passiv, höflicher Konjunktiv II (würden wir ... empfehlen)"},
    ],
    schule:[
      {id:"b2_sc_1",titel:"Erörterung: Digitale Schule",aufgabe:"Schreibe eine Erörterung (mindestens 150 Wörter) zum Thema: Soll Schule vollständig digital werden?",tipps:"Struktur: These → Argumente → Gegenargument → Widerlegung → Schluss. Nutze B2-Konnektoren und Kausalsätze."},
      {id:"b2_sc_2",titel:"Brief an einen Freund",aufgabe:"Schreibe einen informativen Brief an einen deutschen Freund und erkläre ihm, wie das Bildungssystem in deiner Heimat funktioniert.",tipps:"Nutze: Indirekte Rede, Relativsätze, Passiv für Beschreibungen, zeitliche Konnektoren"},
    ],
  },
  C1:{
    alltag:[
      {id:"c1_al_1",titel:"Kulturvergleich",aufgabe:"Vergleiche die Lebensweise und Mentalität in der Schweiz mit einem anderen Land. Gehe auf gesellschaftliche, kulturelle und wirtschaftliche Aspekte ein.",tipps:"Nutze: Partizipialattribute, Konzessivkonstruktionen (wenngleich, obschon), elaborierte Nominalisierungen, wissenschaftlicher Schreibstil"},
      {id:"c1_al_2",titel:"Analyse: Digitalisierung",aufgabe:"Analysiere die gesellschaftlichen Auswirkungen der Digitalisierung auf Arbeit und zwischenmenschliche Beziehungen. Welche Chancen und Risiken ergeben sich?",tipps:"Nutze: Partizipialausdrücke, korrelative Konjunktionen (je...desto, sowohl...als auch), Stilmittel, elaborierte Argumentation"},
      {id:"c1_al_3",titel:"Interpretation eines Zitats",aufgabe:"Interpretiere und kommentiere das Zitat: 'Sprache ist das Haus des Seins.' (Martin Heidegger). Inwiefern stimmen Sie dem zu oder nicht?",tipps:"Nutze: wissenschaftlicher Stil (Es lässt sich feststellen), doppelter Infinitiv, komplexe Satzgefüge, Stilmittel"},
    ],
    beruf:[
      {id:"c1_be_1",titel:"Detaillierter Fachbericht",aufgabe:"Schreibe einen umfassenden Fachbericht über eine komplexe Elektroinstallation inklusive technischer Problemdiagnose, angewendeter Normen und Lösungsweg.",tipps:"Nutze: Sachverständigensprache, Nominalisierungen (die Durchführung, die Feststellung), Passiv durchgehend, Kausalketten"},
      {id:"c1_be_2",titel:"Präsentationsmanuskript Arbeitssicherheit",aufgabe:"Schreibe ein vollständiges Manuskript für eine 5-Minuten-Präsentation über Arbeitssicherheit im Elektrobereich für neue Mitarbeiter.",tipps:"Nutze: Wissenschaftlicher Schreibstil, rhetorische Fragen, Konnektoren (darüber hinaus, dementsprechend), Partizipialausdrücke"},
    ],
    schule:[
      {id:"c1_sc_1",titel:"Kritische Textanalyse",aufgabe:"Wähle einen kurzen deutschen Text (z.B. eine Zeitungsüberschrift oder ein Zitat) und schreibe eine kritische Analyse: Inhalt, Argumentation, Sprachstil und Wirkung.",tipps:"Nutze: Stilistik (Metapher, Vergleich, Ironie), akademischer Schreibstil, Argumentationsstruktur (These→Analyse→Wertung), Stilebene"},
    ],
  },
  C2:{
    alltag:[
      {id:"c2_al_1",titel:"Akademischer Essay",aufgabe:"Schreibe einen akademischen Essay (mindestens 250 Wörter) über ein Thema deiner Wahl. Zeige volles Beherrschung der deutschen Hochsprache.",tipps:"Nutze: Rhetorische Stilmittel (Anapher, Klimax, Chiasmus, Litotes), Textkohärenz (Thema-Rhema), semantische Nuancen, archaische Formeln"},
      {id:"c2_al_2",titel:"Literarischer Text",aufgabe:"Schreibe einen kurzen literarischen Text (Kurzgeschichte ODER Gedicht) auf Deutsch. Zeige kreative Sprachbeherrschung.",tipps:"Nutze: Erzählperspektiven (auktorial/personal/Ich), Leitmotiv, Symbol, Ellipsen, Stilmittel. Für Gedicht: Reimschema, Rhythmus."},
      {id:"c2_al_3",titel:"Philosophische Stellungnahme",aufgabe:"'Der Mensch ist das Maß aller Dinge.' Schreibe eine philosophische Stellungnahme (200+ Wörter) zu diesem Protagoras-Zitat.",tipps:"Nutze: Elliptische Konstruktionen, korrelative Konjunktionen (je...desto), Konjunktiv Meisterschaft (I+II alle Zeiten), semantische Nuancen"},
    ],
    beruf:[
      {id:"c2_be_1",titel:"Sachverständigengutachten",aufgabe:"Schreibe ein formelles Sachverständigengutachten (150+ Wörter) über eine fehlerhafte Elektroinstallation mit Normverweis (z.B. SN 411000) und Handlungsempfehlung.",tipps:"Nutze: Hochakademische Sprache, Passiv durchgehend, elaborierte Nominalisierungen, Konzessivkonstruktionen (unbeschadet, wenngleich)"},
    ],
    schule:[
      {id:"c2_sc_1",titel:"Diskursanalyse",aufgabe:"Führe eine Diskursanalyse eines selbstgewählten deutschen Medientextes durch. Analysiere Kohärenz, Kohäsionsmittel, rhetorische Figuren und ideologischen Kontext.",tipps:"Nutze: Textkohärenz-Terminologie, semantische Nuancen, Diskurs-Fachbegriffe, akademischen Schreibstil auf C2-Niveau"},
    ],
  },
};

/* ===== SCHREIB-MODUL ===== */
function renderSpWriting(el){
  const d=spDB(_spLang);
  const niv=d.niveau;
  const kontextPrompts=(WRITING_PROMPTS[niv]||{})[_spKontext]||[];

  if(!_spWritingSelected){
    // Prompt-Liste anzeigen
    el.innerHTML=`
<button onclick="spBack()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück</button>
<h2 style="margin:0 0 4px">✍️ Schreiben</h2>
<div style="font-size:13px;color:var(--muted);margin-bottom:16px">Niveau: <strong style="color:${NIV_FARBE[niv]||"#22c55e"}">${niv}</strong> · Kontext: <strong>${{alltag:"🏠 Alltag",beruf:"⚡ Beruf",schule:"🎓 Schule"}[_spKontext]}</strong></div>

<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px">
  ${[{id:"alltag",ico:"🏠",lbl:"Alltag"},{id:"beruf",ico:"⚡",lbl:"Beruf"},{id:"schule",ico:"🎓",lbl:"Schule"}].map(k=>`<button onclick="_spKontext='${k.id}';renderSprachen()" style="padding:10px 4px;border-radius:12px;border:2px solid ${_spKontext===k.id?"#22c55e":"var(--border)"};background:${_spKontext===k.id?"rgba(34,197,94,.1)":"var(--card)"};cursor:pointer;font-size:12px;font-weight:700;color:${_spKontext===k.id?"#22c55e":"var(--txt)"}">${k.ico} ${k.lbl}</button>`).join("")}
</div>

<div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:12px">📋 AUFGABEN AUSWÄHLEN</div>

${kontextPrompts.length?kontextPrompts.map(p=>`
<div class="sp-writing-btn" data-pid="${esc(p.id)}" style="padding:18px;border-radius:16px;background:var(--card);border:2px solid var(--border);cursor:pointer;margin-bottom:12px;box-shadow:var(--shadow);transition:transform .15s,border-color .15s" onmousedown="this.style.transform='scale(.98)'" onmouseup="this.style.transform=''">
  <div style="display:flex;align-items:flex-start;gap:12px">
    <div style="font-size:28px;line-height:1;flex-shrink:0">✍️</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:800;font-size:15px;margin-bottom:5px">${esc(p.titel)}</div>
      <div style="font-size:13px;color:var(--muted);line-height:1.5">${esc(p.aufgabe)}</div>
      <div style="margin-top:10px;font-size:12px;background:rgba(79,91,213,.1);color:#4f5bd5;border-radius:99px;padding:4px 12px;display:inline-block;font-weight:600">→ Beginnen</div>
    </div>
  </div>
</div>`).join(""):`
<div class="card" style="text-align:center;padding:40px;color:var(--muted)">
  <div style="font-size:48px;margin-bottom:12px">✍️</div>
  <div style="font-size:15px;font-weight:600;margin-bottom:6px">Keine Aufgaben verfügbar</div>
  <div style="font-size:13px">Für <strong>${niv} / ${_spKontext}</strong> gibt es noch keine Schreibaufgaben.<br>Wechsle den Kontext oder stelle ein anderes Niveau ein.</div>
</div>`}`;

    // Buttons verdrahten
    el.querySelectorAll('.sp-writing-btn').forEach(btn=>{
      const pid=btn.dataset.pid;
      const found=Object.values(WRITING_PROMPTS).flatMap(nObj=>Object.values(nObj).flat()).find(p=>p.id===pid);
      if(found)btn.addEventListener('click',()=>{_spWritingSelected=found;_spWritingResult=null;renderSprachen();});
    });
    return;
  }

  // Schreib-Interface
  const p=_spWritingSelected;
  el.innerHTML=`
<button onclick="_spWritingSelected=null;_spWritingResult=null;renderSprachen()" style="background:none;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;padding:0 0 12px">← Zurück zur Liste</button>
<h2 style="margin:0 0 4px">✍️ ${esc(p.titel)}</h2>
<div style="font-size:12px;color:var(--muted);margin-bottom:16px">${niv} · ${{alltag:"🏠 Alltag",beruf:"⚡ Beruf",schule:"🎓 Schule"}[_spKontext]}</div>

<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin-bottom:8px">📋 AUFGABE</div>
  <div style="font-size:14px;line-height:1.65;font-weight:500">${esc(p.aufgabe)}</div>
</div>

<div class="card" style="padding:14px;margin-bottom:12px;border-left:3px solid #22c55e">
  <div style="font-size:10px;color:#22c55e;font-weight:700;letter-spacing:.08em;margin-bottom:6px">💡 TIPPS</div>
  <div style="font-size:13px;color:var(--muted);line-height:1.55">${esc(p.tipps)}</div>
</div>

<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin-bottom:10px">✏️ DEIN TEXT</div>
  <textarea id="sp_writing_text" placeholder="Schreibe hier deinen Text auf Deutsch…" style="width:100%;min-height:200px;padding:12px;border-radius:12px;border:1.5px solid var(--border);background:var(--panel2);font-size:14px;color:var(--txt);line-height:1.6;resize:vertical;font-family:inherit;box-sizing:border-box;outline:none;transition:border-color .2s" onfocus="this.style.borderColor='#4f5bd5'" onblur="this.style.borderColor='var(--border)'"></textarea>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
    <div id="sp_wc" style="font-size:12px;color:var(--muted)">0 Wörter</div>
    <div style="font-size:12px;color:var(--muted)">Ziel: ≥50 Wörter</div>
  </div>
</div>

<button id="sp_check_btn" onclick="spWritingCheck()" style="width:100%;padding:16px;border-radius:16px;background:linear-gradient(135deg,#4f5bd5,#962fbf);color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer;margin-bottom:16px;transition:opacity .2s">🤖 KI-Feedback anfordern</button>

<div id="sp_writing_result"></div>`;

  // Wortzähler
  const ta=document.getElementById('sp_writing_text');
  const wc=document.getElementById('sp_wc');
  if(ta&&wc){
    ta.addEventListener('input',()=>{
      const words=ta.value.trim().split(/\s+/).filter(w=>w.length>0).length;
      wc.textContent=`${words} Wörter`;
      wc.style.color=words>=50?'#22c55e':'var(--muted)';
    });
  }

  // Vorheriges Ergebnis wiederherstellen
  if(_spWritingResult)spWritingShowResult(_spWritingResult);
}

async function spWritingCheck(){
  const ta=document.getElementById('sp_writing_text');
  if(!ta)return;
  const text=ta.value.trim();
  const words=text.split(/\s+/).filter(w=>w.length>0).length;
  if(words<5){showToast("Bitte schreibe mindestens ein paar Sätze.");return;}

  const apiKey=DB.settings?.claudeApiKey||localStorage.getItem('anthropic_api_key');
  if(!apiKey){
    showToast("Kein KI-API-Key gespeichert. Bitte in Einstellungen → KI-Assistent einrichten.");
    if(typeof showAPIKeySetup==='function')showAPIKeySetup();
    return;
  }

  const btn=document.getElementById('sp_check_btn');
  if(btn){btn.disabled=true;btn.style.opacity='.6';btn.textContent='⏳ KI analysiert…';}

  const p=_spWritingSelected;
  const d=spDB(_spLang);
  const nivLabel={A1:'Anfänger',A2:'Grundlegend',B1:'Mittelstufe',B2:'Gehobene Mittelstufe',C1:'Fortgeschritten',C2:'Meister'};
  const systemPrompt=`Du bist ein erfahrener Deutschlehrer und Sprachcoach. Analysiere den folgenden deutschen Text eines Lernenden auf Niveau ${d.niveau} (${nivLabel[d.niveau]||d.niveau}).

Aufgabe war: "${p.aufgabe}"

Gib präzises, ermutigendes Feedback ausschließlich im folgenden JSON-Format (kein Text davor oder danach):
{
  "gesamtbewertung": "Sehr gut / Gut / Befriedigend / Noch üben",
  "punkte": 75,
  "kommentar": "Allgemeiner Kommentar in 2-3 Sätzen",
  "staerken": ["Stärke 1", "Stärke 2"],
  "verbesserungen": [
    {"original": "falscher/schwacher Ausdruck", "korrektur": "bessere Version", "erklaerung": "Kurze Erklärung warum"}
  ],
  "grammatikFehler": ["Grammatikfehler 1 kurz beschrieben"],
  "stilTipp": "Ein konkreter Stilverbesserungsvorschlag passend zum Niveau ${d.niveau}",
  "naechsteSchritte": "Was soll der Lernende als nächstes üben (1-2 Sätze)?"
}

Passe Strenge und Erwartungen dem Niveau ${d.niveau} an. Sei konstruktiv und präzise.`;

  try{
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-haiku-4-5-20251001',max_tokens:1200,messages:[{role:'user',content:`Analysiere diesen deutschen Text:\n\n${text}`}],system:systemPrompt})
    });
    if(!resp.ok)throw new Error(`API ${resp.status}: ${resp.statusText}`);
    const data=await resp.json();
    const raw=data.content?.[0]?.text||'{}';
    let result;
    try{const m=raw.match(/\{[\s\S]*\}/);result=JSON.parse(m?m[0]:raw);}
    catch{result={gesamtbewertung:"Feedback erhalten",punkte:70,kommentar:raw,staerken:[],verbesserungen:[],grammatikFehler:[],stilTipp:"",naechsteSchritte:""};}

    _spWritingResult=result;
    spWritingShowResult(result);

    // Fehler ins Fehlerbuch speichern
    if(result.verbesserungen?.length){
      result.verbesserungen.forEach(v=>{
        d.fehler=(d.fehler||[]).concat({id:uid(),typ:"Schreiben",inhalt:`${v.original||''} → ${v.korrektur||''}: ${v.erklaerung||''}`,datum:iso(new Date())});
      });
    }
    d.stats.übungen=(d.stats.übungen||0)+1;
    d.lernzeitMin=(d.lernzeitMin||0)+10;
    spMarkTagesplan("writing");
    save();

    if(typeof addXP==='function')addXP('lernzeit_30min');
    if((result.punkte||0)>=80&&typeof launchKonfetti==='function')launchKonfetti();

  }catch(err){
    showToast("KI-Fehler: "+err.message);
    if(btn){btn.disabled=false;btn.style.opacity='1';btn.textContent='🤖 KI-Feedback anfordern';}
    return;
  }
  if(btn){btn.disabled=false;btn.style.opacity='1';btn.textContent='🔄 Erneut prüfen';}
}

function spWritingShowResult(result){
  const el=document.getElementById('sp_writing_result');
  if(!el)return;
  const pts=result.punkte||0;
  const emoji=pts>=80?'🏆':pts>=60?'🎉':'💪';
  const farbe=pts>=80?'#22c55e':pts>=60?'#f59e0b':'#ef4444';

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#4f5bd5,#962fbf);border-radius:20px;padding:22px 20px;color:#fff;margin-bottom:14px;text-align:center">
  <div style="font-size:52px;margin-bottom:8px">${emoji}</div>
  <div style="font-size:42px;font-weight:800;line-height:1">${pts}<span style="font-size:20px">/100</span></div>
  <div style="font-size:15px;font-weight:600;margin-top:6px;opacity:.9">${esc(result.gesamtbewertung||'')}</div>
</div>

${result.kommentar?`<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin-bottom:8px">💬 GESAMTFEEDBACK</div>
  <div style="font-size:14px;line-height:1.65">${esc(result.kommentar)}</div>
</div>`:''}

${result.staerken?.length?`<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:#22c55e;font-weight:700;letter-spacing:.08em;margin-bottom:10px">✅ STÄRKEN</div>
  ${result.staerken.map(s=>`<div style="display:flex;gap:10px;padding:9px 12px;border-radius:10px;background:rgba(34,197,94,.08);margin-bottom:7px;align-items:flex-start"><span style="color:#22c55e;font-weight:800;flex-shrink:0">✓</span><span style="font-size:13px;line-height:1.5">${esc(s)}</span></div>`).join('')}
</div>`:''}

${result.verbesserungen?.length?`<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:#ef4444;font-weight:700;letter-spacing:.08em;margin-bottom:12px">✏️ KORREKTUREN</div>
  ${result.verbesserungen.map(v=>`<div style="padding:13px;border-radius:12px;background:rgba(239,68,68,.06);border:1.5px solid rgba(239,68,68,.2);margin-bottom:10px">
    <div style="font-size:11px;color:var(--muted);margin-bottom:3px">Original:</div>
    <div style="font-size:14px;text-decoration:line-through;color:#ef4444;margin-bottom:7px">${esc(v.original||'')}</div>
    <div style="font-size:11px;color:var(--muted);margin-bottom:3px">Korrektur:</div>
    <div style="font-size:15px;font-weight:700;color:#22c55e;margin-bottom:7px">${esc(v.korrektur||'')}</div>
    <div style="font-size:12px;color:var(--muted);font-style:italic;line-height:1.5">${esc(v.erklaerung||'')}</div>
  </div>`).join('')}
</div>`:''}

${result.grammatikFehler?.length?`<div class="card" style="padding:16px;margin-bottom:12px">
  <div style="font-size:10px;color:#f59e0b;font-weight:700;letter-spacing:.08em;margin-bottom:10px">📖 GRAMMATIKHINWEISE</div>
  ${result.grammatikFehler.map(f=>`<div style="display:flex;gap:10px;padding:9px 12px;border-radius:10px;background:rgba(245,158,11,.08);margin-bottom:7px;align-items:flex-start"><span style="flex-shrink:0">⚠️</span><span style="font-size:13px;line-height:1.5">${esc(f)}</span></div>`).join('')}
</div>`:''}

${result.stilTipp?`<div class="card" style="padding:16px;margin-bottom:12px;border-left:3px solid #4f5bd5">
  <div style="font-size:10px;color:#4f5bd5;font-weight:700;letter-spacing:.08em;margin-bottom:8px">✨ STILTIPP</div>
  <div style="font-size:13px;line-height:1.6">${esc(result.stilTipp)}</div>
</div>`:''}

${result.naechsteSchritte?`<div class="card" style="padding:16px;margin-bottom:20px">
  <div style="font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin-bottom:8px">🎯 NÄCHSTE SCHRITTE</div>
  <div style="font-size:13px;line-height:1.6">${esc(result.naechsteSchritte)}</div>
</div>`:''}

<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:32px">
  <button onclick="_spWritingSelected=null;_spWritingResult=null;renderSprachen()" style="padding:14px;border-radius:14px;background:var(--panel2);color:var(--txt);border:1.5px solid var(--border);font-weight:700;font-size:14px;cursor:pointer">← Neue Aufgabe</button>
  <button onclick="spGo('dashboard')" style="padding:14px;border-radius:14px;background:#22c55e;color:#fff;border:none;font-weight:700;font-size:14px;cursor:pointer">✓ Dashboard</button>
</div>`;
}
