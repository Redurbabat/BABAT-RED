import{a as e,o as t}from"./store-DE7FY618.js";import{n}from"./date-dif-uwsG.js";var r=`redOs.notizVersionen`,i=10,a=40;function o(){try{let e=localStorage.getItem(r),t=e?JSON.parse(e):{};return t&&typeof t==`object`?t:{}}catch{return{}}}function s(e){try{localStorage.setItem(r,JSON.stringify(e))}catch{let t=Object.keys(e);for(let n of t.slice(0,Math.ceil(t.length/2)))delete e[n];try{localStorage.setItem(r,JSON.stringify(e))}catch{}}}function c(e,t,n){let r=o(),c=r[e]??[];if(c[0]?.inhalt===n)return;c.unshift({zeit:new Date().toISOString(),titel:t,inhalt:n}),r[e]=c.slice(0,i);let l=Object.keys(r);if(l.length>a){l.sort((e,t)=>(r[e][0]?.zeit??``).localeCompare(r[t][0]?.zeit??``));for(let e of l.slice(0,l.length-a))delete r[e]}s(r)}function l(e){return o()[e]??[]}function u(){let e=o();return Object.entries(e).map(([e,t])=>({notizId:e,anzahl:t.length,letzte:t[0]?.zeit??``,titel:t[0]?.titel??`?`})).sort((e,t)=>t.letzte.localeCompare(e.letzte))}function d(e){let t=o();delete t[e],s(t)}function f(e){return{finanzen:!0,gesundheit:!1,...e.redOs?.ceoConsent}}function p(e,t){return n=>{let r=D(n);r.ceoConsent={...f(n),[e]:t}}}var m={"notiz.neu":{ico:`□`,label:`Neue Notiz angelegt`},"aufgabe.neu":{ico:`✓`,label:`Neue Aufgabe erstellt`},"dokument.neu":{ico:`▧`,label:`Dokument abgelegt`},"karte.gelernt":{ico:`▣`,label:`Lernkarte bewertet`},"buchung.neu":{ico:`◫`,label:`Finanz-Buchung erfasst`},"tab.gewechselt":{ico:`⌂`,label:`Bereich gewechselt`},"lernen.session.fertig":{ico:`🎓`,label:`Lern-Session beendet`},"lexis.wort.falsch":{ico:`🔤`,label:`Vokabel falsch beantwortet`},"finanz.budget.ueber":{ico:`⚠️`,label:`Budget überschritten`},"redmax.build.fertig":{ico:`🟥`,label:`RED MAX: Build fertig`}},h=new Map,g=[],_=50;function v(e,t){return h.has(e)||h.set(e,new Set),h.get(e).add(t),()=>h.get(e)?.delete(t)}function y(e,t=``){let n={name:e,detail:String(t).slice(0,80),zeit:new Date().toISOString()};g.unshift(n),g.length>_&&(g.length=_),queueMicrotask(()=>{for(let t of[...h.get(e)??[],...h.get(`*`)??[]])try{t(n)}catch(t){console.error(`Kernel-Handler für ${e} fehlgeschlagen:`,t)}})}function b(){return[...g]}typeof window<`u`&&(window.__redKernel={letzteEvents:b});var x=[{id:`ki.finanzen`,label:`KI darf Finanz-Aggregate sehen`,hinweis:`Monatsbilanz für CEO/Analysen (wie bisher).`,standard:!0},{id:`ki.gesundheit`,label:`KI darf Gesundheits-Aggregate sehen`,hinweis:`Tageswerte Wasser/Schlaf/Gewicht.`,standard:!1},{id:`automation.ki`,label:`Automation darf KI-Aktionen ausführen`,hinweis:`Wenn→Dann-Regeln mit KI-Schritt (z. B. Zusammenfassen).`,standard:!1}];function S(e,t){if(t===`ki.finanzen`)return f(e).finanzen;if(t===`ki.gesundheit`)return f(e).gesundheit;let n=x.find(e=>e.id===t)?.standard??!1;return e.settings.freigaben?.[t]??n}function C(e,t){return n=>{if(e===`ki.finanzen`||e===`ki.gesundheit`){if(!n.redOs)return;n.redOs.ceoConsent={finanzen:!0,gesundheit:!1,...n.redOs.ceoConsent,[e===`ki.finanzen`?`finanzen`:`gesundheit`]:t};return}n.settings.freigaben||(n.settings.freigaben={}),n.settings.freigaben[e]=t}}var w=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function T(e){let n=t();(e.ollamaUrl===void 0||e.ollamaUrl===``||e.ollamaUrl===`http://localhost:11434`)&&(e.ollamaUrl=`http://localhost:8787`),(e.ollamaSecret===void 0||e.ollamaSecret===``)&&(e.ollamaSecret=`redbridge123`);for(let t of Object.keys(n))e[t]===void 0&&(e[t]=n[t]);let r=e.memory;return r.kurzzeit===void 0&&(r.kurzzeit=[]),r.mittelfristig===void 0&&(r.mittelfristig=[]),r.langzeit===void 0&&(r.langzeit=[]),e}function E(e){return e.redOs?T({...e.redOs,memory:{...e.redOs.memory}}):t()}function D(e){return e.redOs||=t(),T(e.redOs)}function O(){return new Date().toISOString()}function k(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function A(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var j=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],M={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function N(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function P(e){return N(e.inhalt).props}function F(e){let t=N(e.inhalt).props.typ;return t&&j.includes(t)?t:void 0}function I(e,t,n){let r=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/),i=`${t}: ${n}`;if(!r)return`---\n${i}\n---\n\n${e}`;let a=r[1],o=RegExp(`^${t}[ \\t]*:.*$`,`mi`),s=o.test(a)?a.replace(o,i):`${a}\n${i}`;return e.slice(0,r.index)+`---\n${s}\n---\n`+e.slice(r.index+r[0].length)}function L(e){let t=new Map;return e.forEach(e=>A(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function R(e){return e.trim().toLowerCase()}function z(e,t){let n=R(t);return e.find(e=>R(e.titel)===n)}function B(e,t){let n=R(t);return e.filter(e=>k(e.inhalt).some(e=>R(e)===n))}function V(e,t){let n=t.trim().toLowerCase();return n?e.filter(e=>e.titel.toLowerCase().includes(n)||e.inhalt.toLowerCase().includes(n)):e}function H(t,n=`inbox`,r=``,i=!1){let a={id:e(),titel:t.trim()||`Ohne Titel`,inhalt:r,ordner:n,favorit:!1,vorlage:i,erstellt:O(),geaendert:O()};return{notiz:a,mutator:e=>{D(e).notizen=[a,...D(e).notizen],y(`notiz.neu`,a.titel)}}}function U(e,t){return n=>{if(t.inhalt!==void 0){let r=D(n).notizen.find(t=>t.id===e);r&&r.inhalt!==t.inhalt&&c(r.id,r.titel,r.inhalt)}D(n).notizen=D(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:O()}:n)}}function W(e){return U(e,{ordner:`archive`})}function G(e){return t=>{D(t).notizen=D(t).notizen.filter(t=>t.id!==e)}}function K(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function q(e=new Date){return`Daily ${n(e)}`}function J(e=new Date){return`Weekly ${K(e)}`}var Y=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,X=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function Z(e){let t=z(E(e).notizen,q());if(t)return{id:t.id};let n=E(e).notizen.find(e=>e.vorlage&&R(e.titel)===`vorlage: daily`),{notiz:r,mutator:i}=H(q(),`inbox`,n?.inhalt??Y);return{id:r.id,mutator:i}}function Q(e){let t=z(E(e).notizen,J());if(t)return{id:t.id};let n=E(e).notizen.find(e=>e.vorlage&&R(e.titel)===`vorlage: weekly`),{notiz:r,mutator:i}=H(J(),`inbox`,n?.inhalt??X);return{id:r.id,mutator:i}}function $(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=R(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function ee(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function te(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function ne(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=k(e.inhalt).length>0,r=B(t,e.titel).length>0;return!n&&!r})}function re(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of k(e.inhalt)){let a=z(t,i),o=a?a.id:`ghost:${R(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function ie(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function ae(){return t=>{let n=D(t);if(n.notizen.some(e=>e.vorlage))return;let r=(t,n)=>({id:e(),titel:t,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:O(),geaendert:O()});n.notizen=[r(`Vorlage: Daily`,Y),r(`Vorlage: Weekly`,X),r(`Vorlage: Projekt`,`---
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
`),...n.notizen]}}export{m as A,u as B,k as C,V as D,I as E,C as F,f as I,p as L,S as M,b as N,U as O,v as P,l as R,A as S,ae as T,H as _,B as a,te as b,ee as c,Q as d,ne as f,G as g,E as h,W as i,y as j,x as k,re as l,ie as m,M as n,$ as o,K as p,L as r,z as s,w as t,Z as u,P as v,D as w,N as x,F as y,d as z};