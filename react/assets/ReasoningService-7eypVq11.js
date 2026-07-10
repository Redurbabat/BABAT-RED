<<<<<<<< HEAD:react/assets/ReasoningService-wmJvSLfM.js
import{C as e,O as t,_ as n,b as r,c as i,d as a,f as o,h as s,o as c,u as l}from"./WissenService-Cq5FPKHn.js";import{O as u}from"./LernenService-C0gCbuTl.js";import{t as d}from"./DiscoverService-BJq6HpTs.js";var f=e=>e.trim().toLowerCase();function p(e,t,n){let r=`## ${t}`,i=e.split(`
========
import{C as e,O as t,_ as n,b as r,c as i,d as a,f as o,h as s,o as c,u as l}from"./WissenService-nB0-N-3H.js";import{O as u}from"./LernenService-B6Y44aO2.js";import{t as d}from"./DiscoverService-BTbmom_A.js";var f=e=>e.trim().toLowerCase();function p(e,t,n){let r=`## ${t}`,i=e.split(`
>>>>>>>> origin/claude/team-scout-research-d8c79k:react/assets/ReasoningService-7eypVq11.js
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function m(e){let t=d(e).slice(0,6),n=r(s(e).notizen).slice(0,8),i=[`### 🎯 Höchster Hebel heute`];return t.length?t.forEach(e=>i.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):i.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),i.push(``,`### ✅ Offene Aufgaben aus Notizen`),n.length?n.forEach(e=>i.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):i.push("- Keine offenen `- [ ]`-Aufgaben."),i.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),i.join(`
`)}function h(){return e=>{let n=m(e),{id:r,mutator:i}=l(e);i?.(e);let a=s(e).notizen.find(e=>e.id===r);a&&t(r,{inhalt:p(a.inhalt,`🌅 Morning Brief (RED)`,n)})(e)}}function g(){return e=>{let n=u(e),{id:r,mutator:i}=a(e);i?.(e);let o=s(e).notizen.find(e=>e.id===r);o&&t(r,{inhalt:p(o.inhalt,`📊 Weekly Review (RED)`,n)})(e)}}var _=`#decision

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
`;function v(e){let{notiz:t,mutator:r}=n(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${_}`);return{id:t.id,mutator:r}}function y(e){return n=>{let r=s(n).notizen.find(t=>t.id===e);if(!r)return;let i=r.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])i.includes(`## ${e}`)||(i=p(i,e,e===`Action Items`?`- [ ] `:`- `));t(e,{inhalt:i})(n)}}function b(t){let n=s(t).notizen.filter(e=>!e.vorlage),r=new Set(n.map(e=>f(e.titel))),a=[];return n.forEach(t=>e(t.inhalt).forEach(e=>{r.has(f(e))||a.push({von:t.titel,ziel:e})})),{duplikate:c(n),waisen:o(n),veraltet:i(n),ghosts:a}}export{g as a,h as i,y as n,p as o,v as r,b as s,m as t};