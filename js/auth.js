/* ===================== THEME / DARK MODE ===================== */
function applyTheme(){if(typeof updateDarkBtn==="function")updateDarkBtn();
  const t=DB.theme||{};const r=document.documentElement.style;
  ["grad1","grad2","grad3","grad4","accent"].forEach(k=>{if(t[k])r.setProperty("--"+k,t[k]);});
  if(t.mode==="dunkel")document.documentElement.setAttribute("data-mode","dunkel");
  else if(t.mode==="hell")document.documentElement.setAttribute("data-mode","hell");
  else document.documentElement.removeAttribute("data-mode");
}
function toggleDark(){const m=DB.theme.mode;DB.theme.mode=m==="hell"?"dunkel":m==="dunkel"?"auto":"hell";applyTheme();save();if(!document.getElementById("view-einstellungen").classList.contains("hidden"))renderEinstellungen();}

/* ===================== LOGIN ===================== */
/* ===== SUPABASE SETUP ===== */
const SB_URL="https://tatsxfojqleyhstuqawv.supabase.co";
const SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhdHN4Zm9qcWxleWhzdHVxYXd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMTYyODAsImV4cCI6MjA5NzU5MjI4MH0.OFD2chJUlR-nh8dD2ipsy60hzWQu1PQp2osdSBFQ-CI";
let sb=null;
try{
  if(typeof supabase!=="undefined")sb=supabase.createClient(SB_URL,SB_KEY);
  else throw new Error("Supabase nicht geladen");
}catch(e){
  console.warn("Supabase Init Fehler:",e.message);
  // Fallback: App läuft ohne Cloud-Sync
}
let _sbUser=null;
let _gateMode="login"; // "login" | "register"

function gateLang(l){
  DB.settings.lang=l; save(); applyLang(); renderGateLangBtns();
  // Update login screen text
  const isReg=_gateMode==="register";
  document.getElementById("gateTitle").textContent=isReg?t("registrieren"):t("willkommen");
  document.getElementById("gateHint").textContent=l==="ku"?(isReg?"Hesabê xwe çêke":"Têkeve bo domandina xwe"):l==="en"?(isReg?"Create your account":"Sign in to continue"):(isReg?"Erstelle dein kostenloses Konto":"Melde dich an um fortzufahren");
  document.getElementById("gateBtn").textContent=isReg?t("registrieren"):t("anmelden");
  document.getElementById("gateToggleBtn").textContent=isReg?(l==="ku"?"Hesabê te heye? Têkeve":l==="en"?"Already have an account? Sign In":"Schon ein Konto? Anmelden"):t("kein_konto");
  // Email/Password labels
  const labels=document.querySelectorAll("#gate label");
  if(labels[0])labels[0].textContent=t("email");
  if(labels[1])labels[1].textContent=t("passwort_eingabe");
  // Highlight active lang button
  Object.keys(LANGS).forEach(x=>{const btn=document.getElementById("gate_lang_"+x);if(btn)btn.className=x===l?"grad small":"ghost small";btn&&(btn.style.cssText="font-size:12px;padding:5px 10px");});
}
function toggleGateMode(){
  _gateMode=_gateMode==="login"?"register":"login";
  const isReg=_gateMode==="register";
  document.getElementById("gateTitle").textContent=isReg?"Konto erstellen":"Willkommen zurück";
  document.getElementById("gateHint").textContent=isReg?"Erstelle dein kostenloses Konto":"Melde dich an um fortzufahren";
  document.getElementById("sbPassConfirmField").classList.toggle("hidden",!isReg);
  document.getElementById("sbNameField").classList.toggle("hidden",!isReg);
  document.getElementById("gateBtn").textContent=isReg?"Registrieren":"Anmelden";
  document.getElementById("gateToggleBtn").textContent=isReg?"Schon ein Konto? Anmelden":"Noch kein Konto? Registrieren";
  document.getElementById("gateErr").textContent="";
}

