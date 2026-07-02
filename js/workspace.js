/* ===== WORKSPACE SYSTEM ===== */

const WORKSPACES = [
  {
    id: "privat", name: "Core", ico: "⌂", color: "#f59e0b",
    tabs: [
      {id:"kalender",   lbl:"Kalender",      ico:"📅", view:"kalender"},
      {id:"todos",      lbl:"To-Dos",        ico:"✅", view:"schule",      before:()=>{schuleMode="todos";}},
      {id:"ziele",      lbl:"Ziele",         ico:"🎯", view:"ziele"},
      {id:"tagebuch",   lbl:"Tagebuch",      ico:"📖", view:"tagebuch"},
      {id:"kontakte",   lbl:"Kontakte",      ico:"👥", view:"kontakte"},
    ]
  },
  {
    id: "schule", name: "Schule", ico: "🎓", color: "#4f5bd5",
    tabs: [
      {id:"noten",       lbl:"Noten",        ico:"🏆", view:"schule", before:()=>{schuleMode="faecher";}},
      {id:"hausaufgaben",lbl:"Hausaufgaben", ico:"📚", view:"schule", before:()=>{schuleMode="hausaufgaben";}},
      {id:"stundenplan", lbl:"Stundenplan",  ico:"🕐", view:"schule", before:()=>{schuleMode="stundenplan";}},
      {id:"pruefungen",  lbl:"Prüfungen",    ico:"✏️", view:"schule", before:()=>{schuleMode="pruefungen";}},
    ]
  },
  {
    id: "arbeit", name: "Arbeit", ico: "🏗️", color: "#d62976",
    tabs: [
      {id:"baustellen",  lbl:"Baustellen",   ico:"▤", view:"baustelle"},
      {id:"stunden",     lbl:"Arbeitszeit",  ico:"⏱️", view:"baustelle"},
      {id:"statistik",   lbl:"Auswertung",   ico:"📊", view:"statistik"},
    ]
  },
  {
    id: "elektriker", name: "Elektriker", ico: "⚡", color: "#06b6d4",
    tabs: [
      {id:"overview", lbl:"Lernhub", ico:"◇", view:"home", before:()=>{electricSpacePage="overview";}},
      {id:"schemas", lbl:"Schema-Lab", ico:"⎍", view:"home", before:()=>{electricSpacePage="schemas";}},
      {id:"subjects", lbl:"Fächer", ico:"▦", view:"home", before:()=>{electricSpacePage="subjects";}},
      {id:"niv", lbl:"NIV", ico:"⚠", view:"home", before:()=>{electricSpacePage="niv";}},
      {id:"abu", lbl:"ABU", ico:"Aa", view:"home", before:()=>{electricSpacePage="abu";}},
      {id:"quiz", lbl:"Übungen", ico:"✓", view:"home", before:()=>{electricSpacePage="quiz";}},
    ]
  },
  {
    id: "lernen", name: "Learning", ico: "◫", color: "#7dd3fc",
    tabs: [
      {id:"overview",    lbl:"Overview",      ico:"◇", view:"home", before:()=>{learningSpacePage="overview";}},
      {id:"electrician", lbl:"Elektriker",    ico:"⚡", view:"home", before:()=>{learningSpacePage="electrician";}},
      {id:"exam",        lbl:"Pruefung",      ico:"✓", view:"home", before:()=>{learningSpacePage="exam";}},
      {id:"cards",       lbl:"Karteikarten",  ico:"▤", view:"flashcards"},
      {id:"tutor",       lbl:"AI Tutor",      ico:"✦", view:"home", before:()=>{learningSpacePage="tutor";}},
      {id:"grades",      lbl:"Notenziel",     ico:"6", view:"home", before:()=>{learningSpacePage="grades";}},
      {id:"sprachen",    lbl:"Sprachen",      ico:"Aa", view:"sprachen", before:()=>{renderSprachen();}},
      {id:"gewohnheiten",lbl:"Habits",        ico:"○", view:"gewohnheiten"},
      {id:"buecher",     lbl:"Buecher",       ico:"▥", view:"buecher"},
    ]
  },
  {
    id: "knowledge", name: "Brain", ico: "☄", color: "#8b5cf6",
    tabs: [
      {id:"overview", lbl:"Overview", ico:"◇", view:"home", before:()=>{knowledgePage="overview";}},
      {id:"notes", lbl:"Notes", ico:"▤", view:"home", before:()=>{knowledgePage="notes";}},
      {id:"editor", lbl:"Editor", ico:"✎", view:"home", before:()=>{knowledgePage="editor";}},
      {id:"graph", lbl:"Graph", ico:"◎", view:"home", before:()=>{knowledgePage="graph";}},
      {id:"backlinks", lbl:"Backlinks", ico:"↔", view:"home", before:()=>{knowledgePage="backlinks";}},
    ]
  },
  {
    id: "finanzen", name: "Finance", ico: "💰", color: "#0f766e",
    tabs: [
      {id:"overview",     lbl:"Overview",     ico:"◇", view:"home"},
      {id:"accounts",     lbl:"Accounts",     ico:"◎", view:"finanzen", before:()=>{financeSpacePage="accounts";}},
      {id:"transactions", lbl:"Transactions", ico:"≡", view:"finanzen", before:()=>{financeSpacePage="transactions";}},
      {id:"import",       lbl:"Import",       ico:"⇣", view:"finanzen", before:()=>{financeSpacePage="import";}},
      {id:"investments",  lbl:"Investments",  ico:"↗", view:"finanzen", before:()=>{financeSpacePage="investments";}},
      {id:"reports",      lbl:"Reports",      ico:"▦", view:"finanzen", before:()=>{financeSpacePage="reports";}},
      {id:"analysis",     lbl:"AI Analysis",  ico:"✦", view:"finanzen", before:()=>{financeSpacePage="analysis";}},
      {id:"settings",     lbl:"Settings",     ico:"⚙", view:"finanzen", before:()=>{financeSpacePage="settings";}},
    ]
  },
  {
    id: "documents", name: "Documents", ico: "📄", color: "#2563eb",
    tabs: [
      {id:"overview", lbl:"Overview", ico:"◇", view:"home"},
      {id:"files", lbl:"Files", ico:"▤", view:"home"},
      {id:"settings", lbl:"Settings", ico:"⚙", view:"home"},
    ]
  },
  {
    id: "wardrobe", name: "Wardrobe", ico: "👕", color: "#db2777",
    tabs: [
      {id:"overview", lbl:"Overview", ico:"◇", view:"home"},
      {id:"closet", lbl:"Closet", ico:"▥", view:"home"},
      {id:"outfits", lbl:"Outfits", ico:"✦", view:"home"},
    ]
  },
  {
    id: "system", name: "System", ico: "⚙️", color: "#64748b",
    tabs: [
      {id:"settings", lbl:"Settings", ico:"⚙", view:"einstellungen"},
      {id:"account", lbl:"Account", ico:"◎", view:"home"},
    ]
  },
];

let financeSpacePage = "transactions";
let electricSpacePage = "overview";
let learningSpacePage = "overview";
let knowledgePage = "overview";
let profileClickTimer = null;
let electricLabMode = "builder";

const ELECTRIC_SUBJECTS = [
  {
    id:"fachzeichnen", title:"Fachzeichnen", tag:"Schemas lesen und zeichnen",
    summary:"Du lernst Schaltzeichen, Stromlaufplaene, Installationsplaene und saubere Beschriftung. Wichtig ist immer: Quelle, Schutz, Schalter, Verbraucher und Leiterweg klar erkennen.",
    topics:["Schaltzeichen","Stromlaufplan","Installationsplan","Klemmenplan","Leiterkennzeichnung","Massstab und Legende"],
    practice:["Einpolige Schaltung zeichnen","Schema in Installationsplan umdenken","Klemmen korrekt nummerieren"]
  },
  {
    id:"schemas", title:"Schemas & Steuerungen", tag:"Selber probieren",
    summary:"Hier uebst du, wie eine Schaltung logisch aufgebaut ist: Einspeisung, Schutzorgan, Bedienung, Verbraucher und Kontrolle. Erst verstehen, dann verdrahten.",
    topics:["Lichtschaltung","Wechselschaltung","Steckdosenkreis","Treppenhausautomat","Relais/Schuetz","Motor-Grundschaltung"],
    practice:["Schaltung Schritt fuer Schritt aufbauen","Fehler im Schema finden","Motoranschluss beschreiben"]
  },
  {
    id:"niv", title:"NIV & Sicherheit", tag:"Schweizer Regeln",
    summary:"NIV bedeutet sicher installieren, pruefen und dokumentieren. Fuer Montage-Elektriker sind Schutzmassnahmen, Abschalten, Pruefen, Messen und sichere Inbetriebnahme zentral.",
    topics:["5 Sicherheitsregeln","Schutzleiter","RCD/FI","Isolationsmessung","Durchgaengigkeit","Inbetriebnahme"],
    practice:["Mess-Reihenfolge lernen","Pruefprotokoll vorbereiten","Gefahrensituation beurteilen"]
  },
  {
    id:"material", title:"Materialkunde", tag:"Werkzeug und Bauteile",
    summary:"Du erkennst Kabel, Rohre, Dosen, Klemmen, Sicherungen und Apparate. Entscheidend ist: richtiges Material fuer Ort, Belastung, Schutzart und Montageart.",
    topics:["Kabeltypen","Rohr und Kanal","Dosen und Klemmen","Leitungsschutzschalter","RCD","Werkzeugpflege"],
    practice:["Materialliste erstellen","Bauteil-Funktion erklaeren","Werkzeug fuer Auftrag waehlen"]
  },
  {
    id:"installation", title:"Installationstechnik", tag:"Montage im Alltag",
    summary:"Hier geht es um reale Arbeit: anzeichnen, bohren, befestigen, Rohre fuehren, Kabel einziehen, Apparate montieren und sauber abschliessen.",
    topics:["Aufputz/Unterputz","Kabelzug","Befestigung","Apparate anschliessen","Verteiler-Grundlagen","Ordnung am Arbeitsplatz"],
    practice:["Arbeitsablauf planen","Material nach Raum sortieren","Montagefehler erkennen"]
  },
  {
    id:"mathe", title:"Elektro-Mathe", tag:"Rechnen fuer die Praxis",
    summary:"Du brauchst Strom, Spannung, Widerstand, Leistung, Energie und einfache Dimensionierung. Ziel: Zahlen verstehen statt Formeln auswendig abwerfen.",
    topics:["Ohmsches Gesetz","Leistung P=U*I","Energie kWh","Querschnitt-Grundidee","Spannungsfall","Masseinheiten"],
    practice:["Leistung berechnen","Strom aus Leistung ableiten","Einheiten umrechnen"]
  },
  {
    id:"abu", title:"ABU", tag:"Allgemeinbildung",
    summary:"ABU verbindet Sprache, Gesellschaft, Arbeit, Recht, Geld und Alltag. Fuer dich wichtig: Berichte schreiben, Situationen erklaeren, Verträge verstehen und sauber argumentieren.",
    topics:["Sprache und Kommunikation","Gesellschaft","Arbeitswelt","Recht","Budget","Schweiz und Politik"],
    practice:["Kurze Dokumentation formulieren","Argumentation schreiben","Lohnabrechnung verstehen"]
  }
];

const ELECTRIC_NIV_CARDS = [
  ["Art. 3 Sicherheit","Installationen muessen nach anerkannten Regeln der Technik erstellt, geaendert, instand gehalten und kontrolliert werden. Sie duerfen Menschen, Tiere und Sachen nicht gefaehrden."],
  ["Art. 7 Bewilligung","Wer in eigener Verantwortung Installationsarbeiten ausfuehrt, braucht eine Installationsbewilligung und muss fachkundig sein."],
  ["Art. 8 Fachkunde","Fachkundig ist insbesondere, wer die hoehere Fachpruefung als Elektroinstallations- und Sicherheitsexperte bestanden hat."],
  ["Art. 10a Montage-Elektriker","Montage-Elektriker EFZ duerfen nur Installationen in Betrieb nehmen, die von ihrer Ausbildung erfasst sind. Anderes nur unter Aufsicht."],
  ["Lernende und Hilfskraefte","Installationsarbeiten nur unter Anleitung und Aufsicht von fachkundigen Personen oder berechtigten Personen."],
  ["Sicherheitsnachweis","Der SiNa beschreibt Installation, Normen, Kontrollperiode, Installateur und Ergebnisse der Schluss-/Abnahmekontrolle."],
  ["Unabhaengigkeit","Abnahme-, periodische und Stichprobenkontrollen muessen unabhaengig sein. Eigene Arbeit selber kontrollieren reicht nicht."],
  ["Privat ohne Bewilligung","Nur einfache Arbeiten wie Leuchten montieren oder einzelne Schalter/Steckdosen ersetzen, wenn die Bedingungen wie RCD 30 mA erfuellt sind."]
];

const ELECTRIC_SCHEMAS = [
  {
    id:"light", title:"Lichtschaltung", subtitle:"Einpoliger Schalter mit Lampe",
    parts:[
      ["L","feed","L",6,30],["LS","breaker","LS",20,30],["S1","switch","S1",38,30],["E1","lamp","Lampe",58,30],["N","neutral","N",78,30],
      ["PE","earth","PE",58,58]
    ],
    wires:[[11,36,20,36,"feed"],[28,36,38,36,"feed"],[46,36,58,36,"switched"],[68,36,78,36,"return"],[62,48,62,58,"earth"]]
  },
  {
    id:"socket", title:"Steckdosenkreis", subtitle:"LS, Steckdose, N und PE",
    parts:[
      ["L","feed","L",6,28],["LS","breaker","LS",21,28],["X1","socket","T13",43,28],["N","neutral","N",70,20],["PE","earth","PE",70,43]
    ],
    wires:[[11,34,21,34,"feed"],[29,34,43,34,"socket"],[53,34,70,25,"return"],[53,40,70,48,"earth"]]
  },
  {
    id:"dol", title:"Motor DOL Starter", subtitle:"Start/Stop, Schütz und Motor",
    parts:[
      ["L1","feed","L1",5,24],["F1","breaker","F1",17,24],["S0","stop","STOP",31,24],["S1","start","START",45,24],["K1","coil","K1",61,24],["M1","motor","M",78,24],
      ["H1","lamp","Betrieb",61,58],["N","neutral","N",78,58]
    ],
    wires:[[10,30,17,30,"feed"],[25,30,31,30,"feed"],[39,30,45,30,"control"],[55,30,61,30,"coil"],[69,30,78,30,"motor"],[65,38,65,58,"aux"],[69,64,78,64,"return"]]
  },
  {
    id:"reverse", title:"Motor Vor-/Rücklauf", subtitle:"DOL Reverse-Forward Grundlogik",
    parts:[
      ["L1","feed","L1",4,20],["F1","breaker","F1",15,20],["S0","stop","STOP",27,20],["SF","start","VOR",40,14],["SR","start","RÜCK",40,34],
      ["KF","coil","KF",57,14],["KR","coil","KR",57,34],["M1","motor","3~ M",78,24],["N","neutral","N",78,58]
    ],
    wires:[[9,26,15,26,"feed"],[23,26,27,26,"feed"],[35,26,40,20,"control"],[35,26,40,40,"control"],[49,20,57,20,"forward"],[49,40,57,40,"reverse"],[65,20,78,30,"motor"],[65,40,78,30,"motor"],[82,38,82,58,"return"]]
  }
];

let electricSimState = {
  schema:"light",
  running:false,
  zoom:1,
  switches:{LS:true,S1:false,S0:true,K1:false,KR:false},
  customParts:[],
  customWires:[],
  selectedTerminal:null,
  lastCheck:null,
  nextPart:1
};

