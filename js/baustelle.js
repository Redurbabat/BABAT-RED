/* ===================== 3) BAUSTELLE ===================== */
let bView="tag"; let bRefDate=iso(new Date()); let bSite="alle";
function renderBaustelle(){ const el=document.getElementById("view-baustelle");
  el.innerHTML=`${backupBanner()}<h1>🏗️ Baustelle</h1>
    <div class="card"><h2>Arbeitstag erfassen</h2>
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <button class="ok" style="flex:1" onclick="stempelStart()">▶️ Jetzt starten</button>
        <button class="grad" style="flex:1" onclick="stempelEnde()">⏹️ Jetzt beenden</button>
      </div>
      <div class="row"><div class="field"><label>Typ</label><select id="b_typ" onchange="toggleArbeitTyp()"><option value="arbeit">🏗️ Arbeit</option><option value="krank">🤒 Krank</option><option value="urlaub">🏖️ Urlaub/Ferien</option><option value="feiertag">🎉 Feiertag</option></select></div><div class="field"><label>Projekt-Nr. (optional)</label><input id="b_projektNr" placeholder="z.B. P.0953318.B.58"></div></div>
      <div class="row"><div class="field" style="max-width:150px"><label>Datum</label><input type="date" id="b_date" value="${bRefDate}"></div><div class="field" style="max-width:110px"><label>Beginn</label><input type="time" id="b_start"></div><div class="field" style="max-width:110px"><label>Ende</label><input type="time" id="b_end"></div><div class="field" style="max-width:110px"><label>Pause (Min)</label><input type="number" id="b_pause" value="0" min="0"></div></div>
      <div class="row"><div class="field"><label>Baustelle</label><select id="b_site">${DB.baustellen.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></div><div class="field" style="max-width:130px"><label>Kilometer</label><input type="number" id="b_km" value="0" min="0" step="0.1"></div><div class="field" style="max-width:120px"><label>🍴 Verpflegung</label><input type="number" id="b_spesen" value="0" min="0" step="0.5" placeholder="CHF"></div><div class="field"><label>Wetter</label><input id="b_wetter" placeholder="z.B. sonnig, 20°C"></div></div>
      <div class="field"><label>Was wurde gemacht?</label><textarea id="b_desc" placeholder="Tätigkeiten, Notizen..."></textarea></div>
      <div class="field"><label>Fotos</label><div style="display:flex;gap:8px;align-items:center"><input type="file" id="b_fotos" accept="image/*" multiple style="flex:1"><button type="button" class="ghost small" onclick="openCamera('b_fotos')">📷 Kamera</button></div></div>
      <button class="ok" onclick="addArbeit()">＋ Speichern</button>
      <button class="ghost" onclick="manageSites()">🏢 Baustellen verwalten</button>
      <button class="ghost" onclick="showKollegen()">👷 Kollegen</button>
      <button class="ghost" onclick="showMaterialien()">🔧 Materialien</button></div>
    ${ueberstundenKonto()}
    ${urlaubsZaehler()}
    <div class="tabs">${["tag","woche","monat","jahr"].map(v=>`<button class="${bView===v?'active grad':''}" onclick="setBView('${v}')">${({tag:"Tag",woche:"Woche",monat:"Monat",jahr:"Jahr"})[v]}</button>`).join("")}
      <span style="flex:1"></span><select id="b_filter" style="max-width:170px" onchange="bSite=this.value;renderBaustelleContent()"><option value="alle" ${bSite==='alle'?'selected':''}>Alle Baustellen</option>${DB.baustellen.map(s=>`<option value="${s.id}" ${bSite===s.id?'selected':''}>${esc(s.name)}</option>`).join("")}</select></div>
    <div class="card" style="display:flex;align-items:center;gap:10px"><button class="ghost small" onclick="navDate(-1)">◀</button><strong id="b_label" style="flex:1;text-align:center"></strong><button class="ghost small" onclick="navDate(1)">▶</button><button class="ghost small" onclick="bRefDate='${iso(new Date())}';renderBaustelle()">Heute</button><button class="ghost small" onclick="printStundenPro()">📄 PDF</button><button class="ghost small" onclick="shareStundenzettel()">💬 WhatsApp</button></div>
    <div class="card"><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:8px;letter-spacing:.05em">🌤️ WETTER DIESE WOCHE</div><div id="baustelle_wetter"><span class="muted" style="font-size:12px">⏳ Lädt…</span></div></div>
    <div id="b_content"></div>`;
  renderBaustelleContent(); fetchWetter(); loadBaustelleWetter(); }
