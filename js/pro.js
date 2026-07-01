/* ===== BABAT RED — PRO FEATURES ===== */

/* ============================
   CSS INJECTOR
   ============================ */
(function injectProCSS(){
  if(document.getElementById("proCSS"))return;
  const s=document.createElement("style");
  s.id="proCSS";
  s.textContent=`
@keyframes xpPop{0%{opacity:1;transform:translateY(0) scale(1)}60%{opacity:1;transform:translateY(-22px) scale(1.12)}100%{opacity:0;transform:translateY(-44px) scale(.9)}}
@keyframes barGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes bounceIn{0%{transform:scale(.3);opacity:0}50%{transform:scale(1.08)}70%{transform:scale(.94)}100%{transform:scale(1);opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes glow{0%,100%{box-shadow:0 0 0 rgba(214,41,118,0)}50%{box-shadow:0 0 22px rgba(214,41,118,.4)}}
.achievement-popup{animation:bounceIn .5s ease both}
.xp-shimmer{background:linear-gradient(90deg,#d62976 0%,#962fbf 50%,#d62976 100%);background-size:200% 100%;animation:shimmer 2.5s linear infinite}
.level-badge{display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#feda75,#d62976);color:#fff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;box-shadow:0 2px 10px rgba(214,41,118,.3)}
.flip-card{perspective:700px;cursor:pointer}
.flip-card-inner{transition:transform .55s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d;position:relative;min-height:200px}
.flip-card.flipped .flip-card-inner{transform:rotateY(180deg)}
.flip-card-front,.flip-card-back{backface-visibility:hidden;-webkit-backface-visibility:hidden;position:absolute;inset:0;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 20px;text-align:center}
.flip-card-back{transform:rotateY(180deg)}
`;
  (document.head||document.body).appendChild(s);
})();

/* ============================
   FEATURE 7 — KONFETTI
   ============================ */
function launchKonfetti(){
  const cols=["#d62976","#962fbf","#4f5bd5","#feda75","#22c55e","#f59e0b","#ef4444"];
  for(let i=0;i<70;i++){
    const el=document.createElement("div");
    el.className="confetti-piece";
    const size=6+Math.random()*9;
    el.style.cssText=`left:${Math.random()*100}%;width:${size}px;height:${size}px;background:${cols[i%cols.length]};animation-delay:${Math.random()*.8}s;animation-duration:${2+Math.random()*1.5}s;border-radius:${Math.random()>.5?"50%":"3px"}`;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),4000);
  }
}

/* ============================
   FEATURE 8+9 — XP, LEVEL, ACHIEVEMENTS
   ============================ */
const XP_ACTIONS={
  vokabel_richtig:5,hausaufgabe_erledigt:15,note_eingetragen:10,
  gewohnheit_check:10,tagebuch_eintrag:20,pruefung_bestanden:50,
  streak_7tage:100,streak_30tage:500,lernzeit_30min:25,
};

const ACHIEVEMENTS=[
  {id:"erste_ha",name:"Erster Schritt",desc:"Erste Hausaufgabe erledigt",ico:"🎯",xp:50},
  {id:"5_ha",name:"Fleißig!",desc:"5 Hausaufgaben erledigt",ico:"📚",xp:100},
  {id:"20_ha",name:"Hausaufgaben-Profi",desc:"20 Hausaufgaben erledigt",ico:"🏆",xp:250},
  {id:"100_vokabeln",name:"Sprachgenie",desc:"100 Vokabeln gelernt",ico:"🌍",xp:200},
  {id:"note_1",name:"Einser!",desc:"Eine sehr gute Note eingetragen",ico:"⭐",xp:150},
  {id:"streak_7",name:"Eine Woche stark",desc:"7 Tage Streak",ico:"🔥",xp:100},
  {id:"streak_30",name:"Monatlich",desc:"30 Tage Streak",ico:"💎",xp:500},
  {id:"level_5",name:"Level 5 erreicht",desc:"Du bist auf Level 5!",ico:"🚀",xp:0},
  {id:"level_10",name:"Level 10 erreicht",desc:"Du bist auf Level 10!",ico:"👑",xp:0},
  {id:"tagebuch_10",name:"Tagebuchschreiber",desc:"10 Tagebucheinträge",ico:"📓",xp:150},
  {id:"gewohnheit_21",name:"Gewohnheitstier",desc:"21 Tage Streak erreicht",ico:"🌱",xp:200},
  {id:"viel_gelernt",name:"Lernmaschine",desc:"500 XP in einer Woche",ico:"🧠",xp:300},
];

function _xpData(){
  if(!DB.settings)DB.settings={};
  if(!DB.settings.xp)DB.settings.xp={total:0,level:1,weekXP:0,weekStart:new Date().toISOString().slice(0,10),achievements:[]};
  return DB.settings.xp;
}

function _levelFromXP(xp){return Math.floor(Math.sqrt((xp||0)/50))+1;}
function _xpForLevel(lvl){return Math.pow((lvl-1),2)*50;}