const ELECTRIC_PART_LIBRARY = [
  {group:"Einspeisung", type:"feed", label:"L", name:"Phase L", terminals:["L"], x:10, y:24},
  {group:"Einspeisung", type:"feed3", label:"L1 L2 L3", name:"Drehstromquelle", terminals:["L1","L2","L3"], x:10, y:18},
  {group:"Einspeisung", type:"neutral", label:"N", name:"Neutralleiter", terminals:["N"], x:10, y:48},
  {group:"Einspeisung", type:"earth", label:"PE", name:"Schutzleiter", terminals:["PE"], x:10, y:70},
  {group:"Schutz", type:"breaker", label:"LS", name:"Leitungsschutz", terminals:["in","out"], x:28, y:24},
  {group:"Schutz", type:"fuse", label:"FU", name:"Sicherung", terminals:["in","out"], x:26, y:18},
  {group:"Schutz", type:"rcd", label:"FI", name:"RCD/FI 30 mA", terminals:["L","N"], x:28, y:48},
  {group:"Schutz", type:"overload", label:"F1", name:"Motorschutz/Überlast", terminals:["1","2","3","4","5","6"], x:52, y:68},
  {group:"Bedienung", type:"switch", label:"S1", name:"Schalter", terminals:["in","out"], x:48, y:32},
  {group:"Bedienung", type:"pushNO", label:"NO", name:"Taster Schliesser", terminals:["13","14"], x:42, y:24},
  {group:"Bedienung", type:"pushNC", label:"NC", name:"Taster Oeffner", terminals:["11","12"], x:42, y:42},
  {group:"Bedienung", type:"selector", label:"S", name:"Wahlschalter", terminals:["1","2","3","4"], x:40, y:56},
  {group:"Steuerung", type:"contactor", label:"K", name:"Schuetz Spule", terminals:["A1","A2"], x:58, y:28},
  {group:"Steuerung", type:"contactNO", label:"K NO", name:"Hilfskontakt Schliesser", terminals:["13","14"], x:58, y:42},
  {group:"Steuerung", type:"contactNC", label:"K NC", name:"Hilfskontakt Oeffner", terminals:["21","22"], x:58, y:56},
  {group:"Steuerung", type:"timer", label:"KT", name:"Zeitrelais", terminals:["A1","A2","15","18"], x:58, y:70},
  {group:"Verbraucher", type:"socket", label:"T13", name:"Steckdose", terminals:["L","N","PE"], x:70, y:45},
  {group:"Verbraucher", type:"lamp", label:"E1", name:"Lampe", terminals:["L","N","PE"], x:72, y:28},
  {group:"Verbraucher", type:"motor", label:"M", name:"Motor 3~", terminals:["U","V","W","PE"], x:74, y:64},
  {group:"Verbraucher", type:"psu", label:"24V", name:"Netzteil", terminals:["L","N","+","-"], x:76, y:50},
  {group:"Anzeige", type:"indicator", label:"H", name:"Meldeleuchte", terminals:["L","N"], x:82, y:28},
  {group:"Anzeige", type:"buzzer", label:"BZ", name:"Summer", terminals:["+","-"], x:82, y:44},
  {group:"Klemmen", type:"terminal", label:"X", name:"Klemme", terminals:["1","2"], x:34, y:72},
  {group:"Klemmen", type:"bridge", label:"BR", name:"Bruecke", terminals:["1","2","3"], x:34, y:82}
];

function getWs(id){ return WORKSPACES.find(w=>w.id===id)||WORKSPACES[0]; }

function profileDockClick(event){
  event?.preventDefault();
  clearTimeout(profileClickTimer);
  profileClickTimer=setTimeout(()=>{ showProfilePage(); },180);
}

function profileDockDoubleClick(event){
  event?.preventDefault();
  clearTimeout(profileClickTimer);
  openWorkspacePicker();
}

function showProfilePage(){
  closeMenu();
  closeModal();
  showView("profil");
  renderProfilePage();
}

function openProfileMoreMenu(){
  closeMenu();
  const detail=(title,subtitle)=>()=>showProfileMoreDetail(title,subtitle);
  const sections=[
    ["Dein Konto",[
      ["◎","Kontenuebersicht","Passwort, Sicherheit, Profilangaben",()=>showEditProfile()],
    ]],
    ["Wie du BABAT RED nutzt",[
      ["◇","Gespeichert","Schnellnotizen und Favoriten",detail("Gespeichert","Schnellnotizen, Favoriten und gemerkte Inhalte")],
      ["↺","Archiv","Backups und Papierkorb",detail("Archiv","Backups, geloeschte Inhalte und alte Eintraege")],
      ["▧","Deine Aktivitaeten","Statistik und Verlauf",()=>showView("statistik")],
      ["◔","Benachrichtigungen","Erinnerungen und Alarme",()=>showView("erinnerungen")],
      ["◷","Zeitmanagement","Timer und Routinen",detail("Zeitmanagement","Timer, Routinen und Fokus-Zeiten")],
    ]],
    ["Wer deine Inhalte sehen kann",[
      ["▢","Konto-Privatsphaere","Privat",detail("Konto-Privatsphaere","Sichtbarkeit, Profilschutz und Freigaben")],
      ["★","Enge Freunde","3",detail("Enge Freunde","Private Personenlisten fuer BABAT RED")],
      ["⊘","Blockiert","0",detail("Blockiert","Blockierte Kontakte und gesperrte Bereiche")],
      ["⌁","Story, Live und Standort","",detail("Story, Live und Standort","Standort- und Live-Freigaben")],
    ]],
    ["Wie andere mit dir interagieren koennen",[
      ["◌","Nachrichten und Antworten","",()=>showView("kontakte")],
      ["@","Markierungen und Erwaehnungen","",detail("Markierungen und Erwaehnungen","Regeln fuer Namen, Tags und Hinweise")],
      ["☰","Kommentare","",detail("Kommentare","Antworten, Notizen und interne Kommentare")],
      ["⇄","Teilen","",detail("Teilen","Export, Freigabe und Weiterleiten")],
      ["!","Interaktionen limitieren","Aus",detail("Interaktionen limitieren","Temporare Ruhe fuer Kontakte und Hinweise")],
      ["Aa","Unerwuenschte Begriffe","",detail("Unerwuenschte Begriffe","Filter fuer Begriffe und Textregeln")],
    ]],
    ["Deine App und deine Medien",[
      ["▯","Geraeteberechtigungen","",detail("Geraeteberechtigungen","Kamera, Dateien, Speicher und Browserzugriff")],
      ["↓","Archivieren und Herunterladen","",()=>{ if(typeof exportData==="function") exportData(); else showProfileMoreDetail("Archivieren und Herunterladen","Backup ist gerade nicht verfuegbar."); }],
      ["♿","Bedienhilfen","",detail("Bedienhilfen","Lesbarkeit, Kontrast und reduzierte Bewegung")],
      ["✎","Sprache","",detail("Sprache","Sprache und regionale Formate")],
      ["▥","Datennutzung und Medienqualitaet","",detail("Datennutzung und Medienqualitaet","Speicher, Performance und Medienqualitaet")],
    ]],
    ["Anmeldung",[
      ["+","Konto hinzufuegen","",detail("Konto hinzufuegen","Weitere Profile und lokale Konten")],
      ["↩","Abmelden","",()=>lock()],
    ]]
  ];
  const html=sections.map(([title,items])=>`<section class="profile-more-section">
    <h3>${title}</h3>
    ${items.map(([ico,lbl,sub],i)=>`<button class="profile-more-item" data-sec="${title}" data-idx="${i}">
      <span class="profile-more-ico">${ico}</span>
      <span><strong>${lbl}</strong>${sub?`<small>${sub}</small>`:""}</span>
      <em>›</em>
    </button>`).join("")}
  </section>`).join("");
  document.getElementById("modalRoot").innerHTML=`<div class="profile-more-page">
    <div class="profile-more-top">
      <button onclick="closeModal()" aria-label="Zurueck">‹</button>
      <strong>Einstellungen und Aktivitaeten</strong>
      <span></span>
    </div>
    <div class="profile-more-search">⌕ <span>Suchen</span></div>
    ${html}
  </div>`;
  document.querySelectorAll(".profile-more-item").forEach(btn=>{
    btn.onclick=()=>{
      const sec=sections.find(s=>s[0]===btn.dataset.sec);
      const fn=sec?.[1]?.[Number(btn.dataset.idx)]?.[3];
      closeModal();
      if(typeof fn==="function") fn();
    };
  });
}

function showProfileMoreDetail(title, subtitle){
  const safeTitle=title||"Einstellung";
  const safeSubtitle=subtitle||"Diese Option ist vorbereitet.";
  document.getElementById("modalRoot").innerHTML=`<div class="profile-more-page profile-more-detail">
    <div class="profile-more-top">
      <button onclick="openProfileMoreMenu()" aria-label="Zurueck">‹</button>
      <strong>${safeTitle}</strong>
      <span></span>
    </div>
    <section class="profile-more-section">
      <h3>${safeSubtitle}</h3>
      <button class="profile-more-item" onclick="this.classList.toggle('active')">
        <span class="profile-more-ico">✓</span>
        <span><strong>Aktiv</strong><small>Diese Einstellung ist fuer dein Profil bereit.</small></span>
        <em>›</em>
      </button>
      <button class="profile-more-item" onclick="this.classList.toggle('active')">
        <span class="profile-more-ico">◷</span>
        <span><strong>Automatisch verwalten</strong><small>BABAT RED darf diese Option passend zum Space anpassen.</small></span>
        <em>›</em>
      </button>
      <button class="profile-more-item" onclick="showEditProfile()">
        <span class="profile-more-ico">◎</span>
        <span><strong>Profil bearbeiten</strong><small>Name, Avatar und persoenliche Angaben aendern.</small></span>
        <em>›</em>
      </button>
    </section>
  </div>`;
}

function openWorkspacePicker(){
  const cur=DB.settings.workspace||"privat";
  document.getElementById("menuRoot").innerHTML=`<div class="overlay space-switcher-overlay" onclick="if(event.target===this)closeMenu()"><div class="sheet space-switcher-sheet">
    <div class="space-switcher-title">SWITCH SPACE</div>
    ${WORKSPACES.map(ws=>`<div onclick="closeMenu();showWorkspace('${ws.id}')" class="menu-item space-switcher-item ${ws.id===cur?'active':''}">
      <span class="space-dot">${ws.id===cur?'●':'○'}</span>
      <span style="flex:1">${ws.name}</span>
      ${ws.id===cur?'<span class="space-current">ACTIVE</span>':''}
    </div>`).join("")}
    <div style="margin:14px 0;border-top:1px solid var(--border)"></div>
    <div class="menu-item" onclick="closeMenu();showWorkspace('system')"><span class="ico">⚙️</span>Einstellungen</div>
    <div class="menu-item" style="color:var(--danger)" onclick="closeMenu();lock()"><span class="ico">🔒</span>Abmelden</div>
  </div></div>`;
}

