export interface VokabelStarter {
  wort: string;
  übers: string;
  niveau: string;
  kontext: string;
  bsp: string;
}

export const VOKAB_STARTER: Record<string, VokabelStarter[]> =
{
 de: [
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