function addXP(action,_silent){
  const pts=XP_ACTIONS[action];if(!pts)return;
  const d=_xpData();
  const oldLvl=_levelFromXP(d.total);
  d.total=(d.total||0)+pts;
  const newLvl=_levelFromXP(d.total);
  d.level=newLvl;
  // week tracking
  const ws=d.weekStart||"";
  const today=new Date().toISOString().slice(0,10);
  const diff=(new Date(today)-new Date(ws))/(86400000);
  if(diff>=7){d.weekXP=pts;d.weekStart=today;}else{d.weekXP=(d.weekXP||0)+pts;}
  if(typeof save==="function")save();
  if(!_silent){_showXPPop(pts);if(newLvl>oldLvl)setTimeout(()=>_showLevelUp(newLvl),700);}
  setTimeout(checkAchievements,200);
}

function _showXPPop(pts){
  const el=document.createElement("div");
  el.textContent=`+${pts} XP`;
  el.style.cssText="position:fixed;top:72px;right:16px;background:linear-gradient(135deg,#d62976,#4f5bd5);color:#fff;font-weight:800;font-size:13px;padding:6px 14px;border-radius:999px;z-index:9999;pointer-events:none;animation:xpPop .9s ease forwards;box-shadow:0 4px 14px rgba(214,41,118,.35)";
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),950);
}

function _showLevelUp(level){
  launchKonfetti();
  const el=document.createElement("div");
  el.className="modal";
  el.innerHTML=`<div class="card" style="max-width:320px;width:100%;text-align:center;animation:bounceIn .5s ease both"><div style="font-size:64px;margin-bottom:8px">🚀</div><div style="font-size:24px;font-weight:800;margin-bottom:4px">Level ${level}!</div><div style="color:var(--muted);font-size:14px;margin-bottom:18px">Du hast Level ${level} erreicht!</div><button onclick="this.closest('.modal').remove()" class="grad" style="width:100%">Weiter geht's!</button></div>`;
  el.onclick=(e)=>{if(e.target===el)el.remove();};
  document.body.appendChild(el);
}

function checkAchievements(){
  const d=_xpData();
  const done=new Set(d.achievements||[]);
  const db=typeof DB!=="undefined"?DB:{};
  const haCount=(db.hausaufgaben||[]).filter(h=>h.done).length;
  const vokCount=Object.values(db.sprachen||{}).reduce((s,l)=>(l.stats?.wörterGelernt||0)+s,0);
  const noten=db.noten||[];
  const note1=noten.some(n=>parseFloat(n.wert)<=1.5);
  const streak=db.settings?.streak||0;
  const tbCount=(db.tagebuch||[]).length;
  const level=d.level||1;
  const map={erste_ha:haCount>=1,"5_ha":haCount>=5,"20_ha":haCount>=20,"100_vokabeln":vokCount>=100,note_1:note1,streak_7:streak>=7,streak_30:streak>=30,level_5:level>=5,level_10:level>=10,tagebuch_10:tbCount>=10,gewohnheit_21:streak>=21,viel_gelernt:(d.weekXP||0)>=500};
  const news=[];
  for(const[id,met]of Object.entries(map)){if(met&&!done.has(id)){done.add(id);news.push(ACHIEVEMENTS.find(a=>a.id===id));}}
  if(news.length){d.achievements=[...done];if(typeof save==="function")save();news.forEach((a,i)=>{if(a)setTimeout(()=>showAchievementUnlocked(a),i*2200);});}
}

function showAchievementUnlocked(ach){
  const el=document.createElement("div");
  el.className="achievement-popup";
  el.style.cssText="position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:14px 18px;z-index:9997;display:flex;align-items:center;gap:12px;box-shadow:0 8px 32px rgba(0,0,0,.2);max-width:320px;width:calc(100% - 32px)";
  el.innerHTML=`<div style="font-size:40px">${ach.ico}</div><div><div style="font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin-bottom:2px">ACHIEVEMENT FREIGESCHALTET</div><div style="font-weight:800;font-size:14px">${ach.name}</div><div style="font-size:12px;color:var(--muted)">${ach.desc}</div></div>`;
  document.body.appendChild(el);
  setTimeout(()=>{el.style.transition="opacity .3s,transform .3s";el.style.opacity="0";el.style.transform="translateX(-50%) translateY(12px)";setTimeout(()=>el.remove(),320);},3600);
}

function renderXPBar(){
  const d=_xpData();
  const lvl=d.level||1;
  const cur=d.total||0;
  const curXP=_xpForLevel(lvl);
  const nxtXP=_xpForLevel(lvl+1);
  const pct=Math.min(100,Math.round(((cur-curXP)/(nxtXP-curXP))*100))||0;
  return `<div style="background:var(--panel);border-radius:16px;padding:12px 14px;margin-bottom:14px;border:1px solid var(--border)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px"><span class="level-badge">⚡ Level ${lvl}</span><span style="font-size:12px;color:var(--muted)">${cur} XP</span></div><div style="height:8px;background:var(--border);border-radius:999px;overflow:hidden"><div class="xp-shimmer" style="height:100%;width:${pct}%;border-radius:999px"></div></div><div style="font-size:11px;color:var(--muted);margin-top:4px;text-align:right">${cur-curXP} / ${nxtXP-curXP} XP bis Level ${lvl+1}</div></div>`;
}

