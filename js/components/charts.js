/* ============================================================
   CHART-KOMPONENTEN (components/charts.js)
   Bereichsübergreifende Diagramm-Bausteine.
   Domänen-spezifische Charts (notenChart, fahrtkostenChart)
   bleiben in ihren jeweiligen Bereichs-Dateien.
   ============================================================ */

/* PIE-CHART (Canvas) — genutzt von Finanzen u.a.
   data = [{v:Zahl}, ...] ; canvasId = id eines <canvas> */
function drawPieChart(canvasId,data){
  const canvas=document.getElementById(canvasId);if(!canvas)return;
  const ctx=canvas.getContext("2d");const total=data.reduce((s,d)=>s+d.v,0);if(!total)return;
  const cx=canvas.width/2,cy=canvas.height/2,r=Math.min(cx,cy)-8;
  const colors=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316"];
  let start=-Math.PI/2;ctx.clearRect(0,0,canvas.width,canvas.height);
  data.forEach((d,i)=>{const slice=2*Math.PI*d.v/total;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,start,start+slice);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();start+=slice;});
  ctx.beginPath();ctx.arc(cx,cy,r*0.55,0,2*Math.PI);
  const isDark=document.documentElement.getAttribute("data-mode")==="dunkel"||(!document.documentElement.hasAttribute("data-mode")&&window.matchMedia("(prefers-color-scheme:dark)").matches);
  ctx.fillStyle=isDark?"#0d0f1a":"#f5f0ff";ctx.fill();
}