function setBView(v){ bView=v; renderBaustelle(); }
function navDate(dir){ const d=new Date(bRefDate); if(bView==="tag")d.setDate(d.getDate()+dir); else if(bView==="woche")d.setDate(d.getDate()+7*dir); else if(bView==="monat")d.setMonth(d.getMonth()+dir); else d.setFullYear(d.getFullYear()+dir); bRefDate=iso(d); renderBaustelle(); }
function bRange(){ const d=new Date(bRefDate); let from,to,labelTxt;
  if(bView==="tag"){from=to=bRefDate;labelTxt=fmtDate(bRefDate)+" ("+weekday(bRefDate)+")";}
  else if(bView==="woche"){const wd=(d.getDay()+6)%7;const s=addDays(d,-wd);const e=addDays(s,6);from=iso(s);to=iso(e);labelTxt=`Woche: ${fmtDate(from)} – ${fmtDate(to)}`;}
  else if(bView==="monat"){from=iso(new Date(d.getFullYear(),d.getMonth(),1));to=iso(new Date(d.getFullYear(),d.getMonth()+1,0));labelTxt=d.toLocaleDateString("de-DE",{month:"long",year:"numeric"});}
  else {from=`${d.getFullYear()}-01-01`;to=`${d.getFullYear()}-12-31`;labelTxt=`Jahr ${d.getFullYear()}`;}
  return {from,to,labelTxt}; }
