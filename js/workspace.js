/* ===== WORKSPACE SYSTEM ===== */

const WORKSPACES = [
  {
    id: "privat", name: "Privat", ico: "🏠", color: "#f59e0b",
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
      {id:"stunden",     lbl:"Stunden",      ico:"⏱️", view:"baustelle"},
      {id:"statistik",   lbl:"Statistik",    ico:"📊", view:"statistik"},
    ]
  },
  {
    id: "lernen", name: "Lernen", ico: "📚", color: "#22c55e",
    tabs: [
      {id:"sprachen",    lbl:"Sprachen",     ico:"🌍", view:"sprachen",    before:()=>{renderSprachen();}},
      {id:"gewohnheiten",lbl:"Gewohnheiten", ico:"🏅", view:"gewohnheiten"},
      {id:"flashcards",  lbl:"Lernkarten",  ico:"🃏", view:"flashcards"},
      {id:"buecher",     lbl:"Bücher",       ico:"📖", view:"buecher"},
      {id:"gesundheit",  lbl:"Gesundheit",  ico:"💪", view:"gesundheit"},
      {id:"rezepte",     lbl:"Rezepte",      ico:"🍳", view:"rezepte"},
    ]
  },
  {
    id: "finanzen", name: "Finanzen", ico: "💰", color: "#962fbf",
    tabs: [
      {id:"finanzen",    lbl:"Übersicht",    ico:"📊", view:"finanzen"},
      {id:"einkaufsliste",lbl:"Einkauf",    ico:"🛒", view:"einkaufsliste"},
    ]
  },
  {
    id: "elektriker", name: "Elektriker", ico: "⚡", color: "#dc2626",
    tabs: [
      {id:"el_dashboard",  lbl:"Dashboard",    ico:"🏠", view:"elektriker", before:()=>{_elView="dashboard";}},
      {id:"el_theorie",    lbl:"Theorie",      ico:"📚", view:"elektriker", before:()=>{_elView="theorie";}},
      {id:"el_berechnung", lbl:"Rechner",      ico:"🧮", view:"elektriker", before:()=>{_elView="berechnungen";}},
      {id:"el_simulator",  lbl:"Simulator",    ico:"🔌", view:"elektriker", before:()=>{_elView="simulator";}},
      {id:"el_pruefungen", lbl:"Prüfungen",    ico:"📝", view:"elektriker", before:()=>{_elView="pruefungen";}},
    ]
  },
];

function getWs(id){ return WORKSPACES.find(w=>w.id===id)||WORKSPACES[0]; }

function openWorkspacePicker(){
  const cur=DB.settings.workspace||"privat";
  document.getElementById("menuRoot").innerHTML=`<div class="overlay" onclick="if(event.target===this)closeMenu()"><div class="sheet">
    <div style="font-size:11px;font-weight:700;color:var(--muted);letter-spacing:.06em;margin-bottom:12px">BEREICH WECHSELN</div>
    ${WORKSPACES.map(ws=>`<div onclick="closeMenu();showWorkspace('${ws.id}')" class="menu-item" style="${ws.id===cur?'background:var(--panel2);border-radius:12px;':''}">
      <span class="ico">${ws.ico}</span>
      <span style="flex:1">${ws.name}</span>
      ${ws.id===cur?'<span style="color:var(--accent);font-size:13px;font-weight:700">✓</span>':''}
    </div>`).join("")}
    <div style="margin:14px 0;border-top:1px solid var(--border)"></div>
    <div class="menu-item" onclick="closeMenu();showView('einstellungen')"><span class="ico">⚙️</span>Einstellungen</div>
    <div class="menu-item" style="color:var(--danger)" onclick="closeMenu();lock()"><span class="ico">🔒</span>Abmelden</div>
  </div></div>`;
}

function showWorkspace(wsId, skipSave){
  const ws = getWs(wsId);
  if(!skipSave){ DB.settings.workspace=wsId; DB.settings.activeTab=null; save(); }

  // workspace accent color
  document.documentElement.style.setProperty("--ws-color", ws.color);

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
  el.innerHTML=ws.tabs.map(tab=>`<button class="subnav-btn${activeTabId===tab.id?" active":""}" data-tab="${tab.id}" onclick="showWsTab('${ws.id}','${tab.id}')">${tab.ico} ${tab.lbl}</button>`).join("");
}

function showWsTab(wsId, tabId){
  const ws=getWs(wsId);
  const tab=ws.tabs.find(t=>t.id===tabId);
  if(!tab) return;
  DB.settings.workspace=wsId;
  DB.settings.activeTab=tabId;
  save();
  document.documentElement.style.setProperty("--ws-color", ws.color);
  const _bi=document.getElementById("wsBadgeIco"),_bn=document.getElementById("wsBadgeName");
  if(_bi)_bi.textContent=ws.ico; if(_bn)_bn.textContent=ws.name;
  document.querySelectorAll("#wsNav button[data-ws]").forEach(b=>b.classList.toggle("active",b.dataset.ws===wsId));
  renderSubNav(ws, tabId);
  if(tab.before) tab.before();
  showView(tab.view);
}

function renderWsDashboard(ws){
  const fn={privat:renderPrivatDashboard,schule:renderSchuleDashboard,arbeit:renderArbeitDashboard,lernen:renderLernenDashboard,finanzen:renderFinanzenDashboard,elektriker:()=>{_elView="dashboard";showView("elektriker");}}[ws.id];
  if(fn) fn();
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
<div style="background:linear-gradient(135deg,#962fbf,#4f5bd5);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="font-size:13px;opacity:.8;font-weight:600;margin-bottom:4px">💰 FINANZEN</div>
  <div style="font-size:11px;opacity:.6;margin-bottom:14px">${now.toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</div>
  <div style="text-align:center;margin-bottom:16px">
    <div style="font-size:11px;opacity:.75;letter-spacing:.06em;margin-bottom:4px">BILANZ DIESEN MONAT</div>
    <div style="font-size:36px;font-weight:800">${bilanz>=0?"+":""}${bilanz.toFixed(2)} CHF</div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:11px;opacity:.75;margin-bottom:4px">⬆️ EINNAHMEN</div>
      <div style="font-size:20px;font-weight:800">+${einnahmen.toFixed(2)}</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:12px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:11px;opacity:.75;margin-bottom:4px">⬇️ AUSGABEN</div>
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
    <span onclick="showWsTab('finanzen','finanzen')" style="font-size:12px;color:#962fbf;font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${sparZiele.slice(0,3).map(z=>{const pct=z.ziel>0?Math.min(100,Math.round(z.gespart/z.ziel*100)):0;return`<div style="margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span style="font-weight:600">${esc(z.name)}</span><span style="color:var(--muted)">${z.gespart||0} / ${z.ziel} CHF</span></div>
    <div style="height:6px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#962fbf;border-radius:99px"></div></div>
  </div>`}).join("")}
</div>`:""}
<div style="display:flex;gap:10px;margin-bottom:16px">
  <button onclick="showWsTab('finanzen','finanzen')" style="flex:1;padding:14px;border-radius:16px;background:#962fbf;color:#fff;font-size:14px;font-weight:700;border:none;cursor:pointer">➕ Eintrag hinzufügen</button>
</div>
${recent.length?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🕐 LETZTE EINTRÄGE</span>
    <span onclick="showWsTab('finanzen','finanzen')" style="font-size:12px;color:#962fbf;font-weight:600;cursor:pointer">Alle →</span>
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
