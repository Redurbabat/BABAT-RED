/* ===== SPRACHEN / SPRACHLERN-MODULE ===== */
let _spLang=null,_spView="liste",_spKontext="alltag";
let _spGramThema=null,_spQuizQ=[],_spQuizIdx=0,_spQuizSess={r:0,f:0};
let _spVokabList=[],_spVokabIdx=0,_spFlipped=false,_spSessionStart=null;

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
    {id:"a1_pronomen",name:"Personalpronomen",ico:"👤",
     erkl:"Die deutschen Personalpronomen:<br><strong>ich, du, er, sie, es</strong> (Singular)<br><strong>wir, ihr, sie, Sie</strong> (Plural / Höflichkeit)",
     bsp:["<u>Ich</u> lerne Deutsch.","<u>Du</u> bist mein Freund.","<u>Er</u> kommt aus der Schweiz.","<u>Wir</u> lernen zusammen."],
     übung:[{f:"___ lerne Deutsch.",a:["Ich","Mich","Mir","Mein"],r:0},{f:"___ bist sehr nett.",a:["Du","Dich","Dir","Dein"],r:0},{f:"___ arbeitet viel.",a:["Er","Ihn","Ihm","Sein"],r:0},{f:"___ lernen zusammen.",a:["Wir","Uns","Unser","Wir uns"],r:0}]},
    {id:"a1_artikel",name:"Artikel",ico:"📝",
     erkl:"Drei Artikel: <strong>der</strong> (maskulin), <strong>die</strong> (feminin), <strong>das</strong> (neutral)<br>Unbestimmt: <strong>ein, eine, ein</strong>",
     bsp:["<u>Der</u> Mann ist nett.","<u>Die</u> Frau arbeitet.","<u>Das</u> Kind spielt.","Ich habe <u>einen</u> Hund."],
     übung:[{f:"___ Mann kommt aus Deutschland.",a:["Der","Die","Das","Den"],r:0},{f:"___ Frau heißt Maria.",a:["Die","Der","Das","Eine"],r:0},{f:"___ Kind ist müde.",a:["Das","Die","Der","Den"],r:0},{f:"Ich habe ___ Bruder.",a:["einen","eine","ein","der"],r:0}]},
    {id:"a1_praesens",name:"Präsens",ico:"⏰",
     erkl:"Verb + Endung je nach Person:<br><strong>ich</strong> lern<u>e</u> · <strong>du</strong> lern<u>st</u> · <strong>er/sie/es</strong> lern<u>t</u><br><strong>wir/sie</strong> lern<u>en</u> · <strong>ihr</strong> lern<u>t</u>",
     bsp:["Ich <u>lerne</u> Deutsch.","Du <u>gehst</u> zur Arbeit.","Er <u>arbeitet</u> viel.","Wir <u>spielen</u> Fußball."],
     übung:[{f:"Ich ___ (lernen) jeden Tag.",a:["lerne","lernst","lernt","lernen"],r:0},{f:"Du ___ (gehen) zur Schule.",a:["gehst","gehe","geht","gehen"],r:0},{f:"Er ___ (arbeiten) heute.",a:["arbeitet","arbeitest","arbeite","arbeiten"],r:0},{f:"Wir ___ (spielen) Fußball.",a:["spielen","spielst","spiele","spielt"],r:0}]},
    {id:"a1_wfragen",name:"W-Fragen",ico:"❓",
     erkl:"W-Fragen: <strong>Wer? Was? Wo? Wann? Warum? Wie? Wohin? Woher?</strong><br>Das Verb steht direkt nach dem W-Wort.",
     bsp:["<u>Wie</u> heißt du?","<u>Was</u> machst du?","<u>Wo</u> wohnst du?","<u>Wann</u> kommst du?"],
     übung:[{f:"___ heißt du?",a:["Wie","Was","Wer","Wo"],r:0},{f:"___ wohnst du?",a:["Wo","Wer","Was","Wann"],r:0},{f:"___ ist das?",a:["Was","Wo","Wie","Wann"],r:0},{f:"___ kommst du aus der Schweiz?",a:["Woher","Wohin","Wann","Wie"],r:0}]},
    {id:"a1_satzbau",name:"Satzbau",ico:"📐",
     erkl:"Im Hauptsatz steht das Verb immer an <strong>zweiter Stelle</strong>:<br>Subjekt → Verb → Rest<br>Wenn etwas anderes vorne steht: Verb → Subjekt",
     bsp:["<u>Ich</u> <u>lerne</u> Deutsch.","Heute <u>gehe</u> <u>ich</u> zur Arbeit.","<u>Er</u> <u>kommt</u> aus der Schweiz."],
     übung:[{f:"Wähle den richtigen Satz:",a:["Ich lerne Deutsch.","Lerne ich Deutsch.","Deutsch lerne.","Ich Deutsch lerne."],r:0},{f:"Heute ___ ich zur Arbeit.",a:["gehe","ich gehe","gehe ich","gehen"],r:0},{f:"Das ___ ein gutes Buch.",a:["ist","bin","bist","sind"],r:0},{f:"Morgen ___ er nach Hause.",a:["kommt","er kommt","kommen","kommt er"],r:0}]},
  ],
  A2:[
    {id:"a2_perfekt",name:"Perfekt",ico:"✅",
     erkl:"Perfekt = <strong>haben/sein + Partizip II</strong><br>Regelmäßig: ge- + Stamm + -t → <em>gemacht, gelernt</em><br>Unregelmäßig: ge- + Stamm + -en → <em>gegangen, gegessen</em><br>Bewegungsverben → <strong>sein</strong>",
     bsp:["Ich <u>habe</u> Deutsch <u>gelernt</u>.","Er <u>ist</u> nach Hause <u>gegangen</u>.","Wir <u>haben</u> <u>gegessen</u>.","Sie <u>ist</u> <u>gefahren</u>."],
     übung:[{f:"Ich ___ Deutsch gelernt.",a:["habe","bin","hat","ist"],r:0},{f:"Er ___ nach Hause gegangen.",a:["ist","hat","bin","habe"],r:0},{f:"Wir ___ das Buch gelesen.",a:["haben","sind","habe","ist"],r:0},{f:"Sie ___ Auto gefahren.",a:["ist","hat","bin","sind"],r:0}]},
    {id:"a2_modalverben",name:"Modalverben",ico:"🎯",
     erkl:"Modalverben: <strong>können, müssen, wollen, dürfen, sollen, möchten</strong><br>Formel: Modalverb (2. Stelle) + Infinitiv (am Ende)<br><em>Ich <strong>kann</strong> gut Deutsch <strong>sprechen</strong>.</em>",
     bsp:["Ich <u>kann</u> gut kochen.","Du <u>musst</u> lernen.","Er <u>will</u> nach Deutschland fahren.","Ich <u>möchte</u> Kaffee, bitte."],
     übung:[{f:"Ich ___ gut Deutsch sprechen.",a:["kann","muss","will","darf"],r:0},{f:"Du ___ jetzt schlafen. Es ist spät.",a:["musst","kannst","willst","sollst"],r:0},{f:"Er ___ einen Kaffee haben.",a:["möchte","muss","kann","darf"],r:0},{f:"Hier ___ man nicht rauchen.",a:["darf","kann","will","muss"],r:0}]},
    {id:"a2_dativ",name:"Dativ",ico:"📍",
     erkl:"Dativ = Antwort auf <strong>Wem?</strong><br><strong>dem</strong> Mann · <strong>der</strong> Frau · <strong>dem</strong> Kind · <strong>den</strong> Männern<br>Präpositionen mit Dativ: <em>mit, bei, nach, seit, von, zu, aus</em>",
     bsp:["Ich helfe <u>dem</u> Mann.","Das gehört <u>der</u> Frau.","Ich fahre mit <u>dem</u> Auto.","Ich wohne bei <u>meiner</u> Mutter."],
     übung:[{f:"Ich helfe ___ alten Mann.",a:["dem","den","der","des"],r:0},{f:"Das Buch gehört ___ Frau.",a:["der","die","dem","den"],r:0},{f:"Er fährt mit ___ Bus.",a:["dem","den","der","die"],r:0},{f:"Ich komme aus ___ Schweiz.",a:["der","die","dem","den"],r:0}]},
    {id:"a2_akkusativ",name:"Akkusativ",ico:"🎯",
     erkl:"Akkusativ = Antwort auf <strong>Wen? Was?</strong><br><strong>den</strong> Mann · <strong>die</strong> Frau · <strong>das</strong> Kind<br>Präpositionen: <em>durch, für, gegen, ohne, um</em>",
     bsp:["Ich sehe <u>den</u> Mann.","Er kauft <u>die</u> Zeitung.","Ich trinke <u>den</u> Kaffee.","Das Geschenk ist für <u>dich</u>."],
     übung:[{f:"Ich kaufe ___ Buch.",a:["das","dem","der","des"],r:0},{f:"Er sieht ___ Mann.",a:["den","dem","der","des"],r:0},{f:"Das ist für ___ Mutter.",a:["die","der","dem","den"],r:0},{f:"Ich brauche ___ neuen Kollegen.",a:["einen","eine","ein","einem"],r:0}]},
  ],
  B1:[
    {id:"b1_nebensaetze",name:"Nebensätze",ico:"🔗",
     erkl:"Nebensatz-Konjunktionen: <strong>weil, dass, wenn, obwohl, damit, bevor, nachdem, während</strong><br>Wichtig: Im Nebensatz steht das <strong>Verb am Ende!</strong>",
     bsp:["Ich lerne Deutsch, <u>weil</u> ich in der Schweiz <u>arbeite</u>.","Er sagt, <u>dass</u> er krank <u>ist</u>.","Ich gehe, <u>obwohl</u> ich müde <u>bin</u>."],
     übung:[{f:"Ich lerne, ___ ich einen guten Job will.",a:["weil","dass","obwohl","wenn"],r:0},{f:"Er sagt, ___ er morgen kommt.",a:["dass","weil","obwohl","damit"],r:0},{f:"___ es regnet, bleibe ich zuhause.",a:["Wenn","Weil","Dass","Obwohl"],r:0},{f:"Ich lerne viel, ___ ich die Prüfung bestehe.",a:["damit","weil","dass","wenn"],r:0}]},
    {id:"b1_passiv",name:"Passiv Grundlagen",ico:"🔄",
     erkl:"Passiv = <strong>werden + Partizip II</strong><br>Fokus auf der Handlung, nicht dem Täter.<br>Präsens: wird gemacht · Präteritum: wurde gemacht · Perfekt: ist gemacht worden",
     bsp:["Das Buch <u>wird gelesen</u>.","Das Haus <u>wurde gebaut</u>.","Die Tür <u>wird geöffnet</u>.","Das Auto <u>wurde repariert</u>."],
     übung:[{f:"Das Essen ___ zubereitet.",a:["wird","ist","hat","hat sich"],r:0},{f:"Der Brief ___ gestern geschrieben.",a:["wurde","hat","ist","war"],r:0},{f:"Die Hausaufgaben ___ gemacht.",a:["werden","sind","haben","machen"],r:0},{f:"Das Gebäude ___ 1980 gebaut worden.",a:["ist","hat","wird","wurde"],r:0}]},
    {id:"b1_konjunktiv2",name:"Konjunktiv II",ico:"💭",
     erkl:"Konjunktiv II für Höflichkeit, Wünsche & Irreales.<br><strong>würde + Infinitiv</strong> oder: <strong>wäre, hätte, könnte, müsste</strong>",
     bsp:["Ich <u>würde</u> gerne helfen.","Das <u>wäre</u> schön.","Ich <u>hätte</u> gerne einen Kaffee.","<u>Könntest</u> du mir helfen?"],
     übung:[{f:"Ich ___ gerne mehr lernen.",a:["würde","werde","bin","habe"],r:0},{f:"Das ___ sehr schön.",a:["wäre","ist","wird","hat"],r:0},{f:"___ du mir bitte helfen?",a:["Könntest","Kannst","Wirst","Hast"],r:0},{f:"Er ___ zu spät gekommen.",a:["wäre","würde","wird","ist"],r:0}]},
  ],
  B2:[
    {id:"b2_relativsaetze",name:"Relativsätze",ico:"🔗",
     erkl:"Relativsatz bezieht sich auf ein Nomen, verbunden durch Relativpronomen:<br><strong>der → der/den/dem/dessen</strong><br><strong>die → die/der/der/deren</strong><br><strong>das → das/das/dem/dessen</strong>",
     bsp:["Das ist der Mann, <u>der</u> mir geholfen hat.","Das Buch, <u>das</u> ich lese, ist interessant.","Die Frau, <u>mit der</u> ich spreche, ist meine Chefin."],
     übung:[{f:"Das ist der Kollege, ___ sehr gut arbeitet.",a:["der","den","dem","dessen"],r:0},{f:"Das Projekt, ___ wir gemacht haben, war erfolgreich.",a:["das","der","dem","den"],r:0},{f:"Das ist die Frau, ___ ich gestern geholfen habe.",a:["der","die","den","dem"],r:0},{f:"Der Mann, ___ Auto kaputt ist, wartet.",a:["dessen","dessen","dem","den"],r:0}]},
    {id:"b2_passiv_erweitert",name:"Passiv (erweitert)",ico:"🔄",
     erkl:"Zustandspassiv: <strong>sein + Partizip II</strong> → Ergebnis einer Handlung<br>Modal + Passiv: <strong>Modal + Partizip II + werden</strong>",
     bsp:["Die Tür <u>ist geöffnet</u>. (Zustand)","Das muss <u>gemacht werden</u>.","Das kann <u>verbessert werden</u>.","Das Problem <u>sollte</u> längst <u>gelöst worden sein</u>."],
     übung:[{f:"Das Fenster ist ___. (öffnen)",a:["geöffnet","offen","öffnen","geöffnet worden"],r:0},{f:"Das Problem muss ___ werden.",a:["gelöst","lösen","lösend","zu lösen"],r:0},{f:"Die Installation ___ überprüft werden.",a:["muss","soll es","kann es","wurde"],r:0},{f:"Das Haus ist ___. (renovieren)",a:["renoviert","renovieren","renovierend","renoviert worden"],r:0}]},
    {id:"b2_nominalisierung",name:"Nominalisierung",ico:"🔠",
     erkl:"Verben und Adjektive → Nomen:<br>lesen → <strong>das Lesen</strong><br>verbessern → <strong>die Verbesserung</strong><br>aufbauen → <strong>der Aufbau</strong><br>schnell → <strong>die Schnelligkeit</strong>",
     bsp:["<u>Das Lesen</u> macht mir Spaß.","<u>Die Verbesserung</u> ist wichtig.","<u>Der Aufbau</u> dauert lange.","<u>Die Planung</u> war gut."],
     übung:[{f:"___ (lernen) macht Spaß.",a:["Das Lernen","Lernen","Der Lernen","Die Lernung"],r:0},{f:"___ (verbessern) des Systems war nötig.",a:["Die Verbesserung","Das Verbessern","Der Verbesser","Verbessern"],r:0},{f:"___ (installieren) dauerte 2 Stunden.",a:["Die Installation","Das Installieren","Der Install","Installieren"],r:0},{f:"___ (planen) ist das Wichtigste.",a:["Die Planung","Das Planen","Der Plan","Planen"],r:0}]},
    {id:"b2_konnektoren",name:"Konnektoren",ico:"🔀",
     erkl:"Konnektoren verknüpfen Ideen und Argumente:<br><strong>trotzdem, dennoch</strong> (Gegensatz)<br><strong>einerseits...andererseits</strong> (Abwägung)<br><strong>infolgedessen, daher</strong> (Folge)<br><strong>wohingegen</strong> (Kontrast)",
     bsp:["<u>Trotzdem</u> bin ich gekommen.","<u>Einerseits</u> ist es teuer, <u>andererseits</u> sehr gut.","<u>Infolgedessen</u> mussten wir umplanen."],
     übung:[{f:"Es regnete. ___ gingen wir spazieren.",a:["Trotzdem","Deshalb","Weil","Wenn"],r:0},{f:"___ ist es schwierig, ___ lohnt es sich.",a:["Einerseits...andererseits","Weil...deshalb","Wenn...dann","Trotzdem...weil"],r:0},{f:"Er ist müde, ___ arbeitet er weiter.",a:["dennoch","weil","wenn","damit"],r:0},{f:"Der Preis stieg, ___ sank die Nachfrage.",a:["infolgedessen","trotzdem","einerseits","dennoch"],r:0}]},
    {id:"b2_fachsprache",name:"Fachsprache Elektriker",ico:"⚡",
     erkl:"Berufsdeutsch für Elektroinstallation:<br>Technische Fachbegriffe, Arbeitsrapporte, Kundengespräche, Sicherheitsvorschriften",
     bsp:["Der <u>Stromkreis</u> wurde überprüft.","Die <u>Sicherung</u> ist durchgebrannt.","Der <u>Schaltplan</u> muss aktualisiert werden."],
     übung:[{f:"Das Gerät muss ___ werden.",a:["geerdet","elektrisiert","geladen","gespart"],r:0},{f:"Die ___ beträgt 230 Volt.",a:["Spannung","Stärke","Leistung","Kapazität"],r:0},{f:"Der ___ zeigt die Verbindungen zwischen den Bauteilen.",a:["Schaltplan","Arbeitsrapport","Lieferschein","Kostenvoranschlag"],r:0},{f:"Die ___ muss nach SN 411000 ausgeführt werden.",a:["Installation","Arbeit","Planung","Messung"],r:0}]},
  ],
  C1:[
    {id:"c1_wissenschaft",name:"Wissenschaftliche Texte",ico:"🔬",
     erkl:"Wissenschaftlicher Stil: formell, unpersönlich, präzise<br>Typisch: Passiv, Nominalisierungen, komplexe Satzgefüge, Fachvokabular",
     bsp:["Im Rahmen dieser Studie <u>wurde untersucht</u>...","Es <u>lässt sich feststellen</u>, dass...","<u>Dieser Ansatz ermöglicht</u> die Effizienzsteigerung."],
     übung:[{f:"Welcher Satz ist am wissenschaftlichsten?",a:["Im Rahmen der Untersuchung wurde festgestellt...","Man hat rausgefunden...","Wir haben gesehen...","Das zeigt..."],r:0},{f:"Ersetze 'Man hat bewiesen' → formell:",a:["Es wurde nachgewiesen","Man bewies","Wir haben bewiesen","Es ist klar"],r:0},{f:"Welcher Ausdruck ist typisch wissenschaftlich?",a:["darüber hinaus","auch noch","außerdem halt","und dann auch"],r:0},{f:"Ersetze 'Es ist wichtig zu beachten' → akademisch:",a:["Es sei darauf hingewiesen","Man sollte wissen","Beachte:","Wichtig:"],r:0}]},
    {id:"c1_argumentation",name:"Argumentation",ico:"⚖️",
     erkl:"Aufbau: <strong>These → Argumente → Gegenargumente → Schluss</strong><br>Marker: <em>erstens, zweitens, außerdem, jedoch, dennoch, zusammenfassend</em>",
     bsp:["<u>Die These lautet</u>: ...","<u>Ein weiteres Argument ist</u>...","<u>Jedoch muss man bedenken</u>...","<u>Zusammenfassend lässt sich sagen</u>..."],
     übung:[{f:"Welches Wort leitet ein Gegenargument ein?",a:["Jedoch","Außerdem","Erstens","Deshalb"],r:0},{f:"Was kommt in einer Argumentation zuerst?",a:["Die These","Der Schluss","Das Gegenargument","Die Beispiele"],r:0},{f:"Wähle den Schluss-Marker:",a:["Zusammenfassend lässt sich sagen","Außerdem","Erstens","Jedoch"],r:0},{f:"'Einerseits...' – was folgt?",a:["...andererseits","...dennoch","...trotzdem","...deshalb"],r:0}]},
    {id:"c1_stilistik",name:"Stilistik & Stilmittel",ico:"✍️",
     erkl:"Stilmittel: <strong>Metapher</strong> (Das Leben ist ein Spiel) · <strong>Vergleich</strong> (stark wie ein Löwe) · <strong>Ironie</strong> (übertriebenes Lob als Kritik) · <strong>Hyperbel</strong> (übertriebene Aussage)",
     bsp:["Das Leben <u>ist ein Traum</u>. (Metapher)","Sie <u>sprang wie eine Katze</u>. (Vergleich)","<u>Wunderbar</u>, dass du so spät kommst. (Ironie)"],
     übung:[{f:"'Das Leben ist ein Spiel' ist eine...",a:["Metapher","Vergleich","Ironie","Alliteration"],r:0},{f:"'Er ist stark wie ein Bär' ist ein...",a:["Vergleich","Metapher","Ironie","Hyperbel"],r:0},{f:"'Das war wirklich hilfreich' (sarkastisch) ist...",a:["Ironie","Metapher","Vergleich","Hyperbel"],r:0},{f:"'Ich habe dir das tausendmal gesagt!' ist eine...",a:["Hyperbel","Metapher","Ironie","Alliteration"],r:0}]},
  ],
  C2:[
    {id:"c2_akademisch",name:"Akademische Sprache",ico:"🎓",
     erkl:"Akademische Sprache: präzise, differenziert, formell<br>Konzessivkonstruktionen, Parenthesen, elaborierte Satzgefüge, passivische Strukturen",
     bsp:["Wenngleich dieser Ansatz Vorteile bietet...","Unter Berücksichtigung aller Faktoren...","Es sei darauf hingewiesen, dass..."],
     übung:[{f:"Ersetze 'obwohl' akademisch:",a:["wenngleich","aber","trotzdem","doch"],r:0},{f:"Welche Formulierung ist am akademischsten?",a:["Es sei darauf hingewiesen","Man sollte wissen","Es ist wichtig","Beachte:"],r:0},{f:"Wähle den korrektesten Satz:",a:["Unter Berücksichtigung der Datenlage lässt sich schlussfolgern...","Wenn man die Daten anschaut, dann sieht man...","Die Daten zeigen halt...","Wenn man genau hinschaut..."],r:0},{f:"Akademisch für 'Das zeigt, dass...':",a:["Dies legt nahe, dass...","Das zeigt halt...","Man sieht, dass...","Es ist klar:"],r:0}]},
    {id:"c2_literatur",name:"Literatur & Textanalyse",ico:"📚",
     erkl:"Literatur analysieren: <strong>Epik · Lyrik · Dramatik</strong><br>Analyse: Erzählperspektive, Motiv, Symbol, Struktur, Sprache, Stil",
     bsp:["Der <u>auktoriale Erzähler</u> weiß alles.","Das <u>Motiv</u> der Einsamkeit zieht sich durch den Text.","Das <u>Symbol</u> des Lichts steht für Hoffnung."],
     übung:[{f:"'Er dachte, niemand würde ihn verstehen' – welche Perspektive?",a:["Auktorial","Ich-Erzähler","Personal","Neutral"],r:0},{f:"Was ist ein 'Leitmotiv'?",a:["Wiederkehrendes Thema","Hauptfigur","Schlussfolgerung","Einleitung"],r:0},{f:"Ein 14-zeiliges Gedicht mit Reimschema ist ein...",a:["Sonett","Novelle","Ballade","Essay"],r:0},{f:"'Der Abend zog seinen grauen Mantel über die Stadt' ist eine...",a:["Personifikation + Metapher","Vergleich","Ironie","Alliteration"],r:0}]},
    {id:"c2_nuancen",name:"Sprachliche Nuancen",ico:"🎨",
     erkl:"Feine Bedeutungsunterschiede:<br><em>mögen / lieben</em> (Intensität) · <em>sagen / behaupten / erläutern</em> (Ton) · <em>aber / jedoch / allerdings / dennoch</em> (Register)",
     bsp:["Ich <u>mag</u> Kaffee. / Ich <u>liebe</u> Kaffee. (Intensität)","Er <u>sagt</u> / Er <u>behauptet</u> / Er <u>erklärt</u>. (Ton)","gut / hervorragend / ausgezeichnet (Register)"],
     übung:[{f:"Formellste Variante für 'aber':",a:["allerdings","jedoch","dennoch","aber"],r:0},{f:"Stärkere Behauptung: 'Er sagt' vs. '___':",a:["Er behauptet","Er meint","Er denkt","Er sagt halt"],r:0},{f:"Welches Wort ist am stärksten positiv?",a:["ausgezeichnet","gut","okay","befriedigend"],r:0},{f:"'Ich mag ihn' vs. 'Ich liebe ihn' – Unterschied:",a:["Intensität","Kasus","Zeit","Register"],r:0}]},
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
  const map={dashboard:renderSpDashboard,vokabular:renderSpVokabular,flashcard:renderSpFlashcard,grammatik:renderSpGrammatik,grammatikthema:renderSpGrammThema,quiz:renderSpQuiz,statistiken:renderSpStatistiken,fehler:renderSpFehler};
  (map[_spView]||renderSpDashboard)(el);
}

function spGo(view,extra){
  _spView=view;
  if(extra)Object.assign(window,extra);
  renderSprachen();
  window.scrollTo({top:0,behavior:"smooth"});
}

function spBack(){
  const map={vokabular:"dashboard",flashcard:"vokabular",grammatik:"dashboard",grammatikthema:"grammatik",quiz:"dashboard",statistiken:"dashboard",fehler:"dashboard"};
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
function spSetZiel(lang,val){spDB(lang).ziel=val;save();}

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