function bEntries(from,to){ return DB.baustelle.filter(e=>e.date>=from&&e.date<=to&&(bSite==="alle"||e.siteId===bSite)).sort((a,b)=>(b.date+(b.start||"")).localeCompare(a.date+(a.start||""))); }
function renderBaustelleContent(){ const cont=document.getElementById("b_content"),label=document.getElementById("b_label"); const {from,to,labelTxt}=bRange(); label.textContent=labelTxt;
  const inRange=bEntries(from,to); const totalH=inRange.reduce((s,e)=>s+entryHours(e),0); const days=new Set(inRange.map(e=>e.date)).size; const avg=days?totalH/days:0;
  const lohn=parseFloat(DB.settings.lohn)||0; const sollTag=parseFloat(DB.settings.sollProTag)||0; const sollWoche=parseFloat(DB.settings.sollProWoche)||0;
  // Soll je nach Ansicht: Tag = 8h, Woche = 40h, Monat/Jahr = Arbeitstage × 8h
  let sollGes=0;
  if(bView==="tag") sollGes=sollTag;
  else if(bView==="woche") sollGes=sollWoche;
  else sollGes=days*sollTag;
  const diff=totalH-sollGes; const totalKm=inRange.reduce((s,e)=>s+(parseFloat(e.km)||0),0);
  // ===== TEMPUS SUMMARY BAR =====
  let html=`<div class="tps-summary"><div class="row2">
    <div class="item"><span class="ic">🕐</span><span>${totalH.toFixed(2)} h<span class="sub">Geleistet</span></span></div>
    ${sollGes>0?`<div class="item"><span class="ic">🚩</span><span>${sollGes.toFixed(2)} h<span class="sub">Soll</span></span></div>`:""}
    ${lohn>0?`<div class="item"><span class="ic">💰</span><span>${(totalH*lohn).toFixed(2)}<span class="sub">Verdienst €</span></span></div>`:""}
    <div class="item"><span class="ic">🚗</span><span>${totalKm.toFixed(0)} km<span class="sub">Fahrt</span></span></div>
    ${(()=>{const sp=inRange.reduce((s,e)=>s+(parseFloat(e.spesen)||0),0);return sp>0?`<div class="item"><span class="ic">🍴</span><span>${sp.toFixed(2)}<span class="sub">Verpflegung</span></span></div>`:"";})()}
    ${sollGes>0?`<div class="item"><span class="ic">${diff>=0?"📈":"📉"}</span><span style="color:${diff>=0?"#bbf7d0":"#fecaca"}">${diff>=0?"+":""}${diff.toFixed(2)} h<span class="sub">${diff>=0?"Überstunden":"Minus"}</span></span></div>`:""}
  </div></div>`;

  if(bView==="tag"){
    // ===== TIMELINE TAGESANSICHT =====
    const de=inRange.slice().sort((a,b)=>(a.start||"").localeCompare(b.start||""));
    const startH=6,endH=20,pxH=60;
    let times=de.flatMap(e=>[e.start,e.end]).filter(Boolean);
    let minH=startH,maxH=endH;
    times.forEach(t=>{const h=parseInt(t.split(":")[0]);if(h<minH)minH=h;if(h+1>maxH)maxH=h+1;});
    minH=Math.min(minH,startH);maxH=Math.max(maxH,endH);
    const hours=[];for(let h=minH;h<=maxH;h++)hours.push(h);
    const toY=(t)=>{const[h,m]=t.split(":").map(Number);return((h-minH)*60+m)*(pxH/60);};
    html+=`<div class="tps-day-hdr"><div style="font-weight:800;font-size:16px">${weekday(bRefDate)}</div><div style="font-size:13px;color:var(--muted)">${fmtDate(bRefDate)}</div><div style="margin-top:6px;font-weight:700">🕐 ${totalH.toFixed(2)} h${sollGes>0?` · 🚩 ${sollGes.toFixed(2)} h`:""}</div></div>`;
    html+=`<div class="tps-timeline"><div class="tps-hours">${hours.map(h=>`<div class="tps-hour">${String(h).padStart(2,"0")}:00</div>`).join("")}</div><div class="tps-track" style="height:${hours.length*pxH}px">`;
    hours.forEach((h,i)=>{html+=`<div class="hline" style="top:${i*pxH}px"></div>`;});
    // Jetzt-Linie
    const now=new Date();if(bRefDate===iso(now)){const ny=((now.getHours()-minH)*60+now.getMinutes())*(pxH/60);if(ny>=0&&ny<=hours.length*pxH)html+=`<div class="tps-now" style="top:${ny}px"></div>`;}
    de.forEach(e=>{
      if(!e.start||!e.end){return;}
      const y=toY(e.start);const h2=Math.max(44,(entryHours(e)+(e.pause||0)/60)*pxH);
      const hrs=entryHours(e);const hh=Math.floor(hrs);const mm=Math.round((hrs-hh)*60);
      const durTxt=`${hh} h${mm?" "+mm+" min":""} (${hrs.toFixed(2)} h)`;
      const eingereicht=e.status==="eingereicht";
      html+=`<div class="tps-ev" style="top:${y}px;height:${h2}px;border-color:${siteColor(e.siteId)}" onclick="editArbeit('${e.id}')">
        <div style="position:absolute;top:8px;right:10px;display:flex;gap:6px;font-size:13px">
          <span title="${eingereicht?"Eingereicht":"Noch nicht eingereicht"}" style="${eingereicht?"":"opacity:.3"}">🚩</span>
          <span title="Erfasst">🕐</span>
        </div>
        ${e.projektNr?`<div class="site">${esc(e.projektNr)}</div>`:`<div class="site">${esc(siteName(e.siteId))}</div>`}
        ${e.projektNr?`<div class="meta" style="font-weight:600;color:var(--txt)">${esc(siteName(e.siteId))}${e.desc?" – "+esc(e.desc.slice(0,30)):""}</div>`:(e.desc?`<div class="meta">${esc(e.desc.slice(0,40))}</div>`:"")}
        <div class="meta" style="margin-top:2px">${durTxt}</div>
      </div>`;
    });
    html+=`</div></div>`;
    // Einträge ohne Zeit
    const noTime=de.filter(e=>!e.start||!e.end);
    if(noTime.length)html+=`<div class="card" style="margin-top:12px">${noTime.map(e=>{const ti={krank:["🤒","Krank","#ef4444"],urlaub:["🏖️","Urlaub/Ferien","#22c55e"],feiertag:["🎉","Feiertag","#f59e0b"]}[e.typ]||["🏗️","Arbeit",""+"var(--accent)"];return `<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:var(--panel2);margin-bottom:6px;border-left:4px solid ${ti[2]}"><span style="font-size:22px">${ti[0]}</span><div style="flex:1"><div style="font-weight:700">${ti[1]}</div><div class="muted" style="font-size:12px">${esc(siteName(e.siteId))}${e.desc?` · ${esc(e.desc)}`:""}</div></div><button class="ghost small" onclick="editArbeit('${e.id}')">✏️</button><button class="danger small" onclick="delArbeit('${e.id}')">✕</button></div>`;}).join("")}</div>`;
    if(!de.length)html+=`<div class="empty">Keine Einträge an diesem Tag.<br><button class="grad" style="margin-top:12px" onclick="document.getElementById('b_date').value='${bRefDate}';document.getElementById('b_start').focus();window.scrollTo({top:0,behavior:'smooth'})">＋ Arbeitstag erfassen</button></div>`;
  }
  else if(bView==="monat"){
    // ===== MONATSKALENDER MIT EINTRÄGEN =====
    const d=new Date(bRefDate);const y=d.getFullYear(),m=d.getMonth();
    const first=new Date(y,m,1);const firstDow=(first.getDay()+6)%7;
    const daysInM=new Date(y,m+1,0).getDate();
    const byDay={};inRange.forEach(e=>{(byDay[e.date]=byDay[e.date]||[]).push(e);});
    html+=`<div class="tps-mgrid">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=>`<div class="wd">${w}</div>`).join("")}`;
    for(let i=0;i<firstDow;i++)html+=`<div class="tps-mcell other"></div>`;
    for(let day=1;day<=daysInM;day++){
      const ds=`${y}-${String(m+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
      const dow=(new Date(ds).getDay()+6)%7;const isWe=dow>=5;
      const evs=byDay[ds]||[];const dh=evs.reduce((s,e)=>s+entryHours(e),0);
      const spez=evs.find(e=>e.typ&&e.typ!=="arbeit");
      const spezIco={krank:"🤒",urlaub:"🏖️",feiertag:"🎉"}[spez?.typ];
      html+=`<div class="tps-mcell${isWe?" weekend":""}${ds===iso(new Date())?" today":""}" onclick="bRefDate='${ds}';bView='tag';renderBaustelle()">
        <div class="dn">${day}</div>
        ${spezIco?`<div style="font-size:16px;text-align:center">${spezIco}</div>`:""}
        ${dh>0?`<div class="badge">${dh.toFixed(1)}h</div>`:""}
        ${evs.length>1?`<div style="font-size:9px;color:var(--muted);text-align:center">${evs.length}×</div>`:""}
      </div>`;
    }
    html+=`</div><div class="card" style="margin-top:12px;display:flex;justify-content:space-between"><span class="muted">Monat gesamt</span><strong>${totalH.toFixed(1)} h · ${days} Tage</strong></div>`;
  }
  else if(bView==="jahr"){
    const mon=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"]; html+=`<div class="card"><h2>12 Monate</h2><table><thead><tr><th>Monat</th><th>Std.</th><th>Tage</th><th>Ø/Tag</th>${lohn>0?"<th>€</th>":""}</tr></thead><tbody>`;
    for(let mm=0;mm<12;mm++){ const me=inRange.filter(e=>new Date(e.date).getMonth()===mm); const mh=me.reduce((s,e)=>s+entryHours(e),0); const md=new Set(me.map(e=>e.date)).size; html+=`<tr onclick="bRefDate='${new Date().getFullYear()}-${String(mm+1).padStart(2,'0')}-01';bView='monat';renderBaustelle()" style="cursor:pointer"><td><strong>${mon[mm]}</strong></td><td>${mh.toFixed(1)}</td><td>${md}</td><td>${md?(mh/md).toFixed(1):"–"}</td>${lohn>0?`<td>${(mh*lohn).toFixed(0)}</td>`:""}</tr>`; } html+=`</tbody></table></div>`;
  }
  else { // woche — Liste
    const byDay={}; inRange.forEach(e=>{(byDay[e.date]=byDay[e.date]||[]).push(e);}); const keys=Object.keys(byDay).sort((a,b)=>b.localeCompare(a));
    if(!keys.length)html+='<div class="empty">Keine Einträge in dieser Woche.</div>';
    else keys.forEach(dk=>{ const de=byDay[dk]; const dh=de.reduce((s,e)=>s+entryHours(e),0);
      html+=`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0" onclick="bRefDate='${dk}';bView='tag';renderBaustelle()" style="cursor:pointer">📄 ${fmtDate(dk)} <span class="muted">(${weekday(dk)})</span></h3><div style="display:flex;gap:6px;align-items:center"><button class="ghost small" onclick="tagesBerichtPDF('${dk}')">📄</button><span class="pill grad" style="color:#fff">${dh.toFixed(1)} h</span></div></div>`;
      de.forEach(e=>{ html+=`<div style="border-top:1px solid var(--border);margin-top:10px;padding-top:10px"><div class="row"><div><span class="muted">Zeit</span><br>${e.start||"–"} – ${e.end||"–"} <span class="pill">${entryHours(e).toFixed(1)} h</span> ${e.pause?`<span class="muted">(${e.pause} Min Pause)</span>`:""}</div><div style="flex:0;display:flex;gap:6px"><button class="ghost small" onclick="editArbeit('${e.id}')">✏️</button><button class="danger small" onclick="delArbeit('${e.id}')">✕</button></div></div>
        <div class="muted" style="margin-top:4px">${esc(siteName(e.siteId))}${e.km?` · ${e.km} km`:""}${e.wetter?` · ${esc(e.wetter)}`:""}</div>${e.desc?`<p style="margin-top:6px">${esc(e.desc)}</p>`:""}${e.fotos&&e.fotos.length?`<div class="photos">${e.fotos.map((f,fi)=>`<div style="position:relative;display:inline-block"><img src="${f}" onclick="lightbox('${f}')"><button onclick="delFoto('${e.id}',${fi})" style="position:absolute;top:3px;right:3px;background:rgba(0,0,0,.6);color:#fff;border:none;border-radius:50%;width:20px;height:20px;font-size:11px;cursor:pointer;padding:0;line-height:20px;text-align:center">✕</button></div>`).join("")}</div>`:""}</div>`; });
      html+=`</div>`; }); }
  cont.innerHTML=html; }
