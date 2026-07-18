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

/* Der Gate-Button ist zweiteilig (<span>Text</span><span>→</span>, flex space-between).
 * textContent würde die Struktur zerstören (Pfeil weg, Layout kippt) — deshalb
 * schreibt dieser Helfer nur den Text-Span und stellt den Pfeil notfalls wieder her. */
function setGateBtnText(text){
  const b=document.getElementById("gateBtn"); if(!b) return;
  const s=b.querySelector("span");
  if(s){ s.textContent=text; }
  else {
    b.textContent="";
    const t1=document.createElement("span"); t1.textContent=text;
    const p1=document.createElement("span"); p1.setAttribute("aria-hidden","true"); p1.textContent="→";
    b.append(t1,p1);
  }
}
function gateLang(l){
  DB.settings.lang=l; save(); applyLang(); renderGateLangBtns();
  // Update login screen text
  const isReg=_gateMode==="register";
  document.getElementById("gateTitle").textContent=isReg?t("registrieren"):t("willkommen");
  document.getElementById("gateHint").textContent=l==="ku"?(isReg?"Hesabê xwe çêke":"Têkeve bo domandina xwe"):l==="en"?(isReg?"Create your account":"Sign in to continue"):(isReg?"Erstelle dein kostenloses Konto":"Melde dich an um fortzufahren");
  setGateBtnText(isReg?t("registrieren"):t("anmelden"));
  document.getElementById("gateToggleBtn").textContent=isReg?(l==="ku"?"Hesabê te heye? Têkeve":l==="en"?"Already have an account? Sign In":"Schon ein Konto? Anmelden"):t("kein_konto");
  // Email/Password labels
  const labels=document.querySelectorAll("#gate label");
  if(labels[0])labels[0].textContent=t("email");
  if(labels[1])labels[1].textContent=t("passwort_eingabe");
  // Highlight active lang button
  ["de","en","ku"].forEach(x=>{const btn=document.getElementById("gate_lang_"+x);if(btn)btn.className=x===l?"grad small":"ghost small";btn&&(btn.style.cssText="font-size:12px;padding:5px 10px");});
}
function toggleGateMode(){
  _gateMode=_gateMode==="login"?"register":"login";
  const isReg=_gateMode==="register";
  document.getElementById("gateTitle").textContent=isReg?"Konto erstellen":"Willkommen zurück";
  document.getElementById("gateHint").textContent=isReg?"Erstelle dein kostenloses Konto":"Melde dich an um fortzufahren";
  document.getElementById("sbPassConfirmField").classList.toggle("hidden",!isReg);
  document.getElementById("sbNameField").classList.toggle("hidden",!isReg);
  setGateBtnText(isReg?"Registrieren":"Anmelden");
  document.getElementById("gateToggleBtn").textContent=isReg?"Schon ein Konto? Anmelden":"Noch kein Konto? Registrieren";
  document.getElementById("gateErr").textContent="";
}

function toggleGatePassword(){
  const input=document.getElementById("sbPass");
  const button=document.getElementById("gatePasswordToggle");
  if(!input||!button)return;
  const sichtbar=input.type==="password";
  input.type=sichtbar?"text":"password";
  button.textContent=sichtbar?"Verbergen":"Anzeigen";
  button.setAttribute("aria-label",sichtbar?"Passwort verbergen":"Passwort anzeigen");
  button.setAttribute("aria-pressed",String(sichtbar));
}

function startOfflineMode(){
  const err=document.getElementById("gateErr");
  const name=(document.getElementById("sbName")?.value||"").trim();
  const email=(document.getElementById("sbEmail")?.value||"").trim();
  if(name) DB.profil.name=name;
  else if(email) DB.profil.name=email.split("@")[0]||DB.profil.name||"Ich";
  save();
  _sbUser=null;
  if(err){
    err.style.color="var(--warn)";
    err.textContent="Offline-Modus aktiv. Deine Daten bleiben lokal auf diesem Gerät.";
  }
  unlock();
}

