/* ===================== 5) GEWOHNHEITEN ===================== */
function renderGewohnheiten(){ const el=document.getElementById("view-gewohnheiten"); const today=iso(new Date());
  const gwh=DB.gewohnheiten||[]; const done=gwh.filter(g=>(g.checks||[]).includes(today)).length;
  const pct=gwh.length?Math.round(done/gwh.length*100):0;
  if(pct===100&&gwh.length>0)setTimeout(konfetti,300);
  el.innerHTML=`<h1>🏅 Gewohnheiten</h1>
  <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><strong>Heute: ${done}/${gwh.length} erledigt</strong><span class="muted">${pct}%</span></div><div class="progress-bar"><div class="fill" style="width:${pct}%"></div></div>${pct===100&&gwh.length>0?`<div style="text-align:center;font-size:20px;margin-top:8px">🎉 Alle erledigt! Super gemacht!</div>`:""}</div>
  <div class="card"><h2>Neue Gewohnheit</h2><div class="row"><div class="field"><label>Name</label><input id="gw_name" placeholder="z.B. Sport, Wasser trinken" onkeydown="if(event.key==='Enter')addGewohnheit()"></div><div class="field" style="max-width:100px"><label>Emoji</label><input id="gw_ico" placeholder="🏃" maxlength="4"></div></div><button class="grad" onclick="addGewohnheit()">＋ Hinzufügen</button></div>
  ${gwh.length?`<div class="card"><h2>🗓️ Jahres-Heatmap</h2>${renderHabitHeatmap(gwh)}</div>`:""}
  ${gwh.length?`<div class="card"><h2>📅 Monats-Streak</h2>${monthStreakCalendar(gwh)}</div>`:""}
  ${!gwh.length?emptyState("🏅","Noch keine Gewohnheiten","Starte mit einer kleinen Gewohnheit — z.B. täglich Wasser trinken oder 10 Min Sport.","addGewohnheit()","＋ Erste Gewohnheit"):""}
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${gwh.map(g=>{ const checked=(g.checks||[]).includes(today); const streak=calcStreak(g);
    return `<div class="card" style="margin:0;text-align:center;cursor:pointer;border:2px solid ${checked?"var(--accent2)":"var(--border)"};animation:pageIn .3s ease both" onclick="toggleGewohnheit('${g.id}')" oncontextmenu="event.preventDefault();showContextMenu([{icon:'✏️',label:'Umbenennen',action:()=>{const n=prompt('Neuer Name:','${esc(g.name)}');if(n){const gx=DB.gewohnheiten.find(x=>x.id==='${g.id}');if(gx){gx.name=n;save();renderGewohnheiten();}}}},{icon:'🗑️',label:'Löschen',action:()=>delGewohnheit('${g.id}')}],event)">${habitRing(g,today)}<div style="font-weight:700;margin:6px 0">${esc(g.name)}</div><div style="font-size:24px">${checked?"✅":"⬜"}</div><div class="muted" style="margin-top:4px">🔥 ${streak} Tage</div></div>`;}).join("")}</div>`; }
function addGewohnheit(){ const n=val("gw_name"); if(!n)return; if(!DB.gewohnheiten)DB.gewohnheiten=[]; DB.gewohnheiten.push({id:uid(),name:n,ico:val("gw_ico")||"🏅",checks:[]}); save(); renderGewohnheiten(); }
function toggleGewohnheit(id){ const g=(DB.gewohnheiten||[]).find(x=>x.id===id); if(!g)return; const today=iso(new Date()); if(!g.checks)g.checks=[]; const i=g.checks.indexOf(today); if(i>=0)g.checks.splice(i,1); else g.checks.push(today); save(); renderGewohnheiten(); }
function delGewohnheit(id){ DB.gewohnheiten=(DB.gewohnheiten||[]).filter(x=>x.id!==id); save(); renderGewohnheiten(); }
function calcStreak(g){ let s=0; const d=new Date(); while(true){ const ds=iso(d); if(!(g.checks||[]).includes(ds))break; s++; d.setDate(d.getDate()-1); } return s; }