function editArbeit(id){ const e=DB.baustelle.find(x=>x.id===id); if(!e)return;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">✏️ Eintrag bearbeiten</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div class="row" style="margin-top:12px"><div class="field"><label>Datum</label><input type="date" id="eb_date" value="${e.date}"></div><div class="field" style="max-width:110px"><label>Beginn</label><input type="time" id="eb_start" value="${e.start||""}"></div><div class="field" style="max-width:110px"><label>Ende</label><input type="time" id="eb_end" value="${e.end||""}"></div></div>
    <div class="row"><div class="field" style="max-width:110px"><label>Pause (Min)</label><input type="number" id="eb_pause" value="${e.pause||0}"></div><div class="field"><label>Baustelle</label><select id="eb_site">${DB.baustellen.map(s=>`<option value="${s.id}" ${s.id===e.siteId?"selected":""}>${esc(s.name)}</option>`).join("")}</select></div><div class="field" style="max-width:90px"><label>Km</label><input type="number" id="eb_km" value="${e.km||0}"></div><div class="field" style="max-width:110px"><label>🍴 Verpfleg.</label><input type="number" id="eb_spesen" step="0.5" value="${e.spesen||0}"></div></div>
    <div class="row"><div class="field"><label>Typ</label><select id="eb_typ"><option value="arbeit" ${(e.typ||"arbeit")==="arbeit"?"selected":""}>🏗️ Arbeit</option><option value="krank" ${e.typ==="krank"?"selected":""}>🤒 Krank</option><option value="urlaub" ${e.typ==="urlaub"?"selected":""}>🏖️ Urlaub</option><option value="feiertag" ${e.typ==="feiertag"?"selected":""}>🎉 Feiertag</option></select></div><div class="field"><label>Projekt-Nr.</label><input id="eb_projektNr" value="${esc(e.projektNr||"")}" placeholder="P.0953318.B.58"></div></div>
    <div class="field"><label>Status</label><select id="eb_status"><option value="erfasst" ${(e.status||"erfasst")==="erfasst"?"selected":""}>🕐 Erfasst</option><option value="eingereicht" ${e.status==="eingereicht"?"selected":""}>🚩 Eingereicht</option></select></div>
    <div class="field"><label>Tätigkeit</label><textarea id="eb_desc">${esc(e.desc||"")}</textarea></div>
    <button class="ok" style="width:100%" onclick="saveEditArbeit('${id}')">💾 Speichern</button>
  </div></div>`; }
function saveEditArbeit(id){ const e=DB.baustelle.find(x=>x.id===id); if(!e)return; e.date=val("eb_date");e.start=val("eb_start");e.end=val("eb_end");e.pause=parseInt(val("eb_pause"))||0;e.siteId=val("eb_site");e.km=parseFloat(val("eb_km"))||0;e.spesen=parseFloat(val("eb_spesen"))||0;e.typ=val("eb_typ")||"arbeit";e.projektNr=val("eb_projektNr");e.status=val("eb_status")||"erfasst";e.desc=val("eb_desc"); save(); closeModal(); renderBaustelle(); }
function entryHours(e){ if(!e.start||!e.end)return 0; const[sh,sm]=e.start.split(":").map(Number),[eh,em]=e.end.split(":").map(Number); let m=(eh*60+em)-(sh*60+sm); if(m<0)m+=1440; m-=(e.pause||0); return Math.max(0,m/60); }
async function addArbeit(){ const date=val("b_date"); if(!date){alert("Bitte Datum wählen.");return;} const files=document.getElementById("b_fotos").files; const fotos=[]; for(const f of files){try{fotos.push(await resizeImage(f));}catch(e){}}
  const entry={id:uid(),date,typ:val("b_typ")||"arbeit",projektNr:val("b_projektNr"),status:"erfasst",start:val("b_start"),end:val("b_end"),pause:parseInt(val("b_pause"))||0,siteId:val("b_site"),km:parseFloat(val("b_km"))||0,spesen:parseFloat(val("b_spesen"))||0,wetter:val("b_wetter"),desc:val("b_desc"),fotos};
  DB.baustelle.push(entry); save(); bRefDate=date; renderBaustelle(); showSuccess("Eintrag gespeichert!");
  if(entry.typ==="arbeit"&&typeof checkFeierabendAlarm==="function")try{checkFeierabendAlarm(entry);}catch(e){} }
function toggleArbeitTyp(){ const typ=val("b_typ"); const isWork=typ==="arbeit"; ["b_start","b_end","b_pause","b_km","b_wetter"].forEach(id=>{const el=document.getElementById(id);if(el)el.closest(".field").style.opacity=isWork?"1":".4";}); }
function stempelStart(){ const now=new Date(); const t=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"); document.getElementById("b_date").value=iso(now); document.getElementById("b_start").value=t; localStorage.setItem("b_stempel_start",t+"|"+iso(now)); showSuccess("▶️ Gestartet um "+t); }
function stempelEnde(){ const now=new Date(); const t=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"); const saved=localStorage.getItem("b_stempel_start"); if(saved){const[st,sd]=saved.split("|");document.getElementById("b_date").value=sd;document.getElementById("b_start").value=st;} document.getElementById("b_end").value=t; localStorage.removeItem("b_stempel_start"); showSuccess("⏹️ Beendet um "+t+" — jetzt Speichern!"); }
function delArbeit(id){ if(!confirm("Eintrag löschen?"))return; DB.baustelle=DB.baustelle.filter(e=>e.id!==id); save(); renderBaustelleContent(); }
function siteName(id){ const s=DB.baustellen.find(x=>x.id===id); return s?s.name:"Standard"; }
const SITE_COLORS=["#d62976","#4f5bd5","#22c55e","#f59e0b","#06b6d4","#a855f7","#ef4444","#14b8a6","#f97316","#8b5cf6"];
function siteColor(id){ const s=DB.baustellen.find(x=>x.id===id); if(s&&s.color)return s.color; const i=DB.baustellen.findIndex(x=>x.id===id); return SITE_COLORS[(i<0?0:i)%SITE_COLORS.length]; }
function manageSites(){ document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🏢 Baustellen</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div id="sites_list" style="margin-top:12px"></div><div class="row" style="margin-top:10px"><div class="field" style="margin:0"><input id="site_name" placeholder="Name der Baustelle"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSite()">＋</button></div></div></div></div>`; renderSitesList(); }
function renderSitesList(){ const el=document.getElementById("sites_list"); if(!el)return; el.innerHTML=DB.baustellen.map(s=>`<div style="display:flex;gap:9px;align-items:center;padding:8px;border-radius:11px;background:var(--panel2);margin-bottom:7px"><input value="${esc(s.name)}" style="flex:1" onchange="renameSite('${s.id}',this.value)"><button class="danger small" onclick="delSite('${s.id}')">✕</button></div>`).join(""); }
function addSite(){ const n=val("site_name"); if(!n)return; DB.baustellen.push({id:uid(),name:n}); save(); renderSitesList(); renderBaustelle(); manageSites(); }
function renameSite(id,v){ const s=DB.baustellen.find(x=>x.id===id); if(s){s.name=v;save();renderBaustelle();} }
function delSite(id){ if(DB.baustellen.length<=1){alert("Mindestens eine Baustelle nötig.");return;} if(!confirm("Baustelle löschen? Einträge bleiben erhalten."))return; DB.baustellen=DB.baustellen.filter(s=>s.id!==id); save(); renderSitesList(); renderBaustelle(); manageSites(); }
function printStunden(){ const {from,to,labelTxt}=bRange(); const inRange=[...bEntries(from,to)].sort((a,b)=>(a.date+(a.start||"")).localeCompare(b.date+(b.start||""))); const lohn=parseFloat(DB.settings.lohn)||0; const totalH=inRange.reduce((s,e)=>s+entryHours(e),0);
  let rows=inRange.map(e=>`<tr><td>${fmtDate(e.date)}</td><td>${weekday(e.date)}</td><td>${e.start||""}–${e.end||""}</td><td>${e.pause||0} min</td><td>${entryHours(e).toFixed(2)} h</td><td>${siteName(e.siteId)}</td><td>${esc(e.desc||"")}</td></tr>`).join("");
  const w=window.open(); if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<html><head><title>Stundenzettel ${labelTxt}</title><style>body{font-family:sans-serif;padding:24px;color:#111}h1{font-size:18px}table{width:100%;border-collapse:collapse;font-size:13px;margin-top:12px}th,td{border:1px solid #ccc;padding:6px;text-align:left}th{background:#eee}.tot{font-weight:bold;margin-top:14px;font-size:15px}</style></head><body><h1>Stundenzettel — ${esc(DB.profil.name||"")}</h1><div>Zeitraum: ${labelTxt}${bSite!=="alle"?" · "+esc(siteName(bSite)):""}</div><table><thead><tr><th>Datum</th><th>Tag</th><th>Zeit</th><th>Pause</th><th>Stunden</th><th>Baustelle</th><th>Tätigkeit</th></tr></thead><tbody>${rows}</tbody></table><div class="tot">Gesamt: ${totalH.toFixed(2)} h${lohn>0?` · Verdienst: ${(totalH*lohn).toFixed(2)} €`:""}</div><p style="margin-top:30px">Unterschrift: ____________________</p><script>window.print()<\/script></body></html>`); w.document.close(); }
function resizeImage(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>{ const img=new Image(); img.onload=()=>{ const max=1000; let{width:w,height:h}=img; if(w>max||h>max){if(w>h){h=h*max/w;w=max;}else{w=w*max/h;h=max;}} const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);res(c.toDataURL("image/jpeg",0.7)); }; img.onerror=rej; img.src=r.result; }; r.onerror=rej; r.readAsDataURL(file); }); }
function lightbox(src){ const d=document.createElement("div");d.className="lightbox";d.onclick=()=>d.remove();d.innerHTML=`<img src="${src}">`;document.body.appendChild(d); }
function delFoto(entryId,idx){ if(!confirm("Foto löschen?"))return; const e=DB.baustelle.find(x=>x.id===entryId); if(!e)return; e.fotos.splice(idx,1); save(); renderBaustelleContent(); }
