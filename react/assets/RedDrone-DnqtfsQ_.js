import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,d as n}from"./vendor-Bw7bXZwa.js";import{t as r}from"./WeltView-D10OxbeF.js";var i=e(n(),1),a=(e,t,n,r,i,a,o,s,c,l=[],u=1)=>({id:e,label:t,pos:{x:n,y:r,z:i},farbe:a,schichtId:o,groesse:u,form:s,inhalt:{text:c,fakten:l,quizFachId:null}}),o=Math.PI/2,s=`
<defs>
  <radialGradient id="rot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#a5f3fc" stop-opacity="0.6"/><stop offset="0.6" stop-color="#22d3ee" stop-opacity="0.22"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
  <linearGradient id="dbody" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#6f8092"/><stop offset="0.5" stop-color="#465667"/><stop offset="1" stop-color="#2a3644"/></linearGradient>
  <linearGradient id="darm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4756"/><stop offset="1" stop-color="#232b36"/></linearGradient>
  <radialGradient id="dmot" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#0d1117"/></radialGradient>
  <radialGradient id="dscrew" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#eef2f7"/><stop offset="0.55" stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></radialGradient>
  <pattern id="dcarbon" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="none"/><line x1="0" y1="0" x2="0" y2="9" stroke="#0b0f14" stroke-width="1.2" opacity="0.22"/><line x1="4.5" y1="0" x2="4.5" y2="9" stroke="#c7d2de" stroke-width="0.6" opacity="0.07"/></pattern>
  <filter id="dsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity="0.35"/></filter>
  <radialGradient id="ddsun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.4" stop-color="#fde68a"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
  <linearGradient id="ddsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbeafe" stop-opacity="0"/><stop offset="1" stop-color="#bfdbfe" stop-opacity="0.14"/></linearGradient>
</defs>
<!-- Umgebung: Himmel & Aussenwelt (dezent, hinter der Drohne) -->
<rect x="0" y="0" width="400" height="300" fill="url(#ddsky)"/>
<circle cx="52" cy="42" r="34" fill="url(#ddsun)"/>
<circle cx="52" cy="42" r="14" fill="#fde68a" opacity="0.55"/>
${Array.from({length:8},(e,t)=>{let n=t*Math.PI/4;return`<line x1="${(52+Math.cos(n)*20).toFixed(1)}" y1="${(42+Math.sin(n)*20).toFixed(1)}" x2="${(52+Math.cos(n)*30).toFixed(1)}" y2="${(42+Math.sin(n)*30).toFixed(1)}" stroke="#fcd34d" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`}).join(``)}
${[[152,46,1],[300,30,.8],[72,256,.95],[330,260,.75]].map(([e,t,n])=>`<g opacity="0.5" transform="translate(${e} ${t}) scale(${n})"><ellipse cx="0" cy="0" rx="26" ry="11" fill="#f8fafc"/><circle cx="-14" cy="1" r="10" fill="#f8fafc"/><circle cx="12" cy="1" r="12" fill="#f8fafc"/><circle cx="0" cy="-6" r="12" fill="#eef2f7"/></g>`).join(``)}
${[[176,54],[194,47],[212,55],[162,62]].map(([e,t])=>`<path d="M${e} ${t} q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>`).join(``)}
<g opacity="0.9">
  <rect x="192" y="16" width="16" height="12" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
  <rect x="176" y="18" width="14" height="8" rx="1" fill="#38bdf8" opacity="0.85"/>
  <rect x="210" y="18" width="14" height="8" rx="1" fill="#38bdf8" opacity="0.85"/>
  <line x1="200" y1="28" x2="200" y2="34" stroke="#475569" stroke-width="1.5"/>
  ${[9,15,21].map(e=>`<path d="M${200-e} 40 A ${e} ${e} 0 0 0 ${200+e} 40" fill="none" stroke="#7dd3fc" stroke-width="1.4" opacity="0.5"/>`).join(``)}
</g>
<g opacity="0.32">
  <rect x="104" y="238" width="52" height="46" rx="8" fill="none" stroke="#e2e8f0" stroke-width="3"/>
  <path d="M118 248 V274 M142 248 V274 M118 261 H142" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
</g>
<g opacity="0.85">
  <rect x="238" y="272" width="64" height="26" rx="6" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
  <rect x="246" y="277" width="18" height="12" rx="2" fill="#0f172a"/>
  <circle cx="284" cy="283" r="5" fill="#0f172a"/><circle cx="284" cy="283" r="2" fill="#64748b"/>
  <circle cx="252" cy="294" r="2" fill="#22d3ee"/>
  <line x1="248" y1="272" x2="242" y2="252" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/><circle cx="242" cy="251" r="2" fill="#94a3b8"/>
  <line x1="292" y1="272" x2="298" y2="252" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/><circle cx="298" cy="251" r="2" fill="#94a3b8"/>