/* ============================
   FEATURE 10 — STREAK HEATMAP
   ============================ */
function renderHeatmap(dates,el){
  if(!el)return;
  const dateSet=new Set(dates||[]);
  const today=new Date();
  const WEEKS=52;
  const start=new Date(today);
  start.setDate(start.getDate()-(WEEKS*7-1));
  const dow=(start.getDay()||7)-1; // align to Mon=0
  start.setDate(start.getDate()-dow);

  let streak=0;
  const cur=new Date(today);
  while(dateSet.has(cur.toISOString().slice(0,10))){streak++;cur.setDate(cur.getDate()-1);}

  const cells=[];
  for(let w=0;w<WEEKS;w++){
    for(let d=0;d<7;d++){
      const dt=new Date(start.getTime()+(w*7+d)*86400000);
      const key=dt.toISOString().slice(0,10);
      const fut=dt>today;
      cells.push({x:w*13,y:d*13,fill:fut?"transparent":dateSet.has(key)?"#22c55e":"var(--border)",op:fut?0:1});
    }
  }

  el.innerHTML=`<div style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center"><span style="font-weight:700;font-size:14px">🔥 Streak-Kalender</span><span style="font-size:13px;color:var(--muted)">${streak} Tage aktiv</span></div><div style="overflow-x:auto"><svg viewBox="0 0 ${WEEKS*13} 97" style="min-width:${WEEKS*13}px;height:97px">${cells.map(c=>`<rect x="${c.x}" y="${c.y}" width="11" height="11" rx="2" fill="${c.fill}" opacity="${c.op}"/>`).join("")}</svg></div>`;
}

/* ============================
   FEATURE 12 — QR CODE
   ============================ */
function showQRModal(text,title){
  const enc=encodeURIComponent(text);
  const m=document.createElement("div");
  m.className="modal";
  m.innerHTML=`<div class="card" style="max-width:300px;width:100%;text-align:center"><h2 style="margin-bottom:14px">${esc(title||"QR-Code")}</h2><img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${enc}" alt="QR-Code" style="width:200px;height:200px;border-radius:12px;border:1px solid var(--border)" loading="lazy"><p style="margin:10px 0;font-size:12px;color:var(--muted);word-break:break-all">${esc(text)}</p><button onclick="this.closest('.modal').remove()" class="ghost" style="width:100%;margin-top:6px">Schließen</button></div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};
  document.body.appendChild(m);
}

/* ============================
   FEATURE 14 — SPRACHEINGABE
   ============================ */
function startVoiceInput(onResult){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){showToast&&showToast("Spracheingabe nicht unterstützt");return;}
  const r=new SR();r.lang="de-DE";r.continuous=false;r.interimResults=false;
  r.onresult=(e)=>onResult(e.results[0][0].transcript);
  r.onerror=()=>showToast&&showToast("Spracherkennung fehlgeschlagen");
  r.start();
  showToast&&showToast("🎤 Spreche jetzt…",2000);
}

function voiceInputField(inputId){
  startVoiceInput((txt)=>{
    const inp=document.getElementById(inputId);
    if(inp){inp.value=txt;inp.dispatchEvent(new Event("input"));}
  });
}

/* ============================
   FEATURE 3 — NOTENTREND
   ============================ */
function calcTrend(vals){
  const n=vals.length;if(n<2)return null;
  const xs=vals.map((_,i)=>i);
  const sx=xs.reduce((a,b)=>a+b,0),sy=vals.reduce((a,b)=>a+b,0);
  const sxy=xs.reduce((s,x,i)=>s+x*vals[i],0),sx2=xs.reduce((s,x)=>s+x*x,0);
  const slope=(n*sxy-sx*sy)/(n*sx2-sx*sx);
  const intercept=(sy-slope*sx)/n;
  return{slope,intercept,predict:x=>slope*x+intercept};
}

function renderNoteTrendSVG(noten){
  const vals=(noten||[]).map(n=>parseFloat(n.wert)).filter(v=>!isNaN(v));
  if(vals.length<2)return`<div class="empty" style="padding:16px">Zu wenig Noten für Trend</div>`;
  const W=290,H=110;
  const trend=calcTrend(vals);
  const minV=Math.min(...vals,1)-.3,maxV=Math.max(...vals,6)+.3;
  const tx=(i)=>16+(i/(vals.length-1))*(W-32);
  const ty=(v)=>H-8-((v-minV)/(maxV-minV))*(H-20);
  const pts=vals.map((v,i)=>`${tx(i)},${ty(v)}`).join(" ");
  const ry0=ty(trend.predict(0)),ry1=ty(trend.predict(vals.length-1));
  const tc=trend.slope<0?"#22c55e":"#ef4444";
  const tl=trend.slope<0?"↗ Trend: besser":"↘ Trend: schlechter";
  const nxt=Math.min(6,Math.max(1,Math.round(trend.predict(vals.length)*10)/10));
  return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;overflow:visible;display:block">
    ${[2,3,4,5,6].map(g=>`<line x1="16" y1="${ty(g)}" x2="${W-16}" y2="${ty(g)}" stroke="var(--border)" stroke-width="1"/><text x="11" y="${ty(g)+4}" font-size="9" fill="var(--muted)" text-anchor="end">${g}</text>`).join("")}
    <line x1="16" y1="${ry0}" x2="${W-16}" y2="${ry1}" stroke="${tc}" stroke-width="2" stroke-dasharray="5,4" opacity=".7"/>
    <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${vals.map((v,i)=>`<circle cx="${tx(i)}" cy="${ty(v)}" r="4.5" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>`).join("")}
  </svg><div style="display:flex;justify-content:space-between;font-size:11px;margin-top:4px"><span style="color:${tc};font-weight:700">${tl}</span><span style="color:var(--muted)">Prognose: Note ${nxt}</span></div>`;
}