function showWorkspace(wsId, skipSave){
  const ws = getWs(wsId);
  if(typeof closeModal==="function") closeModal();
  if(typeof closeMenu==="function") closeMenu();
  if(!skipSave){ DB.settings.workspace=wsId; DB.settings.activeTab=null; save(); }
  if(wsId==="finanzen") financeSpacePage="overview";
  if(wsId==="elektriker") electricSpacePage="overview";
  if(wsId==="lernen") learningSpacePage="overview";
  if(wsId==="knowledge") knowledgePage="overview";

  // workspace accent color
  document.documentElement.style.setProperty("--ws-color", ws.color);
  document.body.classList.toggle("finance-space", wsId==="finanzen");
  document.body.classList.toggle("electric-space", wsId==="elektriker");
  document.body.classList.toggle("learning-space", wsId==="lernen");
  document.body.classList.toggle("knowledge-space", wsId==="knowledge");
  if(wsId==="finanzen") startFinanceParticles();
  if(wsId==="elektriker") startElectricParticles();

  // update header badge
  const badgeIco=document.getElementById("wsBadgeIco");
  const badgeName=document.getElementById("wsBadgeName");
  if(badgeIco) badgeIco.textContent=ws.ico;
  if(badgeName) badgeName.textContent=ws.name;

  // update top nav active state
  document.querySelectorAll("#wsNav button[data-ws]").forEach(b=>{
    b.classList.toggle("active", b.dataset.ws===wsId);
  });

  // render sub-tabs
  renderSubNav(ws, null);

  // render dashboard in view-home, hide all other sections
  ALL_VIEWS.forEach(x=>{
    const el=document.getElementById("view-"+x);
    if(el) el.classList.toggle("hidden", x!=="home");
  });
  renderWsDashboard(ws);
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderSubNav(ws, activeTabId){
  const el=document.getElementById("subNav");
  if(!el) return;
  el.classList.toggle("finance-core-nav", ws.id==="finanzen");
  el.classList.toggle("electric-core-nav", ws.id==="elektriker");
  el.classList.toggle("learning-core-nav", ws.id==="lernen");
  el.classList.toggle("knowledge-core-nav", ws.id==="knowledge");
  const current=activeTabId || (ws.id==="finanzen"||ws.id==="elektriker"||ws.id==="lernen"||ws.id==="knowledge" ? "overview" : null);
  el.innerHTML=ws.tabs.map(tab=>`<button class="subnav-btn${current===tab.id?" active":""}" data-tab="${tab.id}" onclick="showWsTab('${ws.id}','${tab.id}')">${tab.ico} ${tab.lbl}</button>`).join("");
}

function showWsTab(wsId, tabId){
  const ws=getWs(wsId);
  const tab=ws.tabs.find(t=>t.id===tabId);
  if(!tab) return;
  if(typeof closeModal==="function") closeModal();
  if(typeof closeMenu==="function") closeMenu();
  DB.settings.workspace=wsId;
  DB.settings.activeTab=tabId;
  save();
  document.documentElement.style.setProperty("--ws-color", ws.color);
  document.body.classList.toggle("finance-space", wsId==="finanzen");
  document.body.classList.toggle("electric-space", wsId==="elektriker");
  document.body.classList.toggle("learning-space", wsId==="lernen");
  document.body.classList.toggle("knowledge-space", wsId==="knowledge");
  if(wsId==="finanzen") startFinanceParticles();
  if(wsId==="elektriker") startElectricParticles();
  const _bi=document.getElementById("wsBadgeIco"),_bn=document.getElementById("wsBadgeName");
  if(_bi)_bi.textContent=ws.ico; if(_bn)_bn.textContent=ws.name;
  document.querySelectorAll("#wsNav button[data-ws]").forEach(b=>b.classList.toggle("active",b.dataset.ws===wsId));
  renderSubNav(ws, tabId);
  if(tab.before) tab.before();
  if(tab.view==="home") renderWsDashboard(ws);
  showView(tab.view);
}

function renderWsDashboard(ws){
  const fn={privat:renderPrivatDashboard,schule:renderSchuleDashboard,arbeit:renderArbeitDashboard,elektriker:renderElektrikerDashboard,lernen:renderLernenDashboard,knowledge:renderKnowledgeDashboard,finanzen:renderFinanzenDashboard,documents:renderPreparedSpaceDashboard,wardrobe:renderPreparedSpaceDashboard,system:renderPreparedSpaceDashboard}[ws.id];
  if(fn) fn(ws);
}

function isImmersiveSpace(id){ return id==="finanzen"||id==="elektriker"||id==="lernen"||id==="knowledge"; }

function startFinanceParticles(){
  const canvas=document.getElementById("financeParticlesCanvas");
  if(!canvas || canvas.dataset.ready==="1") return;
  canvas.dataset.ready="1";
  const ctx=canvas.getContext("2d");
  let particles=[];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(window.innerWidth*dpr);
    canvas.height=Math.round(window.innerHeight*dpr);
    canvas.style.width=window.innerWidth+"px";
    canvas.style.height=window.innerHeight+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(34,Math.floor((window.innerWidth*window.innerHeight)/15000));
    particles=Array.from({length:count},()=>({
      x:Math.random()*window.innerWidth,
      y:Math.random()*window.innerHeight,
      vx:(Math.random()-.5)*.22,
      vy:(Math.random()-.5)*.22,
      r:Math.random()*1.7+.5,
      a:Math.random()*.42+.18
    }));
  }
  function tick(){
    if(document.body.classList.contains("finance-space")){
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      const scrollFade=Math.max(.35,1-Math.min(1,window.scrollY/(window.innerHeight*.65))*.45);
      for(const p of particles){
        p.x+=p.vx;p.y+=p.vy;
        if(p.x<0)p.x=window.innerWidth;if(p.x>window.innerWidth)p.x=0;
        if(p.y<0)p.y=window.innerHeight;if(p.y>window.innerHeight)p.y=0;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(236,253,245,${p.a*scrollFade})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  resize();
  window.addEventListener("resize",resize);
  requestAnimationFrame(tick);
}

function startElectricParticles(){
  const canvas=document.getElementById("electricParticlesCanvas");
  if(!canvas || canvas.dataset.ready==="1") return;
  canvas.dataset.ready="1";
  const ctx=canvas.getContext("2d");
  let nodes=[];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(window.innerWidth*dpr);
    canvas.height=Math.round(window.innerHeight*dpr);
    canvas.style.width=window.innerWidth+"px";
    canvas.style.height=window.innerHeight+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(18,Math.floor((window.innerWidth*window.innerHeight)/26000));
    nodes=Array.from({length:count},()=>({
      x:Math.random()*window.innerWidth,
      y:Math.random()*window.innerHeight,
      vx:(Math.random()-.5)*.35,
      vy:(Math.random()-.5)*.35,
      phase:Math.random()*Math.PI*2
    }));
  }
  function tick(t){
    if(document.body.classList.contains("electric-space")){
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      for(const n of nodes){
        n.x+=n.vx;n.y+=n.vy;
        if(n.x<0||n.x>window.innerWidth)n.vx*=-1;
        if(n.y<0||n.y>window.innerHeight)n.vy*=-1;
      }
      for(let i=0;i<nodes.length;i++){
        for(let j=i+1;j<nodes.length;j++){
          const a=nodes[i],b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
          if(d<150){
            ctx.strokeStyle=`rgba(250,204,21,${(1-d/150)*.32})`;
            ctx.lineWidth=1;
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
          }
        }
      }
      for(const n of nodes){
        const pulse=.55+Math.sin(t/500+n.phase)*.35;
        ctx.fillStyle=`rgba(250,204,21,${pulse})`;
        ctx.beginPath();ctx.arc(n.x,n.y,2.2,0,Math.PI*2);ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  resize();
  window.addEventListener("resize",resize);
  requestAnimationFrame(tick);
}

function renderElektrikerDashboard(){
  const el=document.getElementById("view-home");
  const solved=Number(DB.settings.electricSolved||0);
  const mistakes=Number(DB.settings.electricMistakes||0);
  const page=electricSpacePage||"overview";
  if(page!=="overview"){
    renderElectricPage(el,page,solved,mistakes);
    return;
  }
  el.innerHTML=`<section class="electric-hero">
    <div class="electric-hero-copy">
      <div class="electric-kicker">ELEKTRO LERN-LAB</div>
      <h1>Lernen, verdrahten, testen, verstehen.</h1>
      <p>Der Elektriker-Space ist jetzt nur fürs Lernen: Schemas bauen, Fehler sehen, NIV üben, Fächer trainieren und Prüfungssituationen vorbereiten.</p>
      <div class="electric-actions">
        <button onclick="showWsTab('elektriker','schemas')">Schema-Lab öffnen</button>
        <button onclick="showWsTab('elektriker','subjects')">Fächer lernen</button>
        <button onclick="showWsTab('elektriker','quiz')">Übungen starten</button>
      </div>
    </div>
    <div class="electric-3d-stage" aria-hidden="true">
      <div class="electric-panel-3d">
        <i></i><i></i><i></i><i></i>
        <span class="wire w1"></span><span class="wire w2"></span><span class="wire w3"></span>
      </div>
      <div class="electric-orbit"><b></b></div>
    </div>
  </section>
  <section class="electric-metrics">
    <div><span>Richtige Tests</span><strong>${solved}</strong></div>
    <div><span>Gefundene Fehler</span><strong>${mistakes}</strong></div>
    <div><span>Lernfächer</span><strong>${ELECTRIC_SUBJECTS.length}</strong></div>
  </section>
  <section class="electric-grid">
    ${[
      ["schemas","Schema-Lab","Bauteile setzen, Leiter verbinden und Fehler prüfen."],
      ["subjects","Fächer","Fachzeichnen, Elektro-Mathe, Installationstechnik."],
      ["niv","NIV","Sicherheit, Messungen, RCD und Inbetriebnahme."],
      ["abu","ABU","Sprache, Gesellschaft, Arbeit, Recht und Geld."],
      ["quiz","Übungen","Kleine Praxisaufgaben statt lange Texte."]
    ].map(([id,title,txt])=>`<button onclick="showWsTab('elektriker','${id}')" class="electric-card"><strong>${title}</strong><span>${txt}</span></button>`).join("")}
  </section>`;
}

function renderElectricPage(el,page,solved,mistakes){
  if(page==="subjects"){ renderElectricSubjectsPage(el); return; }
  if(page==="schemas"){ renderElectricSchemaTrainer(el); return; }
  if(page==="niv"){ renderElectricSubjectDetail(el,"niv"); return; }
  if(page==="abu"){ renderElectricSubjectDetail(el,"abu"); return; }
  if(page==="quiz"){ renderElectricQuizPage(el); return; }
  const data={
    settings:["Settings","Lernmodus, Schema-Lab und Übungsstand für deinen Elektriker-Space.","Fächer","Schema-Lab"]
  }[page]||["Elektriker","Eigener Lernbereich für Elektriker.","Fächer","Schema-Lab"];
  el.innerHTML=`<section class="electric-page">
    <div class="electric-kicker">ELEKTRIKER LERNEN</div>
    <h1>${data[0]}</h1>
    <p>${data[1]}</p>
    <div class="electric-metrics compact">
      <div><span>Richtig</span><strong>${solved}</strong></div>
      <div><span>Fehler gelernt</span><strong>${mistakes}</strong></div>
      <div><span>Status</span><strong>Lernmodus</strong></div>
    </div>
    <div class="electric-actions">
      <button onclick="showWsTab('elektriker','subjects')">${data[2]}</button>
      <button onclick="showWsTab('elektriker','schemas')">${data[3]}</button>
    </div>
    <div class="electric-work-grid">
      ${electricWorkCards(page).map(c=>`<article class="electric-work-card"><strong>${c[0]}</strong><span>${c[1]}</span></article>`).join("")}
    </div>
  </section>`;
}

function electricWorkCards(page){
  const cards={
    settings:[
      ["Schema-Lab","Freies Verdrahten mit Fehlerprüfung."],
      ["Übungsmodus","Kurze Aufgaben mit sofortigem Feedback."],
      ["NIV-Fokus","Sicherheit, Messung und Dokumentation."],
      ["Fächer","Alle Lernbereiche sauber getrennt."]
    ]
  };
  return cards[page]||cards.settings;
}

function renderElectricSubjectsPage(el){
  el.innerHTML=`<section class="electric-page">
    <div class="electric-kicker">LERNBIBLIOTHEK</div>
    <h1>Alle Themen für Montage-Elektriker.</h1>
    <p>Wähle ein Fach. Jede Seite ist kurz aufgebaut: merken, üben, prüfen.</p>
    <div class="electric-subject-grid">
      ${ELECTRIC_SUBJECTS.map(s=>`<button class="electric-subject-card" onclick="renderElectricSubjectDetail(document.getElementById('view-home'),'${s.id}')">
        <small>${s.tag}</small><strong>${s.title}</strong><span>${s.summary}</span>
      </button>`).join("")}
    </div>
  </section>`;
}

function renderElectricSubjectDetail(el,id){
  const s=ELECTRIC_SUBJECTS.find(x=>x.id===id)||ELECTRIC_SUBJECTS[0];
  const nivCards=id==="niv"?`<div class="electric-list"><h2>NIV Lernkarten</h2>${ELECTRIC_NIV_CARDS.map((c,i)=>`<button class="electric-list-row" onclick="showElectricNivCard(${i})"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join("")}</div>`:"";
  el.innerHTML=`<section class="electric-page">
    <button class="electric-back" onclick="showWsTab('elektriker','subjects')">‹ Fächer</button>
    <div class="electric-kicker">${s.tag}</div>
    <h1>${s.title}</h1>
    <p>${s.summary}</p>
    <div class="electric-work-grid">
      <button class="electric-work-card wide" onclick="showWsTab('elektriker','schemas')"><strong>Praxis</strong><span>Direkt im Schema-Lab ausprobieren.</span></button>
      <button class="electric-work-card" onclick="electricQuickTask('${s.id}')"><strong>Mini-Aufgabe</strong><span>Eine kurze Übung mit Feedback starten.</span></button>
      <button class="electric-work-card" onclick="showWsTab('elektriker','quiz')"><strong>Prüfen</strong><span>Quiz und Fehlertraining öffnen.</span></button>
    </div>
    <div class="electric-two-col">
      <div class="electric-list"><h2>Themen</h2>${s.topics.map(t=>`<button class="electric-list-row" onclick="showElectricTopic('${s.id}','${t.replace(/'/g,"")}')"><strong>${t}</strong><span>Erklärung öffnen</span></button>`).join("")}</div>
      <div class="electric-list"><h2>Üben</h2>${s.practice.map(t=>`<button class="electric-list-row" onclick="showElectricTopic('${s.id}','${t.replace(/'/g,"")}')"><strong>${t}</strong><span>Praxisaufgabe</span></button>`).join("")}</div>
    </div>
    ${nivCards}
    <div class="electric-summary"><strong>Zusammenfassung</strong><span>${s.title}: zuerst Schema/Regel verstehen, dann Material wählen, sauber montieren, sicher prüfen und kurz dokumentieren.</span></div>
  </section>`;
}

function showElectricNivCard(index){
  const c=ELECTRIC_NIV_CARDS[index]||ELECTRIC_NIV_CARDS[0];
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card electric-topic-modal">
    <h2>${esc(c[0])}</h2>
    <p>${esc(c[1])}</p>
    <div class="electric-summary"><strong>Pruefungsfrage</strong><span>Kannst du dazu sagen: Wer darf es? Unter welcher Bedingung? Wie wird die Sicherheit nachgewiesen?</span></div>
    <button class="grad" onclick="closeModal()">Gemerkt</button>
  </div></div>`;
}

function renderElectricQuizPage(el){
  const tasks=[
    ["Lichtschaltung","Baue L -> LS -> S1 -> E1 und N/PE sauber zur Lampe.","showWsTab('elektriker','schemas')"],
    ["Steckdose","Steckdose braucht L, N und PE. Prüfe, was passiert, wenn PE fehlt.","showWsTab('elektriker','schemas')"],
    ["NIV","Nenne vor jeder Inbetriebnahme: freischalten, sichern, prüfen, messen, dokumentieren.","showElectricTopic('niv','Inbetriebnahme')"],
    ["Fachzeichnen","Zeichne Quelle, Schutz, Schalter und Verbraucher in logisch lesbarer Reihenfolge.","showElectricTopic('fachzeichnen','Stromlaufplan')"],
    ["ABU","Formuliere kurz: Situation, Problem, Lösung, nächster Schritt.","showElectricTopic('abu','Dokumentation formulieren')"]
  ];
  el.innerHTML=`<section class="electric-page">
    <div class="electric-kicker">ÜBUNGEN</div>
    <h1>Kurz üben statt lange lesen.</h1>
    <p>Jede Aufgabe führt dich zu einem kleinen praktischen Schritt. Ziel: sehen, klicken, testen, verstehen.</p>
    <div class="electric-work-grid">
      ${tasks.map(t=>`<button class="electric-work-card" onclick="${t[2]}"><strong>${t[0]}</strong><span>${t[1]}</span></button>`).join("")}
    </div>
  </section>`;
}

function electricQuickTask(subjectId){
  const s=ELECTRIC_SUBJECTS.find(x=>x.id===subjectId)||ELECTRIC_SUBJECTS[0];
  const task=s.practice[0]||"Erkläre das Thema in drei Sätzen.";
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card electric-topic-modal">
    <h2>${esc(s.title)} Übung</h2>
    <p>${esc(task)}</p>
    <div class="electric-summary"><strong>So denkst du</strong><span>1. Funktion nennen. 2. Leiterweg oder Ablauf beschreiben. 3. Prüfung/Sicherheit erwähnen.</span></div>
    <button class="grad" onclick="closeModal();showWsTab('elektriker','schemas')">Im Schema-Lab üben</button>
  </div></div>`;
}

function showElectricTopic(subjectId, topic){
  const s=ELECTRIC_SUBJECTS.find(x=>x.id===subjectId)||ELECTRIC_SUBJECTS[0];
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card electric-topic-modal">
    <h2>${esc(topic)}</h2>
    <p>${esc(s.title)}: ${esc(topic)} gehört zu deinem Montage-Elektriker-Grundwissen. Lerne es immer mit drei Fragen: Was ist die Funktion? Wo wird es eingesetzt? Wie prüfe oder dokumentiere ich es?</p>
    <div class="electric-mini-schema"><span>L</span><i></i><span>Schutz</span><i></i><span>Schalter</span><i></i><span>Verbraucher</span><i></i><span>N/PE</span></div>
    <div class="electric-summary"><strong>Merksatz</strong><span>Keine Montage ohne Plan, keine Inbetriebnahme ohne Prüfung, kein Abschluss ohne Beschriftung und Dokumentation.</span></div>
    <button class="grad" onclick="closeModal()">Verstanden</button>
  </div></div>`;
}

function getElectricSchema(){ return ELECTRIC_SCHEMAS.find(s=>s.id===electricSimState.schema)||ELECTRIC_SCHEMAS[0]; }

function electricIsClosed(id){
  if(id==="L"||id==="L1"||id==="N"||id==="PE"||id==="M1"||id==="E1"||id==="X1"||id==="H1")return true;
  if(id==="LS"||id==="F1")return electricSimState.switches.LS!==false;
  if(id==="S0")return electricSimState.switches.S0!==false;
  if(id==="S1"||id==="SF"||id==="SR")return !!electricSimState.switches[id];
  if(id==="K1"||id==="KF"||id==="KR")return !!electricSimState.switches[id];
  return false;
}

function electricPowerFlags(){
  const s=getElectricSchema().id;
  const ls=electricSimState.switches.LS!==false;
  const stop=electricSimState.switches.S0!==false;
  const s1=!!electricSimState.switches.S1;
  const sf=!!electricSimState.switches.SF;
  const sr=!!electricSimState.switches.SR;
  if(s==="light")return {feed:ls,switched:ls&&s1,return:ls&&s1,earth:true};
  if(s==="socket")return {feed:ls,socket:ls,return:ls,earth:true};
  if(s==="dol"){
    const k1=ls&&stop&&(s1||electricSimState.switches.K1);
    electricSimState.switches.K1=!!k1;
    return {feed:ls,control:ls&&stop,coil:k1,motor:k1,aux:k1,return:k1};
  }
  if(s==="reverse"){
    let kf=ls&&stop&&(sf||electricSimState.switches.KF)&&!electricSimState.switches.KR;
    let kr=ls&&stop&&(sr||electricSimState.switches.KR)&&!electricSimState.switches.KF;
    if(kf&&kr)kr=false;
    electricSimState.switches.KF=!!kf;
    electricSimState.switches.KR=!!kr;
    return {feed:ls,control:ls&&stop,forward:kf,reverse:kr,motor:kf||kr,return:kf||kr};
  }
  return {};
}

function setElectricSchema(id){
  electricSimState.schema=id;
  electricSimState.running=false;
  electricSimState.switches={LS:true,S1:false,S0:true,K1:false,KF:false,KR:false,SF:false,SR:false};
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function toggleElectricPart(id){
  const schema=getElectricSchema().id;
  if(id==="LS"||id==="F1")electricSimState.switches.LS=!electricIsClosed(id);
  else if(id==="S0")electricSimState.switches.S0=!electricIsClosed(id);
  else if(id==="S1"&&schema==="dol"){electricSimState.switches.S1=true;electricSimState.switches.K1=true;}
  else if(id==="S1")electricSimState.switches.S1=!electricSimState.switches.S1;
  else if(id==="SF"){electricSimState.switches.SF=true;electricSimState.switches.SR=false;electricSimState.switches.KF=true;electricSimState.switches.KR=false;}
  else if(id==="SR"){electricSimState.switches.SR=true;electricSimState.switches.SF=false;electricSimState.switches.KR=true;electricSimState.switches.KF=false;}
  else if(id==="K1")electricSimState.switches.K1=!electricSimState.switches.K1;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricSimPlay(){
  electricSimState.running=!electricSimState.running;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricSimStop(){
  electricSimState.running=false;
  electricSimState.switches.S1=false;
  electricSimState.switches.SF=false;
  electricSimState.switches.SR=false;
  electricSimState.switches.K1=false;
  electricSimState.switches.KF=false;
  electricSimState.switches.KR=false;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricSimZoom(dir){
  electricSimState.zoom=Math.max(.75,Math.min(1.6,electricSimState.zoom+(dir*.1)));
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function toggleElectricLabMode(){
  electricLabMode=electricLabMode==="builder"?"demo":"builder";
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricTerminalKey(partId, terminal){ return partId+":"+terminal; }
function electricWireExists(a,b){ return electricSimState.customWires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a)); }

function electricAddPart(type){
  const tpl=ELECTRIC_PART_LIBRARY.find(p=>p.type===type)||ELECTRIC_PART_LIBRARY[0];
  const count=electricSimState.customParts.length;
  electricSimState.customParts.push({
    id:"P"+electricSimState.nextPart++,
    type:tpl.type,
    label:tpl.label,
    name:tpl.name,
    terminals:[...tpl.terminals],
    x:Math.min(86,tpl.x+(count%3)*7),
    y:Math.min(82,tpl.y+Math.floor(count/3)*10)
  });
  electricSimState.lastCheck=null;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricSelectTerminal(partId, terminal){
  const key=electricTerminalKey(partId,terminal);
  if(!electricSimState.selectedTerminal){ electricSimState.selectedTerminal=key; renderElectricSchemaTrainer(document.getElementById("view-home")); return; }
  if(electricSimState.selectedTerminal===key){ electricSimState.selectedTerminal=null; renderElectricSchemaTrainer(document.getElementById("view-home")); return; }
  if(!electricWireExists(electricSimState.selectedTerminal,key)) electricSimState.customWires.push({a:electricSimState.selectedTerminal,b:key});
  electricSimState.selectedTerminal=null;
  electricSimState.lastCheck=null;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricClearBuilder(){
  electricSimState.customParts=[];
  electricSimState.customWires=[];
  electricSimState.selectedTerminal=null;
  electricSimState.lastCheck=null;
  electricSimState.nextPart=1;
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function electricLoadBuilderExample(){
  electricClearBuilder();
  ["feed","breaker","switch","lamp","neutral","earth"].forEach(electricAddPart);
}

function electricGetPart(id){ return electricSimState.customParts.find(p=>p.id===id); }
function electricPartTerminalType(key){
  const [id,terminal]=key.split(":");
  const p=electricGetPart(id);
  if(!p) return "";
  if(p.type==="feed"||p.type==="feed3"||terminal==="L"||terminal==="L1"||terminal==="L2"||terminal==="L3") return "phase";
  if(p.type==="neutral"||terminal==="N") return "neutral";
  if(p.type==="earth"||terminal==="PE") return "earth";
  return p.type;
}

function electricTestCustomSchema(){
  const parts=electricSimState.customParts;
  const wires=electricSimState.customWires;
  const has=t=>parts.some(p=>p.type===t);
  const wireTypes=w=>[electricPartTerminalType(w.a),electricPartTerminalType(w.b)];
  let result={ok:true,title:"Schema läuft sauber",boom:false,msg:"Stromweg ist plausibel. L, N und PE sind getrennt und ein Verbraucher ist angeschlossen."};
  if(parts.length<4||wires.length<3) result={ok:false,boom:false,title:"Noch nicht fertig",msg:"Setze mindestens Quelle, Schutz, Schalter/Verbraucher und mehrere Leiter."};
  else if(wires.some(w=>{const t=wireTypes(w);return t.includes("phase")&&t.includes("neutral");})){
    result={ok:false,boom:true,title:"BOOM: Kurzschluss L-N",msg:"Du hast Phase und Neutralleiter direkt verbunden. Das erzeugt einen sehr hohen Kurzschlussstrom. Führe L zuerst über Schutz/Schalter zum Verbraucher und N getrennt zurück."};
  } else if(wires.some(w=>{const t=wireTypes(w);return t.includes("phase")&&t.includes("earth");})){
    result={ok:false,boom:true,title:"BOOM: Phase auf PE",msg:"Phase liegt auf dem Schutzleiter. Das ist gefährlich: Gehäuse könnten unter Spannung stehen. PE darf nur Schutzverbindung sein, nie Betriebsleiter."};
  } else if((has("socket")||has("lamp")||has("motor"))&&!wires.some(w=>wireTypes(w).includes("earth"))){
    result={ok:false,boom:false,title:"PE fehlt",msg:"Der Schutzleiter fehlt. Bei Steckdose, Lampe mit Schutzklasse I oder Motor muss PE sauber mitgeführt werden."};
  } else if(!has("breaker")){
    result={ok:false,boom:false,title:"Schutzorgan fehlt",msg:"Vor dem Verbraucher fehlt LS/FI. Setze ein Schutzorgan zwischen Einspeisung und Verbraucher."};
  } else if(has("motor")&&!has("overload")){
    result={ok:false,boom:false,title:"Motorschutz fehlt",msg:"Beim Motor gehoert ein Ueberlast-/Motorschutz in den Leistungspfad. So wird der Motor bei Ueberlast abgeschaltet."};
  }
  electricSimState.lastCheck=result;
  DB.settings.electricSolved=Number(DB.settings.electricSolved||0)+(result.ok?1:0);
  DB.settings.electricMistakes=Number(DB.settings.electricMistakes||0)+(result.ok?0:1);
  save();
  renderElectricSchemaTrainer(document.getElementById("view-home"));
}

function renderElectricSchemaTrainer(el){
  const schema=getElectricSchema();
  const flags=electricPowerFlags();
  const isLive=(kind)=>!!flags[kind]&&electricSimState.running;
  const activeMotor=!!(flags.motor&&electricSimState.running);
  el.innerHTML=`<section class="sim-page">
    <div class="sim-toolbar">
      <button class="sim-tool" onclick="showWsTab('elektriker','overview')">☰<span>MENU</span></button>
      <button class="sim-tool ${electricSimState.running?'active':''}" onclick="electricSimPlay()">${electricSimState.running?'■':'▶'}<span>${electricSimState.running?'STOP':'PLAY'}</span></button>
      <button class="sim-tool" onclick="electricSimStop()">▣<span>RESET</span></button>
      <button class="sim-tool ${electricLabMode==='builder'?'active':''}" onclick="toggleElectricLabMode()">✎<span>${electricLabMode==='builder'?'DEMO':'BAUEN'}</span></button>
      <div class="sim-title"><strong>${schema.title}</strong><small>${schema.subtitle}</small></div>
      <button class="sim-zoom" onclick="electricSimZoom(-1)">−</button>
      <button class="sim-zoom" onclick="electricSimZoom(1)">+</button>
    </div>
    ${electricLabMode==="builder"?renderElectricBuilder():`<div class="sim-layout">
      <aside class="sim-library">
        <h3>Schemas</h3>
        ${ELECTRIC_SCHEMAS.map(s=>`<button class="${s.id===schema.id?'active':''}" onclick="setElectricSchema('${s.id}')"><strong>${s.title}</strong><span>${s.subtitle}</span></button>`).join("")}
        <h3>Bauteile</h3>
        ${["LS/F1 Schutz","S0 Stop","S1 Start/Schalter","K1/KF/KR Schütz","M Motor","E1 Lampe"].map(x=>`<div class="sim-chip">${x}</div>`).join("")}
      </aside>
      <div class="sim-stage-wrap">
        <div class="sim-stage" style="--sim-zoom:${electricSimState.zoom}">
          <div class="sim-grid"></div>
          <svg class="sim-wires" viewBox="0 0 100 70" preserveAspectRatio="none">
            ${schema.wires.map(w=>`<line x1="${w[0]}" y1="${w[1]}" x2="${w[2]}" y2="${w[3]}" class="${isLive(w[4])?'live':''}" />`).join("")}
          </svg>
          ${schema.parts.map(p=>`<button class="sim-part ${p[1]} ${electricIsClosed(p[0])?'closed':''} ${isLive(p[1])||isLive(p[0])||((p[1]==='motor'||p[1]==='lamp'||p[1]==='coil')&&activeMotor)?'energized':''}" style="left:${p[3]}%;top:${p[4]}%" onclick="toggleElectricPart('${p[0]}')">
            <span>${p[2]}</span><small>${electricIsClosed(p[0])?'ON':'OFF'}</small>
          </button>`).join("")}
          <div class="sim-motor-3d ${activeMotor?'running':''}"><i></i><b>M</b><em></em></div>
        </div>
      </div>
      <aside class="sim-inspector">
        <h3>Status</h3>
        <div class="sim-state ${electricSimState.running?'ok':''}">${electricSimState.running?'Simulation läuft':'Simulation pausiert'}</div>
        <div class="sim-readout"><span>Spannung</span><strong>${electricSimState.running?'230 / 400 V':'0 V'}</strong></div>
        <div class="sim-readout"><span>Motor/Lampe</span><strong>${activeMotor||flags.switched||flags.socket?'aktiv':'aus'}</strong></div>
        <div class="sim-readout"><span>Schutz</span><strong>${electricSimState.switches.LS!==false?'geschlossen':'offen'}</strong></div>
        <p>Klicke Bauteile direkt im Plan. Leuchtende Leitungen bedeuten: dieser Teil ist unter Spannung.</p>
      </aside>
    </div>`}
  </section>`;
}

function renderElectricBuilder(){
  const parts=electricSimState.customParts;
  const wires=electricSimState.customWires;
  const check=electricSimState.lastCheck;
  const groups=[...new Set(ELECTRIC_PART_LIBRARY.map(p=>p.group))];
  const lineFor=w=>{
    const [aId,aT]=w.a.split(":"),[bId,bT]=w.b.split(":");
    const a=electricGetPart(aId),b=electricGetPart(bId);
    if(!a||!b)return "";
    const cls=check?.boom&&([electricPartTerminalType(w.a),electricPartTerminalType(w.b)].includes("phase"))?"danger":"custom";
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${cls}" />`;
  };
  return `<div class="sim-layout builder">
    <aside class="sim-library">
      <h3>Schema-Bibliothek</h3>
      ${groups.map(g=>`<div class="sim-lib-group"><strong>${g}</strong>${ELECTRIC_PART_LIBRARY.filter(p=>p.group===g).map(p=>`<button onclick="electricAddPart('${p.type}')"><strong>${p.label}</strong><span>${p.name}</span></button>`).join("")}</div>`).join("")}
      <h3>Aktionen</h3>
      <button onclick="electricTestCustomSchema()"><strong>Prüfen</strong><span>Fehler suchen und erklären</span></button>
      <button onclick="electricLoadBuilderExample()"><strong>Beispiel</strong><span>Lichtschaltung starten</span></button>
      <button onclick="electricClearBuilder()"><strong>Leeren</strong><span>Neu beginnen</span></button>
    </aside>
    <div class="sim-stage-wrap">
      <div class="sim-stage electric-builder-stage" style="--sim-zoom:${electricSimState.zoom}">
        <div class="sim-grid"></div>
        <svg class="sim-wires" viewBox="0 0 100 90" preserveAspectRatio="none">${wires.map(lineFor).join("")}</svg>
        ${parts.map(p=>`<div class="builder-part ${p.type}" style="left:${p.x}%;top:${p.y}%">
          <strong>${p.label}</strong><small>${p.name}</small>
          <div class="builder-terminals">${p.terminals.map(t=>{const key=electricTerminalKey(p.id,t);return`<button class="${electricSimState.selectedTerminal===key?'selected':''}" onclick="electricSelectTerminal('${p.id}','${t}')">${t}</button>`;}).join("")}</div>
        </div>`).join("")}
        ${check?.boom?`<div class="boom-effect">BOOM</div>`:""}
      </div>
    </div>
    <aside class="sim-inspector">
      <h3>Prüfung</h3>
      <div class="sim-state ${check?.ok?'ok':check?'bad':''}">${check?check.title:"Noch nicht geprüft"}</div>
      <p>${check?check.msg:"Klicke erst ein Anschluss-Punkt, dann einen zweiten Anschluss-Punkt. Danach erstellt BABAT RED den Leiter."}</p>
      <div class="sim-readout"><span>Bauteile</span><strong>${parts.length}</strong></div>
      <div class="sim-readout"><span>Leiter</span><strong>${wires.length}</strong></div>
      <div class="sim-readout"><span>Auswahl</span><strong>${electricSimState.selectedTerminal?electricSimState.selectedTerminal:"-"}</strong></div>
    </aside>
  </div>`;
}

function renderPreparedSpaceDashboard(ws){
  const el=document.getElementById("view-home");
  const notes={
    documents:["DOCUMENTS CORE","Dokumente, Verträge, Ausweise und Archiv bekommen hier ihre eigene App-Welt.","Files","Scan","Archive"],
    wardrobe:["WARDROBE CORE","Kleiderschrank, Outfits, Größen und Wunschliste werden als eigener Space vorbereitet.","Closet","Outfits","Wishlist"],
    system:["SYSTEM CORE","Account, Sync, Sicherheit und globale BABAT-RED Einstellungen leben hier gebündelt.","Account","Security","Settings"]
  };
  const cfg=notes[ws.id]||["SPACE CORE","Dieser Bereich ist vorbereitet.","Overview","Items","Settings"];
  el.innerHTML=`<div class="prepared-space" style="--prepared-color:${ws.color}">
    <div class="prepared-space-kicker">${cfg[0]}</div>
    <h1>${ws.name}</h1>
    <p>${cfg[1]}</p>
    <div class="prepared-space-grid">
      ${cfg.slice(2).map(x=>`<button class="ghost" onclick="${ws.id==="system"&&x==="Settings"?"showView('einstellungen')":"showWorkspace('"+ws.id+"',true)"}">${x}</button>`).join("")}
    </div>
  </div>`;
}

const KNOWLEDGE_CATEGORIES = ["Elektriker","BABAT RED","Finance","AI","Schule","Firma","Persönlich"];

function ensureKnowledgeData(){
  DB.knowledge=DB.knowledge||{notes:[],activeId:null,query:"",category:"Alle"};
  DB.knowledge.notes=DB.knowledge.notes||[];
  if(DB.knowledge.notes.length===0){
    const now=new Date().toISOString();
    DB.knowledge.notes=[
      {id:uid(),title:"Elektriker lernen",category:"Elektriker",tags:["elektriker","schema","niv"],favorite:true,body:"# Elektriker lernen\n\nZiel: Richtung Note 6 arbeiten.\n\nWichtige Bereiche:\n- [[Fachzeichnen]]\n- [[NIV Sicherheit]]\n- [[Schema Lab]]\n\nMerksatz: Erst verstehen, dann verdrahten, dann prüfen.",createdAt:now,updatedAt:now},
      {id:uid(),title:"BABAT RED Vision",category:"BABAT RED",tags:["vision","system","spaces"],favorite:true,body:"# BABAT RED Vision\n\nBABAT RED wird mein persönliches Betriebssystem.\n\nSpaces:\n- [[Finance Ideen]]\n- [[Elektriker lernen]]\n- [[KI Tools]]\n\nPrinzip: Ein Space = eine eigene Welt.",createdAt:now,updatedAt:now},
      {id:uid(),title:"Finance Ideen",category:"Finance",tags:["finance","budget","reports"],favorite:false,body:"# Finance Ideen\n\n- CSV Import sauber machen\n- Kategorien automatisch erkennen\n- Monatsreport\n- Sparziele\n\nVerknüpft mit [[BABAT RED Vision]].",createdAt:now,updatedAt:now},
      {id:uid(),title:"KI Tools",category:"AI",tags:["ai","prompts","tools"],favorite:false,body:"# KI Tools\n\nIdeen:\n- Lokaler Tutor für [[Elektriker lernen]]\n- Prompt-Bibliothek\n- Review-Assistent für BABAT RED Architektur\n\nSpäter: Ollama/Qwen anbinden, ohne API-Kosten.",createdAt:now,updatedAt:now},
      {id:uid(),title:"Fachzeichnen",category:"Elektriker",tags:["fachzeichnen","schema"],favorite:false,body:"# Fachzeichnen\n\nSchemas lesen, zeichnen und erklären.\n\nÜben:\n- Symbole erkennen\n- Leiter sauber verfolgen\n- Zusammenfassung nach jedem Schema schreiben.",createdAt:now,updatedAt:now},
      {id:uid(),title:"NIV Sicherheit",category:"Elektriker",tags:["niv","sicherheit"],favorite:false,body:"# NIV Sicherheit\n\nFokus:\n- 5 Sicherheitsregeln\n- Schutzleiter\n- RCD/FI\n- Messungen\n- Inbetriebnahme\n\nVerknüpft mit [[Elektriker lernen]].",createdAt:now,updatedAt:now}
    ];
    DB.knowledge.activeId=DB.knowledge.notes[0].id;
    save();
  }
  if(!DB.knowledge.activeId || !DB.knowledge.notes.find(n=>n.id===DB.knowledge.activeId)){
    DB.knowledge.activeId=DB.knowledge.notes[0]?.id||null;
  }
}

function knowledgeNotes(){
  ensureKnowledgeData();
  const q=(DB.knowledge.query||"").toLowerCase().trim();
  const cat=DB.knowledge.category||"Alle";
  return DB.knowledge.notes
    .filter(n=>cat==="Alle"||n.category===cat)
    .filter(n=>!q||[n.title,n.category,(n.tags||[]).join(" "),n.body].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>(b.favorite===true)-(a.favorite===true)||String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")));
}

function activeKnowledgeNote(){
  ensureKnowledgeData();
  return DB.knowledge.notes.find(n=>n.id===DB.knowledge.activeId)||DB.knowledge.notes[0]||null;
}

function knowledgeLinks(body){
  return [...String(body||"").matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>m[1].trim()).filter(Boolean);
}

function knowledgeBacklinks(title){
  const t=String(title||"").toLowerCase();
  return (DB.knowledge?.notes||[]).filter(n=>n.title.toLowerCase()!==t && knowledgeLinks(n.body).some(x=>x.toLowerCase()===t));
}

function markdownLite(text){
  let html=esc(text||"");
  html=html.replace(/^### (.*)$/gm,"<h3>$1</h3>").replace(/^## (.*)$/gm,"<h2>$1</h2>").replace(/^# (.*)$/gm,"<h1>$1</h1>");
  html=html.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
  html=html.replace(/\[\[([^\]]+)\]\]/g,(_,name)=>`<button class="knowledge-link" onclick="openKnowledgeByTitle('${esc(String(name)).replace(/'/g,"&#39;")}')">${esc(name)}</button>`);
  html=html.replace(/^- (.*)$/gm,"<div class=\"knowledge-bullet\">• $1</div>");
  return html.split(/\n{2,}/).map(block=>/^<h[123]|^<div/.test(block)?block:`<p>${block.replace(/\n/g,"<br>")}</p>`).join("");
}

function renderKnowledgeDashboard(){
  ensureKnowledgeData();
  const el=document.getElementById("view-home");
  const note=activeKnowledgeNote();
  const notes=knowledgeNotes();
  if(knowledgePage==="graph"){ renderKnowledgeGraph(el); return; }
  if(knowledgePage==="backlinks"){ renderKnowledgeBacklinksPage(el); return; }
  const links=knowledgeLinks(note?.body||"");
  const backlinks=knowledgeBacklinks(note?.title||"");
  el.innerHTML=`<section class="knowledge-shell">
    <div class="knowledge-hero">
      <div>
        <div class="knowledge-kicker">SECOND BRAIN</div>
        <h1>Knowledge Space</h1>
        <p>Obsidian-artiger Vault für Notizen, Ideen, Elektriker-Wissen, BABAT RED Architektur, Prompts, Projekte und Verknüpfungen.</p>
      </div>
      <div class="knowledge-orbit" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
    </div>
    <div class="knowledge-stats">
      <div><span>Notizen</span><strong>${DB.knowledge.notes.length}</strong></div>
      <div><span>Links</span><strong>${DB.knowledge.notes.reduce((sum,n)=>sum+knowledgeLinks(n.body).length,0)}</strong></div>
      <div><span>Favoriten</span><strong>${DB.knowledge.notes.filter(n=>n.favorite).length}</strong></div>
      <div><span>Kategorien</span><strong>${KNOWLEDGE_CATEGORIES.length}</strong></div>
    </div>
    <div class="knowledge-layout">
      <aside class="knowledge-sidebar">
        <div class="knowledge-search">
          <input value="${esc(DB.knowledge.query||"")}" placeholder="Suchen..." oninput="setKnowledgeQuery(this.value)">
          <button onclick="createKnowledgeNote()">＋</button>
        </div>
        <div class="knowledge-cats">
          ${["Alle",...KNOWLEDGE_CATEGORIES].map(c=>`<button class="${(DB.knowledge.category||"Alle")===c?'active':''}" onclick="setKnowledgeCategory('${c}')">${esc(c)}</button>`).join("")}
        </div>
        <div class="knowledge-note-list">
          ${notes.map(n=>`<button class="${n.id===note?.id?'active':''}" onclick="selectKnowledgeNote('${n.id}')">
            <strong>${n.favorite?"★ ":""}${esc(n.title)}</strong>
            <span>${esc(n.category)} · ${(n.tags||[]).map(t=>"#"+t).join(" ")}</span>
          </button>`).join("")}
        </div>
      </aside>
      <main class="knowledge-main">
        ${knowledgePage==="editor" ? knowledgeEditor(note) : knowledgeReader(note,links,backlinks)}
      </main>
    </div>
  </section>`;
}

function knowledgeReader(note,links,backlinks){
  if(!note)return `<div class="knowledge-panel"><h2>Keine Notiz</h2><button onclick="createKnowledgeNote()">Erste Notiz erstellen</button></div>`;
  return `<article class="knowledge-panel">
    <div class="knowledge-note-head">
      <div><span>${esc(note.category)}</span><h2>${esc(note.title)}</h2></div>
      <div class="knowledge-note-actions">
        <button onclick="toggleKnowledgeFavorite('${note.id}')">${note.favorite?"★":"☆"}</button>
        <button onclick="openKnowledgeEditor()">Bearbeiten</button>
        <button class="danger" onclick="deleteKnowledgeNote('${note.id}')">Löschen</button>
      </div>
    </div>
    <div class="knowledge-tags">${(note.tags||[]).map(t=>`<span>#${esc(t)}</span>`).join("")}</div>
    <div class="knowledge-preview">${markdownLite(note.body)}</div>
    <div class="knowledge-meta-grid">
      <section><h3>Links</h3>${links.length?links.map(l=>`<button onclick="openKnowledgeByTitle('${esc(l).replace(/'/g,"&#39;")}')">[[${esc(l)}]]</button>`).join(""):"<p>Keine Links.</p>"}</section>
      <section><h3>Backlinks</h3>${backlinks.length?backlinks.map(n=>`<button onclick="selectKnowledgeNote('${n.id}')">${esc(n.title)}</button>`).join(""):"<p>Noch keine Backlinks.</p>"}</section>
    </div>
  </article>`;
}

function knowledgeEditor(note){
  if(!note)return "";
  return `<article class="knowledge-panel knowledge-editor">
    <div class="knowledge-note-head">
      <div><span>Editor</span><h2>${esc(note.title)}</h2></div>
      <div class="knowledge-note-actions"><button onclick="saveKnowledgeEditor()">Speichern</button><button onclick="showKnowledgePreview()">Vorschau</button></div>
    </div>
    <label>Titel<input id="kn_title" value="${esc(note.title)}"></label>
    <label>Kategorie<select id="kn_category">${KNOWLEDGE_CATEGORIES.map(c=>`<option ${note.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select></label>
    <label>Tags<input id="kn_tags" value="${esc((note.tags||[]).join(", "))}" placeholder="elektriker, schema, idee"></label>
    <label>Markdown<textarea id="kn_body" rows="16" placeholder="Schreibe mit Markdown und [[Wiki Links]]...">${esc(note.body)}</textarea></label>
  </article>`;
}

function renderKnowledgeGraph(el){
  ensureKnowledgeData();
  const notes=DB.knowledge.notes;
  el.innerHTML=`<section class="knowledge-shell">
    <div class="knowledge-hero compact"><div><div class="knowledge-kicker">GRAPH VIEW</div><h1>Notiz-Netzwerk</h1><p>Mockup für die spätere 3D/Graph-Animation. Linien entstehen aus [[Wiki Links]].</p></div></div>
    <div class="knowledge-graph">
      ${notes.map((n,i)=>`<button class="knowledge-node ${n.favorite?'fav':''}" style="--x:${12+(i*23)%74}%;--y:${18+(i*31)%64}%" onclick="selectKnowledgeNote('${n.id}')">${esc(n.title)}</button>`).join("")}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        ${notes.map((n,i)=>knowledgeLinks(n.body).map(link=>{const j=notes.findIndex(x=>x.title.toLowerCase()===link.toLowerCase());return j>=0?`<line x1="${12+(i*23)%74}" y1="${18+(i*31)%64}" x2="${12+(j*23)%74}" y2="${18+(j*31)%64}" />`:"";}).join("")).join("")}
      </svg>
    </div>
  </section>`;
}

function renderKnowledgeBacklinksPage(el){
  const note=activeKnowledgeNote();
  const backlinks=knowledgeBacklinks(note?.title||"");
  el.innerHTML=`<section class="knowledge-shell">
    <div class="knowledge-hero compact"><div><div class="knowledge-kicker">BACKLINKS</div><h1>${esc(note?.title||"Notiz")}</h1><p>Alle Notizen, die auf diese Notiz verweisen.</p></div></div>
    <div class="knowledge-panel">
      ${backlinks.length?backlinks.map(n=>`<button class="knowledge-backlink-row" onclick="selectKnowledgeNote('${n.id}')"><strong>${esc(n.title)}</strong><span>${esc(n.category)} · ${(n.tags||[]).map(t=>"#"+t).join(" ")}</span></button>`).join(""):"<p>Keine Backlinks gefunden.</p>"}
    </div>
  </section>`;
}

function setKnowledgeQuery(q){ DB.knowledge.query=q; save(); renderKnowledgeDashboard(); }
function setKnowledgeCategory(c){ DB.knowledge.category=c; save(); renderKnowledgeDashboard(); }
function selectKnowledgeNote(id){ DB.knowledge.activeId=id; knowledgePage="overview"; save(); renderKnowledgeDashboard(); }
function openKnowledgeEditor(){ knowledgePage="editor"; renderKnowledgeDashboard(); }
function showKnowledgePreview(){ knowledgePage="overview"; renderKnowledgeDashboard(); }
function openKnowledgeByTitle(title){
  ensureKnowledgeData();
  let note=DB.knowledge.notes.find(n=>n.title.toLowerCase()===String(title).toLowerCase());
  if(!note){
    const now=new Date().toISOString();
    note={id:uid(),title:String(title),category:"Persönlich",tags:[],favorite:false,body:`# ${title}\n\nNeue verknüpfte Notiz.`,createdAt:now,updatedAt:now};
    DB.knowledge.notes.push(note);
  }
  DB.knowledge.activeId=note.id;
  knowledgePage="overview";
  save();
  renderKnowledgeDashboard();
}
function createKnowledgeNote(){
  ensureKnowledgeData();
  const now=new Date().toISOString();
  const note={id:uid(),title:"Neue Notiz",category:DB.knowledge.category==="Alle"?"Persönlich":DB.knowledge.category,tags:[],favorite:false,body:"# Neue Notiz\n\nSchreibe hier deine Idee. Verlinke mit [[BABAT RED Vision]].",createdAt:now,updatedAt:now};
  DB.knowledge.notes.unshift(note);
  DB.knowledge.activeId=note.id;
  knowledgePage="editor";
  save();
  renderKnowledgeDashboard();
}
function saveKnowledgeEditor(){
  const note=activeKnowledgeNote();
  if(!note)return;
  note.title=val("kn_title")||"Unbenannte Notiz";
  note.category=val("kn_category")||"Persönlich";
  note.tags=(val("kn_tags")||"").split(",").map(x=>x.trim().replace(/^#/,"")).filter(Boolean);
  note.body=val("kn_body")||"";
  note.updatedAt=new Date().toISOString();
  save();
  knowledgePage="overview";
  renderKnowledgeDashboard();
  showToast("Notiz gespeichert");
}
function toggleKnowledgeFavorite(id){
  const n=DB.knowledge.notes.find(x=>x.id===id);
  if(n){n.favorite=!n.favorite;n.updatedAt=new Date().toISOString();save();renderKnowledgeDashboard();}
}
function deleteKnowledgeNote(id){
  const n=DB.knowledge.notes.find(x=>x.id===id);
  if(!n||!confirm(`Notiz "${n.title}" löschen?`))return;
  DB.knowledge.notes=DB.knowledge.notes.filter(x=>x.id!==id);
  DB.knowledge.activeId=DB.knowledge.notes[0]?.id||null;
  save();
  renderKnowledgeDashboard();
}

function renderProfilePage(){
  const el=document.getElementById("view-profil");
  if(!el) return;
  const name=DB.profil?.name||"Redur";
  const user=((typeof _sbUser!=="undefined"&&_sbUser?.email)||"redur_babat").split("@")[0].replace(/[^\w.]/g,"_");
  const avatar=DB.profil?.foto?`<img src="${DB.profil.foto}" alt="">`:`<span>${DB.profil?.emoji||"🙂"}</span>`;
  const cur=getWs(DB.settings.workspace||"privat");
  const openItems=(DB.hausaufgaben||[]).filter(x=>!x.done).length+(DB.todos||[]).filter(x=>!x.done).length;
  const financeCount=(DB.finanzen?.eintraege||[]).length;
  const posts=(DB.kalender||[]).length+financeCount+(DB.baustelle||[]).length;
  el.innerHTML=`<div class="profile-page">
    <div class="profile-topbar">
      <button class="profile-icon-btn" onclick="showWorkspace(DB.settings.workspace||'privat',true)" aria-label="Zurueck">‹</button>
      <div class="profile-username">${esc(user)}</div>
      <button class="profile-icon-btn" onclick="openProfileMoreMenu()" aria-label="Einstellungen">☰</button>
    </div>
    <div class="profile-cover"></div>
    <section class="profile-head">
      <button class="profile-avatar-large" onclick="openWorkspacePicker()" title="Space wechseln">${avatar}</button>
      <div class="profile-name-row">
        <h1>${esc(name)}</h1>
        <span class="profile-lock">🔒</span>
      </div>
      <div class="profile-handle">@${esc(user)}</div>
      <div class="profile-joined">BABAT RED Space · ${esc(cur.name)}</div>
      <div class="profile-stats">
        <div><strong>${posts}</strong><span>Einträge</span></div>
        <div><strong>${WORKSPACES.length}</strong><span>Spaces</span></div>
        <div><strong>${openItems}</strong><span>Offen</span></div>
      </div>
      <div class="profile-actions">
        <button onclick="showEditProfile()">Bearbeiten</button>
        <button onclick="openWorkspacePicker()">Space wechseln</button>
        <button class="profile-small-action" onclick="openProfileMoreMenu()">⚙️</button>
      </div>
    </section>
    <section class="profile-discover">
      <div class="profile-section-title"><span>Spaces entdecken</span><button onclick="openWorkspacePicker()">Alle ansehen</button></div>
      <div class="profile-space-strip">
        ${WORKSPACES.map(ws=>`<button class="profile-space-card ${ws.id===cur.id?'active':''}" onclick="showWorkspace('${ws.id}')">
          <span class="profile-space-dot" style="background:${ws.color}"></span>
          <strong>${esc(ws.name)}</strong>
          <small>${ws.id===cur.id?"Aktiv":"Öffnen"}</small>
        </button>`).join("")}
      </div>
    </section>
    <section class="profile-tabs">
      <button class="active">▦</button><button>▷</button><button>◎</button>
    </section>
    <section class="profile-empty">
      <div class="profile-empty-art">✦</div>
      <h2>Dein BABAT RED Profil</h2>
      <p>Hier findest du dein Konto, deine Spaces und deine Einstellungen an einem Ort.</p>
    </section>
  </div>`;
}

function showEditProfile(){
  const name=DB.profil?.name||"Redur";
  const user=((typeof _sbUser!=="undefined"&&_sbUser?.email)||"redur_babat").split("@")[0].replace(/[^\w.]/g,"_");
  const avatar=DB.profil?.foto?`<img src="${DB.profil.foto}" alt="">`:`<span>${DB.profil?.emoji||"🙂"}</span>`;
  document.getElementById("modalRoot").innerHTML=`<div class="profile-edit-page">
    <div class="profile-edit-top">
      <button onclick="closeModal()" aria-label="Zurueck">‹</button>
      <strong>Profil bearbeiten</strong>
      <button onclick="saveProfileEdit()">Fertig</button>
    </div>
    <div class="profile-edit-avatar">${avatar}</div>
    <button class="profile-edit-link" onclick="showView('einstellungen');closeModal()">Bild oder Avatar bearbeiten</button>
    <div class="profile-edit-form">
      <label><span>Name</span><input id="pe_name" value="${esc(name)}"></label>
      <label><span>Benutzername</span><input id="pe_user" value="${esc(user)}"></label>
      <label><span>Pronomen</span><input id="pe_pronouns" placeholder="Pronomen" value="${esc(DB.profil?.pronomen||"")}"></label>
      <label><span>Bio</span><input id="pe_bio" placeholder="Bio" value="${esc(DB.profil?.bio||"")}"></label>
      <label><span>Links</span><input id="pe_links" placeholder="Links hinzufuegen" value="${esc(DB.profil?.links||"")}"></label>
      <button class="profile-edit-row" type="button" onclick="showToast('Banner-Funktion ist vorbereitet')"><span>Banner</span><em>Banner hinzufuegen ›</em></button>
      <button class="profile-edit-row" type="button" onclick="showToast('Raster kann spaeter sortiert werden')"><span>Raster neu anordnen</span><em>Neu ›</em></button>
      <button class="profile-edit-row" type="button" onclick="cycleProfileGender()"><span>Geschlecht</span><em id="pe_gender_label">${esc(DB.profil?.geschlecht||"Mann")} ›</em></button>
      <button class="profile-edit-blue" type="button" onclick="showToast('Professionelles Konto ist vorbereitet')">Zu professionellem Konto wechseln</button>
      <button class="profile-edit-blue" type="button" onclick="openProfileMoreMenu()">Einstellungen zu personenbezogenen Informationen</button>
    </div>
  </div>`;
}

function saveProfileEdit(){
  DB.profil=DB.profil||{};
  DB.profil.name=val("pe_name")||DB.profil.name||"Redur";
  DB.profil.pronomen=val("pe_pronouns");
  DB.profil.bio=val("pe_bio");
  DB.profil.links=val("pe_links");
  const genderLabel=document.getElementById("pe_gender_label");
  if(genderLabel) DB.profil.geschlecht=genderLabel.textContent.replace("›","").trim();
  save();
  if(typeof updateAvatar==="function")updateAvatar();
  closeModal();
  renderProfilePage();
  showToast("Profil gespeichert");
}

function cycleProfileGender(){
  const values=["Mann","Frau","Divers","Nicht angeben"];
  const label=document.getElementById("pe_gender_label");
  const current=(label?.textContent||"Mann").replace("›","").trim();
  const next=values[(values.indexOf(current)+1+values.length)%values.length]||values[0];
  if(label) label.textContent=next+" ›";
}

/* helper: toggle habit from dashboard without switching view */
function toggleGewohnheitDash(id){
  const g=(DB.gewohnheiten||[]).find(x=>x.id===id);
  if(!g) return;
  const today=iso(new Date());
  if(!g.checks) g.checks=[];
  const i=g.checks.indexOf(today);
  if(i>=0) g.checks.splice(i,1); else g.checks.push(today);
  save();
  renderLernenDashboard();
}

/* ===== PRIVAT DASHBOARD ===== */
function renderPrivatDashboard(){
  const el=document.getElementById("view-home");
  const today=iso(new Date());
  const hour=new Date().getHours();
  const greet=hour<12?"Guten Morgen":hour<17?"Guten Tag":"Guten Abend";
  const upcoming=expandEvents(today,iso(addDays(new Date(),7))).filter(e=>!e._holiday).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
  const offTodos=(DB.todos||[]).filter(t=>!t.done).length;
  const quote=zitatFuerHeute();if(typeof saveTodayQuote==="function")saveTodayQuote();

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#f59e0b,#f97316);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
    <div style="width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-size:${DB.profil.foto?"0":"24px"};overflow:hidden;flex-shrink:0;border:2px solid rgba(255,255,255,.4)">
      ${DB.profil.foto?`<img src="${DB.profil.foto}" alt="Profilfoto" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:DB.profil.emoji||"🙂"}
    </div>
    <div>
      <div style="font-size:12px;opacity:.8">${greet}</div>
      <div style="font-size:22px;font-weight:800">${esc(DB.profil.name||"Tony")}</div>
    </div>
    <div style="margin-left:auto;text-align:right">
      <div style="font-size:11px;opacity:.7">${fmtDate(today)}</div>
      <div style="font-size:13px;font-weight:600;margin-top:2px" id="home_wetter">🌡️ …</div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">
    <div onclick="showWsTab('privat','kalender')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:11px;opacity:.7;margin-bottom:4px">📅 TERMINE</div>
      <div style="font-size:28px;font-weight:800">${upcoming.length}</div>
      <div style="font-size:11px;opacity:.8">diese Woche</div>
    </div>
    <div onclick="showWsTab('privat','todos')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:11px;opacity:.7;margin-bottom:4px">✅ TO-DOS</div>
      <div style="font-size:28px;font-weight:800">${offTodos}</div>
      <div style="font-size:11px;opacity:.8">offen</div>
    </div>
  </div>
</div>
${upcoming.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📅 NÄCHSTE TERMINE</span>
    <span onclick="showWsTab('privat','kalender')" style="font-size:12px;color:#f59e0b;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${upcoming.map(e=>{const d=Math.round((new Date(e.date)-new Date(today))/86400000);const lbl=d===0?"Heute":d===1?"Morgen":`in ${d} T.`;return`<div onclick="showWsTab('privat','kalender')" style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--panel2);margin-bottom:8px;cursor:pointer">
    <div style="width:36px;height:36px;border-radius:10px;background:#f59e0b22;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">📅</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.title)}</div>
      <div style="font-size:12px;color:var(--muted)">${lbl}${e.time?" · "+e.time:""}</div>
    </div>
    <div style="width:4px;height:32px;border-radius:4px;background:#f59e0b;flex-shrink:0"></div>
  </div>`}).join("")}
</div>`:""}
${typeof geburtstagHeuteKontakte==="function"?geburtstagHeuteKontakte():""}${typeof birthdayWidget==="function"?birthdayWidget():""}
<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
    <span>📝</span>
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">SCHNELL-NOTIZ</span>
  </div>
  <textarea id="home_notiz" placeholder="Gedanken, Ideen, Erinnerungen..." style="width:100%;min-height:60px;background:var(--panel2);border:1.5px solid var(--border);border-radius:12px;outline:none;resize:none;font-size:14px;color:var(--txt);font-family:inherit;padding:10px 12px;transition:border .15s" onfocus="this.style.borderColor='#f59e0b'" onblur="this.style.borderColor='var(--border)'" oninput="DB.schnellNotiz=this.value;save()">${esc(DB.schnellNotiz||"")}</textarea>
</div>
<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:14px 16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:8px">💡 ZITAT DES TAGES</div>
  <div style="font-style:italic;font-size:14px;line-height:1.65">"${quote}"</div>
</div>`;

  // Wetter nachladen
  (async()=>{try{
    const codes={0:"☀️",1:"🌤️",2:"⛅",3:"☁️",51:"🌦️",61:"🌧️",71:"❄️",80:"🌧️",95:"⛈️"};
    const set=cw=>{const e2=document.getElementById("home_wetter");if(e2)e2.textContent=`${codes[cw.weathercode]||"🌡️"} ${Math.round(cw.temperature)}°C`;};
    if(typeof _homeWetterCache!=="undefined"&&_homeWetterCache.data&&Date.now()-_homeWetterCache.ts<600000){set(_homeWetterCache.data);return;}
    const r=await fetch("https://ipapi.co/json/");const loc=await r.json();
    const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current_weather=true`);
    const cw=(await w.json()).current_weather;
    if(typeof _homeWetterCache!=="undefined")_homeWetterCache={data:cw,ts:Date.now()};
    set(cw);
  }catch(e){console.warn("[BABAT]",e.message||e);}})();
}

/* ===== SCHULE DASHBOARD ===== */
function renderSchuleDashboard(){
  const el=document.getElementById("view-home");
  const today=iso(new Date()); const now=new Date(); now.setHours(0,0,0,0);
  const faecher=DB.faecher||[];
  const activeSem=(DB.semester||[]).find(s=>s.id==="sem_j1s2")||(DB.semester||[])[0];
  const semFaecher=activeSem?faecher.filter(f=>f.semesterId===activeSem.id):faecher;
  const withAvg=semFaecher.map(f=>({f,avg:fachSchnitt(f)})).filter(x=>x.avg>0).sort((a,b)=>b.avg-a.avg);
  const total=withAvg.length?withAvg.reduce((s,x)=>s+x.avg,0)/withAvg.length:null;
  const allHA=(DB.hausaufgaben||[]).filter(h=>!h.done).sort((a,b)=>(a.faellig||"9999").localeCompare(b.faellig||"9999"));
  const offHA=allHA.length;
  const bald=(DB.pruefungen||[]).filter(p=>{const d=p.date||p.datum;return d&&d>=today;}).sort((a,b)=>(a.date||a.datum).localeCompare(b.date||b.datum));
  const schulende=new Date("2026-07-04");
  const daysLeft=Math.max(0,Math.ceil((schulende-now)/86400000));
  // Heutiger Stundenplan (0=Mo…4=Fr, getDay: 0=So, 1=Mo…)
  const jsDay=new Date().getDay(); // 0=So,1=Mo…6=Sa
  const todayTag=jsDay>=1&&jsDay<=5?jsDay-1:-1; // 0=Mo…4=Fr, -1 = Wochenende
  const todaySlots=todayTag>=0?DB.stundenplan.filter(s=>s.tag===todayTag).sort((a,b)=>a.stunde-b.stunde):[];
  const tom=iso(addDays(new Date(),1));
  const todos=(DB.todos||[]).filter(t=>!t.done);

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#4f5bd5,#962fbf);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="font-size:13px;opacity:.8;font-weight:600;margin-bottom:4px">🎓 SCHULE</div>
  <div style="font-size:11px;opacity:.6;margin-bottom:16px">${activeSem?esc(activeSem.name):"Aktuelles Semester"}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
    <div onclick="showWsTab('schule','noten')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${total?total.toFixed(2):"–"}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Ø Note</div>
    </div>
    <div onclick="showWsTab('schule','hausaufgaben')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${offHA}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Hausaufgaben</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${daysLeft>0?daysLeft:"🎉"}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">${daysLeft>0?"Tage bis Ende":"Ferien!"}</div>
    </div>
  </div>
</div>

<!-- SCHNELL-AKTIONEN -->
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px">
  <button onclick="showWsTab('schule','hausaufgaben');setTimeout(()=>{const i=document.getElementById('ha_titel');if(i){i.focus();}},200)" style="padding:14px;border-radius:16px;background:var(--card);border:2px solid var(--border);font-size:13px;font-weight:700;cursor:pointer;color:var(--txt);display:flex;align-items:center;gap:8px;justify-content:center;box-shadow:var(--shadow)">
    <span style="font-size:20px">📝</span> Hausaufgabe
  </button>
  <button onclick="showWsTab('schule','noten')" style="padding:14px;border-radius:16px;background:var(--card);border:2px solid var(--border);font-size:13px;font-weight:700;cursor:pointer;color:var(--txt);display:flex;align-items:center;gap:8px;justify-content:center;box-shadow:var(--shadow)">
    <span style="font-size:20px">🏆</span> Note eintragen
  </button>
  <button onclick="showWsTab('schule','stundenplan')" style="padding:14px;border-radius:16px;background:var(--card);border:2px solid var(--border);font-size:13px;font-weight:700;cursor:pointer;color:var(--txt);display:flex;align-items:center;gap:8px;justify-content:center;box-shadow:var(--shadow)">
    <span style="font-size:20px">🗓️</span> Stundenplan
  </button>
  <button onclick="showWsTab('schule','pruefungen')" style="padding:14px;border-radius:16px;background:var(--card);border:2px solid var(--border);font-size:13px;font-weight:700;cursor:pointer;color:var(--txt);display:flex;align-items:center;gap:8px;justify-content:center;box-shadow:var(--shadow)">
    <span style="font-size:20px">✏️</span> Prüfung eintragen
  </button>
</div>

<!-- HEUTE IM UNTERRICHT -->
<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📅 HEUTE IM UNTERRICHT</span>
    <span onclick="showWsTab('schule','stundenplan')" style="font-size:12px;color:#4f5bd5;font-weight:600;cursor:pointer">Bearbeiten →</span>
  </div>
  ${todayTag<0?`<div style="text-align:center;padding:12px 0;color:var(--muted);font-size:14px">🎉 Wochenende — kein Unterricht</div>`:
    todaySlots.length?`<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">
      ${todaySlots.map(s=>`<div style="flex-shrink:0;background:${s.color||'#4f5bd5'}22;border:2px solid ${s.color||'#4f5bd5'}44;border-radius:14px;padding:10px 14px;min-width:90px;text-align:center">
        <div style="font-size:11px;color:var(--muted);font-weight:600;margin-bottom:4px">${s.stunde+1}. Stunde</div>
        <div style="font-weight:800;font-size:14px;color:${s.color||'#4f5bd5'}">${esc(s.name)}</div>
        ${s.raum?`<div style="font-size:10px;color:var(--muted);margin-top:3px">📍 ${esc(s.raum)}</div>`:""}
      </div>`).join("")}
    </div>`:
    `<div style="text-align:center;padding:12px 0;color:var(--muted);font-size:13px">Noch kein Stundenplan eingetragen.<br><span onclick="showWsTab('schule','stundenplan')" style="color:#4f5bd5;font-weight:600;cursor:pointer">Stundenplan anlegen →</span></div>`
  }
</div>

<!-- HAUSAUFGABEN -->
<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📚 HAUSAUFGABEN${offHA>0?" ("+offHA+" offen)":""}</span>
    <span onclick="showWsTab('schule','hausaufgaben')" style="font-size:12px;color:#4f5bd5;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${allHA.length?allHA.slice(0,5).map(h=>{
    const f=DB.faecher.find(f=>f.id===h.fachId);
    const due=h.faellig;
    const overdue=due&&due<today;
    const dueLabel=!due?"":due===today?`<span style="color:#ef4444;font-weight:700">⚠️ Heute!</span>`:due===tom?`<span style="color:#f59e0b;font-weight:700">Morgen</span>`:overdue?`<span style="color:#ef4444;font-weight:700">Überfällig!</span>`:`<span style="color:var(--muted)">${fmtDate(due)}</span>`;
    return`<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:${overdue?"rgba(239,68,68,.08)":"var(--panel2)"};margin-bottom:7px;border:1px solid ${overdue?"rgba(239,68,68,.25)":"transparent"}">
      <div onclick="toggleHA('${h.id}');renderWsDashboard(getWs('schule'))" style="width:22px;height:22px;border-radius:7px;border:2.5px solid ${overdue?"#ef4444":"#4f5bd5"};flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:.15s"></div>
      <div style="flex:1;min-width:0;cursor:pointer" onclick="showWsTab('schule','hausaufgaben')">
        <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.titel)}</div>
        <div style="font-size:11px;margin-top:2px">${f?`<span style="color:${f.color||'#4f5bd5'};font-weight:600">${esc(f.name)}</span>`:""}${due?" · "+dueLabel:""}</div>
      </div>
    </div>`;
  }).join(""):`<div style="text-align:center;padding:12px 0;color:var(--muted);font-size:13px">✅ Keine offenen Hausaufgaben!<br><span onclick="showWsTab('schule','hausaufgaben')" style="color:#4f5bd5;font-weight:600;cursor:pointer">Hausaufgabe hinzufügen →</span></div>`}
  ${allHA.length>5?`<div onclick="showWsTab('schule','hausaufgaben')" style="text-align:center;padding:8px;font-size:12px;color:#4f5bd5;font-weight:600;cursor:pointer">+ ${allHA.length-5} weitere anzeigen →</div>`:""}
</div>

<!-- NÄCHSTE PRÜFUNGEN -->
<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">✏️ NÄCHSTE PRÜFUNGEN</span>
    <span onclick="showWsTab('schule','pruefungen')" style="font-size:12px;color:#4f5bd5;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${bald.length?bald.slice(0,4).map(p=>{const d=p.date||p.datum;const diff=Math.ceil((new Date(d)-new Date(today))/86400000);return`<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px">
    <div style="width:38px;height:38px;border-radius:12px;background:#4f5bd522;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">✏️</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.fach||p.titel||"Prüfung")}</div>
      <div style="font-size:12px;color:var(--muted)">${fmtDate(d)}</div>
    </div>
    <span style="font-size:12px;font-weight:800;color:${diff<=3?"#ef4444":diff<=7?"#f59e0b":"#4f5bd5"};white-space:nowrap;flex-shrink:0">${diff===0?"Heute!":diff===1?"Morgen":"in "+diff+" T."}</span>
  </div>`;}).join(""):`<div style="text-align:center;padding:12px 0;color:var(--muted);font-size:13px">Keine bevorstehenden Prüfungen<br><span onclick="showWsTab('schule','pruefungen')" style="color:#4f5bd5;font-weight:600;cursor:pointer">Prüfung eintragen →</span></div>`}
</div>

<!-- NOTEN ÜBERSICHT -->
${withAvg.length?`<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📊 NOTEN ÜBERSICHT</span>
    <span style="font-size:14px;font-weight:800;color:${gradeColor(total)}">${total?("Ø "+total.toFixed(2)):""}</span>
  </div>
  ${withAvg.map(({f,avg})=>`<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;cursor:pointer" onclick="openFach='${f.id}';showWsTab('schule','noten')">
    <div style="width:8px;height:28px;border-radius:99px;background:${f.color||gradeColor(avg)};flex-shrink:0"></div>
    <div style="flex:1;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
    <div style="width:80px;height:6px;background:var(--border);border-radius:99px;overflow:hidden;flex-shrink:0">
      <div style="height:100%;width:${Math.round(avg/6*100)}%;background:${gradeColor(avg)};border-radius:99px"></div>
    </div>
    <div style="font-size:15px;font-weight:800;color:${gradeColor(avg)};width:34px;text-align:right;flex-shrink:0">${avg.toFixed(1)}</div>
  </div>`).join("")}
</div>`:
`<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">📊 NOTEN ÜBERSICHT</div>
  <div style="text-align:center;padding:12px 0;color:var(--muted);font-size:13px">Noch keine Noten eingetragen<br><span onclick="showWsTab('schule','noten')" style="color:#4f5bd5;font-weight:600;cursor:pointer">Fach & Noten hinzufügen →</span></div>
</div>`}

<!-- TO-DOS -->
${todos.length?`<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">✅ TO-DOS (${todos.length} offen)</span>
    <span onclick="showWsTab('schule','hausaufgaben');schuleMode='todos';renderSchule()" style="font-size:12px;color:#4f5bd5;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${todos.slice(0,3).map(t=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:12px;background:var(--panel2);margin-bottom:7px">
    <div onclick="(()=>{const todo=(DB.todos||[]).find(x=>x.id==='${t.id}');if(todo){todo.done=true;save();renderWsDashboard(getWs('schule'));}})()" style="width:22px;height:22px;border-radius:7px;border:2.5px solid #4f5bd5;flex-shrink:0;cursor:pointer"></div>
    <div style="font-size:13px;font-weight:600;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.text)}</div>
  </div>`).join("")}
</div>`:""}

<!-- NOTENTREND -->
${withAvg.length>=2?`<div style="background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">📈 NOTENTREND</div>
  ${typeof renderNoteTrendSVG==="function"?renderNoteTrendSVG(withAvg.flatMap(({f})=>(DB.noten||[]).filter(n=>n.fachId===f.id).slice(-8))):""}
</div>`:""}

<!-- KI ASSISTENT -->
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
  <button onclick="showAIAssistant('Schule Dashboard')" style="padding:14px;border-radius:16px;background:linear-gradient(135deg,#4f5bd5,#962fbf);color:#fff;font-size:13px;font-weight:700;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px">
    <span>🤖</span> KI-Assistent
  </button>
  <button onclick="showAILernplan()" style="padding:14px;border-radius:16px;background:var(--panel);color:var(--txt);font-size:13px;font-weight:700;border:2px solid var(--border);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px">
    <span>📅</span> Lernplan
  </button>
</div>`;
}

/* ===== ARBEIT DASHBOARD ===== */
function renderArbeitDashboard(){
  const el=document.getElementById("view-home");
  const now=new Date();
  const wDay=now.getDay()||7; // 1=Mo, 7=So
  const wStart=iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()-wDay+1));
  const wEnd=iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()-wDay+7));
  const mStart=iso(new Date(now.getFullYear(),now.getMonth(),1));
  const mEnd=iso(new Date(now.getFullYear(),now.getMonth()+1,0));
  const thisWeek=(DB.baustelle||[]).filter(e=>e.date>=wStart&&e.date<=wEnd);
  const thisMonth=(DB.baustelle||[]).filter(e=>e.date>=mStart&&e.date<=mEnd);
  const weekH=thisWeek.reduce((s,e)=>s+entryHours(e),0);
  const monthH=thisMonth.reduce((s,e)=>s+entryHours(e),0);
  const lohn=parseFloat(DB.settings.lohn)||0;
  const sollTag=DB.settings.sollProTag||8;
  const sollWoche=DB.settings.sollProWoche||40;
  const pct=Math.min(100,Math.round(weekH/sollWoche*100));

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#d62976,#962fbf);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="font-size:13px;opacity:.8;font-weight:600;margin-bottom:16px">🏗️ ARBEIT & BAUSTELLE</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px">
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${weekH.toFixed(1)}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Std Woche</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${monthH.toFixed(1)}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Std Monat</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${lohn>0?(monthH*lohn).toFixed(0)+"":"–"}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">${lohn>0?"CHF Monat":"Lohn ?"}</div>
    </div>
  </div>
  <div style="background:rgba(255,255,255,.15);border-radius:12px;padding:10px 12px">
    <div style="display:flex;justify-content:space-between;font-size:11px;opacity:.85;margin-bottom:5px">
      <span>Wochenziel: ${weekH.toFixed(1)} / ${sollWoche}h</span><span>${pct}%</span>
    </div>
    <div style="height:6px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden">
      <div style="height:100%;width:${pct}%;background:rgba(255,255,255,.9);border-radius:99px;transition:width .8s"></div>
    </div>
  </div>
</div>
<div style="display:flex;gap:10px;margin-bottom:16px">
  <button onclick="showWsTab('arbeit','stunden')" style="flex:1;padding:14px;border-radius:16px;background:#d62976;color:#fff;font-size:14px;font-weight:700;border:none;cursor:pointer">⏱️ Arbeitstag eintragen</button>
</div>
${thisWeek.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:12px">📅 DIESE WOCHE</div>
  ${thisWeek.slice().reverse().slice(0,5).map(e=>`<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px">
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:13px">${fmtDate(e.date)} <span style="font-size:11px;color:var(--muted)">${siteName(e.siteId)||""}</span></div>
      ${e.desc?`<div style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.desc.slice(0,40))}</div>`:""}
    </div>
    <span style="font-size:15px;font-weight:800;color:#d62976;white-space:nowrap">${entryHours(e).toFixed(1)}h</span>
  </div>`).join("")}
</div>`:`<div class="card" style="text-align:center;color:var(--muted);padding:28px 16px">
  <div style="font-size:40px;margin-bottom:8px">🏗️</div>
  <div style="margin-bottom:12px">Diese Woche noch keine Einträge.</div>
  <button onclick="showWsTab('arbeit','stunden')" style="background:#d62976;color:#fff;border:none;padding:11px 22px;border-radius:12px;font-weight:700;cursor:pointer;font-size:14px">Eintrag hinzufügen</button>
</div>`}`;
}

/* ===== LERNEN DASHBOARD ===== */
function renderLernenDashboard(){
  const el=document.getElementById("view-home");
  const today=iso(new Date());
  const gwh=DB.gewohnheiten||[];
  const doneG=gwh.filter(g=>(g.checks||[]).includes(today)).length;
  const fc=DB.flashcards||[];
  const buecher=(DB.buecher||[]).filter(b=>b.status==="lese");
  // language stats
  const spDe=DB.sprachen?.de;
  const spStreak=spDe?.streak||0;
  const spNiv=spDe?.niveau||"–";
  const spPct=spDe?Math.round(["A1","A2","B1","B2","C1","C2"].reduce((s,n)=>s+(spDe.niveauFortschritt?.[n]||0),0)/600*100):0;

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#22c55e,#059669);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="font-size:13px;opacity:.8;font-weight:600;margin-bottom:16px">📚 LERNEN & ENTWICKLUNG</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
    <div onclick="showWsTab('lernen','sprachen')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:24px;font-weight:800">🇩🇪 ${spNiv}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Deutsch</div>
    </div>
    <div onclick="showWsTab('lernen','gewohnheiten')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${doneG}/${gwh.length||0}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Habits heute</div>
    </div>
    <div onclick="showWsTab('lernen','flashcards')" style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;cursor:pointer;backdrop-filter:blur(10px)">
      <div style="font-size:28px;font-weight:800">${fc.length}</div>
      <div style="font-size:11px;opacity:.8;margin-top:4px">Lernkarten</div>
    </div>
  </div>
</div>

<!-- Deutsch Widget -->
<div onclick="showWsTab('lernen','sprachen')" class="card" style="padding:16px;margin-bottom:16px;cursor:pointer;border:2px solid rgba(34,197,94,.3)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🌍 SPRACHEN LERNEN</span>
    <span style="font-size:12px;color:#22c55e;font-weight:600">Öffnen →</span>
  </div>
  <div style="display:flex;align-items:center;gap:14px">
    <div style="font-size:36px">🇩🇪</div>
    <div style="flex:1">
      <div style="font-weight:800;font-size:15px">Deutsch · ${spNiv} → ${spDe?.ziel||"C2"}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:2px">🔥 ${spStreak} Tage · ${spPct}% gesamt</div>
      <div style="height:4px;background:var(--border);border-radius:99px;margin-top:6px;overflow:hidden"><div style="height:100%;width:${spPct}%;background:#22c55e;border-radius:99px;transition:width .5s"></div></div>
    </div>
  </div>
  ${spDe?`<div style="display:flex;gap:8px;margin-top:12px">
    <button onclick="event.stopPropagation();showWsTab('lernen','sprachen')" style="flex:1;padding:10px;border-radius:10px;background:#22c55e;color:#fff;border:none;font-size:13px;font-weight:700;cursor:pointer">▶ Weiterlernen</button>
  </div>`:`<div style="text-align:center;margin-top:10px;font-size:13px;color:var(--muted)">Tippe um Deutsch zu starten 🚀</div>`}
</div>

${gwh.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🏅 GEWOHNHEITEN HEUTE</span>
    <span onclick="showWsTab('lernen','gewohnheiten')" style="font-size:12px;color:#22c55e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${gwh.map(g=>{const done=(g.checks||[]).includes(today);return`<div style="display:flex;gap:10px;align-items:center;padding:9px 11px;border-radius:12px;background:${done?"rgba(34,197,94,.1)":"var(--panel2)"};margin-bottom:7px;border:1px solid ${done?"rgba(34,197,94,.3)":"transparent"}">
    <div onclick="toggleGewohnheitDash('${g.id}')" style="width:22px;height:22px;border-radius:6px;border:2.5px solid ${done?"#22c55e":"var(--border)"};flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${done?"#22c55e":"transparent"}">
      ${done?`<span style="color:#fff;font-size:14px;line-height:1">✓</span>`:""}
    </div>
    <div style="flex:1;font-weight:600;font-size:13px;${done?"text-decoration:line-through;opacity:.6":""}">${esc(g.name)}</div>
    <span style="font-size:11px;color:var(--muted)">${g.ico||"🏅"} ${(g.checks||[]).length}×</span>
  </div>`}).join("")}
</div>`:`<div class="card" style="text-align:center;color:var(--muted);padding:28px 16px">
  <div style="font-size:40px;margin-bottom:8px">🏅</div>
  <div style="margin-bottom:12px">Noch keine Gewohnheiten erstellt.</div>
  <button onclick="showWsTab('lernen','gewohnheiten')" style="background:#22c55e;color:#fff;border:none;padding:11px 22px;border-radius:12px;font-weight:700;cursor:pointer;font-size:14px">Gewohnheit erstellen</button>
</div>`}
${buecher.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📖 AM LESEN</span>
    <span onclick="showWsTab('lernen','buecher')" style="font-size:12px;color:#22c55e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${buecher.slice(0,3).map(b=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:12px;background:var(--panel2);margin-bottom:7px">
    <div style="font-size:26px">${b.cover||"📖"}</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.title||"")}</div>
      <div style="font-size:11px;color:var(--muted)">${esc(b.author||"")}</div>
    </div>
  </div>`).join("")}
</div>`:""}

