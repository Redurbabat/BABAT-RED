import{a as e,i as t}from"./store-Bymu5JQ9.js";import{n}from"./date-CFFMhV8H.js";var r=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function i(t){let n=e();for(let e of Object.keys(n))t[e]===void 0&&(t[e]=n[e]);let r=t.memory;return r.kurzzeit===void 0&&(r.kurzzeit=[]),r.mittelfristig===void 0&&(r.mittelfristig=[]),r.langzeit===void 0&&(r.langzeit=[]),t}function a(t){return t.redOs?i({...t.redOs,memory:{...t.redOs.memory}}):e()}function o(t){return t.redOs||=e(),i(t.redOs)}function s(){return new Date().toISOString()}function c(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function l(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var u=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],d={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function f(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function p(e){return f(e.inhalt).props}function m(e){let t=f(e.inhalt).props.typ;return t&&u.includes(t)?t:void 0}function h(e){let t=new Map;return e.forEach(e=>l(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function g(e){return e.trim().toLowerCase()}function _(e,t){let n=g(t);return e.find(e=>g(e.titel)===n)}function v(e,t){let n=g(t);return e.filter(e=>c(e.inhalt).some(e=>g(e)===n))}function y(e,t){let n=t.trim().toLowerCase();return n?e.filter(e=>e.titel.toLowerCase().includes(n)||e.inhalt.toLowerCase().includes(n)):e}function b(e,n=`inbox`,r=``,i=!1){let a={id:t(),titel:e.trim()||`Ohne Titel`,inhalt:r,ordner:n,favorit:!1,vorlage:i,erstellt:s(),geaendert:s()};return{notiz:a,mutator:e=>{o(e).notizen=[a,...o(e).notizen]}}}function x(e,t){return n=>{o(n).notizen=o(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:s()}:n)}}function S(e){return x(e,{ordner:`archive`})}function C(e){return t=>{o(t).notizen=o(t).notizen.filter(t=>t.id!==e)}}function w(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function T(e=new Date){return`Daily ${n(e)}`}function E(e=new Date){return`Weekly ${w(e)}`}var D=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,O=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function k(e){let t=_(a(e).notizen,T());if(t)return{id:t.id};let n=a(e).notizen.find(e=>e.vorlage&&g(e.titel)===`vorlage: daily`),{notiz:r,mutator:i}=b(T(),`inbox`,n?.inhalt??D);return{id:r.id,mutator:i}}function A(e){let t=_(a(e).notizen,E());if(t)return{id:t.id};let n=a(e).notizen.find(e=>e.vorlage&&g(e.titel)===`vorlage: weekly`),{notiz:r,mutator:i}=b(E(),`inbox`,n?.inhalt??O);return{id:r.id,mutator:i}}function j(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=g(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function M(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function N(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function P(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=c(e.inhalt).length>0,r=v(t,e.titel).length>0;return!n&&!r})}function F(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of c(e.inhalt)){let a=_(t,i),o=a?a.id:`ghost:${g(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function I(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function L(){return e=>{let n=o(e);if(n.notizen.some(e=>e.vorlage))return;let r=(e,n)=>({id:t(),titel:e,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:s(),geaendert:s()});n.notizen=[r(`Vorlage: Daily`,D),r(`Vorlage: Weekly`,O),r(`Vorlage: Projekt`,`---
typ: project
status: aktiv
---

#projekt

## Ziel

## Nächste Schritte
- [ ] 

## Notizen
`),r(`Vorlage: Fach-Notiz`,`---
typ: topic
---

#schule

## Thema

## Kernpunkte
- 

## Beispiele

## Fragen an [[RED Teacher]]
- 
`),r(`Vorlage: Meeting`,`---
typ: meeting
status: raw
projekt: 
---

#meeting

## Ziel

## Teilnehmer
- [[Name]]

## Rohnotizen

## Entscheidungen

## Action Items
- [ ] 

## Offene Fragen
- 
`),r(`Vorlage: Research`,`---
typ: research
status: offen
---

#research

## Quelle

## Kernaussagen
- 

## Relevante Claims
- 

## Offene Fragen
- 

## Verknüpfte Notizen
- [[…]]
`),r(`Vorlage: Decision`,`---
typ: decision
status: offen
---

#decision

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
`),...n.notizen]}}export{c as C,x as D,y as E,l as S,L as T,b as _,v as a,N as b,M as c,A as d,P as f,C as g,a as h,S as i,F as l,I as m,d as n,j as o,w as p,h as r,_ as s,r as t,k as u,p as v,o as w,f as x,m as y};