/* ============================
   FEATURE 18 — SVG CHARTS
   ============================ */
function renderSVGBarChart(data,opts){
  const w=opts?.width||290,h=opts?.height||140;
  const max=Math.max(...data.map(d=>d.value),1);
  const bw=Math.max(8,Math.floor((w-20)/data.length)-6);
  const bars=data.map((d,i)=>{
    const bh=Math.max(4,((d.value/max)*(h-32)));
    const x=10+i*(bw+6);const y=h-22-bh;
    return`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="${d.color||"var(--accent)"}" style="transform-origin:${x+(bw/2)}px ${h-22}px;animation:barGrow .5s ${i*.06}s ease both"/>
<text x="${x+bw/2}" y="${h-8}" font-size="9" fill="var(--muted)" text-anchor="middle">${esc(String(d.label).slice(0,6))}</text>
<text x="${x+bw/2}" y="${y-4}" font-size="10" fill="var(--txt)" text-anchor="middle" font-weight="700">${d.value}</text>`;
  }).join("");
  return`<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block">${bars}</svg>`;
}

function renderSVGPieChart(data,size){
  size=size||150;
  const total=data.reduce((s,d)=>s+d.value,0)||1;
  const cx=size/2,cy=size/2,r=size/2-10;
  let angle=-90;
  const slices=data.map(d=>{
    const pct=d.value/total,a=pct*360;
    const a1=angle,a2=angle+a;angle=a2;
    const s1=a1*Math.PI/180,s2=a2*Math.PI/180;
    const x1=cx+r*Math.cos(s1),y1=cy+r*Math.sin(s1);
    const x2=cx+r*Math.cos(s2),y2=cy+r*Math.sin(s2);
    const lg=a>180?1:0;
    return`<path d="M${cx},${cy}L${x1},${y1}A${r},${r} 0 ${lg} 1 ${x2},${y2}Z" fill="${d.color||"var(--accent)"}" opacity=".88"><title>${esc(d.label)}: ${d.value}</title></path>`;
  });
  return`<svg viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px">${slices.join("")}</svg>`;
}

/* ============================
   FEATURE 16 — WEBAUTHN / BIOMETRIE
   ============================ */
async function setupBiometricAuth(){
  if(!window.PublicKeyCredential){showToast&&showToast("Biometrie nicht verfügbar");return;}
  try{
    const ch=crypto.getRandomValues(new Uint8Array(32));
    const email=(DB?.settings?.email)||"user@babat.app";
    const uid=new TextEncoder().encode(email);
    const cred=await navigator.credentials.create({publicKey:{
      challenge:ch,rp:{name:"BABAT RED",id:location.hostname},
      user:{id:uid,name:email,displayName:"BABAT RED"},
      pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
      authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required"},
      timeout:60000,
    }});
    if(!DB.settings)DB.settings={};
    DB.settings.biometricCredId=[...new Uint8Array(cred.rawId)];
    DB.settings.biometricEnabled=true;
    if(typeof save==="function")save();
    showToast&&showToast("Biometrie eingerichtet 🔐",3000);
  }catch(e){if(e.name!=="NotAllowedError")showToast&&showToast("Biometrie-Fehler: "+e.message);}
}

async function biometricLogin(){
  if(!window.PublicKeyCredential||!DB?.settings?.biometricCredId)return false;
  try{
    const ch=crypto.getRandomValues(new Uint8Array(32));
    const credId=new Uint8Array(DB.settings.biometricCredId);
    await navigator.credentials.get({publicKey:{challenge:ch,rpId:location.hostname,allowCredentials:[{type:"public-key",id:credId}],userVerification:"required",timeout:60000}});
    return true;
  }catch(e){return false;}
}

function showBiometricLoginBtn(){
  if(!DB?.settings?.biometricEnabled)return;
  if(document.getElementById("biometricBtn"))return;
  const card=document.querySelector("#gate .card");if(!card)return;
  const btn=document.createElement("button");
  btn.id="biometricBtn";btn.className="ghost";
  btn.style.cssText="width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px";
  btn.innerHTML="🔐 Mit Face ID / Touch ID";
  btn.onclick=async()=>{
    const ok=await biometricLogin();
    if(ok){btn.innerHTML="✅ Authentifiziert";setTimeout(()=>typeof gateSubmit==="function"&&gateSubmit(),400);}
    else showToast&&showToast("Authentifizierung fehlgeschlagen");
  };
  card.appendChild(btn);
}

