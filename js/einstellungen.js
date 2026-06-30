/* ===================== STATISTIK ===================== */
function renderStatistik(){ const el=document.getElementById("view-statistik");
  const totalH=DB.baustelle.reduce((s,e)=>s+entryHours(e),0);
  const lohn=parseFloat(DB.settings.lohn)||0;
  const avgNote=()=>{ let sw=0,w=0; DB.faecher.forEach(f=>f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;})); return w?sw/w:0; };
  const avg=avgNote(); const offeneHAs=DB.hausaufgaben.filter(h=>!h.done).length;
  const offeneTodos=(DB.todos||[]).filter(t=>!t.done).length;
  const termine=DB.kalender.length; const today=iso(new Date());
  const naechste=expandEvents(today,iso(addDays(new Date(),30))).filter(e=>!e._holiday).length;
  // Monatliche Arbeitsstunden (letzte 6 Monate)
  const mon=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
  const now=new Date(); const monatsDaten=[];
  for(let i=5;i>=0;i--){ const d=new Date(now.getFullYear(),now.getMonth()-i,1); const from=iso(d); const to=iso(new Date(d.getFullYear(),d.getMonth()+1,0));
    const h=DB.baustelle.filter(e=>e.date>=from&&e.date<=to).reduce((s,e)=>s+entryHours(e),0);
    monatsDaten.push({lbl:mon[d.getMonth()],h}); }
  const maxH=Math.max(1,...monatsDaten.map(m=>m.h));
  const barChart=monatsDaten.map(m=>`<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:4px"><div style="flex:1;display:flex;align-items:flex-end;width:100%"><div style="width:100%;background:var(--accent);border-radius:6px 6px 0 0;height:${Math.max(4,(m.h/maxH)*100)}px;transition:height .5s"></div></div><div style="font-size:11px;color:var(--muted)">${m.lbl}</div><div style="font-size:11px;font-weight:700">${m.h.toFixed(0)}h</div></div>`).join("");
  // Notenverteilung
  const alleNoten=[]; DB.faecher.forEach(f=>f.noten.forEach(n=>alleNoten.push(n.wert)));
  const noteDist=[1,2,3,4,5,6].map(g=>({g,c:alleNoten.filter(n=>Math.round(n)===g).length}));
  const maxND=Math.max(1,...noteDist.map(x=>x.c));
  el.innerHTML=`<h1>📊 Statistik</h1>
  <div class="row" style="margin-bottom:14px">
    <div class="stat"><div class="big">${totalH.toFixed(0)} h</div><div class="muted">Arbeitsstunden gesamt</div></div>
    ${lohn>0?`<div class="stat"><div class="big" style="color:var(--accent2)">${(totalH*lohn).toFixed(0)} €</div><div class="muted">Verdienst gesamt</div></div>`:""}
    <div class="stat"><div class="big" style="color:${avg?gradeColor(avg):"var(--muted)"}">${avg?avg.toFixed(2):"–"}</div><div class="muted">Noten-Ø gesamt</div></div>
    <div class="stat"><div class="big" style="color:var(--warn)">${offeneHAs}</div><div class="muted">Offene Hausaufgaben</div></div>
    <div class="stat"><div class="big">${offeneTodos}</div><div class="muted">Offene To-Dos</div></div>
    <div class="stat"><div class="big" style="color:var(--accent)">${naechste}</div><div class="muted">Termine (nächste 30 Tage)</div></div>
  </div>
  <div class="card"><h2>📈 Arbeitsstunden – letzte 6 Monate</h2><div style="display:flex;gap:8px;align-items:flex-end;height:120px;padding:0 4px">${barChart}</div></div>
  ${alleNoten.length?`<div class="card"><h2>📊 Notenverteilung (alle Fächer)</h2><div style="display:flex;gap:8px;align-items:flex-end;height:100px">${noteDist.map(x=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div style="width:100%;background:${gradeColorHex(x.g)};border-radius:6px 6px 0 0;height:${Math.max(4,(x.c/maxND)*80)}px"></div><div style="font-size:12px;font-weight:700">${x.g}</div><div style="font-size:11px;color:var(--muted)">${x.c}×</div></div>`).join("")}</div></div>`:""}
  <div class="card"><h2>🎓 Fächer-Übersicht</h2>${DB.faecher.length?`<table><thead><tr><th>Fach</th><th>Noten</th><th>Ø</th><th>Lernzeit</th></tr></thead><tbody>${DB.faecher.map(f=>{const a=fachSchnitt(f);return `<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${f.color||"var(--accent)"};margin-right:6px"></span><strong>${esc(f.name)}</strong></td><td>${f.noten.length}</td><td style="color:${a?gradeColor(a):"var(--muted)"}"><strong>${a?a.toFixed(2):"–"}</strong></td><td>${pomoFmt(f.lernSek||0)}</td></tr>`;}).join("")}</tbody></table>`:'<div class="empty">Noch keine Fächer.</div>'}</div>
  ${fahrtkostenChart()}
  ${nutzungsStatsWidget()}
  <div class="card"><h2>📄 Berichte</h2><div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="grad" onclick="jahresberichtPDF()">📊 Jahresbericht PDF</button>
    <button class="ghost" onclick="kalenderHeatmap()">🗓️ Jahres-Heatmap</button>
    <button class="ghost" onclick="notenVergleich()">📈 Noten-Vergleich</button>
    <button class="ghost" onclick="wochenZusammenfassung()">📋 Wochen-Zusammenfassung</button>
  </div></div>`; }

/* ===================== WETTER-WIDGET ===================== */
let _wetterCache={data:null,ts:0};
async function _fetchLoc(){
  if(_wetterCache.loc&&Date.now()-_wetterCache.ts<3600000)return _wetterCache.loc;
  const r=await fetch("https://ipapi.co/json/"); const loc=await r.json();
  _wetterCache.loc=loc; _wetterCache.ts=Date.now(); return loc;
}
async function fetchWetter(){ try{
  const loc=await _fetchLoc();
  if(_wetterCache.data&&Date.now()-_wetterCache.ts<3600000){
    const inp=document.getElementById("b_wetter"); if(inp&&!inp.value) inp.value=_wetterCache.data; return;
  }
  const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current_weather=true`);
  const d=await w.json(); const cw=d.current_weather;
  const codes={0:"☀️ Klar",1:"🌤️ Meist klar",2:"⛅ Bewölkt",3:"☁️ Bedeckt",45:"🌫️ Nebel",48:"🌫️ Nebel",51:"🌦️ Nieselregen",61:"🌧️ Regen",71:"❄️ Schnee",80:"🌧️ Schauer",95:"⛈️ Gewitter"};
  const desc=codes[cw.weathercode]||"🌡️";
  const txt=`${desc}, ${Math.round(cw.temperature)}°C`; _wetterCache.data=txt;
  const inp=document.getElementById("b_wetter"); if(inp&&!inp.value) inp.value=txt; }catch(e){} }