async function gateSubmit(){
  const err=document.getElementById("gateErr");
  const btn=document.getElementById("gateBtn");
  const email=(document.getElementById("sbEmail")?.value||"").trim();
  const pass=document.getElementById("sbPass")?.value||"";
  const resetBtn=()=>{btn.textContent=_gateMode==="login"?"Anmelden":"Registrieren";btn.disabled=false;};
  err.style.color="var(--danger)"; err.textContent="";
  btn.textContent="⏳ Bitte warten…"; btn.disabled=true;
  if(!email||!pass){err.textContent=errMsg("email_required");resetBtn();return;}
  try{
    if(_gateMode==="register"){
      const pass2=document.getElementById("sbPassConfirm")?.value||"";
      const name=(document.getElementById("sbName")?.value||"").trim()||"Ich";
      if(pass.length<6){err.textContent=errMsg("pw_short");resetBtn();return;}
      if(pass!==pass2){err.textContent=errMsg("pw_mismatch");resetBtn();return;}
      const{data,error}=await sb.auth.signUp({email,password:pass,options:{data:{name}}});
      if(error){err.textContent="❌ "+error.message;resetBtn();return;}
      if(data.user&&!data.session){
        err.style.color="var(--accent2)";
        err.textContent=errMsg("confirm_sent");
        resetBtn();return;
      }
      DB.profil.name=name; _sbUser=data.user;
      await sbSaveData(); unlock();
    } else {
      if(!sb){
        // Kein Supabase — direkt einloggen (Offline-Modus)
        err.style.color="var(--warn)";
        err.textContent="⚠️ Keine Verbindung zu Supabase. Starte im Offline-Modus...";
        setTimeout(()=>{unlock();},1500);
        return;
      }
      const{data,error}=await sb.auth.signInWithPassword({email,password:pass});
      if(error){
        const msg=error.message;
        if(msg.includes("Invalid login")||msg.includes("invalid_credentials"))
          err.textContent=errMsg("wrong_pw");
        else if(msg.includes("Email not confirmed"))
          err.textContent=errMsg("not_confirmed");
        else if(msg.includes("rate limit"))
          err.textContent=errMsg("rate_limit");
        else
          err.textContent="❌ "+msg;
        resetBtn();return;
      }
      _sbUser=data.user; await sbLoadData(); unlock();
    }
  }catch(e){
    err.textContent="❌ Verbindungsfehler: "+e.message;
    resetBtn();
  }
}

async function sbLoadData(){
  if(!_sbUser||!sb)return;
  await sbLoadDataWithRetry();
}