/* ============================
   FEATURE 17 — AUTO BACKUP
   ============================ */
function setupAutoBackup(){
  const last=DB?.settings?.lastBackup;
  if(!last||Date.now()-last>22*3600*1000)performAutoBackup();
}

function performAutoBackup(){
  try{
    const key=`babat_bak_${new Date().toISOString().slice(0,10)}`;
    const snap=JSON.stringify(typeof DB!=="undefined"?DB:{});
    const keys=Object.keys(localStorage).filter(k=>k.startsWith("babat_bak_")).sort();
    while(keys.length>=7)localStorage.removeItem(keys.shift());
    localStorage.setItem(key,snap);
    if(!DB.settings)DB.settings={};
    DB.settings.lastBackup=Date.now();
    if(typeof save==="function")save();
  }catch(e){console.warn("[BABAT]",e.message||e);}
}

function listBackups(){return Object.keys(localStorage).filter(k=>k.startsWith("babat_bak_")).sort().reverse();}

function restoreBackup(key){
  const snap=localStorage.getItem(key);if(!snap){showToast&&showToast("Backup nicht gefunden");return;}
  if(!confirm("Backup vom "+key.replace("babat_bak_","")+" wiederherstellen? Aktuelle Daten werden überschrieben!"))return;
  try{Object.assign(DB,JSON.parse(snap));if(typeof save==="function")save();showToast&&showToast("Wiederhergestellt ✅",3000);setTimeout(()=>location.reload(),1500);}
  catch(e){showToast&&showToast("Fehler: "+e.message);}
}

function showBackupManager(){
  const bks=listBackups();
  const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card" style="max-width:380px;width:100%;max-height:80vh;overflow:auto"><h2 style="margin-bottom:4px">💾 Backups</h2><p class="muted" style="margin-bottom:14px">Lokale Sicherungen der letzten 7 Tage</p>${bks.length?bks.map(k=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)"><span style="font-weight:600;font-size:13px">${k.replace("babat_bak_","")}</span><button onclick="restoreBackup('${k}');this.closest('.modal').remove()" class="ghost small">Wiederherstellen</button></div>`).join(""):`<div class="empty">Noch keine Backups</div>`}<button onclick="performAutoBackup();this.closest('.modal').remove();showToast&&showToast('Backup erstellt ✅')" class="ok" style="width:100%;margin-top:14px">Jetzt sichern</button><button onclick="this.closest('.modal').remove()" class="ghost" style="width:100%;margin-top:8px">Schließen</button></div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};document.body.appendChild(m);
}

/* ============================
   FEATURE 1+2 — KI ASSISTENT
   ============================ */
let _aiHist=[];

function showAIAssistant(ctx){
  _aiHist=[];
  const m=document.createElement("div");m.className="modal";m.id="aiModal";
  m.innerHTML=`<div class="card" style="max-width:500px;width:100%;display:flex;flex-direction:column;height:82vh;padding:0;overflow:hidden;border-radius:20px">
<div style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px"><span style="font-size:26px">🤖</span><div><div style="font-weight:800;font-size:15px">KI-Assistent</div><div style="font-size:11px;color:var(--muted)">Powered by Claude</div></div><button onclick="this.closest('.modal').remove()" style="margin-left:auto;background:none;color:var(--muted);padding:6px;min-height:auto;font-size:18px">✕</button></div>
<div id="aiChat" style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px"><div style="background:var(--panel2);border-radius:14px 14px 14px 4px;padding:12px 14px;font-size:14px;max-width:85%">Hallo! Ich helfe dir mit Hausaufgaben, Lernen und Planung.${ctx?`<br><br><em style="color:var(--muted);font-size:12px">${esc(ctx)}</em>`:""}</div></div>
<div style="padding:8px 12px 4px;display:flex;gap:6px;flex-wrap:wrap"><button onclick="document.getElementById('aiInput').value='Erkläre mir das Thema einfach';sendAIMessage()" class="ghost small">💡 Erklären</button><button onclick="document.getElementById('aiInput').value='Erstelle einen Lernplan';sendAIMessage()" class="ghost small">📅 Lernplan</button><button onclick="document.getElementById('aiInput').value='Gib mir 5 Übungsaufgaben';sendAIMessage()" class="ghost small">✏️ Üben</button></div>
<div style="padding:10px 12px 14px;border-top:1px solid var(--border);display:flex;gap:8px"><input id="aiInput" placeholder="Frage stellen…" style="flex:1" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendAIMessage();}"><button onclick="sendAIMessage()" class="grad" style="border-radius:12px;padding:12px 14px">➤</button></div>
</div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};
  document.body.appendChild(m);
  setTimeout(()=>document.getElementById("aiInput")?.focus(),200);
}