async function gateSubmit(){
  const err=document.getElementById("gateErr");
  const btn=document.getElementById("gateBtn");
  const email=(document.getElementById("sbEmail")?.value||"").trim();
  const pass=document.getElementById("sbPass")?.value||"";
  const resetBtn=()=>{setGateBtnText(_gateMode==="login"?"Anmelden":"Registrieren");btn.disabled=false;};
  err.style.color="var(--danger)"; err.textContent="";
  setGateBtnText("⏳ Bitte warten…"); btn.disabled=true;
  if(!email||!pass){err.textContent=errMsg("email_required");resetBtn();return;}
  try{
    if(_gateMode==="register"){
      const pass2=document.getElementById("sbPassConfirm")?.value||"";
      const name=(document.getElementById("sbName")?.value||"").trim()||"Ich";
      if(pass.length<6){err.textContent=errMsg("pw_short");resetBtn();return;}
      if(pass!==pass2){err.textContent=errMsg("pw_mismatch");resetBtn();return;}
      if(!sb||!_isOnline){
        DB.profil.name=name;
        save();
        startOfflineMode();
        return;
      }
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
    err.textContent="❌ Verbindungsfehler: "+e.message+" Du kannst BABAT RED unten lokal offline starten.";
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
  }catch(e){console.warn("[BABAT]",e.message||e);}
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
      splashProgress(70,"Konto geladen…");
      _sbUser=session.user;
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
  hideSplash(); // null-sicher: Splash kann nach 1.2s bereits aus dem DOM entfernt sein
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
  seedInitialData();
  renderAll(); renderFAB(); startAutoLock(); scheduleHANotifications();
  showWorkspace(DB.settings.workspace||"privat", true); showOnboarding();
  setTimeout(checkPendingListToken,800);
  setTimeout(checkVersionAndBackup,1500);
  // Tagesziat: jeden Tag im Verlauf speichern (immer)
  const _heute=iso(new Date());
  if(typeof saveTodayQuote==="function") saveTodayQuote();
  // Priorität: "Was ist neu" > Tageszitat > Tour
  const _changelogNeu=typeof CHANGELOG_ID!=="undefined" && parseInt(localStorage.getItem("babat_changelog_seen")||"0")<CHANGELOG_ID;
  if(_changelogNeu){ setTimeout(()=>{if(typeof showChangelog==="function")showChangelog();},600); }
  else if(DB.settings.zitatHeuteGesehen!==_heute){showTagesZitat();DB.settings.zitatHeuteGesehen=_heute;save();}
  else if(!DB.settings.tourDone){setTimeout(showOnboardingTour,500);}
}

function lock(){
  closeMenu();
  _vaultKey=null;
  if(sb)sb.auth.signOut();
  _sbUser=null;
  const logoutBtn=document.getElementById("logoutBtn");
  if(logoutBtn)logoutBtn.style.display="none";
  document.getElementById("gate").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
  document.getElementById("sbEmail").value="";
  document.getElementById("sbPass").value="";
  document.getElementById("sbPass").type="password";
  const passwordToggle=document.getElementById("gatePasswordToggle");
  if(passwordToggle){passwordToggle.textContent="Anzeigen";passwordToggle.setAttribute("aria-pressed","false");}
  document.getElementById("gateErr").textContent="";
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
  if(!sb){document.getElementById("gateErr").textContent="Cloud-Verbindung ist gerade nicht verfügbar. Du kannst RED offline starten.";return;}
  const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  if(error)document.getElementById("gateErr").textContent="❌ "+error.message;
  else{document.getElementById("gateErr").style.color="var(--accent2)";document.getElementById("gateErr").textContent="✅ Reset-Link an "+email+" gesendet!";}
}

function forgotPassword(){forgotPasswordSB();}

/* ===================== AUTO-SPERRE ===================== */
let _lockTimer=null;
function startAutoLock(){ clearTimeout(_lockTimer); const min=parseInt(DB.settings.autoLockMin)||0; if(!min)return;
  const reset=()=>{ clearTimeout(_lockTimer); _lockTimer=setTimeout(()=>{ lock(); }, min*60000); };
  ["click","keydown","touchstart"].forEach(e=>document.addEventListener(e,reset,{passive:true})); reset(); }

/* ===================== FAB SCHNELL-EINTRAG ===================== */
function renderFAB(){ document.getElementById("fab")?.remove(); }
function toggleFAB(){ const m=document.getElementById("fab_menu"); const b=document.getElementById("fab_btn"); if(!m)return; const open=m.style.display==="flex"; m.style.display=open?"none":"flex"; b.style.transform=open?"":"rotate(45deg)"; }
// inject FAB CSS
document.head.insertAdjacentHTML("beforeend",`<style>.fab-item{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.12);white-space:nowrap;transition:.15s} .fab-item:hover{background:var(--panel2)}</style>`);
function checkBackupReminder(){ const lb=DB.settings.lastBackup; if(!lb){ const days=Math.floor((Date.now()-new Date(DB.settings.firstStart||Date.now()).getTime())/86400000); if(!DB.settings.firstStart){DB.settings.firstStart=new Date().toISOString();save();} if(days>=3) showBackupToast("Du hast noch nie ein Backup erstellt!"); return; } const days=Math.floor((Date.now()-new Date(lb).getTime())/86400000); if(days>=7) showBackupToast(`Letztes Backup vor ${days} Tagen.`); }
function showBackupToast(msg){ if(typeof showToast==="function"){showToast(msg,3500);}else{const d=document.createElement("div");d.style.cssText="position:fixed;bottom:calc(var(--nav-h,72px) + 16px);left:50%;transform:translateX(-50%);background:var(--txt);color:var(--bg);padding:11px 18px;border-radius:13px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:fadeUp .3s both;max-width:90vw;text-align:center";d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),3500);} }
async function unlockSync(){ const s=DB.settings.sync; if(!s||!s.auto||!s.url||!s.key||!s.id)return;
  const leer=!DB.kalender.length&&!DB.faecher.length&&!DB.baustelle.length&&!DB.hausaufgaben.length;
  if(!leer)return; /* aktives Gerät nicht automatisch überschreiben — dort manuell ⬇️ nutzen */
  try{ const r=await fetch(`${s.url}/rest/v1/organizer?id=eq.${encodeURIComponent(s.id)}&select=data`,{headers:{apikey:s.key,Authorization:"Bearer "+s.key}});
    if(!r.ok)return; const rows=await r.json(); if(!rows.length)return;
    const lp=DB.pwHash, ls=DB.settings.sync; DB=deepMerge(DB,rows[0].data); DB.pwHash=lp||DB.pwHash; DB.settings.sync=ls;
    save(); openFach=null; applyTheme(); if(typeof updateAvatar==="function")updateAvatar();else document.getElementById("avatarBtn").textContent=DB.profil.emoji||"🙂"; renderAll(); }catch(e){console.warn("Import-Fehler:",e);} }