<!-- XP LEVEL BAR -->
${typeof renderXPBar==="function"?renderXPBar():""}

<!-- STREAK HEATMAP -->
<div id="lernenHeatmap" class="card" style="padding:14px 16px;margin-bottom:16px"></div>`;
  // Render heatmap after DOM update
  setTimeout(()=>{
    const hel=document.getElementById("lernenHeatmap");
    if(hel&&typeof renderHeatmap==="function"){
      const gwDates=gwh.flatMap(g=>g.checks||[]);
      renderHeatmap([...new Set(gwDates)],hel);
    }
  },50);
}

function learningModules(){
  return [
    ["Elektrotechnik","Spannung, Strom, Widerstand, Leistung und Messwerte sicher verstehen.","Ohm, P=U*I, kWh"],
    ["Installationen","Von Auftrag bis Abnahme: planen, montieren, pruefen, dokumentieren.","UP/AP, Rohre, Klemmen"],
    ["Schaltungen","Licht, Steckdose, Relais, Schuetz und Motor als klare Logik bauen.","Quelle -> Schutz -> Last"],
    ["Normen","NIV, NIN-Grundidee, Sicherheitsnachweis und Schweizer Praxis.","Pruefen statt raten"],
    ["Sicherheit","5 Sicherheitsregeln, RCD/FI, Schutzleiter, Messreihenfolge.","Null Risiko"],
    ["Werkzeuge","Multimeter, Duspol, Abisolieren, Beschriften und saubere Montage.","Praxis-Fokus"],
    ["Fehleranalyse","Symptome lesen, Ursache eingrenzen, sauber begruenden.","Messen, Denken, Fixen"]
  ];
}

function learningStats(){
  const faecher=DB.faecher||[];
  const avgs=faecher.map(f=>({f,avg:typeof fachSchnitt==="function"?fachSchnitt(f):0})).filter(x=>x.avg);
  const avg=avgs.length?avgs.reduce((s,x)=>s+x.avg,0)/avgs.length:0;
  const openHA=(DB.hausaufgaben||[]).filter(h=>!h.done).length;
  const openTodos=(DB.todos||[]).filter(t=>!t.done).length;
  const cards=(DB.flashcards||[]).length;
  const streak=DB.sprachen?.de?.streak||0;
  const xp=Math.round((avg||4.2)*190 + cards*8 + streak*18 + faecher.length*25);
  return {
    avg,avgs,openTasks:openHA+openTodos,cards,streak,
    level:Math.max(1,Math.floor(xp/450)+1),
    xp,subjects:faecher.length,
    goalGap:avg?Math.max(0,6-avg):0
  };
}

function learningMetric(label,value,sub){
  return `<div class="learning-metric"><span>${label}</span><strong>${value}</strong><small>${sub||""}</small></div>`;
}

function learningCircuitMock(){
  return `<div class="learning-orbit-stage" aria-hidden="true">
    <div class="learning-ring"></div>
    <div class="learning-board">
      <i></i><i></i><i></i><i></i>
      <b class="lb-line l1"></b><b class="lb-line l2"></b><b class="lb-line l3"></b><b class="lb-line l4"></b>
      <span class="learning-node n1">L1</span><span class="learning-node n2">N</span><span class="learning-node n3">PE</span>
    </div>
  </div>`;
}

function renderLearningOverview(el,stats){
  const avg=stats.avg?stats.avg.toFixed(2):"--";
  const gap=stats.goalGap?`noch ${stats.goalGap.toFixed(2)} bis 6.0`:"Zielkurs";
  el.innerHTML=`<section class="learning-hero">
    <div class="learning-hero-copy">
      <div class="learning-kicker">LEARNING CORE · ELEKTRIKER EFZ</div>
      <h1>Richtung Note 6.</h1>
      <p>Ein eigener Lern-Space fuer Schule, Elektriker-Faecher, Pruefungen und spaeter lokale KI. Fokus: verstehen, ueben, auswerten, besser werden.</p>
      <div class="learning-actions">
        <button onclick="showWsTab('lernen','electrician')">Elektriker Module</button>
        <button onclick="showWsTab('lernen','exam')">Pruefungsmodus</button>
        <button onclick="showWorkspace('elektriker')">Schema-Lab oeffnen</button>
      </div>
    </div>
    ${learningCircuitMock()}
  </section>
  <section class="learning-metrics">
    ${learningMetric("XP",stats.xp,`Level ${stats.level}`)}
    ${learningMetric("Streak",stats.streak+" Tage","Deutsch / Lernen")}
    ${learningMetric("Noten-Ø",avg,gap)}
    ${learningMetric("Offen",stats.openTasks,"Aufgaben und Todos")}
  </section>
  <section class="learning-two-col">
    <div class="learning-panel">
      <div class="learning-panel-head"><span>Heute</span><strong>Kontrollraum</strong></div>
      <div class="learning-goal"><b>1</b><span>Eine Aufgabe abschliessen</span></div>
      <div class="learning-goal"><b>2</b><span>15 Minuten Fachzeichnen oder NIV</span></div>
      <div class="learning-goal"><b>3</b><span>3 Karteikarten wiederholen</span></div>
    </div>
    <div class="learning-panel">
      <div class="learning-panel-head"><span>Aktuelle Faecher</span><strong>${stats.subjects||"Noch keine"} aktiv</strong></div>
      ${(stats.avgs.length?stats.avgs.slice(0,4).map(x=>`<div class="learning-subject-row"><span>${esc(x.f.name)}</span><b style="color:${typeof gradeColor==="function"?gradeColor(x.avg):"#7dd3fc"}">${x.avg.toFixed(2)}</b></div>`).join(""):`<div class="learning-muted">Lege in Schule Faecher und Noten an, dann rechnet BABAT RED hier dein Zielsystem.</div>`)}
    </div>
  </section>
  <section class="learning-grid">
    ${learningModules().map(m=>`<button class="learning-card" onclick="showWsTab('lernen','electrician')"><span>${m[0]}</span><p>${m[1]}</p><em>${m[2]}</em></button>`).join("")}
  </section>`;
}

function renderLearningElectrician(el){
  const modules=learningModules();
  el.innerHTML=`<section class="learning-page">
    <div class="learning-kicker">ELEKTRIKER MODUL</div>
    <h2>Alles fuer Montage-Elektriker, aber sauber getrennt vom Arbeitsbereich.</h2>
    <p>Hier geht es nur um Lernen: Faecher, Schaltungen, Normen, Sicherheit, Werkzeuge und Fehleranalyse. Arbeitszeiten und Baustellen bleiben im Arbeit-Space.</p>
    <div class="learning-grid learning-grid-wide">
      ${modules.map((m,i)=>`<article class="learning-card learning-card-static"><span>${m[0]}</span><p>${m[1]}</p><em>${m[2]}</em><div class="learning-progress"><i style="width:${28+i*8}%"></i></div></article>`).join("")}
    </div>
    <div class="learning-two-col">
      <div class="learning-panel learning-schema-tile" onclick="showWorkspace('elektriker')">
        <div class="learning-panel-head"><span>Schema Lab</span><strong>Interaktiv</strong></div>
        <div class="learning-mini-schema"><i></i><i></i><i></i><b></b></div>
        <p>Zum echten Elektriker-Space wechseln: Schema selber bauen, testen und Fehler sichtbar machen.</p>
      </div>
      <div class="learning-panel">
        <div class="learning-panel-head"><span>Lernplan</span><strong>Note 6 Routine</strong></div>
        <div class="learning-goal"><b>Mo</b><span>Fachzeichnen + Schema lesen</span></div>
        <div class="learning-goal"><b>Mi</b><span>NIV/Sicherheit + Messung</span></div>
        <div class="learning-goal"><b>Fr</b><span>Pruefungsmodus + Fehleranalyse</span></div>
      </div>
    </div>
  </section>`;
}

function renderLearningExam(el){
  el.innerHTML=`<section class="learning-page">
    <div class="learning-kicker">PRUEFUNGSMODUS MOCKUP</div>
    <h2>Kurze Tests, Punkte und Schwachstellen.</h2>
    <p>Erste sichtbare Version ohne externe KI: Multiple Choice, offene Frage und Auswertung. Spaeter koennen echte Fragen aus deinen Faecher-Daten kommen.</p>
    <div class="learning-exam">
      <div class="learning-panel-head"><span>Frage 1 / 3</span><strong id="learningExamScore">0 Punkte</strong></div>
      <h3>Welche Reihenfolge passt fuer sicheres Arbeiten?</h3>
      <button class="learning-exam-option" onclick="learningAnswer(this,0)">Messen, einschalten, abdecken, markieren</button>
      <button class="learning-exam-option" onclick="learningAnswer(this,1)">Freischalten, sichern, Spannungsfreiheit pruefen</button>
      <button class="learning-exam-option" onclick="learningAnswer(this,0)">Direkt anschliessen und danach testen</button>
      <label class="learning-open-answer">Offene Frage
        <textarea placeholder="Erklaere kurz, warum PE nie als aktiver Leiter verwendet werden darf."></textarea>
      </label>
    </div>
  </section>`;
}

function renderLearningTutor(el){
  el.innerHTML=`<section class="learning-page">
    <div class="learning-kicker">AI TUTOR MOCKUP</div>
    <h2>Platzhalter fuer lokale KI/Ollama/Qwen.</h2>
    <p>Keine API-Kosten. Das Feld simuliert nur, wie der spaetere Tutor Elektrotechnik erklaeren kann.</p>
    <div class="learning-tutor-box">
      <textarea id="learningTutorInput" placeholder="Beispiel: Erklaere mir RCD/FI so, dass ich es in der Pruefung sagen kann."></textarea>
      <button onclick="learningTutorMock()">Antwort vorbereiten</button>
      <div id="learningTutorAnswer" class="learning-tutor-answer">Der Tutor wartet auf deine Frage.</div>
    </div>
  </section>`;
}

function renderLearningGrades(el,stats){
  el.innerHTML=`<section class="learning-page">
    <div class="learning-kicker">NOTEN-ZIELSYSTEM</div>
    <h2>Zielnote 6 pro Fach.</h2>
    <p>Die App zeigt dir, wo du stehst und was als naechstes Sinn macht.</p>
    <div class="learning-grid">
      ${(stats.avgs.length?stats.avgs.map(x=>`<article class="learning-grade-card">
        <span>${esc(x.f.name)}</span>
        <strong>${x.avg.toFixed(2)}</strong>
        <p>${x.avg>=5.5?"Sehr nah an 6.0. Jetzt Pruefungsfehler reduzieren.":`Verbesserung: +${Math.max(0,6-x.avg).toFixed(2)}. Fokus auf Uebungen und Zusammenfassungen.`}</p>
      </article>`).join(""):`<article class="learning-grade-card"><span>Keine Faecher</span><strong>--</strong><p>Fuege im Schule-Space Faecher und Noten ein.</p></article>`)}
    </div>
  </section>`;
}

function renderLearningPage(el,page,stats){
  if(page==="electrician") return renderLearningElectrician(el);
  if(page==="exam") return renderLearningExam(el);
  if(page==="tutor") return renderLearningTutor(el);
  if(page==="grades") return renderLearningGrades(el,stats);
  return renderLearningOverview(el,stats);
}

function learningAnswer(btn,ok){
  btn.parentElement.querySelectorAll(".learning-exam-option").forEach(b=>b.disabled=true);
  btn.classList.add(ok?"correct":"wrong");
  const score=document.getElementById("learningExamScore");
  if(score) score.textContent=ok?"1 Punkt":"0 Punkte";
  if(typeof showToast==="function") showToast(ok?"Richtig. Sauber begruendet weiterlernen.":"Fast. Sicherheitsreihenfolge nochmals pruefen.");
}

function learningTutorMock(){
  const q=val("learningTutorInput")||"Erklaere mir RCD/FI kurz.";
  const out=document.getElementById("learningTutorAnswer");
  if(!out) return;
  out.innerHTML=`<strong>Mock-Antwort</strong><span>Zu deiner Frage: "${esc(q)}" wuerde der lokale Tutor spaeter Schritt fuer Schritt antworten. Fuer jetzt: Erklaere immer Funktion, Einsatzort, Pruefung und typische Fehler. Bei RCD/FI: Er vergleicht hin- und rueckfliessenden Strom und schaltet bei Differenz ab.</span>`;
}

function renderLernenDashboard(){
  const el=document.getElementById("view-home");
  if(!el) return;
  renderLearningPage(el,learningSpacePage||"overview",learningStats());
}

/* ===== FINANZEN DASHBOARD ===== */
function renderFinanzenDashboard(){
  const el=document.getElementById("view-home");
  const now=new Date();
  const mStart=iso(new Date(now.getFullYear(),now.getMonth(),1));
  const mEnd=iso(new Date(now.getFullYear(),now.getMonth()+1,0));
  const alle=(DB.finanzen?.eintraege||[]);
  const monat=alle.filter(e=>e.date>=mStart&&e.date<=mEnd);
  const einnahmen=monat.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const ausgaben=monat.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const bilanz=einnahmen-ausgaben;
  const budget=DB.finanzen?.budget||0;
  const sparZiele=DB.finanzenExtra?.sparZiele||[];
  const recent=alle.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);

  el.innerHTML=`