let _sbSaveTimer=null;
async function sbSaveData(){
  if(!_sbUser)return;
  try{
    await sb.from("user_data").upsert({user_id:_sbUser.id,data:DB,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  }catch(e){}
}

/* ===== OFFLINE ERKENNUNG ===== */
let _isOnline=navigator.onLine;
window.addEventListener("online",()=>{_isOnline=true;showBackupToast("✅ Wieder online!");if(_sbUser)sbSaveData();});
window.addEventListener("offline",()=>{_isOnline=false;showBackupToast("📴 Offline — Daten lokal gespeichert.");});
function hideSplash(){const s=document.getElementById("splash");if(s){s.style.opacity="0";setTimeout(()=>s.style.display="none",500);}}

function renderGateLangBtns(){
  const el=document.getElementById("gateLangBtns");
  if(!el)return;
  const cur=DB.settings.lang||"de";
  el.innerHTML=Object.entries(LANGS).map(([code,label])=>`<button class="${code===cur?"grad":"ghost"} small" id="gate_lang_${code}" onclick="gateLang('${code}')" style="font-size:10px;padding:5px 4px;text-align:center;min-height:36px;border-radius:10px">${label.split(" ")[0]}<br><span style="font-weight:800;font-size:11px">${code.toUpperCase()}</span></button>`).join("");
}

function initGate(){
  load(); applyTheme();
  renderGateLangBtns();
  if(DB.settings.fontSize)setFontSize(DB.settings.fontSize);
  splashProgress(20,"Daten werden geladen…");
  if(!sb||!_isOnline){
    splashProgress(100,"Fertig!");
    hideSplash();
    if(!_isOnline){const e=document.getElementById("gateErr");if(e){e.style.color="var(--warn)";e.textContent="📴 Kein Internet — trotzdem nutzbar!";}}
    return;
  }
  // Timeout nach 3 Sekunden (schnellerer Start)
  splashProgress(40,"Verbindung prüfen…");
  const timeout=setTimeout(()=>{splashProgress(100,"");hideSplash();},3000);
  sb.auth.getSession().then(({data:{session}})=>{
    clearTimeout(timeout);
    if(session){
      _sbUser=session.user;
      if(sessionStorage.getItem("babat_softlocked")==="1"&&DB.settings.loginMode==="pin"&&DB.pinHash){
        splashProgress(100,"");hideSplash();
        _pinUnlockNeedsFullUnlock=true;
        document.getElementById("pinLockScreen").classList.remove("hidden");
        setTimeout(()=>document.getElementById("pinLock_input")?.focus(),50);
        return;
      }
      splashProgress(70,"Konto geladen…");
      splashProgress(100,"Fertig!");
      unlock();
      sbLoadData().then(()=>renderAll()).catch(()=>{});
    } else {
      splashProgress(100,"");hideSplash();
    }
  }).catch(()=>{clearTimeout(timeout);splashProgress(100,"");hideSplash();});
}

function unlock(){
  document.getElementById("gate").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  const _splash=document.getElementById("splash");
  if(_splash){ _splash.style.opacity="0"; setTimeout(()=>{const s2=document.getElementById("splash");if(s2)s2.style.display="none";},300); }
  if(_sbUser&&DB.profil.name==="Ich"&&_sbUser.user_metadata?.name) DB.profil.name=_sbUser.user_metadata.name;
  updateAvatar();
  // Abmelden-Button zeigen
  const logoutBtn=document.getElementById("logoutBtn");
  if(logoutBtn)logoutBtn.style.display=_sbUser?"inline-flex":"none";
  // Tooltip mit E-Mail
  if(_sbUser){
    const brand=document.querySelector(".brand");if(brand)brand.title=_sbUser.email||"";
    document.getElementById("avatarBtn").title=_sbUser.email||"";
  }
  applyLang();
  unlockSync();
  seedInitialData();
  renderAll(); renderFAB(); checkBackupReminder(); startAutoLock(); scheduleHANotifications();
  if(typeof checkBirthdays==="function")try{checkBirthdays();}catch(e){}
  showWorkspace(DB.settings.workspace||"privat", true); showOnboarding();
  setTimeout(checkPendingListToken,800);
  setTimeout(checkVersionAndBackup,1500);
  // Zitat zuerst, dann Tour wenn Zitat geschlossen
  if(!DB.settings.zitatHeuteGesehen){showTagesZitat();DB.settings.zitatHeuteGesehen=iso(new Date());save();}
  else if(!DB.settings.tourDone){setTimeout(showOnboardingTour,500);}
}

function lock(){
  closeMenu();
  _vaultKey=null;
  sessionStorage.removeItem("babat_softlocked");
  if(sb)sb.auth.signOut();
  _sbUser=null;
  const logoutBtn=document.getElementById("logoutBtn");
  if(logoutBtn)logoutBtn.style.display="none";
  document.getElementById("pinLockScreen").classList.add("hidden");
  document.getElementById("gate").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
  document.getElementById("sbEmail").value="";
  document.getElementById("sbPass").value="";
  document.getElementById("gateErr").textContent="";
}

/* ===== PIN-SCHNELLSPERRE (Auto-Lock) ===== */
let _pinUnlockNeedsFullUnlock=false;
function softLock(){
  if(DB.settings.loginMode==="pin"&&DB.pinHash){
    closeMenu();
    sessionStorage.setItem("babat_softlocked","1");
    document.getElementById("app").classList.add("hidden");
    document.getElementById("pinLockScreen").classList.remove("hidden");
    const inp=document.getElementById("pinLock_input"); inp.value=""; document.getElementById("pinLockErr").textContent="";
    setTimeout(()=>inp.focus(),50);
  } else {
    lock();
  }
}
async function submitPinUnlock(){
  const p=document.getElementById("pinLock_input").value;
  const err=document.getElementById("pinLockErr");
  if(!p||p.length!==4||!/^\d{4}$/.test(p)){err.textContent="❌ Bitte 4 Ziffern eingeben.";return;}
  const h=await hash(p);
  if(h!==DB.pinHash){err.textContent="❌ Falsche PIN.";document.getElementById("pinLock_input").value="";document.getElementById("pinLock_input").focus();return;}
  sessionStorage.removeItem("babat_softlocked");
  document.getElementById("pinLockScreen").classList.add("hidden");
  if(_pinUnlockNeedsFullUnlock){
    _pinUnlockNeedsFullUnlock=false;
    unlock();
    sbLoadData().then(()=>renderAll()).catch(()=>{});
  } else {
    document.getElementById("app").classList.remove("hidden");
    startAutoLock();
  }
}

function confirmLogout(){
  const lang=DB.settings.lang||"de";
  const msg=lang==="ku"?"Hûn dixwazin derkeve?":lang==="en"?"Do you want to sign out?":"Möchtest du dich wirklich abmelden?";
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:340px;text-align:center">
    <div style="font-size:48px;margin-bottom:12px">🚪</div>
    <h2 style="margin-bottom:8px">${lang==="ku"?"Derkeve":lang==="en"?"Sign Out":"Abmelden"}</h2>
    <p class="muted" style="margin-bottom:20px;font-size:14px">${msg}</p>
    <div style="display:flex;gap:10px">
      <button class="ghost" style="flex:1;padding:12px" onclick="closeModal()">${lang==="ku"?"Na":lang==="en"?"Cancel":"Abbrechen"}</button>
      <button class="danger" style="flex:1;padding:12px;font-size:15px" onclick="closeModal();lock()">🚪 ${lang==="ku"?"Derkeve":lang==="en"?"Sign Out":"Abmelden"}</button>
    </div>
  </div></div>`;
}

async function forgotPasswordSB(){
  const email=(document.getElementById("sbEmail")?.value||"").trim();
  if(!email){document.getElementById("gateErr").textContent="❌ Bitte zuerst E-Mail eingeben.";return;}
  if(!sb){document.getElementById("gateErr").style.color="var(--warn)";document.getElementById("gateErr").textContent="⚠️ Keine Verbindung zu Supabase — Passwort-Reset offline nicht möglich.";return;}
  const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  if(error)document.getElementById("gateErr").textContent="❌ "+error.message;
  else{document.getElementById("gateErr").style.color="var(--accent2)";document.getElementById("gateErr").textContent="✅ Reset-Link an "+email+" gesendet!";}
}

function forgotPassword(){forgotPasswordSB();}

/* ===================== AUTO-SPERRE ===================== */
let _lockTimer=null;
let _autoLockReset=null;
function startAutoLock(){
  clearTimeout(_lockTimer);
  if(_autoLockReset){ ["click","keydown","touchstart"].forEach(e=>document.removeEventListener(e,_autoLockReset)); _autoLockReset=null; }
  const min=parseInt(DB.settings.autoLockMin)||0; if(!min)return;
  _autoLockReset=()=>{ clearTimeout(_lockTimer); _lockTimer=setTimeout(()=>{ softLock(); }, min*60000); };
  ["click","keydown","touchstart"].forEach(e=>document.addEventListener(e,_autoLockReset,{passive:true})); _autoLockReset(); }

/* ===================== FAB SCHNELL-EINTRAG ===================== */
function renderFAB(){ let fab=document.getElementById("fab"); if(!fab){fab=document.createElement("div");fab.id="fab";document.body.appendChild(fab);}
  fab.innerHTML=`<div id="fab_btn" onclick="toggleFAB()" style="position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;cursor:pointer;box-shadow:0 4px 20px rgba(214,41,118,.5);z-index:80;transition:transform .2s" class="grad">＋</div>
  <div id="fab_menu" style="position:fixed;bottom:90px;right:24px;display:none;flex-direction:column;gap:8px;z-index:80;align-items:flex-end">
    <div onclick="toggleFAB();eventModal()" class="fab-item">📅 Kalender-Eintrag</div>
    <div onclick="toggleFAB();showView('schule');schuleMode='hausaufgaben';renderSchule();setTimeout(()=>document.getElementById('ha_titel')?.focus(),100)" class="fab-item">📝 Hausaufgabe</div>
    <div onclick="toggleFAB();showView('baustelle');setTimeout(()=>document.getElementById('b_date')?.focus(),100)" class="fab-item">🏗️ Arbeitstag</div>
    <div onclick="toggleFAB();quickTodo()" class="fab-item">✅ To-Do</div>
  </div>`; }
function toggleFAB(){ const m=document.getElementById("fab_menu"); const b=document.getElementById("fab_btn"); if(!m)return; const open=m.style.display==="flex"; m.style.display=open?"none":"flex"; b.style.transform=open?"":"rotate(45deg)"; }
// inject FAB CSS
document.head.insertAdjacentHTML("beforeend",`<style>.fab-item{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.12);white-space:nowrap;transition:.15s} .fab-item:hover{background:var(--panel2)}</style>`);
function checkBackupReminder(){ const lb=DB.settings.lastBackup; if(!lb){ const days=Math.floor((Date.now()-new Date(DB.settings.firstStart||Date.now()).getTime())/86400000); if(!DB.settings.firstStart){DB.settings.firstStart=new Date().toISOString();save();} if(days>=3) showBackupToast("Du hast noch nie ein Backup erstellt!"); return; } const days=Math.floor((Date.now()-new Date(lb).getTime())/86400000); if(days>=7) showBackupToast(`Letztes Backup vor ${days} Tagen.`); }
function showBackupToast(msg){ const d=document.createElement("div"); d.style.cssText="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--txt);color:var(--bg);padding:12px 18px;border-radius:13px;font-size:13px;font-weight:600;z-index:999;display:flex;gap:12px;align-items:center;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:fadeUp .4s both";const isErr=msg.includes("❌")||msg.includes("⚠️");const sichern=isErr?"":`<button onclick="exportData();this.closest('div').remove()" style="background:var(--accent2);color:#fff;border:none;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:600">Sichern</button>`;d.innerHTML=`${isErr?"":"💾 "}${msg} ${sichern}<button onclick="this.closest('div').remove()" style="background:transparent;color:inherit;border:none;cursor:pointer;font-size:16px">✕</button>`; document.body.appendChild(d); setTimeout(()=>d.remove(),10000); }
async function unlockSync(){ const s=DB.settings.sync; if(!s||!s.auto||!s.url||!s.key||!s.id)return;
  const leer=!DB.kalender.length&&!DB.faecher.length&&!DB.baustelle.length&&!DB.hausaufgaben.length;
  if(!leer)return; /* aktives Gerät nicht automatisch überschreiben — dort manuell ⬇️ nutzen */
  try{ const r=await fetch(`${s.url}/rest/v1/organizer?id=eq.${encodeURIComponent(s.id)}&select=data`,{headers:{apikey:s.key,Authorization:"Bearer "+s.key}});
    if(!r.ok)return; const rows=await r.json(); if(!rows.length)return;
    const lp=DB.pwHash, ls=DB.settings.sync; DB=deepMerge(DB,rows[0].data); DB.pwHash=lp||DB.pwHash; DB.settings.sync=ls;
    save(); openFach=null; applyTheme(); document.getElementById("avatarBtn").textContent=DB.profil.emoji||"🙂"; renderAll(); }catch(e){} }
/* ===================== NAVIGATION ===================== */
const ALL_VIEWS=["home","kalender","schule","baustelle","statistik","notfall","passwort","tagebuch","finanzen","gewohnheiten","rezepte","einstellungen","einkaufsliste","flashcards","gesundheit","buecher","ziele","kontakte","auto","erinnerungen","sprachen","elektriker"];
function showView(v){
  window._curView=v;
  ALL_VIEWS.forEach(x=>document.getElementById("view-"+x).classList.toggle("hidden",x!==v));
  const renders={home:()=>{if(typeof renderWsDashboard==="function")renderWsDashboard(getWs(DB.settings.workspace||"privat"));},einstellungen:renderEinstellungen,statistik:renderStatistik,notfall:renderNotfall,passwort:renderPasswort,tagebuch:renderTagebuch,finanzen:renderFinanzen,gewohnheiten:renderGewohnheiten,rezepte:renderRezepte,einkaufsliste:renderEinkaufsliste,flashcards:renderFlashcards,gesundheit:renderGesundheit,buecher:renderBuecher,ziele:renderZiele,kontakte:renderKontakte,auto:renderAuto,erinnerungen:renderErinnerungen,sprachen:renderSprachen,elektriker:renderElektriker};
  trackAktion(v);
  updateNavBadges();
  applyViewColor(v);
  trackNutzung(v);
  if(renders[v])renders[v]();
  window.scrollTo({top:0,behavior:"smooth"});
}
function safeRender(fn,name){ try{fn();}catch(e){console.error("Render-Fehler in "+name+":",e);} }
function renderAll(){ safeRender(renderKalender,"Kalender"); safeRender(renderSchule,"Schule"); safeRender(renderBaustelle,"Baustelle"); }
function openMenu(){
  document.getElementById("menuRoot").innerHTML=`<div class="overlay" onclick="if(event.target===this)closeMenu()"><div class="sheet">
    <div style="display:flex;align-items:center;gap:13px;margin-bottom:8px">
      <div class="avatar grad" style="width:54px;height:54px;font-size:28px;color:#fff">${DB.profil.emoji||"🙂"}</div>
      <div><div style="font-weight:800;font-size:17px">${esc(DB.profil.name||"Ich")}</div><div class="muted">BABAT RED</div></div>
    </div>
    <div style="margin:14px 0;border-top:1px solid var(--border)"></div>
    <div class="menu-item" onclick="closeMenu();globalSearch()"><span class="ico">🔍</span>Globale Suche</div>
    <div class="menu-item" onclick="closeMenu();showView('einstellungen')"><span class="ico">⚙️</span>Einstellungen</div>
    <div class="menu-item" onclick="closeMenu();showView('notfall')"><span class="ico">🚨</span>Notfall-Kontakte</div>
    <div class="menu-item" onclick="closeMenu();showView('passwort')"><span class="ico">🔑</span>Passwort-Manager</div>
    <div class="menu-item" onclick="closeMenu();showView('auto')"><span class="ico">🚗</span>Auto-Tracker</div>
    <div class="menu-item" onclick="closeMenu();showView('erinnerungen')"><span class="ico">🔔</span>Erinnerungen</div>
    <div class="menu-item" onclick="closeMenu();showView('statistik')"><span class="ico">📊</span>Statistik</div>
    <div style="margin:14px 0;border-top:1px solid var(--border)"></div>
    <div class="menu-item" onclick="toggleDark()"><span class="ico">${DB.theme.mode==="dunkel"?"☀️":"🌙"}</span>${DB.theme.mode==="dunkel"?"Heller Modus":"Dunkler Modus"}</div>
    <div class="menu-item" onclick="closeMenu();exportData()"><span class="ico">⬇️</span>Daten sichern</div>
    <div class="menu-item" onclick="closeMenu();document.getElementById('importFile').click()"><span class="ico">⬆️</span>Backup laden</div>
    <div class="menu-item" style="color:var(--danger)" onclick="lock()"><span class="ico">🔒</span>Sperren / Abmelden</div>
    <input type="file" id="importFile" accept=".json" class="hidden" onchange="importData(event)">
  </div></div>`; }
function closeMenu(){ document.getElementById("menuRoot").innerHTML=""; }
function closeModal(){ document.getElementById("modalRoot").innerHTML=""; if(!DB.settings.tourDone&&window._zitatShown){window._zitatShown=false;setTimeout(()=>{if(typeof showOnboardingTour==="function")showOnboardingTour();},400);} }

/* ===================== GLOBALE SUCHE + SUCHVERLAUF ===================== */
function globalSearch(){ const verlauf=DB.settings.suchverlauf||[];
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card">
  <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🔍 Suche über alles</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div class="field" style="margin-top:12px"><input id="gs_input" placeholder="Termine, Noten, Finanzen, Gesundheit, Hausaufgaben..." oninput="clearTimeout(window._searchT);window._searchT=setTimeout(runGlobalSearch,250)" autofocus></div>
  ${verlauf.length?`<div style="margin-bottom:8px"><div class="muted" style="font-size:11px;margin-bottom:6px;font-weight:700">🕐 Zuletzt gesucht</div>${verlauf.map(q=>`<span class="pill" style="cursor:pointer" onclick="document.getElementById('gs_input').value='${esc(q)}';runGlobalSearch()">${esc(q)}</span>`).join("")}</div>`:""}
  <div id="gs_out"></div></div></div>`; setTimeout(()=>document.getElementById("gs_input").focus(),50); }
function runGlobalSearch(){ const q=document.getElementById("gs_input").value.toLowerCase().trim(); const out=document.getElementById("gs_out");
  if(!q){out.innerHTML='<div class="empty">Tippe, um zu suchen.</div>';return;}
  if(q.length>2){ const v=DB.settings.suchverlauf||[]; if(!v.includes(q)){v.unshift(q);DB.settings.suchverlauf=v.slice(0,5);save();} }
  const res=[];
  DB.kalender.forEach(e=>{ if([e.title,e.ort,e.note,catName(e.catId)].join(" ").toLowerCase().includes(q)) res.push({t:"📅 Termin",txt:`${esc(e.title)} — ${fmtDate(e.date)} ${e.ort?"· "+esc(e.ort):""}`,go:()=>{closeModal();showView("kalender");}}); });
  DB.faecher.forEach(f=>{ f.noten.forEach(n=>{ if([f.name,n.titel,String(n.wert)].join(" ").toLowerCase().includes(q)) res.push({t:"🎓 Note",txt:`${esc(f.name)}: ${n.wert} (${esc(n.titel||"")})`,go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}}); });
    if(f.name.toLowerCase().includes(q)||(f.summary||"").toLowerCase().includes(q)) res.push({t:"🎓 Fach",txt:esc(f.name),go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}}); });
  DB.hausaufgaben.forEach(h=>{ if([h.titel,fachName(h.fachId)].join(" ").toLowerCase().includes(q)) res.push({t:"📝 Hausaufgabe",txt:`${esc(h.titel)} — ${fachName(h.fachId)} ${h.faellig?"· bis "+fmtDate(h.faellig):""}`,go:()=>{closeModal();schuleMode="hausaufgaben";showView("schule");renderSchule();}}); });
  DB.todos.forEach(td=>{ if(td.text.toLowerCase().includes(q)) res.push({t:"✅ To-Do",txt:esc(td.text),go:()=>{closeModal();schuleMode="todos";showView("schule");renderSchule();}}); });
  DB.baustelle.forEach(e=>{ if([e.desc,fmtDate(e.date),siteName(e.siteId)].join(" ").toLowerCase().includes(q)) res.push({t:"🏗️ Arbeitstag",txt:`${fmtDate(e.date)} — ${(e.start||"")}–${(e.end||"")} ${e.desc?"· "+esc(e.desc.slice(0,40)):""}`,go:()=>{closeModal();bRefDate=e.date;bView="tag";showView("baustelle");renderBaustelle();}}); });
  (DB.finanzen.eintraege||[]).forEach(e=>{ if([e.note,e.kat,fmtDate(e.date),String(e.betrag)].join(" ").toLowerCase().includes(q)) res.push({t:e.typ==="ein"?"💰 Einnahme":"💸 Ausgabe",txt:`${esc(e.kat||"")} — ${e.betrag.toFixed(2)} CHF ${e.note?"· "+esc(e.note):""} (${fmtDate(e.date)})`,go:()=>{closeModal();showView("finanzen");}}); });
  const g=DB.gesundheit||{}; (g.gewicht||[]).forEach(w=>{ if([fmtDate(w.date),String(w.kg)].join(" ").toLowerCase().includes(q)) res.push({t:"⚖️ Gewicht",txt:`${w.kg} kg — ${fmtDate(w.date)}`,go:()=>{closeModal();showView("gesundheit");}}); });
  (g.blutdruck||[]).forEach(b=>{ if([fmtDate(b.date),String(b.sys),String(b.dia)].join(" ").toLowerCase().includes(q)) res.push({t:"🩺 Blutdruck",txt:`${b.sys}/${b.dia} — ${fmtDate(b.date)}`,go:()=>{closeModal();showView("gesundheit");}}); });
  (g.schlaf||[]).forEach(s=>{ if(fmtDate(s.date).toLowerCase().includes(q)) res.push({t:"😴 Schlaf",txt:`${esc(s.ein)}–${esc(s.auf)} — ${fmtDate(s.date)}`,go:()=>{closeModal();showView("gesundheit");}}); });
  (DB.gewohnheiten||[]).forEach(h=>{ if(h.name.toLowerCase().includes(q)) res.push({t:"🔁 Gewohnheit",txt:esc(h.name),go:()=>{closeModal();showView("gewohnheiten");}}); });
  (DB.einkaufsliste||[]).forEach(it=>{ if((it.name||"").toLowerCase().includes(q)) res.push({t:"🛒 Einkauf",txt:esc(it.name),go:()=>{closeModal();showView("einkaufsliste");}}); });
  out.innerHTML=res.length?res.map((r,i)=>`<div class="menu-item" onclick="window._gs[${i}]()"><span class="ico" style="font-size:14px">${r.t.split(" ")[0]}</span><div><div style="font-size:12px;color:var(--muted)">${r.t}</div>${r.txt}</div></div>`).join(""):'<div class="empty">Keine Treffer.</div>';
  window._gs=res.map(r=>r.go); }

/* ===================== BACKUP-ERINNERUNG (#20) ===================== */
function backupBanner(){ const lb=DB.settings.lastBackup; if(!lb) return ""; const days=Math.floor((Date.now()-new Date(lb).getTime())/86400000);
  if(days<7) return ""; return `<div class="banner"><span style="font-size:22px">💾</span><div style="flex:1">Dein letztes Backup ist ${days} Tage her. Sichere deine Daten, damit nichts verloren geht.</div><button class="ghost small" onclick="exportData()">Jetzt sichern</button></div>`; }
