<<<<<<<< HEAD:react/assets/RedGarage-7bPzZfb4.js
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,d as n}from"./vendor-Bw7bXZwa.js";import{t as r}from"./WeltView-BxT2tnmM.js";var i=e(n(),1),a=(e,t,n,r,i,a,o,s,c,l=[],u=1)=>({id:e,label:t,pos:{x:n,y:r,z:i},farbe:a,schichtId:o,groesse:u,form:s,inhalt:{text:c,fakten:l,quizFachId:null}}),o=Math.PI/2,s=`
========
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,d as n}from"./vendor-Bw7bXZwa.js";import{t as r}from"./WeltView-BHhlAAgM.js";var i=e(n(),1),a=(e,t,n,r,i,a,o,s,c,l=[],u=1)=>({id:e,label:t,pos:{x:n,y:r,z:i},farbe:a,schichtId:o,groesse:u,form:s,inhalt:{text:c,fakten:l,quizFachId:null}}),o=Math.PI/2,s=`
>>>>>>>> origin/main:react/assets/RedGarage-DSK3Sh8j.js
<defs>
  <linearGradient id="karo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f97070"/><stop offset="0.5" stop-color="#e23b3b"/><stop offset="1" stop-color="#a11d1d"/>
  </linearGradient>
  <linearGradient id="glas" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#dcefff"/><stop offset="1" stop-color="#7fb0d8"/>
  </linearGradient>
  <radialGradient id="reifen" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0.45" stop-color="#2b2b30"/><stop offset="0.75" stop-color="#141417"/><stop offset="1" stop-color="#0a0a0c"/>
  </radialGradient>
  <radialGradient id="felge" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#e7ecf2"/><stop offset="1" stop-color="#8a95a3"/>
  </radialGradient>
</defs>
<ellipse cx="200" cy="200" rx="165" ry="16" fill="#000" opacity="0.32"/>
<path d="M40,158 Q40,140 66,136 L104,132 Q118,102 152,96 L236,95 Q270,100 286,132 L338,140 Q362,146 362,166 L362,180 Q362,188 352,188 L52,188 Q40,188 40,178 Z" fill="url(#karo)" stroke="#7c1414" stroke-width="1.5"/>
<path d="M126,130 Q150,104 176,103 L226,103 Q252,106 262,130 Z" fill="url(#glas)" stroke="#5b8bb0" stroke-width="1.2"/>
<line x1="192" y1="104" x2="192" y2="130" stroke="#5b8bb0" stroke-width="2"/>
<path d="M52,170 L338,170" stroke="#7c1414" stroke-width="1" opacity="0.5"/>
<rect x="200" y="140" width="2.5" height="44" rx="1" fill="#7c1414" opacity="0.6"/>
<rect x="176" y="150" width="16" height="4" rx="2" fill="#2b0d0d" opacity="0.7"/>
<ellipse cx="52" cy="156" rx="9" ry="7" fill="#fff2b0" stroke="#d9b93a" stroke-width="1.2"/>
<ellipse cx="352" cy="156" rx="7" ry="6" fill="#ff7676" stroke="#b02525" stroke-width="1"/>
<g>
  <circle cx="116" cy="188" r="36" fill="url(#reifen)"/>
  <circle cx="116" cy="188" r="19" fill="url(#felge)"/>
  <circle cx="116" cy="188" r="5" fill="#5c6473"/>
  <g stroke="#7c8695" stroke-width="3">
    <line x1="116" y1="171" x2="116" y2="205"/><line x1="99" y1="188" x2="133" y2="188"/>
    <line x1="104" y1="176" x2="128" y2="200"/><line x1="128" y1="176" x2="104" y2="200"/>
  </g>
</g>
<g>
  <circle cx="292" cy="188" r="36" fill="url(#reifen)"/>
  <circle cx="292" cy="188" r="19" fill="url(#felge)"/>
  <circle cx="292" cy="188" r="5" fill="#5c6473"/>
  <g stroke="#7c8695" stroke-width="3">
    <line x1="292" y1="171" x2="292" y2="205"/><line x1="275" y1="188" x2="309" y2="188"/>
    <line x1="280" y1="176" x2="304" y2="200"/><line x1="304" y1="176" x2="280" y2="200"/>
  </g>