</g>
<ellipse cx="200" cy="175" rx="130" ry="22" fill="#000" opacity="0.26" filter="url(#dsh)"/>
<g stroke="url(#darm)" stroke-width="16" stroke-linecap="round"><line x1="200" y1="150" x2="96" y2="70"/><line x1="200" y1="150" x2="304" y2="70"/><line x1="200" y1="150" x2="96" y2="230"/><line x1="200" y1="150" x2="304" y2="230"/></g>
<g stroke="#7dd3fc" stroke-width="2.5" opacity="0.55"><line x1="200" y1="150" x2="96" y2="70"/><line x1="200" y1="150" x2="304" y2="70"/></g>
${[[96,70],[304,70],[96,230],[304,230]].map(([e,t])=>`
  <circle cx="${e}" cy="${t}" r="46" fill="url(#rot)"/>
  <circle cx="${e}" cy="${t}" r="46" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity="0.45"/>
  <g class="red-spin-fast" style="transform-box:view-box;transform-origin:${e}px ${t}px">${Array.from({length:5},(n,r)=>`<ellipse cx="${e}" cy="${t}" rx="44" ry="5" fill="#d6f7fd" opacity="0.16" transform="rotate(${(Math.PI*r/5*180/Math.PI).toFixed(0)} ${e} ${t})"/>`).join(``)}<line x1="${e-42}" y1="${t}" x2="${e+42}" y2="${t}" stroke="#eaffff" stroke-width="2" opacity="0.22"/></g>
  <circle cx="${e}" cy="${t}" r="11" fill="url(#dmot)" stroke="#0e7490" stroke-width="2"/><circle cx="${e-3}" cy="${t-3}" r="3" fill="#7dd3fc" opacity="0.6"/>
  ${Array.from({length:4},(n,r)=>{let i=Math.PI/4+r*Math.PI/2;return`<circle cx="${(e+Math.cos(i)*7).toFixed(1)}" cy="${(t+Math.sin(i)*7).toFixed(1)}" r="1.5" fill="url(#dscrew)"/>`}).join(``)}`).join(``)}
${[[96,70],[304,70],[96,230],[304,230]].map(([e,t])=>{let n=e-200,r=t-150,i=Math.hypot(n,r),a=-r/i*5,o=n/i*5,s=n/i,c=r/i,l=t<150?`#22c55e`:`#ef4444`,u=(200+n*.74-a).toFixed(1),d=(150+r*.74-o).toFixed(1),f=(e-c*9).toFixed(1),p=(t+s*9).toFixed(1),m=(e+c*9).toFixed(1),h=(t-s*9).toFixed(1);return`
  <line x1="${(200+a).toFixed(1)}" y1="${(150+o).toFixed(1)}" x2="${(200+n*.7+a).toFixed(1)}" y2="${(150+r*.7+o).toFixed(1)}" stroke="#f97316" stroke-width="1.4" opacity="0.55" stroke-linecap="round"/>
  <line x1="${(200-a).toFixed(1)}" y1="${(150-o).toFixed(1)}" x2="${(200+n*.7-a).toFixed(1)}" y2="${(150+r*.7-o).toFixed(1)}" stroke="#1e293b" stroke-width="1.4" opacity="0.5" stroke-linecap="round"/>
  <line x1="${f}" y1="${p}" x2="${(Number(f)-s*12).toFixed(1)}" y2="${(Number(p)-c*12).toFixed(1)}" stroke="#0b1220" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  <line x1="${m}" y1="${h}" x2="${(Number(m)-s*12).toFixed(1)}" y2="${(Number(h)-c*12).toFixed(1)}" stroke="#0b1220" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  <circle cx="${u}" cy="${d}" r="5.5" fill="${l}" opacity="0.22"/>
  <circle cx="${u}" cy="${d}" r="2.4" fill="${l}"/>
  <circle cx="${(Number(u)-.8).toFixed(1)}" cy="${(Number(d)-.8).toFixed(1)}" r="0.9" fill="#fff" opacity="0.8"/>`}).join(``)}
