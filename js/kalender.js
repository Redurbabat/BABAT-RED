/* ===================== FEIERTAGE (#5) + OSTERN ===================== */
function easter(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da); }
function addDays(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x; }
function iso(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function isoWeek(d){ const t=new Date(d); t.setHours(0,0,0,0); t.setDate(t.getDate()+3-(t.getDay()+6)%7); const w1=new Date(t.getFullYear(),0,4); return 1+Math.round(((t-w1)/86400000-3+(w1.getDay()+6)%7)/7); }
function holidaysForYear(y){ const e=easter(y); return [
  {title:"Neujahr",date:`${y}-01-01`},{title:"Karfreitag",date:iso(addDays(e,-2))},{title:"Ostermontag",date:iso(addDays(e,1))},
  {title:"Tag der Arbeit",date:`${y}-05-01`},{title:"Christi Himmelfahrt",date:iso(addDays(e,39))},{title:"Pfingstmontag",date:iso(addDays(e,50))},
  {title:"Tag der dt. Einheit",date:`${y}-10-03`},{title:"1. Weihnachtstag",date:`${y}-12-25`},{title:"2. Weihnachtstag",date:`${y}-12-26`}
].map(h=>({...h,id:"hol_"+h.date,catId:"_feiertag",_holiday:true})); }

/* ===== BASEL-STADT SCHULFERIEN (AGS Basel) ===== */
function baselFerien(y){
  const ferien=[];
  const add=(title,from,to)=>{
    let d=new Date(from);const end=new Date(to);
    while(d<=end){ferien.push({title,date:iso(d),id:"bs_"+iso(d),catId:"k2",color:"#22c55e",_holiday:true,_ferien:true});d=addDays(d,1);}
  };
  // Fasnacht Basel (Montag nach Aschermittwoch, 3 Tage)
  const asche=new Date(easter(y));asche.setDate(asche.getDate()-46);
  const fasnacht=new Date(asche);fasnacht.setDate(fasnacht.getDate()+1);
  add("🎭 Basler Fasnacht",iso(fasnacht),iso(addDays(fasnacht,2)));
  // Frühlingsferien (~2 Wochen April)
  add("🌸 Frühlingsferien BS",`${y}-04-05`,`${y}-04-20`);
  // Sommerferien (~6 Wochen Jul-Aug)
  add("☀️ Sommerferien BS",`${y}-07-05`,`${y}-08-17`);
  // Herbstferien (~2 Wochen Okt)
  add("🍂 Herbstferien BS",`${y}-10-04`,`${y}-10-19`);
  // Weihnachtsferien
  add("🎄 Weihnachtsferien BS",`${y}-12-22`,`${y+1}-01-05`);
  // Basel-Stadt Feiertage
  [{title:"Basler Auffahrt",date:`${y}-05-29`},{title:"Bundesfeiertag CH",date:`${y}-08-01`}].forEach(h=>{
    ferien.push({...h,id:"bsh_"+h.date,catId:"_feiertag",_holiday:true});
  });
  return ferien;
}

function holidaysInRange(from,to){
  const y1=+from.slice(0,4),y2=+to.slice(0,4);
  let out=[];
  for(let y=y1;y<=y2;y++){
    out=out.concat(holidaysForYear(y));
    if(DB.settings.baselFerien)out=out.concat(baselFerien(y));
  }
  return out.filter(h=>h.date>=from&&h.date<=to);
}

/* ===================== WIEDERHOLUNG ===================== */
function expandEvents(from,to){ const out=[];
  DB.kalender.forEach(e=>{ const r=e.recur||"none";
    if(r==="none"){ if((e.endDate||e.date)>=from && e.date<=to) out.push(e); return; }
    if(r==="yearly"){ const y1=+from.slice(0,4),y2=+to.slice(0,4); for(let y=y1;y<=y2;y++){ const ds=e.date.replace(/^\d{4}/,y); if(ds>=from&&ds<=to) out.push({...e,date:ds,_recurFrom:e.id}); } return; }
    let cur=new Date(e.date); const limit=new Date(Math.min(new Date(to).getTime(), e.recurUntil?new Date(e.recurUntil).getTime():new Date(to).getTime())); let g=0;
    while(cur<=limit && g<2000){ const ds=iso(cur); if(ds>=from) out.push({...e,date:ds,_recurFrom:e.id});
      if(r==="daily")cur=addDays(cur,1); else if(r==="weekly")cur=addDays(cur,7); else if(r==="monthly")cur.setMonth(cur.getMonth()+1); else break; g++; } });
  if(DB.settings.feiertage) out.push(...holidaysInRange(from,to));
  return out; }
function eventsOnDay(ds){ return expandEvents(ds,ds).sort((a,b)=>(a.time||"").localeCompare(b.time||"")); }

/* ===================== 1) KALENDER ===================== */
let calRef=new Date(); calRef.setDate(1); let calMode="monat";
function renderKalender(){ const el=document.getElementById("view-kalender");
  el.innerHTML=`${backupBanner()}<h1>📅 Kalender</h1>${countdownBox()}
    <div class="tabs">
      <button class="${calMode==='monat'?'active grad':''}" onclick="calMode='monat';renderKalender()">Monat</button>
      <button class="${calMode==='woche'?'active grad':''}" onclick="calMode='woche';window._weekRef=iso(calRef);renderKalender()">Woche</button>
      <button class="${calMode==='bericht'?'active grad':''}" onclick="calMode='bericht';renderKalender()">📋 Bericht</button>
      <span style="flex:1"></span>
      <button class="ghost" onclick="exportICSWithToast()" title="In Google/Apple Kalender importieren">📤 .ics</button>
      <button class="ghost" onclick="showAppQR()" title="App teilen">📱 QR</button>
      <button class="ghost" onclick="shareWhatsApp('📅 Mein Kalender-Link: https://redbbt.netlify.app')" title="Per WhatsApp teilen">💬 WhatsApp</button>
      <button class="grad" onclick="eventModal()">＋ Eintrag</button>
    </div>
    <div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      ${DB.kategorien.map(k=>`<span class="pill" style="background:${k.color};color:#fff">${esc(k.name)}</span>`).join("")}
      ${DB.settings.feiertage?`<span class="pill" style="background:#ef4444;color:#fff">Feiertag</span>`:""}</div>
      <div id="cal_body"></div></div>`;
  if(calMode==="monat")renderMonat(); else if(calMode==="woche")renderWoche(); else renderBericht(); }
function countdownBox(){ const today=iso(new Date()); const todayEvs=eventsOnDay(today).filter(e=>!e._holiday); const up=expandEvents(today, iso(addDays(new Date(),60))).filter(e=>!e._holiday&&e.date>=today).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||""))).slice(0,3);
  if(!up.length&&!todayEvs.length) return ""; return `<div class="card">${todayEvs.length?`<div style="font-size:12px;font-weight:700;color:var(--accent2);margin-bottom:${up.length?8:0}px">📌 Heute: ${todayEvs.map(e=>`${esc(e.title)}${e.time?` (${e.time.slice(0,5)})`:""}`) .join(" · ")}</div>`:""}${up.length?`<div style="display:flex;gap:10px;flex-wrap:wrap">${up.map(e=>{ const d=Math.round((new Date(e.date)-new Date(today))/86400000); const lbl=d===0?"heute":d===1?"morgen":`in ${d} Tagen`; const urgCol=d===0?"var(--danger)":d===1?"#f59e0b":catColor(e.catId); return `<div class="stat" style="flex:1"><div class="big" style="color:${urgCol}">${lbl}</div><div class="muted">${esc(e.title)}${e.time?` · ${e.time.slice(0,5)}`:""}</div></div>`; }).join("")}</div>`:""}</div>`; }
