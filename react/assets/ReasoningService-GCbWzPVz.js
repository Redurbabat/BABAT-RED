import{i as e}from"./date-IJ6wWW6l.js";import{C as t,E as n,b as r,f as i,h as a,j as o,l as s,m as c,s as l,v as u}from"./WissenService-DCk1nKjp.js";import{p as d}from"./LernenService-D3s7ZVra.js";import{r as f}from"./FsrsService-C3UEo2U6.js";import{t as p}from"./GamificationService-DHYl3cf9.js";import{t as m}from"./DiscoverService-BpivUEYS.js";var h=e=>e.trim().toLowerCase();function g(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function _(e){let n=m(e).slice(0,6),r=t(u(e).notizen).slice(0,8),i=[`### 🎯 Höchster Hebel heute`];return n.length?n.forEach(e=>i.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):i.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),i.push(``,`### ✅ Offene Aufgaben aus Notizen`),r.length?r.forEach(e=>i.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):i.push("- Keine offenen `- [ ]`-Aufgaben."),i.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),i.join(`
`)}function v(){return e=>{let t=_(e),{id:n,mutator:r}=i(e);r?.(e);let a=u(e).notizen.find(e=>e.id===n);a&&o(n,{inhalt:g(a.inhalt,`🌅 Morning Brief (RED)`,t)})(e)}}function y(t,n=e(new Date)){let r=[],i=p(t),a=f(t.flashcards||[],n).length;r.push(`### 📚 Lernen`),r.push(`- Streak: ${i.streak} Tag${i.streak===1?``:`e`} · Level ${i.level} (${i.titel}) · ${i.xp} XP`),r.push(`- Karten heute fällig: ${a}`);let o=d(t).filter(e=>e.schnitt>0);if(o.length){let e=[...o].sort((e,t)=>t.schnitt-e.schnitt),t=e[0],n=e[e.length-1],i=o.reduce((e,t)=>e+t.schnitt,0)/o.length;r.push(``,`### 🎯 Noten`),r.push(`- Schnitt über ${o.length} Fach${o.length===1?``:`Fächer`}: ${i.toFixed(2)}`),r.push(`- Stärkstes Fach: ${t.name} (${t.schnitt.toFixed(2)})`),n.fachId!==t.fachId&&r.push(`- Fokus-Fach: ${n.name} (${n.schnitt.toFixed(2)}, Lücke ${n.luecke.toFixed(2)} zur 6)`)}let s=n.slice(0,7),c=(t.finanzen?.eintraege||[]).filter(e=>e.date?.startsWith(s));if(c.length){let e=c.filter(e=>e.typ===`ein`).reduce((e,t)=>e+t.betrag,0),t=c.filter(e=>e.typ===`aus`).reduce((e,t)=>e+t.betrag,0);r.push(``,`### 💰 Finanzen (Monat)`),r.push(`- Einnahmen ${Math.round(e)} · Ausgaben ${Math.round(t)} · Saldo ${Math.round(e-t)} CHF`)}let l=t.gewohnheiten||[];if(l.length){let e=l.filter(e=>(e.checks||[]).includes(n)).length;r.push(``,`### ✅ Gewohnheiten heute`),r.push(`- ${e}/${l.length} erledigt (${Math.round(e/l.length*100)} %)`)}let m=u(t).notizen.filter(e=>!e.vorlage),h=(t.hausaufgaben||[]).filter(e=>!e.done).length;return r.push(``,`### 🧠 Wissen & Aufgaben`),r.push(`- Wissens-Notizen: ${m.length} · offene Hausaufgaben: ${h}`),r.push(``,`*Automatisch von RED Reasoning erzeugt — reine Ableitung aus deinen Daten.*`),r.join(`
`)}function b(){return e=>{let t=y(e),{id:n,mutator:r}=c(e);r?.(e);let i=u(e).notizen.find(e=>e.id===n);i&&o(n,{inhalt:g(i.inhalt,`📊 Weekly Review (RED)`,t)})(e)}}var x=`#decision

## Situation

## Optionen
- 

## Annahmen
- 

## Risiken
- 

## Entscheidung

## Erwartetes Ergebnis

## Rückblick (später)
`;function S(e){let{notiz:t,mutator:n}=r(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${x}`);return{id:t.id,mutator:n}}function C(e){return t=>{let n=u(t).notizen.find(t=>t.id===e);if(!n)return;let r=n.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])r.includes(`## ${e}`)||(r=g(r,e,e===`Action Items`?`- [ ] `:`- `));o(e,{inhalt:r})(t)}}function w(e){let t=u(e).notizen.filter(e=>!e.vorlage),r=new Set(t.map(e=>h(e.titel))),i=[];return t.forEach(e=>n(e.inhalt).forEach(t=>{r.has(h(t))||i.push({von:e.titel,ziel:t})})),{duplikate:l(t),waisen:a(t),veraltet:s(t),ghosts:i}}export{b as a,v as i,C as n,g as o,S as r,w as s,_ as t};