<rect x="162" y="116" width="76" height="68" rx="14" fill="url(#dbody)" stroke="#161d26" stroke-width="2" filter="url(#dsh)"/>
<rect x="162" y="116" width="76" height="68" rx="14" fill="url(#dcarbon)"/>
<rect x="170" y="120" width="60" height="10" rx="5" fill="#fff" opacity="0.22"/>
<rect x="176" y="130" width="48" height="26" rx="4" fill="#16a34a"/><rect x="180" y="134" width="40" height="9" rx="2" fill="#052e14"/><circle cx="186" cy="150" r="2.2" fill="#4ade80"/><circle cx="196" cy="150" r="2.2" fill="#4ade80"/>
<circle cx="200" cy="168" r="9" fill="#a78bfa"/><circle cx="197" cy="165" r="2.4" fill="#ede9fe"/>
<circle cx="200" cy="198" r="14" fill="url(#dmot)" stroke="#f59e0b" stroke-width="3"/><circle cx="200" cy="198" r="6" fill="#f59e0b"/><circle cx="196" cy="194" r="2" fill="#fff" opacity="0.6"/>
${[[167,121],[233,121],[167,179],[233,179]].map(([e,t])=>`<circle cx="${e}" cy="${t}" r="2.2" fill="url(#dscrew)"/><circle cx="${e-.7}" cy="${t-.7}" r="0.7" fill="#fff" opacity="0.7"/>`).join(``)}
<path d="M233 123 L252 100" stroke="#0b1220" stroke-width="2.4" stroke-linecap="round"/><path d="M233 123 L252 100" stroke="#38bdf8" stroke-width="0.8" opacity="0.5"/><circle cx="253" cy="98" r="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
<path d="M170 176 Q200 188 230 176" fill="none" stroke="#fff" stroke-width="2" opacity="0.1"/>
<path d="M200 111 Q216 112 224 118" fill="none" stroke="#e2f3ff" stroke-width="1.4" opacity="0.35"/>
<!-- Vordergrund-Kleinkram: HUD-Rahmen & Lichtpunkte -->
<g stroke="#22d3ee" stroke-width="1.6" opacity="0.4" fill="none" stroke-linecap="round">
  <path d="M14 30 V14 H30"/><path d="M370 14 H386 V30"/><path d="M14 270 V286 H30"/><path d="M370 286 H386 V270"/>