function renderMonat(){ const body=document.getElementById("cal_body"); const y=calRef.getFullYear(),m=calRef.getMonth();
  const monthName=calRef.toLocaleDateString("de-DE",{month:"long",year:"numeric"}); const first=new Date(y,m,1); const startWd=(first.getDay()+6)%7; const dim=new Date(y,m+1,0).getDate(); const wds=["Mo","Di","Mi","Do","Fr","Sa","So"]; const todayStr=iso(new Date());
  const mFrom=`${y}-${String(m+1).padStart(2,"0")}-01`;const mTo=`${y}-${String(m+1).padStart(2,"0")}-${String(dim).padStart(2,"0")}`;const mEvCnt=expandEvents(mFrom,mTo).filter(e=>!e._holiday).length;
  let html=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><button class="ghost small" onclick="calRef.setMonth(calRef.getMonth()-1);renderKalender()">◀</button><strong style="flex:1;text-align:center;font-size:16px">${monthName}</strong>${mEvCnt?`<span class="pill" style="background:var(--accent);color:#fff;font-size:11px">${mEvCnt}</span>`:""}<button class="ghost small" onclick="calRef=new Date();calRef.setDate(1);renderKalender()">Heute</button><button class="ghost small" onclick="calRef.setMonth(calRef.getMonth()+1);renderKalender()">▶</button></div><div class="calgrid">`;
  wds.forEach(w=>html+=`<div class="wd">${w}</div>`);
  for(let i=0;i<startWd;i++)html+=`<div class="cell other"></div>`;
  for(let d=1;d<=dim;d++){ const ds=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; const evs=eventsOnDay(ds); const col=(startWd+d-1)%7; const kw=col===0?isoWeek(new Date(y,m,d)):null;
    html+=`<div class="cell ${ds===todayStr?'today':''}" style="${col>=5?"background:rgba(100,100,100,.04)":""}" onclick="dayEvents('${ds}')">${kw?`<span style="display:block;font-size:9px;color:var(--muted);font-weight:700;opacity:.7;line-height:1.2">KW${kw}</span>`:"<span style=\"display:block;font-size:9px;line-height:1.2\"> </span>"}<span class="daynum">${d}</span>${evs.slice(0,3).map(e=>`<span class="ev" style="background:${catColor(e.catId)}" onclick="event.stopPropagation();${e._holiday?'':`eventModal('${e.id}')`}">${e.time?`<span style="opacity:.75;font-size:9px">${e.time.slice(0,5)} </span>`:""}${esc(e.title)}</span>`).join("")}${evs.length>3?`<span class="muted" style="font-size:10px">+${evs.length-3}</span>`:""}</div>`; }
  html+=`</div>`; body.innerHTML=html; }
function renderWoche(){ const body=document.getElementById("cal_body"); const d=new Date(calRef); /* calRef may be month-first; use a weekRef */
  const ref=window._weekRef?new Date(window._weekRef):new Date(); const wd=(ref.getDay()+6)%7; const mon=addDays(ref,-wd);
  const days=[...Array(7)].map((_,i)=>addDays(mon,i)); const wn=["Mo","Di","Mi","Do","Fr","Sa","So"]; const H0=6,H1=22;
  const weekNum=isoWeek(mon);const weekEvs=days.reduce((s,dd)=>s+eventsOnDay(iso(dd)).filter(e=>!e._holiday).length,0);
  let html=`<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><button class="ghost small" onclick="weekNav(-7)">◀</button><strong style="flex:1;text-align:center">KW ${weekNum} · ${fmtDate(iso(mon))} – ${fmtDate(iso(days[6]))}</strong>${weekEvs?`<span class="pill" style="background:var(--accent);color:#fff;font-size:11px">${weekEvs}</span>`:""}<button class="ghost small" onclick="window._weekRef=null;renderKalender()">Heute</button><button class="ghost small" onclick="weekNav(7)">▶</button></div>`;
  html+=`<div class="week"><div class="hdr"></div>${days.map((dd,i)=>`<div class="hdr">${wn[i]}<br>${dd.getDate()}.${dd.getMonth()+1}.</div>`).join("")}`;
  html+=`<div class="hcol">${[...Array(H1-H0)].map((_,i)=>`<div class="hourlbl">${H0+i}:00</div>`).join("")}</div>`;
  days.forEach(dd=>{ const ds=iso(dd); const evs=eventsOnDay(ds);
    html+=`<div class="daycol">${[...Array(H1-H0)].map(()=>`<div class="slot"></div>`).join("")}`;
    evs.forEach(e=>{ if(!e.time){ return; } const[sh,sm]=e.time.split(":").map(Number); const top=((sh+sm/60)-H0)*38; let dur=1; if(e.endTime){const[eh,em]=e.endTime.split(":").map(Number); dur=Math.max(.5,(eh+em/60)-(sh+sm/60));} const h=dur*38;
      html+=`<div class="wev" style="top:${Math.max(0,top)}px;height:${h}px;background:${catColor(e.catId)}" onclick="${e._holiday?'':`eventModal('${e.id}')`}">${e.time} ${esc(e.title)}</div>`; });
    // ganztägige / ohne Zeit oben
    const allday=evs.filter(e=>!e.time); if(allday.length){ html+=`<div style="position:absolute;top:0;left:2px;right:2px">${allday.map(e=>`<div class="wev" style="position:static;margin-bottom:2px;background:${catColor(e.catId)}" onclick="${e._holiday?'':`eventModal('${e.id}')`}">${esc(e.title)}</div>`).join("")}</div>`; }
    html+=`</div>`; });
  html+=`</div>`; body.innerHTML=html; }
function weekNav(n){ const ref=window._weekRef?new Date(window._weekRef):new Date(); window._weekRef=iso(addDays(ref,n)); renderKalender(); }
function renderBericht(){ const body=document.getElementById("cal_body"); const items=[...DB.kalender].sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||""))); const today=iso(new Date());
  const up=items.filter(i=>(i.endDate||i.date)>=today); const past=items.filter(i=>(i.endDate||i.date)<today);
  const recurring=DB.kalender.filter(e=>e.recur&&e.recur!=="none").length;
  body.innerHTML=`<div style="display:flex;gap:12px;margin-bottom:12px;flex-wrap:wrap"><div class="stat"><div class="big">${DB.kalender.length}</div><div class="muted">Einträge</div></div><div class="stat"><div class="big" style="color:var(--accent2)">${up.length}</div><div class="muted">Anstehend</div></div>${recurring?`<div class="stat"><div class="big">🔁 ${recurring}</div><div class="muted">Wiederkehrend</div></div>`:""}</div>
  <div class="field"><input id="cal_search" placeholder="🔍 Suchen..." oninput="renderBericht()" value="${esc(_calSearch)}"></div>
    <h3 style="margin:6px 0">Anstehend (${up.length})</h3>${berichtTable(filterEv(up))||'<div class="empty">Keine anstehenden Einträge.</div>'}
    ${past.length?`<h3 style="margin:16px 0 6px;opacity:.7">Vergangen (${past.length})</h3>${berichtTable(filterEv(past.reverse()))}`:""}`;
  const s=document.getElementById("cal_search"); if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);} }
let _calSearch="";
function filterEv(list){ const el=document.getElementById("cal_search"); if(el)_calSearch=el.value; const q=_calSearch.toLowerCase().trim(); if(!q)return list; return list.filter(e=>[e.title,e.ort,e.note,catName(e.catId)].join(" ").toLowerCase().includes(q)); }
function berichtTable(list){ if(!list.length)return ""; return `<table><thead><tr><th>Was</th><th>Wann</th><th>Wo</th><th>Kategorie</th><th></th></tr></thead><tbody>`+list.map(e=>`<tr><td><strong>${esc(e.title)}</strong>${e.note?`<br><span class="muted">${esc(e.note)}</span>`:""}${e.recur&&e.recur!=="none"?`<br><span class="muted">🔁 ${({daily:"täglich",weekly:"wöchentlich",monthly:"monatlich"})[e.recur]}</span>`:""}</td><td>${fmtDate(e.date)}${e.endDate&&e.endDate!==e.date?" – "+fmtDate(e.endDate):""}${e.time?`<br><span class="muted">${e.time}${e.endTime?"–"+e.endTime:""}</span>`:""}</td><td>${esc(e.ort||"–")}</td><td><span class="pill" style="background:${catColor(e.catId)};color:#fff">${esc(catName(e.catId))}</span></td><td style="white-space:nowrap"><button class="ghost small" onclick="eventModal('${e.id}')">✏️</button> <button class="danger small" onclick="delEvent('${e.id}')">✕</button></td></tr>`).join("")+`</tbody></table>`; }
function dayEvents(ds){ const evs=eventsOnDay(ds);
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">${fmtDate(ds)} <span class="muted" style="font-size:13px">${weekday(ds)}</span></h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="margin:12px 0">${evs.length?evs.map(e=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px"><span style="width:10px;height:34px;border-radius:5px;background:${catColor(e.catId)}"></span><div style="flex:1"><strong>${esc(e.title)}</strong><div class="muted">${e.time||""} ${e.ort?"· "+esc(e.ort):""} ${e._holiday?"· Feiertag":""}</div></div>${e._holiday?"":`<button class="ghost small" onclick="eventModal('${e.id}')" title="Bearbeiten">✏️</button><button class="ghost small" onclick="copyEvent('${e.id}')" title="Duplizieren">📋</button><button class="ghost small" onclick="shareTermin('${e.id}')" title="Per WhatsApp teilen">📤</button><button class="ghost small" onclick="eventQR('${e.id}')" title="QR-Code">🔳</button><button class="danger small" onclick="delEvent('${e.id}');closeModal();dayEvents('${ds}')">✕</button>`}</div>`).join(""):'<div class="empty">Keine Einträge.</div>'}</div>
    <button class="grad" style="width:100%" onclick="closeModal();eventModal(null,'${ds}')">＋ Eintrag an diesem Tag</button></div></div>`; }
function eventModal(id,presetDate){ const e=id?DB.kalender.find(x=>x.id===id):null; const today=presetDate||iso(new Date());
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">${e?"Eintrag bearbeiten":"Neuer Eintrag"}</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div class="field" style="margin-top:12px"><label>Titel (Was)</label><input id="e_title" value="${e?esc(e.title):""}" placeholder="z.B. Zahnarzt / Sommerferien"></div>
    <div class="row"><div class="field"><label>Von (Datum)</label><input type="date" id="e_date" value="${e?e.date:today}"></div><div class="field"><label>Bis (optional)</label><input type="date" id="e_endDate" value="${e&&e.endDate?e.endDate:""}"></div></div>
    <div class="row"><div class="field"><label>Von (Zeit)</label><input type="time" id="e_time" value="${e&&e.time?e.time:""}"></div><div class="field"><label>Bis (Zeit)</label><input type="time" id="e_endTime" value="${e&&e.endTime?e.endTime:""}"></div></div>
    <div class="field"><label>Ort (Wo)</label><input id="e_ort" value="${e?esc(e.ort||""):""}" placeholder="z.B. Praxis Dr. Müller"></div>
    <div class="row"><div class="field"><label>Kategorie</label><select id="e_cat">${DB.kategorien.map(k=>`<option value="${k.id}" ${e&&e.catId===k.id?"selected":""}>${esc(k.name)}</option>`).join("")}</select></div>
    <div class="field"><label>Wiederholung</label><select id="e_recur">${[["none","Keine"],["daily","Täglich"],["weekly","Wöchentlich"],["monthly","Monatlich"],["yearly","Jährlich 🎂"]].map(([v,l])=>`<option value="${v}" ${e&&e.recur===v?"selected":""}>${l}</option>`).join("")}</select></div></div>
    <div class="field"><label>Wiederholen bis (optional)</label><input type="date" id="e_recurUntil" value="${e&&e.recurUntil?e.recurUntil:""}"></div>
    <div class="field"><label>Notiz</label><textarea id="e_note" placeholder="Details...">${e?esc(e.note||""):""}</textarea></div>
    <button class="grad" style="width:100%" onclick="saveEvent('${id||""}')">💾 Speichern</button></div></div>`; }
