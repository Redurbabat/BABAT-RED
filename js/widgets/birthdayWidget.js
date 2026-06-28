/* ============================================================
   WIDGET: Geburtstage (widgets/birthdayWidget.js)
   Eigenstaendiger Dashboard-Baustein. Gibt HTML-String zurueck
   oder "" wenn nichts anzuzeigen. Vorlage fuer weitere Widgets.
   ============================================================ */
function birthdayWidget(){
  const today=iso(new Date());const mm_dd=today.slice(5);
  const geburtstage=DB.kalender.filter(e=>e.catId==="k5");
  if(!geburtstage.length)return"";
  const upcoming=geburtstage.map(e=>{
    const thisYear=today.slice(0,4);let ds=thisYear+"-"+e.date.slice(5);
    if(ds<today)ds=(parseInt(thisYear)+1)+"-"+e.date.slice(5);
    const d=Math.round((new Date(ds)-new Date(today))/86400000);
    return{...e,nextDate:ds,daysLeft:d};
  }).sort((a,b)=>a.daysLeft-b.daysLeft).slice(0,3);
  if(!upcoming.length)return"";
  return `<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
    <div style="font-size:11px;color:var(--muted);margin-bottom:10px;font-weight:700;letter-spacing:.06em">🎂 GEBURTSTAGE</div>
    ${upcoming.map(e=>`<div style="display:flex;gap:12px;align-items:center;padding:8px;border-radius:12px;background:var(--panel2);margin-bottom:6px"><div style="font-size:24px">🎂</div><div style="flex:1"><div style="font-weight:700">${esc(e.title)}</div><div style="font-size:12px;color:var(--muted)">${e.daysLeft===0?"🎉 Heute!":e.daysLeft===1?"Morgen":e.daysLeft+" Tage"}</div></div></div>`).join("")}
  </div>`;
}