</g>
${[[22,150],[378,150],[200,292]].map(([e,t])=>`<circle cx="${e}" cy="${t}" r="1.4" fill="#e2f3ff" opacity="0.6"/>`).join(``)}
`,c={body:{x:50,y:50},"arm-vl":{x:37,y:37},"arm-vr":{x:63,y:37},rotor_vl:{x:24,y:23},rotor_vr:{x:76,y:23},rotor_hl:{x:24,y:77},rotor_hr:{x:76,y:77},motor:{x:76,y:23},flugregler:{x:50,y:45},gps:{x:50,y:56},akku:{x:50,y:40},kamera:{x:50,y:65},sat_gps:{x:50,y:8},fernsteuerung:{x:67,y:95},landeplatz:{x:32,y:87}};function l(){return{titel:`RED Drone`,akzent:`#22d3ee`,schichten:[{id:`rahmen`,label:`Rahmen`,farbe:`#64748b`},{id:`antrieb`,label:`Antrieb`,farbe:`#22d3ee`},{id:`steuerung`,label:`Steuerung & Sensorik`,farbe:`#a78bfa`},{id:`nutzlast`,label:`Nutzlast`,farbe:`#f59e0b`}],teile:[a(`body`,`🛸 Zentralkörper`,0,0,0,`#475569`,`rahmen`,{art:`box`,masse:{x:.14,y:.05,z:.14}},`Der Rahmen trägt Flugregler, Akku und die vier Ausleger — leicht und steif.`,[{label:`Ziel`,wert:`leicht + steif`}],1),a(`arm-vl`,`➖ Ausleger v-l`,-.24,0,.24,`#334155`,`rahmen`,{art:`zylinder`,masse:{r:.014,h:.34},dreh:{z:o,y:o*.5}},`Vier Ausleger spannen die Rotoren möglichst weit auseinander — mehr Hebel, ruhigerer Flug.`,[{label:`Zahl`,wert:`4 Arme`}],.8),a(`arm-vr`,`➖ Ausleger v-r`,.24,0,.24,`#334155`,`rahmen`,{art:`zylinder`,masse:{r:.014,h:.34},dreh:{z:o,y:-o*.5}},`Der Ausleger führt die Motorkabel geschützt zum Zentralkörper.`,[{label:`Führt`,wert:`Motorkabel`}],.8),a(`rotor_vl`,`🌀 Rotor v-l`,-.42,-.06,.42,`#22d3ee`,`antrieb`,{art:`zylinder`,masse:{r:.14,h:.012}},`Ein von vier Rotoren — unterschiedliche Drehzahlen kippen und drehen die Drohne.`,[{label:`Zahl`,wert:`meist 4`}],1),a(`rotor_vr`,`🌀 Rotor v-r`,.42,-.06,.42,`#06b6d4`,`antrieb`,{art:`zylinder`,masse:{r:.14,h:.012}},`Gegenläufige Rotoren gleichen das Drehmoment aus — sonst würde sich die Drohne drehen.`,[{label:`Trick`,wert:`gegenläufig`}],1),a(`rotor_hl`,`🌀 Rotor h-l`,-.42,-.06,-.42,`#0891b2`,`antrieb`,{art:`zylinder`,masse:{r:.14,h:.012}},`Alle vier Rotoren zusammen erzeugen den Auftrieb — Gas heisst: alle schneller.`,[{label:`Auftrieb`,wert:`alle 4`}],1),a(`rotor_hr`,`🌀 Rotor h-r`,.42,-.06,-.42,`#0e7490`,`antrieb`,{art:`zylinder`,masse:{r:.14,h:.012}},`Der Flugregler mischt die vier Drehzahlen zu Steigen, Kippen und Drehen.`,[{label:`Mischung`,wert:`Flugregler`}],1),a(`motor`,`⚙️ Motoren`,.42,0,.42,`#0e7490`,`antrieb`,{art:`zylinder`,masse:{r:.03,h:.04}},`Bürstenlose Motoren treiben die Rotoren schnell und effizient an.`,[{label:`Typ`,wert:`brushless`}],.9),a(`flugregler`,`🧠 Flugregler`,0,-.06,0,`#a78bfa`,`steuerung`,{art:`box`,masse:{x:.06,y:.015,z:.06}},`Der Autopilot — hält mit Gyroskop und Beschleunigungssensor die Lage stabil.`,[{label:`Sensor`,wert:`Gyro + Accel`}],1),a(`gps`,`📡 GPS`,-.06,-.08,0,`#c4b5fd`,`steuerung`,{art:`kugel`,masse:{r:.03}},`Bestimmt die Position per Satellit — ermöglicht Halten und automatische Rückkehr.`,[{label:`Funktion`,wert:`Position`}],.9),a(`akku`,`🔋 Akku`,0,.06,0,`#8b5cf6`,`steuerung`,{art:`box`,masse:{x:.1,y:.03,z:.05}},`LiPo-Akku liefert viel Strom — begrenzt aber die Flugzeit auf oft 20–30 Minuten.`,[{label:`Flugzeit`,wert:`~20–30 min`}],.95),a(`kamera`,`📷 Kamera`,0,.12,.1,`#f59e0b`,`nutzlast`,{art:`box`,masse:{x:.05,y:.04,z:.05}},`Filmt aus der Luft — ein Gimbal hält das Bild trotz Bewegung ruhig.`,[{label:`Hilfe`,wert:`Gimbal`}],1),a(`sat_gps`,`🛰️ GPS-Satellit`,-.06,.7,.5,`#c4b5fd`,`steuerung`,{art:`box`,masse:{x:.08,y:.05,z:.05}},`Rund 30 GPS-Satelliten umkreisen die Erde; die Drohne braucht Empfang von mindestens vier, um ihre Position zu bestimmen.`,[{label:`Nötig`,wert:`min. 4 Satelliten`}],.9),a(`fernsteuerung`,`🎮 Fernsteuerung`,.55,-.4,-.55,`#94a3b8`,`steuerung`,{art:`box`,masse:{x:.12,y:.05,z:.06}},`Die Fernsteuerung funkt meist auf 2,4 GHz zur Drohne und überträgt die Steuerbefehle nahezu in Echtzeit.`,[{label:`Funk`,wert:`2,4 GHz`}],.9),a(`landeplatz`,`🅷 Landeplatz`,-.55,-.4,-.5,`#64748b`,`rahmen`,{art:`box`,masse:{x:.1,y:.01,z:.1}},`Das H markiert einen sicheren Start- und Landeplatz; per GPS kann die Drohne automatisch dorthin zurückkehren.`,[{label:`Kürzel`,wert:`H = Home`}],.9)].map(e=>({...e,bild:c[e.id]})),bildSvg:s,bildViewBox:`0 0 400 300`,hinweis:`RED Drone ist ein schematischer Lern-Explorer — echte Flüge nur nach den Regeln.`}}var u=t();function d({showToast:e,onNavigate:t}){return(0,u.jsx)(r,{titel:`🛸 RED Drone`,sub:`Die Drohne erkunden — Antrieb, Flugregler, Sensorik. Bauteil antippen und Flugphysik lernen.`,modell:(0,i.useMemo)(()=>l(),[]),showToast:e,onNavigate:t})}export{d as RedDrone};