function saveEvent(id){ const t=val("e_title"); if(!t){showBackupToast("Bitte einen Titel eingeben.");return;}
  const obj={title:t,date:val("e_date"),endDate:val("e_endDate")||"",time:val("e_time"),endTime:val("e_endTime"),ort:val("e_ort"),catId:val("e_cat"),recur:val("e_recur"),recurUntil:val("e_recurUntil")||"",note:val("e_note")};
  if(!id&&checkDuplicate(t,val("e_date"))){if(!confirm("⚠️ Ein ähnlicher Termin existiert bereits. Trotzdem hinzufügen?"))return;}
  if(id)Object.assign(DB.kalender.find(x=>x.id===id),obj); else {obj.id=uid();DB.kalender.push(obj);} save(); closeModal(); renderKalender(); }
function delEvent(id){ if(!confirm("Eintrag löschen?"))return; const e=DB.kalender.find(x=>x.id===id);if(e)addToTrash(e,"Termin"); DB.kalender=DB.kalender.filter(x=>x.id!==id); save(); renderKalender(); }
function catColor(id){ if(id==="_feiertag")return "#ef4444"; const k=DB.kategorien.find(x=>x.id===id); return k?k.color:"#888"; }
function catName(id){ if(id==="_feiertag")return "Feiertag"; const k=DB.kategorien.find(x=>x.id===id); return k?k.name:"–"; }
function exportICS(){ let ics="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//MeinOrganizer//DE\r\n";
  DB.kalender.forEach(e=>{ const dt=e.date.replace(/-/g,""); const dtend=(e.endDate||e.date).replace(/-/g,"");
    ics+="BEGIN:VEVENT\r\nUID:"+e.id+"@organizer\r\n";
    if(e.time){ ics+="DTSTART:"+dt+"T"+e.time.replace(":","")+"00\r\n"; ics+="DTEND:"+dtend+"T"+((e.endTime||e.time).replace(":",""))+"00\r\n"; }
    else { ics+="DTSTART;VALUE=DATE:"+dt+"\r\n"; const next=iso(addDays(new Date(e.endDate||e.date),1)).replace(/-/g,""); ics+="DTEND;VALUE=DATE:"+next+"\r\n"; }
    if(e.recur&&e.recur!=="none"){ const fr={daily:"DAILY",weekly:"WEEKLY",monthly:"MONTHLY"}[e.recur]; ics+="RRULE:FREQ="+fr+(e.recurUntil?";UNTIL="+e.recurUntil.replace(/-/g,"")+"T235959Z":"")+"\r\n"; }
    ics+="SUMMARY:"+icsEsc(e.title)+"\r\n"; if(e.ort)ics+="LOCATION:"+icsEsc(e.ort)+"\r\n"; if(e.note)ics+="DESCRIPTION:"+icsEsc(e.note)+"\r\n"; ics+="END:VEVENT\r\n"; });
  ics+="END:VCALENDAR"; dl(new Blob([ics],{type:"text/calendar"}),"kalender.ics"); }
function icsEsc(s){ return (s||"").replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g,"\\n"); }