<div class="finance-hero">
  <div class="finance-core-label">FINANCE CORE</div>
  <div class="finance-core-month">${now.toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</div>
  <div style="text-align:center;margin-bottom:16px">
    <div class="finance-core-caption">BILANZ DIESEN MONAT</div>
    <div class="finance-core-balance">${bilanz>=0?"+":""}${bilanz.toFixed(2)} CHF</div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">
    <div class="finance-hero-tile">
      <div style="font-size:11px;opacity:.75;margin-bottom:4px">EINNAHMEN</div>
      <div style="font-size:20px;font-weight:800">+${einnahmen.toFixed(2)}</div>
    </div>
    <div class="finance-hero-tile">
      <div style="font-size:11px;opacity:.75;margin-bottom:4px">AUSGABEN</div>
      <div style="font-size:20px;font-weight:800">-${ausgaben.toFixed(2)}</div>
    </div>
  </div>
</div>
${budget>0?`<div style="background:var(--glass);backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;margin-bottom:8px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">💳 MONATSBUDGET</span>
    <span style="font-size:13px;font-weight:700;color:${ausgaben>budget?"#ef4444":"#22c55e"}">${ausgaben.toFixed(2)} / ${budget} CHF</span>
  </div>
  <div style="height:8px;background:var(--border);border-radius:99px;overflow:hidden">
    <div style="height:100%;width:${Math.min(100,Math.round(ausgaben/budget*100))}%;background:${ausgaben>budget?"#ef4444":"#22c55e"};border-radius:99px;transition:width .5s"></div>
  </div>
</div>`:""}
${sparZiele.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🎯 SPARZIELE</span>
    <span onclick="showWsTab('finanzen','transactions')" style="font-size:12px;color:#0f766e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${sparZiele.slice(0,3).map(z=>{const pct=z.ziel>0?Math.min(100,Math.round(z.gespart/z.ziel*100)):0;return`<div style="margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span style="font-weight:600">${esc(z.name)}</span><span style="color:var(--muted)">${z.gespart||0} / ${z.ziel} CHF</span></div>
    <div style="height:6px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#0f766e;border-radius:99px"></div></div>
  </div>`}).join("")}
</div>`:""}
<div style="display:flex;gap:10px;margin-bottom:16px">
  <button onclick="showWsTab('finanzen','transactions')" style="flex:1;padding:14px;border-radius:16px;background:#0f766e;color:#fff;font-size:14px;font-weight:700;border:none;cursor:pointer">+ Transaction</button>
</div>
${recent.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🕐 LETZTE EINTRÄGE</span>
    <span onclick="showWsTab('finanzen','transactions')" style="font-size:12px;color:#0f766e;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${recent.map(e=>`<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px">
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.note||e.kat||"Eintrag")}</div>
      <div style="font-size:12px;color:var(--muted)">${fmtDate(e.date)}${e.kat?" · "+esc(e.kat):""}</div>
    </div>
    <span style="font-size:15px;font-weight:800;color:${e.typ==="ein"?"#22c55e":"#ef4444"};white-space:nowrap">${e.typ==="ein"?"+":"-"}${e.betrag.toFixed(2)}</span>
  </div>`).join("")}
</div>`:""}`;
}

Object.assign(window,{
  WORKSPACES,
  getWs,
  profileDockClick,
  profileDockDoubleClick,
  showProfilePage,
  openProfileMoreMenu,
  showProfileMoreDetail,
  openWorkspacePicker,
  showWorkspace,
  renderSubNav,
  showWsTab,
  renderWsDashboard,
  renderLernenDashboard,
  learningAnswer,
  learningTutorMock,
  renderElektrikerDashboard,
  renderKnowledgeDashboard,
  setKnowledgeQuery,
  setKnowledgeCategory,
  selectKnowledgeNote,
  openKnowledgeEditor,
  showKnowledgePreview,
  openKnowledgeByTitle,
  createKnowledgeNote,
  saveKnowledgeEditor,
  toggleKnowledgeFavorite,
  deleteKnowledgeNote,
  renderElectricPage,
  renderElectricSubjectsPage,
  renderElectricSubjectDetail,
  renderElectricQuizPage,
  renderElectricSchemaTrainer,
  renderElectricBuilder,
  setElectricSchema,
  toggleElectricPart,
  electricSimPlay,
  electricSimStop,
  electricSimZoom,
  toggleElectricLabMode,
  electricAddPart,
  electricSelectTerminal,
  electricClearBuilder,
  electricLoadBuilderExample,
  electricTestCustomSchema,
  electricQuickTask,
  showElectricTopic,
  showElectricNivCard,
  renderProfilePage,
  showEditProfile,
  cycleProfileGender,
  saveProfileEdit
});