/* ===================== BENACHRICHTIGUNGEN ===================== */
function scheduleHANotifications(){ if(!("Notification" in window)||Notification.permission!=="granted")return;
  const today=iso(new Date()); const morgen=iso(addDays(new Date(),1));
  DB.hausaufgaben.filter(h=>!h.done&&(h.faellig===today||h.faellig===morgen)).forEach(h=>{
    const when=h.faellig===today?"heute":"morgen";
    new Notification(`📝 Hausaufgabe fällig ${when}`,{body:`${h.titel} (${fachName(h.fachId)})`,icon:""}); }); }
function requestNotifications(){ if(!("Notification" in window)){alert("Dein Browser unterstützt keine Benachrichtigungen.");return;}
  Notification.requestPermission().then(p=>{ if(p==="granted"){alert("✅ Benachrichtigungen aktiviert! Du wirst an fällige Hausaufgaben erinnert.");scheduleHANotifications();}
  else alert("Benachrichtigungen wurden abgelehnt."); }); }

/* ===================== EINSTELLUNGEN ===================== */
function renderEinstellungen(){ const el=document.getElementById("view-einstellungen"); const t=DB.theme; const s=DB.settings;
  el.innerHTML=`<h1>⚙️ Einstellungen</h1>
    ${sbAccountInfo()}
    <div class="card"><h2>🔤 Schrift-Größe</h2>
      <div style="display:flex;gap:8px">
        ${[["klein","A klein"],["mittel","A mittel"],["gross","A groß"]].map(([k,l])=>`<button class="${(DB.settings.fontSize||"mittel")===k?"grad":"ghost"}" onclick="setFontSize('${k}')">${l}</button>`).join("")}
      </div>
    </div>
    <div class="card"><h2>👤 Profil & Konto</h2>
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
        <div style="position:relative;cursor:pointer" onclick="document.getElementById('icon_upload').click()">
          ${DB.profil.foto?`<img src="${DB.profil.foto}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid var(--accent)">`:`<div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--grad2),var(--grad4));display:flex;align-items:center;justify-content:center;font-size:36px;color:#fff">${DB.profil.emoji||"🙂"}</div>`}
          <div style="position:absolute;bottom:0;right:0;background:var(--accent);border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff">📷</div>
        </div>
        <div style="flex:1"><div style="font-weight:700;font-size:16px">${esc(DB.profil.name||"Ich")}</div><div class="muted" style="font-size:13px">${esc(DB.profil.email||_sbUser?.email||"")}</div><button class="ghost small" style="margin-top:6px" onclick="document.getElementById('icon_upload').click()">📷 Foto ändern</button>${DB.profil.foto?`<button class="danger small" style="margin-top:6px;margin-left:6px" onclick="DB.profil.foto=null;save();renderEinstellungen()">✕ Foto löschen</button>`:""}</div>
      </div>
      <input type="file" id="icon_upload" accept="image/*" class="hidden" onchange="uploadProfilFoto(event)">
      <div class="row"><div class="field"><label>Name</label><input id="p_name" value="${esc(DB.profil.name||"")}"></div><div class="field" style="max-width:120px"><label>Emoji (Fallback)</label><input id="p_emoji" value="${esc(DB.profil.emoji||"🙂")}" maxlength="4"></div></div>
      <div class="field"><label>E-Mail</label><input type="email" id="p_email" value="${esc(DB.profil.email||"")}" placeholder="deine@email.de"></div>
      <button class="ok" onclick="saveProfil()">💾 Profil speichern</button></div>
    <div class="card"><h2>🔑 Passwort ändern</h2>
      <div class="field"><label>Aktuelles Passwort</label><input type="password" id="pw_alt" placeholder="Aktuelles Passwort"></div>
      <div class="field"><label>Neues Passwort</label><input type="password" id="pw_neu" placeholder="Mindestens 6 Zeichen"></div>
      <div class="field"><label>Neues Passwort wiederholen</label><input type="password" id="pw_wdh" placeholder="Wiederholen"></div>
      <button class="ok" onclick="changePassword()">🔑 Passwort ändern</button>
      <p class="muted" id="pw_change_status" style="margin-top:8px"></p></div>
    <div class="card"><h2>📜 Zitat-Verlauf</h2>
      <p class="muted" style="margin-bottom:10px;font-size:13px">Alle Zitate die du seit der ersten Nutzung gesehen hast:</p>
      ${(DB.zitatVerlauf||[]).length?`<div style="max-height:300px;overflow-y:auto">${[...(DB.zitatVerlauf||[])].reverse().map(z=>`<div style="padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px"><div style="font-style:italic;font-size:14px">"${esc(z.zitat)}"</div><div class="muted" style="font-size:11px;margin-top:4px">${fmtDate(z.date)}</div></div>`).join("")}</div>`:'<div class="empty">Noch keine Zitate gespeichert.</div>'}
    </div>
    <div class="card"><h2>🌗 Modus</h2><button class="ghost" onclick="toggleDark()">${t.mode==="dunkel"?"☀️ Heller Modus":"🌙 Dunkler Modus"}</button></div>
    <div class="card"><h2>🎨 Farben & Themes</h2>
      <p class="muted" style="margin-bottom:10px">Vorgefertigte Themes — ein Klick genügt:</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
        ${Object.entries({standard:"🌸 Standard",ozean:"🌊 Ozean",natur:"🌿 Natur",sonnenuntergang:"🌅 Sonnenuntergang",lila:"💜 Lila",schwarz:"🖤 Schwarz",nacht:"🌙 Nacht",herbst:"🍂 Herbst",wald:"🌲 Wald"}).map(([k,lbl])=>`<button class="ghost small" onclick="applyPresetTheme('${k}')" style="border:2px solid ${(THEMES[k]||{}).accent||'#888'}">${lbl}</button>`).join("")}
      </div>
      <p class="muted" style="margin-bottom:12px">Oder manuell anpassen:</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${[["accent","Akzent"],["grad1","Verlauf 1"],["grad2","Verlauf 2"],["grad3","Verlauf 3"],["grad4","Verlauf 4"],["bg","Hintergrund"]].map(([k,lbl])=>`<div class="field"><label>${lbl}</label><input type="color" value="${t[k]||"#000000"}" oninput="setColor('${k}',this.value)"></div>`).join("")}</div>
      <button class="ghost" onclick="resetTheme()">↺ Standard zurücksetzen</button></div>
    <div class="card"><h2>🏗️ Arbeit</h2><div class="row"><div class="field"><label>Stundenlohn (€)</label><input type="number" id="set_lohn" min="0" step="0.5" value="${s.lohn||""}" oninput="saveSettings()"></div><div class="field"><label>Soll pro Tag (h)</label><input type="number" id="set_soll" min="0" step="0.5" value="${s.sollProTag||""}" oninput="saveSettings()"></div><div class="field"><label>Soll pro Woche (h)</label><input type="number" id="set_sollwoche" min="0" step="0.5" value="${s.sollProWoche||""}" oninput="saveSettings()"></div><div class="field"><label>Kilometergeld (€/km)</label><input type="number" id="set_kmrate" min="0" step="0.01" value="${s.kmRate||0.70}" oninput="saveSettings()"></div></div><p class="muted">Kilometergeld wird automatisch auf dem Stundenzettel-PDF berechnet. Wochenende (Sa/So) zählt nicht zur Arbeitszeit.</p></div>
    <div class="card"><h2>📅 Kalender</h2>
      <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:10px"><input type="checkbox" style="width:20px;flex:0" id="set_feiertage" ${s.feiertage?"checked":""} onchange="saveSettings()"> Deutsche Feiertage automatisch anzeigen</label>
      <label style="display:flex;align-items:center;gap:10px;cursor:pointer"><input type="checkbox" style="width:20px;flex:0" id="set_basel" ${s.baselFerien?"checked":""} onchange="saveSettings()"> 🇨🇭 Basel-Stadt Schulferien (AGS Basel) anzeigen</label>
      ${s.baselFerien?`<p class="muted" style="margin-top:6px;font-size:12px">✅ Basler Fasnacht, Frühlingsferien, Sommerferien, Herbstferien & Weihnachtsferien werden im Kalender angezeigt.</p>`:""}
    </div>
    <div class="card"><h2>🏷️ Kalender-Kategorien</h2><div id="kat_list"></div><div class="row" style="margin-top:10px"><div class="field" style="margin:0"><label>Neue Kategorie</label><input id="kat_name" placeholder="z.B. Geburtstage"></div><div class="field" style="flex:0;margin:0"><label>Farbe</label><input type="color" id="kat_color" value="#4f5bd5"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addKat()">＋</button></div></div></div>
    <div class="card"><h2>🔢 PIN-Schnellsperre</h2>
      <p class="muted" style="margin-bottom:10px">Nach automatischer Sperre (Inaktivität) entsperrst du die App mit einer 4-stelligen PIN statt erneut E-Mail/Passwort eingeben zu müssen. Dein Login bleibt dabei aktiv.</p>
      <div class="row"><div class="field"><label>Neue PIN (4 Ziffern)</label><input type="tel" id="pin_new" maxlength="4" placeholder="z.B. 1234" style="letter-spacing:6px;font-size:20px"></div><div class="field"><label>PIN wiederholen</label><input type="tel" id="pin_rep" maxlength="4" placeholder="1234" style="letter-spacing:6px;font-size:20px"></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="ok" onclick="savePin()">💾 PIN speichern & aktivieren</button>${DB.settings.loginMode==="pin"?`<button class="ghost" onclick="deactivatePin()">🔓 Zurück zu Passwort</button>`:""}</div>
      <p class="muted" id="pin_status" style="margin-top:8px"></p></div>
    <div class="card"><h2>🔒 2-Faktor-Authentifizierung (2FA)</h2>
      <p class="muted" style="margin-bottom:12px;font-size:13px">Extra Sicherheit: Nach dem Passwort gibst du einen Code aus einer Authenticator-App ein (z.B. Google Authenticator).</p>
      <div style="background:var(--panel2);border-radius:12px;padding:14px;margin-bottom:12px;font-size:13px;line-height:1.8">
        <strong>So aktivierst du 2FA:</strong><br>
        1. Installiere <strong>Google Authenticator</strong> oder <strong>Authy</strong> auf deinem Handy<br>
        2. Gehe auf <strong>supabase.com</strong> → dein Projekt<br>
        3. <strong>Authentication → MFA</strong> → Enable TOTP<br>
        4. Beim nächsten Login → QR-Code scannen → fertig!
      </div>
      <a href="https://supabase.com/dashboard" target="_blank"><button class="grad">🔗 Zu Supabase öffnen</button></a>
    </div>
    <div class="card"><h2>🔐 Biometrische Anmeldung (Face ID / Fingerabdruck)</h2>
      <p class="muted" style="margin-bottom:10px">Nutze Face ID oder Fingerabdruck zum Entsperren — funktioniert auf Handy und modernen Laptops.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="grad" onclick="registerBiometric()">🔐 Biometrie aktivieren</button>
        ${DB.settings.biometricId?`<button class="ghost" onclick="DB.settings.biometricId=null;save();renderEinstellungen()">🗑️ Biometrie löschen</button>`:""}
      </div>
      <p class="muted" style="margin-top:8px">${DB.settings.biometricId?"✅ Biometrische Anmeldung ist aktiv.":"❌ Noch nicht aktiviert."}</p>
    </div>
    <div class="card"><h2>🌍 Sprache / Language</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px">
        ${Object.entries(LANGS).map(([code,label])=>`<button class="${(DB.settings.lang||"de")===code?"grad":"ghost"}" onclick="setLang('${code}')" style="text-align:left">${label}</button>`).join("")}
      </div>
    </div>
    <div class="card"><h2>🔔 Benachrichtigungen</h2>
      <p class="muted" style="margin-bottom:10px">Erhalte Erinnerungen für fällige Hausaufgaben.</p>
      <button class="ok" onclick="requestNotifications()">🔔 Benachrichtigungen aktivieren</button>
      <p class="muted" style="margin-top:8px">Status: ${typeof Notification!=="undefined"?Notification.permission==="granted"?"✅ Aktiv":Notification.permission==="denied"?"❌ Blockiert":"⏳ Nicht angefragt":"Nicht unterstützt"}</p></div>
    <div class="card"><h2>🔒 Auto-Sperre</h2>
      <p class="muted" style="margin-bottom:10px">App automatisch sperren nach Inaktivität.</p>
      <div class="field"><label>Minuten bis zur Sperre (0 = aus)</label><input type="number" id="set_autolock" min="0" max="120" step="1" value="${DB.settings.autoLockMin||0}" oninput="saveSettings()"></div></div>
    <div class="card"><h2>💾 Daten & Backup</h2><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="ghost" onclick="exportData()">⬇️ Backup sichern</button><button class="ghost" onclick="document.getElementById('importFile2').click()">⬆️ Backup laden</button><button class="ghost" onclick="exportEncrypted()">🔐 Verschlüsselt</button><button class="ghost" onclick="document.getElementById('importEncFile').click()">🔓 Verschlüsselt laden</button><button class="ghost" onclick="showBackupManager()">🗂️ Lokale Backups</button><button class="ghost" onclick="renderTrash()">🗑️ Papierkorb</button><button class="ghost" onclick="showPrivacy()">🔒 Datenschutz</button></div><input type="file" id="importFile2" accept=".json" class="hidden" onchange="importData(event)"><input type="file" id="importEncFile" accept=".json" class="hidden" onchange="importEncrypted(event)"><button class="danger" onclick="resetAll()">🗑️ Alle Daten löschen</button>${DB.settings.lastBackup?`<p class="muted" style="margin-top:8px">Letztes Backup: ${fmtDate(new Date(DB.settings.lastBackup).toISOString().slice(0,10))}</p>`:""}${(DB.settings.backupHistory||[]).length?`<div style="margin-top:12px"><div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:6px;letter-spacing:.05em">BACKUP-VERLAUF (letzte 5)</div>${(DB.settings.backupHistory||[]).map(b=>`<div style="display:flex;justify-content:space-between;padding:7px 10px;border-radius:10px;background:var(--panel2);margin-bottom:5px;font-size:12px"><span>${fmtDate(b.date.slice(0,10))} ${b.date.slice(11,16)}</span><span class="muted">${(b.size/1024).toFixed(1)} KB</span></div>`).join("")}</div>`:""}${storageBar()}</div>
    <div class="card"><h2>☁️ Cloud-Sync (Handy + PC)</h2>
      <p class="muted" style="margin-bottom:12px">Synchronisiere deine Daten über ein kostenloses Supabase-Konto. Trage die 3 Werte ein (Anleitung hat dir Claude gegeben), auf jedem Gerät dieselben.</p>
      <div class="field"><label>Supabase Projekt-URL</label><input id="sy_url" value="${esc(s.sync&&s.sync.url||"")}" placeholder="https://xxxx.supabase.co"></div>
      <div class="field"><label>anon public Key</label><input id="sy_key" value="${esc(s.sync&&s.sync.key||"")}" placeholder="eyJhbGci..."></div>
      <div class="field"><label>Sync-ID (frei wählbar, auf allen Geräten gleich)</label><input id="sy_id" value="${esc(s.sync&&s.sync.id||"meine-daten")}"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="ghost" onclick="syncSaveConfig();syncTest()">🔌 Verbinden & Testen</button><button class="ok" onclick="syncSaveConfig();syncPush()">⬆️ Hochladen</button><button class="grad" onclick="syncSaveConfig();syncPull()">⬇️ Herunterladen</button></div>
      <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-top:12px"><input type="checkbox" style="width:20px;flex:0" id="sy_auto" ${s.sync&&s.sync.auto?"checked":""} onchange="syncSaveConfig()"> Automatisch hochladen beim Speichern</label>
      <p class="muted" id="sy_status" style="margin-top:10px"></p>
      <p class="muted" style="margin-top:4px;font-size:11px">Hinweis: Sehr viele Fotos/PDFs können die Übertragung verlangsamen. Halte den Key privat.</p></div>
    ${_sbUser?`<div class="card" style="border:2px solid var(--danger);margin-top:8px">
      <h2 style="color:var(--danger);margin-bottom:8px">⚠️ Konto</h2>
      <div class="muted" style="font-size:13px;margin-bottom:14px">Eingeloggt als: <strong>${esc(_sbUser.email||"")}</strong></div>
      <button class="danger" style="width:100%;padding:14px;font-size:16px;border-radius:14px" onclick="confirmLogout()">🚪 Abmelden</button>
    </div>`:""}`;
  renderKatList(); }
function renderKatList(){ const el=document.getElementById("kat_list"); if(!el)return; el.innerHTML=DB.kategorien.map(k=>`<div style="display:flex;gap:9px;align-items:center;padding:8px;border-radius:11px;background:var(--panel2);margin-bottom:7px"><input type="color" value="${k.color}" style="flex:0;width:46px" oninput="updateKat('${k.id}','color',this.value)"><input value="${esc(k.name)}" style="flex:1" onchange="updateKat('${k.id}','name',this.value)"><button class="danger small" onclick="delKat('${k.id}')">✕</button></div>`).join(""); }
function saveProfil(){
  DB.profil.name=val("p_name")||"Ich";
  DB.profil.emoji=val("p_emoji")||"🙂";
  DB.profil.email=val("p_email")||"";
  save();
  updateAvatar();
  showBackupToast("✅ Profil gespeichert!");
}
function updateAvatar(){
  const btn=document.getElementById("avatarBtn");
  if(!btn)return;
  if(DB.profil.foto){
    btn.innerHTML=`<img src="${DB.profil.foto}" style="width:40px;height:40px;border-radius:50%;object-fit:cover">`;
    btn.style.background="transparent";
  } else {
    btn.innerHTML=DB.profil.emoji||"🙂";
    btn.style.background="";
  }
}
async function uploadProfilFoto(ev){
  const file=ev.target.files[0];if(!file)return;
  try{
    const resized=await resizeImage(file);
    DB.profil.foto=resized;
    save();
    updateAvatar();
    renderEinstellungen();
    showBackupToast("✅ Profilfoto gespeichert!");
  }catch(e){showBackupToast("❌ Fehler beim Laden des Fotos");}
  ev.target.value="";
}
async function changePassword(){
  const st=document.getElementById("pw_change_status");
  const neu=document.getElementById("pw_neu")?.value;
  const wdh=document.getElementById("pw_wdh")?.value;
  if(!neu||!wdh){st.textContent="❌ Bitte alle Felder ausfüllen.";return;}
  if(neu.length<6){st.textContent="❌ Mindestens 6 Zeichen.";return;}
  if(neu!==wdh){st.textContent="❌ Passwörter stimmen nicht überein.";return;}
  if(!sb){st.style.color="var(--warn)";st.textContent="⚠️ Keine Verbindung zu Supabase — Passwort kann offline nicht geändert werden.";return;}
  const{error}=await sb.auth.updateUser({password:neu});
  if(error){st.style.color="var(--danger)";st.textContent="❌ "+error.message;return;}
  st.style.color="var(--accent2)"; st.textContent="✅ Passwort geändert!";
  document.getElementById("pw_neu").value=""; document.getElementById("pw_wdh").value="";
}

/* ===== KONTOINFO IN EINSTELLUNGEN ===== */
function sbAccountInfo(){
  if(!_sbUser)return"";
  return`<div class="card" style="border-left:4px solid var(--accent2)">
    <div style="display:flex;align-items:center;gap:12px">
      <div style="font-size:32px">☁️</div>
      <div style="flex:1">
        <div style="font-weight:700">Eingeloggt als</div>
        <div class="muted" style="font-size:13px">${esc(_sbUser.email||"")}</div>
        <div class="muted" style="font-size:11px;margin-top:2px">✅ Daten werden automatisch in der Cloud gespeichert</div>
      </div>
    </div>
  </div>`;
}