async function sendAIMessage(){
  const inp=document.getElementById("aiInput");const chat=document.getElementById("aiChat");
  if(!inp||!chat)return;
  const msg=inp.value.trim();if(!msg)return;
  inp.value="";

  const ub=document.createElement("div");
  ub.style.cssText="background:linear-gradient(135deg,#d62976,#4f5bd5);color:#fff;border-radius:14px 14px 4px 14px;padding:11px 14px;font-size:14px;max-width:85%;align-self:flex-end;margin-left:auto";
  ub.textContent=msg;chat.appendChild(ub);

  const tb=document.createElement("div");
  tb.style.cssText="background:var(--panel2);border-radius:14px;padding:11px 14px;font-size:14px;max-width:80%;color:var(--muted)";
  tb.innerHTML='⏳ Denke nach…';chat.appendChild(tb);
  chat.scrollTop=chat.scrollHeight;
  _aiHist.push({role:"user",content:msg});

  const apiKey=DB?.settings?.claudeApiKey;
  if(!apiKey){
    tb.innerHTML=`Kein API-Key. <button onclick="showAPIKeySetup()" class="ghost small" style="margin-top:6px">API-Key eingeben</button>`;
    return;
  }

  const sCtx=_buildAICtx();
  try{
    const r=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"x-api-key":apiKey,"anthropic-version":"2023-06-01","content-type":"application/json"},
      body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:1024,
        system:"Du bist ein hilfreicher Lernassistent für die BABAT RED App. Antworte immer auf Deutsch, kurz und klar. "+sCtx,
        messages:_aiHist}),
    });
    if(!r.ok)throw new Error("HTTP "+r.status);
    const data=await r.json();
    const reply=data.content[0].text;
    _aiHist.push({role:"assistant",content:reply});
    tb.style.color="var(--txt)";
    tb.innerHTML=reply.replace(/\n/g,"<br>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>");
  }catch(e){
    tb.style.background="#fee2e2";tb.style.color="#dc2626";
    tb.textContent="Fehler: "+e.message;
  }
  chat.scrollTop=chat.scrollHeight;
}

function _buildAICtx(){
  const s=DB?.schule||{};
  const ha=(DB?.hausaufgaben||s.hausaufgaben||[]).filter(h=>!h.done&&!h.erledigt);
  const pr=(DB?.pruefungen||s.pruefungen||[]).filter(p=>(p.date||p.datum)>=new Date().toISOString().slice(0,10)).slice(0,3);
  let c="Schulkontext: ";
  if(ha.length)c+=`${ha.length} offene Hausaufgaben. `;
  if(pr.length)c+=`Prüfungen: ${pr.map(p=>`${p.fach||p.titel} am ${p.date||p.datum}`).join(", ")}.`;
  return c;
}

function showAPIKeySetup(){
  const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card" style="max-width:380px;width:100%"><h2 style="margin-bottom:4px">🔑 Claude API-Key</h2><p class="muted" style="margin-bottom:14px">Dein Key wird nur lokal gespeichert.</p><div class="field"><label>API Key (sk-ant-…)</label><input id="apiKeyInp" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="sk-ant-api03-..." style="font-family:monospace"></div><button onclick="saveAPIKey()" class="grad" style="width:100%">Speichern</button><button onclick="this.closest('.modal').remove()" class="ghost" style="width:100%;margin-top:8px">Abbrechen</button></div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};document.body.appendChild(m);
}

function saveAPIKey(){
  const k=document.getElementById("apiKeyInp")?.value.trim();
  if(!k){showToast&&showToast("Bitte Key eingeben");return;}
  if(!DB.settings)DB.settings={};
  DB.settings.claudeApiKey=k;
  if(typeof save==="function")save();
  document.querySelector(".modal")?.remove();
  showToast&&showToast("API-Key gespeichert ✅",3000);
}

async function showAILernplan(){
  const pr=(DB?.pruefungen||DB?.schule?.pruefungen||[]).filter(p=>(p.date||p.datum)>=new Date().toISOString().slice(0,10)).slice(0,5);
  if(!pr.length){showToast&&showToast("Keine bevorstehenden Prüfungen");return;}
  const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card" style="max-width:460px;width:100%;max-height:88vh;overflow:auto"><h2 style="margin-bottom:12px">📅 KI-Lernplan</h2><div id="lpContent"><div style="text-align:center;padding:20px;color:var(--muted)">⏳ Erstelle Lernplan…</div></div><button onclick="this.closest('.modal').remove()" class="ghost" style="width:100%;margin-top:14px">Schließen</button></div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};document.body.appendChild(m);
  const lc=m.querySelector("#lpContent");
  const apiKey=DB?.settings?.claudeApiKey;
  if(!apiKey){lc.innerHTML=`<p class="muted">Kein API-Key. <button onclick="showAPIKeySetup()" class="ghost small">Einrichten</button></p>`;return;}
  const info=pr.map(p=>`${p.fach||p.titel} am ${p.date||p.datum}`).join(", ");
  const ha=(DB?.hausaufgaben||[]).filter(h=>!h.done).map(h=>`${h.fach||""} – ${h.titel||""}`).join(", ");
  try{
    const r=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",headers:{"x-api-key":apiKey,"anthropic-version":"2023-06-01","content-type":"application/json"},
      body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:1500,
        system:"Du bist ein Lerncoach. Antworte auf Deutsch. Erstelle strukturierte, konkrete Lernpläne.",
        messages:[{role:"user",content:`Prüfungen: ${info}. Hausaufgaben: ${ha||"keine"}. Erstelle einen täglichen Lernplan mit Zeitangaben für die nächste Woche.`}]}),
    });
    if(!r.ok)throw new Error("HTTP "+r.status);
    const data=await r.json();
    lc.innerHTML=data.content[0].text.replace(/\n/g,"<br>").replace(/###\s(.+)/g,"<h3>$1</h3>").replace(/##\s(.+)/g,"<h2>$1</h2>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/- /g,"• ");
  }catch(e){lc.innerHTML=`<p style="color:var(--danger)">Fehler: ${e.message}</p>`;}
}

