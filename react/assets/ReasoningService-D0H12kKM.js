import{A as e,S as t,T as n,_ as r,f as i,l as a,m as o,p as s,s as c,y as l}from"./WissenService-FgsTGckA.js";import{O as u}from"./LernenService-9k5JNMtG.js";import{t as d}from"./DiscoverService-s6-Reuvq.js";var f=e=>e.trim().toLowerCase();function p(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function m(e){let n=d(e).slice(0,6),i=t(r(e).notizen).slice(0,8),a=[`### 🎯 Höchster Hebel heute`];return n.length?n.forEach(e=>a.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):a.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),a.push(``,`### ✅ Offene Aufgaben aus Notizen`),i.length?i.forEach(e=>a.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):a.push("- Keine offenen `- [ ]`-Aufgaben."),a.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),a.join(`
`)}function h(){return t=>{let n=m(t),{id:a,mutator:o}=i(t);o?.(t);let s=r(t).notizen.find(e=>e.id===a);s&&e(a,{inhalt:p(s.inhalt,`🌅 Morning Brief (RED)`,n)})(t)}}function g(){return t=>{let n=u(t),{id:i,mutator:a}=s(t);a?.(t);let o=r(t).notizen.find(e=>e.id===i);o&&e(i,{inhalt:p(o.inhalt,`📊 Weekly Review (RED)`,n)})(t)}}var _=`#decision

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
`;function v(e){let{notiz:t,mutator:n}=l(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${_}`);return{id:t.id,mutator:n}}function y(t){return n=>{let i=r(n).notizen.find(e=>e.id===t);if(!i)return;let a=i.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])a.includes(`## ${e}`)||(a=p(a,e,e===`Action Items`?`- [ ] `:`- `));e(t,{inhalt:a})(n)}}function b(e){let t=r(e).notizen.filter(e=>!e.vorlage),i=new Set(t.map(e=>f(e.titel))),s=[];return t.forEach(e=>n(e.inhalt).forEach(t=>{i.has(f(t))||s.push({von:e.titel,ziel:t})})),{duplikate:c(t),waisen:o(t),veraltet:a(t),ghosts:s}}export{g as a,h as i,y as n,p as o,v as r,b as s,m as t};