/* ===================== NAVIGATION ===================== */
const ALL_VIEWS=["home","kalender","schule","baustelle","statistik","notfall","passwort","tagebuch","finanzen","gewohnheiten","rezepte","einstellungen","einkaufsliste","flashcards","gesundheit","buecher","ziele","kontakte","auto","erinnerungen","sprachen","elektriker","profil"];
function showView(v){
  window._curView=v;
  ALL_VIEWS.forEach(x=>document.getElementById("view-"+x)?.classList.toggle("hidden",x!==v));
  const run=name=>()=>{ const fn=window[name]; if(typeof fn==="function") fn(); };
  const renders={
    home:()=>{ if(typeof renderWsDashboard==="function") renderWsDashboard(getWs(DB.settings.workspace||"privat")); },
    kalender:run("renderKalender"),
    schule:run("renderSchule"),
    baustelle:run("renderBaustelle"),
    einstellungen:run("renderEinstellungen"),
    statistik:run("renderStatistik"),
    notfall:run("renderNotfall"),
    passwort:run("renderPasswort"),
    tagebuch:run("renderTagebuch"),
    finanzen:run("renderFinanzen"),
    gewohnheiten:run("renderGewohnheiten"),
    rezepte:run("renderRezepte"),
    einkaufsliste:run("renderEinkaufsliste"),
    flashcards:run("renderFlashcards"),
    gesundheit:run("renderGesundheit"),
    buecher:run("renderBuecher"),
    ziele:run("renderZiele"),
    kontakte:run("renderKontakte"),
    auto:run("renderAuto"),
    erinnerungen:run("renderErinnerungen"),
    sprachen:run("renderSprachen"),
    elektriker:run("renderElektriker"),
    profil:run("renderProfilePage")
  };
  trackAktion(v);
  updateNavBadges();
  applyViewColor(v);
  trackNutzung(v);
  if(renders[v]) safeRender(renders[v],v);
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

/* ===================== GLOBALE SUCHE (inline im Header) ===================== */
function globalSearch(){ toggleInlineSearch(); }
function toggleInlineSearch(){
  const el=document.getElementById("inlineSearch"); if(!el)return;
  if(el.style.display!=="none"){closeInlineSearch();return;}
  el.style.display="block";
  const inp=document.getElementById("gs_input");
  const out=document.getElementById("gs_out");
  if(inp){inp.value="";setTimeout(()=>inp.focus(),50);}
  const verlauf=DB.settings.suchverlauf||[];
  if(out) out.innerHTML=`<div style="padding:20px 0 4px;text-align:center;color:var(--muted);font-size:13px">🔍 Tippe, um in allen Bereichen zu suchen</div>${verlauf.length?`<div style="margin-top:8px"><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:6px;letter-spacing:.04em">🕐 ZULETZT GESUCHT</div><div style="display:flex;flex-wrap:wrap;gap:6px">${verlauf.map(q=>`<span class="pill" style="cursor:pointer" onclick="document.getElementById('gs_input').value='${esc(q)}';runGlobalSearch()">${esc(q)}</span>`).join("")}</div></div>`:""}`;
}
function closeInlineSearch(){
  const el=document.getElementById("inlineSearch"); if(el)el.style.display="none";
  const inp=document.getElementById("gs_input"); if(inp)inp.value="";
  const out=document.getElementById("gs_out"); if(out)out.innerHTML="";
}
/* Strg+K öffnet/schließt Suche */
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();toggleInlineSearch();}if(e.key==="Escape"){closeInlineSearch();}});
function runGlobalSearch(){
  const q=document.getElementById("gs_input")?.value.toLowerCase().trim()||"";
  const out=document.getElementById("gs_out");
  if(!out)return;
  if(!q){out.innerHTML='<div class="empty" style="padding:32px 0">🔍 Tippe, um in allen Bereichen zu suchen.</div>';return;}
  if(q.length>2){const v=DB.settings.suchverlauf||[];if(!v.includes(q)){v.unshift(q);DB.settings.suchverlauf=v.slice(0,5);save();}}

  const res=[];

  /* ── Direkte Bereichs-Navigation (z.B. "kalender", "finanzen" tippen) ─── */
  const navHints=[
    {keys:["kalender","termine","termin"],lbl:"📅 Kalender öffnen",go:()=>{closeModal();showWsTab("privat","kalender");}},
    {keys:["schule","note","noten","fach","hausaufgabe","prüfung"],lbl:"🎓 Schule öffnen",go:()=>{closeModal();showWorkspace("schule");}},
    {keys:["baustelle","arbeit","stunden","arbeitszeit"],lbl:"🏗️ Baustelle öffnen",go:()=>{closeModal();showWorkspace("arbeit");}},
    {keys:["finanzen","ausgabe","einnahme","budget","geld"],lbl:"💰 Finanzen öffnen",go:()=>{closeModal();showWorkspace("finanzen");}},
    {keys:["gewohnheit","habit","habits","lernen"],lbl:"📚 Lernen öffnen",go:()=>{closeModal();showWorkspace("lernen");}},
    {keys:["gesundheit","wasser","schlaf","gewicht","kalorien"],lbl:"💪 Gesundheit öffnen",go:()=>{closeModal();showWsTab("lernen","gesundheit");}},
    {keys:["kontakt","kontakte","person"],lbl:"👥 Kontakte öffnen",go:()=>{closeModal();showView("kontakte");renderKontakte();}},
    {keys:["tagebuch","journal","stimmung"],lbl:"📖 Tagebuch öffnen",go:()=>{closeModal();showView("tagebuch");renderTagebuch();}},
    {keys:["erinnerung","alarm","reminder"],lbl:"🔔 Erinnerungen öffnen",go:()=>{closeModal();showView("erinnerungen");renderErinnerungen();}},
    {keys:["passwort","tresor","login"],lbl:"🔑 Passwort-Tresor öffnen",go:()=>{closeModal();showView("passwort");renderPasswort();}},
    {keys:["einstellung","settings","profil","sprache","theme","farbe"],lbl:"⚙️ Einstellungen öffnen",go:()=>{closeModal();showView("einstellungen");renderEinstellungen();}},
    {keys:["rezept","kochen","küche"],lbl:"🍳 Rezepte öffnen",go:()=>{closeModal();showView("rezepte");renderRezepte();}},
    {keys:["buch","bücher","lesen","lektüre"],lbl:"📚 Bücher öffnen",go:()=>{closeModal();showWsTab("lernen","buecher");}},
    {keys:["ziel","ziele","goal"],lbl:"🎯 Ziele öffnen",go:()=>{closeModal();showView("ziele");renderZiele();}},
    {keys:["notfall","sos","notruf"],lbl:"🚨 Notfall-Kontakte öffnen",go:()=>{closeModal();showView("notfall");renderNotfall();}},
    {keys:["auto","fahrzeug","km","kilometer"],lbl:"🚗 Auto-Tracker öffnen",go:()=>{closeModal();showView("auto");renderAuto();}},
  ];
  navHints.forEach(h=>{if(h.keys.some(k=>k.includes(q)||q.includes(k)))res.push({t:"🧭 Direkt",txt:h.lbl,prio:0,go:h.go});});

  /* ── Kalender ─────────────────────────────────────────────────────────── */
  (DB.kalender||[]).forEach(e=>{if([e.title,e.ort,e.note,catName(e.catId)].join(" ").toLowerCase().includes(q))
    res.push({t:"📅 Termin",txt:`${esc(e.title)} · ${fmtDate(e.date)}${e.ort?" · "+esc(e.ort):""}`,prio:1,go:()=>{closeModal();showWsTab("privat","kalender");}});});

  /* ── Schule ───────────────────────────────────────────────────────────── */
  (DB.faecher||[]).forEach(f=>{
    if([f.name,f.summary||""].join(" ").toLowerCase().includes(q))
      res.push({t:"🎓 Fach",txt:esc(f.name),prio:1,go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}});
    (f.noten||[]).forEach(n=>{if([f.name,n.titel||"",String(n.wert)].join(" ").toLowerCase().includes(q))
      res.push({t:"🎓 Note",txt:`${esc(f.name)}: ${n.wert}${n.titel?" ("+esc(n.titel)+")":""}`,prio:2,go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}});});
  });
  (DB.hausaufgaben||[]).forEach(h=>{if([h.titel,fachName(h.fachId)].join(" ").toLowerCase().includes(q))
    res.push({t:"📝 Hausaufgabe",txt:`${esc(h.titel)} · ${fachName(h.fachId)}${h.faellig?" · bis "+fmtDate(h.faellig):""}`,prio:1,go:()=>{closeModal();schuleMode="hausaufgaben";showView("schule");renderSchule();}});});
  (DB.todos||[]).forEach(td=>{if(td.text.toLowerCase().includes(q))
    res.push({t:"✅ To-Do",txt:esc(td.text),prio:2,go:()=>{closeModal();schuleMode="todos";showView("schule");renderSchule();}});});
  (DB.pruefungen||[]).forEach(p=>{if([p.fach||"",p.thema||"",p.notizen||""].join(" ").toLowerCase().includes(q))
    res.push({t:"✏️ Prüfung",txt:`${esc(p.fach||"")}${p.thema?" · "+esc(p.thema):""}${p.datum?" · "+fmtDate(p.datum):""}`,prio:1,go:()=>{closeModal();schuleMode="pruefungen";showView("schule");renderSchule();}});});

  /* ── Baustelle ────────────────────────────────────────────────────────── */
  (DB.baustelle||[]).forEach(e=>{if([e.desc||"",fmtDate(e.date),siteName(e.siteId)].join(" ").toLowerCase().includes(q))
    res.push({t:"🏗️ Arbeitstag",txt:`${fmtDate(e.date)} · ${e.start||""}–${e.end||""}${e.desc?" · "+esc(e.desc.slice(0,40)):""}`,prio:2,go:()=>{closeModal();bRefDate=e.date;bView="tag";showView("baustelle");renderBaustelle();}});});

  /* ── Finanzen ─────────────────────────────────────────────────────────── */
  (DB.finanzen?.eintraege||[]).forEach(e=>{if([e.note||"",e.kat||""].join(" ").toLowerCase().includes(q))
    res.push({t:"💰 Finanzen",txt:`${e.typ==="ein"?"+":`-`}${e.betrag.toFixed(2)} € · ${esc(e.kat)}${e.note?" · "+esc(e.note):""}`,prio:2,go:()=>{closeModal();showWorkspace("finanzen");}});});

  /* ── Kontakte ─────────────────────────────────────────────────────────── */
  (DB.kontakte||[]).forEach(k=>{if([k.name,k.tel||"",k.email||"",k.notiz||""].join(" ").toLowerCase().includes(q))
    res.push({t:"👥 Kontakt",txt:`${esc(k.name)}${k.tel?" · "+esc(k.tel):""}${k.email?" · "+esc(k.email):""}`,prio:1,go:()=>{closeModal();showView("kontakte");renderKontakte();}});});

  /* ── Tagebuch ─────────────────────────────────────────────────────────── */
  (DB.tagebuch||[]).forEach(e=>{if([e.text||"",e.dank||""].join(" ").toLowerCase().includes(q))
    res.push({t:"📖 Tagebuch",txt:`${fmtDate(e.date)} · ${esc((e.text||"").slice(0,50))}`,prio:2,go:()=>{closeModal();showView("tagebuch");renderTagebuch();}});});

  /* ── Bücher ───────────────────────────────────────────────────────────── */
  (DB.buecher||[]).forEach(b=>{if([b.titel||"",b.autor||"",b.notiz||""].join(" ").toLowerCase().includes(q))
    res.push({t:"📚 Buch",txt:`${esc(b.titel||"")}${b.autor?" · "+esc(b.autor):""}`,prio:2,go:()=>{closeModal();showWsTab("lernen","buecher");}});});

  /* ── Ziele ────────────────────────────────────────────────────────────── */
  (DB.ziele||[]).forEach(z=>{if([z.txt||"",z.kat||""].join(" ").toLowerCase().includes(q))
    res.push({t:"🎯 Ziel",txt:`${esc(z.txt||"")}${z.kat?" · "+esc(z.kat):""}`,prio:2,go:()=>{closeModal();showView("ziele");renderZiele();}});});

  /* ── Gewohnheiten ─────────────────────────────────────────────────────── */
  (DB.gewohnheiten||[]).forEach(g=>{if(g.name.toLowerCase().includes(q))
    res.push({t:"🏅 Gewohnheit",txt:esc(g.name),prio:2,go:()=>{closeModal();showWsTab("lernen","gewohnheiten");}});});

  /* ── Erinnerungen ─────────────────────────────────────────────────────── */
  (DB.erinnerungen||[]).forEach(e=>{if((e.text||"").toLowerCase().includes(q))
    res.push({t:"🔔 Erinnerung",txt:esc(e.text||""),prio:2,go:()=>{closeModal();showView("erinnerungen");renderErinnerungen();}});});

  /* ── Notfall-Kontakte ─────────────────────────────────────────────────── */
  (DB.notfallKontakte||[]).forEach(k=>{if([k.name,k.tel||""].join(" ").toLowerCase().includes(q))
    res.push({t:"🚨 Notfall",txt:`${esc(k.name)} · ${esc(k.tel||"")}`,prio:1,go:()=>{closeModal();showView("notfall");renderNotfall();}});});

  /* ── Rezepte ──────────────────────────────────────────────────────────── */
  (DB.rezepte||[]).forEach(r=>{if([r.name||"",r.kat||"",r.zutaten||""].join(" ").toLowerCase().includes(q))
    res.push({t:"🍳 Rezept",txt:`${esc(r.name||"")}${r.kat?" · "+esc(r.kat):""}`,prio:2,go:()=>{closeModal();showView("rezepte");renderRezepte();}});});

  /* ── Render ───────────────────────────────────────────────────────────── */
  res.sort((a,b)=>(a.prio||9)-(b.prio||9));
  if(!res.length){out.innerHTML=`<div class="empty" style="padding:32px 0">😕 Keine Treffer für "<strong>${esc(q)}</strong>".</div>`;return;}
  out.innerHTML=res.slice(0,25).map((r,i)=>`
    <div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:${r.prio===0?"rgba(79,91,213,.08)":"var(--panel2)"};margin-bottom:6px;cursor:pointer;border:1px solid ${r.prio===0?"var(--accent)":"transparent"};transition:.12s" onclick="window._gs[${i}]()" onmousedown="this.style.opacity='.7'" onmouseup="this.style.opacity=''">
      <div style="font-size:20px;width:28px;text-align:center;flex-shrink:0">${r.t.split(" ")[0]}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:11px;font-weight:700;color:${r.prio===0?"var(--accent)":"var(--muted)"};letter-spacing:.04em">${r.t}</div>
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.txt}</div>
      </div>
      <div style="font-size:16px;color:var(--muted)">›</div>
    </div>`).join("");
  window._gs=res.slice(0,25).map(r=>r.go);
}

/* ===================== BACKUP-ERINNERUNG (#20) ===================== */
function backupBanner(){ const lb=DB.settings.lastBackup; if(!lb) return ""; const days=Math.floor((Date.now()-new Date(lb).getTime())/86400000);
  if(days<7) return ""; return `<div class="banner"><span style="font-size:22px">💾</span><div style="flex:1">Dein letztes Backup ist ${days} Tage her. Sichere deine Daten, damit nichts verloren geht.</div><button class="ghost small" onclick="exportData()">Jetzt sichern</button></div>`; }