/* ============================
   FEATURE 11 — ECHTZEIT LISTE
   ============================ */
let _rtChannel=null;

function startSharedList(listId){
  if(!window.supabase){showToast&&showToast("Supabase nicht verfügbar");return;}
  if(_rtChannel)_rtChannel.unsubscribe();
  _rtChannel=window.supabase.channel(`babat-list-${listId}`)
    .on("broadcast",{event:"upd"},(p)=>{
      const items=p.payload?.items;
      if(!Array.isArray(items))return;
      if(!DB.einkauf)DB.einkauf={items:[]};
      DB.einkauf.items=items;
      if(typeof save==="function")save();
      if(typeof renderEinkaufsliste==="function")renderEinkaufsliste();
      showToast&&showToast("Liste aktualisiert 🔄",1500);
    }).subscribe();
}

function broadcastListUpdate(){
  if(!_rtChannel)return;
  _rtChannel.send({type:"broadcast",event:"upd",payload:{items:DB.einkauf?.items||[]}});
}

function showShareListModal(){
  const id=DB?.settings?.sharedListId||(()=>{
    const nid="bl_"+Math.random().toString(36).slice(2,8);
    if(!DB.settings)DB.settings={};DB.settings.sharedListId=nid;
    if(typeof save==="function")save();return nid;
  })();
  showQRModal(`${location.origin}/?list=${id}`,"Einkaufsliste teilen");
  startSharedList(id);
}

/* ============================
   FEATURE 20 — DRAG & DROP
   ============================ */
function initDragDrop(containerId){
  const cnt=document.getElementById(containerId);if(!cnt)return;
  let drag=null;
  cnt.querySelectorAll("[data-drag]").forEach(el=>{
    el.draggable=true;el.style.cursor="grab";
    el.addEventListener("dragstart",()=>{drag=el;el.style.opacity=".5";});
    el.addEventListener("dragend",()=>{if(drag)drag.style.opacity="";drag=null;cnt.querySelectorAll(".drag-over").forEach(x=>x.classList.remove("drag-over"));});
    el.addEventListener("dragover",(e)=>{e.preventDefault();if(el!==drag)el.classList.add("drag-over");});
    el.addEventListener("dragleave",()=>el.classList.remove("drag-over"));
    el.addEventListener("drop",(e)=>{
      e.preventDefault();el.classList.remove("drag-over");
      if(!drag||el===drag)return;
      const p=el.parentNode;const ch=[...p.children];
      const fi=ch.indexOf(drag),ti=ch.indexOf(el);
      if(fi<ti)p.insertBefore(drag,el.nextSibling);else p.insertBefore(drag,el);
      _saveWidgetOrder(containerId,p);
    });
  });
}

function _saveWidgetOrder(id,cnt){
  const order=[...cnt.children].map(el=>el.dataset.drag).filter(Boolean);
  if(!DB.settings)DB.settings={};if(!DB.settings.widgetOrder)DB.settings.widgetOrder={};
  DB.settings.widgetOrder[id]=order;
  if(typeof save==="function")save();
}

/* ============================
   FEATURE 15 — KAMERA / FOTO
   ============================ */
