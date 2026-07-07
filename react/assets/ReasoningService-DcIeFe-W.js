import{E as e,S as t,_ as n,c as r,d as i,f as a,h as o,o as s,u as c,y as l}from"./WissenService-CUXE59ea.js";import{r as u}from"./MemoryService-B4jDsKbs.js";import{t as d}from"./DiscoverService-gKFDa7yd.js";var f=e=>e.trim().toLowerCase();function p(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function m(e){let t=d(e).slice(0,6),n=l(o(e).notizen).slice(0,8),r=[`### 🎯 Höchster Hebel heute`];return t.length?t.forEach(e=>r.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):r.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),r.push(``,`### ✅ Offene Aufgaben aus Notizen`),n.length?n.forEach(e=>r.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):r.push("- Keine offenen `- [ ]`-Aufgaben."),r.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),r.join(`
`)}function h(){return t=>{let n=m(t),{id:r,mutator:i}=c(t);i?.(t);let a=o(t).notizen.find(e=>e.id===r);a&&e(r,{inhalt:p(a.inhalt,`🌅 Morning Brief (RED)`,n)})(t)}}function g(){return t=>{let n=u(t),{id:r,mutator:a}=i(t);a?.(t);let s=o(t).notizen.find(e=>e.id===r);s&&e(r,{inhalt:p(s.inhalt,`📊 Weekly Review (RED)`,n)})(t)}}var _=`#decision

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
`;function v(e){let{notiz:t,mutator:r}=n(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${_}`);return{id:t.id,mutator:r}}function y(t){return n=>{let r=o(n).notizen.find(e=>e.id===t);if(!r)return;let i=r.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])i.includes(`## ${e}`)||(i=p(i,e,e===`Action Items`?`- [ ] `:`- `));e(t,{inhalt:i})(n)}}function b(e){let n=o(e).notizen.filter(e=>!e.vorlage),i=new Set(n.map(e=>f(e.titel))),c=[];return n.forEach(e=>t(e.inhalt).forEach(t=>{i.has(f(t))||c.push({von:e.titel,ziel:t})})),{duplikate:s(n),waisen:a(n),veraltet:r(n),ghosts:c}}export{b as a,g as i,v as n,h as r,y as t};