</g>
<path d="M158,188 Q116,120 74,164" fill="none" stroke="#7c1414" stroke-width="2" opacity="0.35"/>
`,c={chassis:{x:50,y:68},kabine:{x:48,y:46},motorhaube:{x:27,y:55},motor:{x:22,y:62},getriebe:{x:37,y:70},auspuff:{x:84,y:76},oel:{x:30,y:74},batterie:{x:24,y:58},licht:{x:13,y:65},"rad-vl":{x:29,y:76},"rad-vr":{x:29,y:84},"rad-hl":{x:73,y:76},"rad-hr":{x:73,y:84},bremsen:{x:29,y:70},federung:{x:70,y:72}};function l(){return{titel:`RED Garage`,akzent:`#ef4444`,schichten:[{id:`karosserie`,label:`Karosserie`,farbe:`#3b82f6`},{id:`antrieb`,label:`Antrieb`,farbe:`#ef4444`},{id:`fahrwerk`,label:`Fahrwerk`,farbe:`#94a3b8`},{id:`elektrik`,label:`Elektrik`,farbe:`#facc15`}],teile:[a(`chassis`,`🚗 Karosserie`,0,.06,0,`#2563eb`,`karosserie`,{art:`box`,masse:{x:.9,y:.11,z:.4}},`Die tragende Struktur (Chassis + Aussenhaut). Schützt Insassen und trägt alle Bauteile.`,[{label:`Bauweise`,wert:`meist selbsttragend`}],1.2),a(`kabine`,`🪟 Fahrgastzelle`,.06,-.16,0,`#60a5fa`,`karosserie`,{art:`box`,masse:{x:.42,y:.13,z:.33}},`Der Innenraum mit Sitzen und Sicherheitszelle — auf Steifigkeit und Crash-Schutz ausgelegt.`,[{label:`Schutz`,wert:`Knautschzone + Zelle`}],1),a(`motorhaube`,`🔺 Motorhaube`,-.62,-.05,0,`#3b82f6`,`karosserie`,{art:`box`,masse:{x:.28,y:.04,z:.36}},`Deckt den Motorraum ab und lässt sich zur Wartung öffnen.`,[{label:`Zugang`,wert:`Motor, Öl, Batterie`}],.8),a(`rad-vl`,`🛞 Rad vorne links`,-.52,.3,.36,`#334155`,`fahrwerk`,{art:`zylinder`,masse:{r:.17,h:.12},dreh:{x:o}},`Einziger Kontakt zur Strasse — das Profil sorgt für Grip, besonders bei Nässe.`,[{label:`Profil min.`,wert:`1,6 mm`}],1),a(`rad-vr`,`🛞 Rad vorne rechts`,-.52,.3,-.36,`#334155`,`fahrwerk`,{art:`zylinder`,masse:{r:.17,h:.12},dreh:{x:o}},`Gelenkt über die Spurstange — Sturz und Spur beeinflussen Verschleiss und Fahrverhalten.`,[{label:`gelenkt`,wert:`Vorderachse`}],1),a(`rad-hl`,`🛞 Rad hinten links`,.55,.3,.36,`#334155`,`fahrwerk`,{art:`zylinder`,masse:{r:.17,h:.12},dreh:{x:o}},`Überträgt bei Heckantrieb die Kraft auf die Strasse.`,[{label:`Reifendruck`,wert:`regelmässig prüfen`}],1),a(`rad-hr`,`🛞 Rad hinten rechts`,.55,.3,-.36,`#334155`,`fahrwerk`,{art:`zylinder`,masse:{r:.17,h:.12},dreh:{x:o}},`Zusammen mit der Bremse Teil des sicherheitsrelevanten Fahrwerks.`,[{label:`Wechsel`,wert:`achsweise`}],1),a(`motor`,`🔧 Motor`,-.6,.02,0,`#ef4444`,`antrieb`,{art:`box`,masse:{x:.16,y:.1,z:.22}},`Das Herz des Autos — verbrennt Kraftstoff oder nutzt Strom und erzeugt Bewegung.`,[{label:`Zylinder`,wert:`meist 3–6`}],1.2),a(`getriebe`,`⚙️ Getriebe`,-.28,.06,0,`#f97316`,`antrieb`,{art:`zylinder`,masse:{r:.1,h:.28},dreh:{x:o}},`Passt Drehzahl und Kraft an — Gänge übersetzen die Motorkraft auf die Räder.`,[{label:`Gänge`,wert:`5–8`}],1),a(`auspuff`,`💨 Auspuff`,.7,.2,.16,`#fb923c`,`antrieb`,{art:`zylinder`,masse:{r:.05,h:.5},dreh:{z:o}},`Leitet Abgase ab und reinigt sie im Katalysator; dämpft den Lärm.`,[{label:`Bauteil`,wert:`Kat + Schalldämpfer`}],.8),a(`oel`,`🛢 Ölwanne`,-.4,.16,0,`#a16207`,`antrieb`,{art:`box`,masse:{x:.14,y:.04,z:.16}},`Sammelt und speichert das Motoröl — schmiert und kühlt; regelmässiger Wechsel verlängert die Lebensdauer.`,[{label:`Wechsel`,wert:`~15.000 km`}],.8),a(`bremsen`,`🛑 Bremse`,-.52,.3,.24,`#dc2626`,`fahrwerk`,{art:`zylinder`,masse:{r:.09,h:.04},dreh:{x:o}},`Wandeln Bewegung in Wärme um — Beläge pressen auf die Bremsscheibe.`,[{label:`Prinzip`,wert:`Reibung`}],.9),a(`federung`,`🌀 Federung`,.2,.2,.3,`#94a3b8`,`fahrwerk`,{art:`zylinder`,masse:{r:.04,h:.2}},`Dämpft Stösse für Komfort und Bodenhaftung — Federn plus Stossdämpfer.`,[{label:`Aufgabe`,wert:`Dämpfung`}],.8),a(`batterie`,`🔋 Batterie`,-.42,-.02,.22,`#facc15`,`elektrik`,{art:`box`,masse:{x:.1,y:.07,z:.09}},`Speichert Strom, startet den Motor und versorgt die Elektronik.`,[{label:`Spannung`,wert:`12 V`}],.9),a(`licht`,`💡 Scheinwerfer`,-.88,.02,.24,`#fde047`,`elektrik`,{art:`kugel`,masse:{r:.06}},`Scheinwerfer, Blinker und Rücklichter — Sicherheit und Kommunikation im Verkehr.`,[{label:`Trend`,wert:`LED`}],.8)].map(e=>({...e,bild:c[e.id]})),bildSvg:s,bildViewBox:`0 0 400 240`,hinweis:`RED Garage ist ein schematischer Lern-Explorer — keine Reparaturanleitung.`}}var u=t();function d({showToast:e,onNavigate:t}){return(0,u.jsx)(r,{titel:`🚗 RED Garage`,sub:`Das Auto erkunden — Motor, Fahrwerk und Elektrik. Bauteil antippen und verstehen.`,modell:(0,i.useMemo)(()=>l(),[]),showToast:e,onNavigate:t})}export{d as RedGarage};