function openCameraCapture(cb){
  const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card" style="max-width:380px;width:100%;padding:0;overflow:hidden;border-radius:20px"><div style="padding:14px 16px;border-bottom:1px solid var(--border);font-weight:700;display:flex;align-items:center;gap:8px">📸 Foto aufnehmen<button onclick="this.closest('.modal').remove()" style="margin-left:auto;background:none;color:var(--muted);padding:4px;min-height:auto;font-size:18px">✕</button></div><div style="padding:14px;display:flex;flex-direction:column;gap:10px"><label style="display:block"><input type="file" accept="image/*" capture="environment" style="display:none" onchange="_handlePhoto(event,arguments[0]||this.dataset.cb)"><div data-cb="${typeof cb==="function"?cb.name:""}" class="ghost" style="text-align:center;padding:13px;border-radius:12px;cursor:pointer;font-weight:600" onclick="this.closest('label').querySelector('input').click()">📷 Kamera</div></label><label style="display:block"><input type="file" accept="image/*" style="display:none" onchange="_handlePhoto(event)"><div class="ghost" style="text-align:center;padding:13px;border-radius:12px;cursor:pointer;font-weight:600" onclick="this.closest('label').querySelector('input').click()">🖼️ Galerie</div></label></div></div>`;
  m.onclick=(e)=>{if(e.target===m)m.remove();};
  window._cameraCallback=cb;
  document.body.appendChild(m);
}

function _handlePhoto(ev){
  const f=ev.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=(e)=>{
    document.querySelector(".modal")?.remove();
    if(typeof window._cameraCallback==="function")window._cameraCallback(e.target.result);
  };
  r.readAsDataURL(f);
}

/* ============================
   FEATURE 5 — 3D FLASHCARD PATCH
   ============================ */
function _patch3DFlashcard(){
  if(typeof renderSpFlashcard==="undefined"||window._sp3dPatched)return;
  window._sp3dPatched=true;
  const _orig=window.renderSpFlashcard;
  window.renderSpFlashcard=function(el){
    if(!_spVokabList||!_spVokabList.length||_spVokabIdx>=_spVokabList.length){_orig&&_orig(el);return;}
    const v=_spVokabList[_spVokabIdx];
    const total=_spVokabList.length;
    const pct=Math.round((_spVokabIdx/total)*100);
    el.innerHTML=`
<button onclick="spFlashcardDone(document.getElementById('view-sprachen'))" style="background:none;color:var(--muted);cursor:pointer;font-size:13px;padding:0 0 12px;border:none">✕ Beenden</button>
<div style="font-size:11px;color:var(--muted);margin-bottom:6px;display:flex;justify-content:space-between"><span>${_spVokabIdx+1} / ${total}</span><span>${v.niveau||""}</span></div>
<div style="height:4px;background:var(--border);border-radius:99px;margin-bottom:20px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#22c55e;border-radius:99px;transition:width .3s"></div></div>

<div class="flip-card${_spFlipped?" flipped":""}" onclick="spFlip()" style="margin-bottom:20px;height:210px">
  <div class="flip-card-inner">
    <div class="flip-card-front" style="background:var(--glass);backdrop-filter:blur(20px);border:2px solid var(--glass-border);box-shadow:var(--shadow)">
      <div style="font-size:12px;color:var(--muted);margin-bottom:8px">Wort</div>
      <div style="font-size:30px;font-weight:800;margin-bottom:8px">${esc(v.wort)}</div>
      <div style="font-size:13px;color:var(--muted)">Antippen zum Umdrehen</div>
    </div>
    <div class="flip-card-back" style="background:linear-gradient(135deg,#962fbf,#4f5bd5);color:#fff;box-shadow:var(--shadow)">
      <div style="font-size:12px;opacity:.8;margin-bottom:8px">Übersetzung</div>
      <div style="font-size:24px;font-weight:800;margin-bottom:10px">${esc(v.übers||"")}</div>
      ${v.bsp?`<div style="font-size:13px;opacity:.75;font-style:italic;max-width:270px">${esc(v.bsp)}</div>`:""}
    </div>
  </div>
</div>

${_spFlipped?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
  <button onclick="spVokabAntwort(false)" style="padding:16px;border-radius:16px;background:#ef4444;color:#fff;font-size:15px;font-weight:700;border:none">❌ Falsch</button>
  <button onclick="spVokabAntwort(true)" style="padding:16px;border-radius:16px;background:#22c55e;color:#fff;font-size:15px;font-weight:700;border:none">✅ Richtig</button>
</div>`:`<button onclick="spFlip()" style="width:100%;padding:16px;border-radius:16px;background:var(--accent);color:#fff;font-size:15px;font-weight:700;border:none">Karte umdrehen</button>`}`;
  };
}

/* ============================
   INIT
   ============================ */
(function initPro(){
  const ready=()=>{
    _patch3DFlashcard();
    setupAutoBackup();

    // Patch spVokabAntwort for XP
    if(typeof spVokabAntwort!=="undefined"&&!window._spXPPatched){
      window._spXPPatched=true;
      const _ov=window.spVokabAntwort;
      window.spVokabAntwort=function(richtig){
        _ov.apply(this,arguments);
        if(richtig)setTimeout(()=>addXP("vokabel_richtig"),100);
      };
    }
  };
  if(document.readyState==="complete"||document.readyState==="interactive")ready();
  else window.addEventListener("DOMContentLoaded",ready);

  // Expose all public APIs
  const globals={
    launchKonfetti,addXP,renderXPBar,checkAchievements,showAchievementUnlocked,
    renderHeatmap,showQRModal,startVoiceInput,voiceInputField,
    calcTrend,renderNoteTrendSVG,renderSVGBarChart,renderSVGPieChart,
    setupBiometricAuth,biometricLogin,showBiometricLoginBtn,
    setupAutoBackup,performAutoBackup,restoreBackup,showBackupManager,listBackups,
    showAIAssistant,sendAIMessage,showAILernplan,showAPIKeySetup,saveAPIKey,
    startSharedList,broadcastListUpdate,showShareListModal,
    initDragDrop,openCameraCapture,_handlePhoto,
  };
  for(const[k,v]of Object.entries(globals))window[k]=v;
})();
