import{r as e}from"./rolldown-runtime-CNC7AqOf.js";import{o as t}from"./store-DMCIVVrj.js";import{i as n}from"./date-IJ6wWW6l.js";import{n as r,t as i}from"./redOsState-DmI4doBu.js";import{a}from"./index-DxDFCjpu.js";var o=`redOs.notizVersionen`,s=10,c=40;function l(){try{let e=localStorage.getItem(o),t=e?JSON.parse(e):{};return t&&typeof t==`object`?t:{}}catch{return{}}}function u(e){try{localStorage.setItem(o,JSON.stringify(e))}catch{let t=Object.keys(e);for(let n of t.slice(0,Math.ceil(t.length/2)))delete e[n];try{localStorage.setItem(o,JSON.stringify(e))}catch{}}}function d(e,t,n){let r=l(),i=r[e]??[];if(i[0]?.inhalt===n)return;let a=i[0]?Date.parse(i[0].zeit):0;if(i.length>0&&Number.isFinite(a)&&Date.now()-a<5*6e4)return;i.unshift({zeit:new Date().toISOString(),titel:t,inhalt:n}),r[e]=i.slice(0,s);let o=Object.keys(r);if(o.length>c){o.sort((e,t)=>(r[e][0]?.zeit??``).localeCompare(r[t][0]?.zeit??``));for(let e of o.slice(0,o.length-c))delete r[e]}u(r)}function ee(e){return l()[e]??[]}function f(){let e=l();return Object.entries(e).map(([e,t])=>({notizId:e,anzahl:t.length,letzte:t[0]?.zeit??``,titel:t[0]?.titel??`?`})).sort((e,t)=>t.letzte.localeCompare(e.letzte))}function te(e){let t=l();delete t[e],u(t)}function p(e){return(e||``).toLowerCase().normalize(`NFKC`).split(/[^\p{L}\p{N}]+/u).filter(e=>e.length>=2)}var ne=1.5,m=.75;function h(e,t,n){let r=p(t);if(!r.length)return e;let i=e.map(e=>p(n(e))),a=e.length;if(!a)return[];let o=i.map(e=>e.length),s=o.reduce((e,t)=>e+t,0)/a||1,c=(e,t)=>e.includes(t),l=new Map;for(let e of new Set(r)){let t=0;for(let n of i)n.some(t=>c(t,e))&&t++;l.set(e,t)}return e.map((e,t)=>{let n=i[t],u=o[t],d=0;for(let e of r){let t=n.filter(t=>c(t,e)).length;if(!t)continue;let r=l.get(e)||0,i=Math.log(1+(a-r+.5)/(r+.5));d+=t*2.5*i/(t+ne*(1-m+u/s*m))}return{item:e,score:d}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).map(e=>e.item)}var g=e({DAILY_TEMPLATE:()=>z,NOTIZ_TYPEN:()=>x,ORDNER:()=>_,TYP_LABEL:()=>S,WEEKLY_TEMPLATE:()=>B,alleTags:()=>D,archiviereNotiz:()=>P,backlinks:()=>A,dailyStreakInfo:()=>q,dailyTitel:()=>L,findeDuplikate:()=>G,findeNotiz:()=>k,findeVeraltete:()=>J,fuelleVorlagenVariablen:()=>V,graphDaten:()=>Z,holeOderErstelleDaily:()=>U,holeOderErstelleDailyFuer:()=>H,holeOderErstelleWeekly:()=>W,isolierteNotizen:()=>X,kalenderwoche:()=>I,layoutGraph:()=>Q,leseRedOs:()=>i,loescheNotizEndgueltig:()=>F,neueNotiz:()=>M,notizProps:()=>w,notizTyp:()=>T,offeneAufgaben:()=>Y,parseFrontmatter:()=>C,parseTags:()=>b,parseWikilinks:()=>y,ros:()=>r,seedVorlagen:()=>$,setzeFrontmatterFeld:()=>E,sucheNotizen:()=>j,updateNotiz:()=>N,verschmelzeNotizen:()=>K,weeklyTitel:()=>R}),_=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function v(){return new Date().toISOString()}function y(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function b(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var x=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],S={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function C(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function w(e){return C(e.inhalt).props}function T(e){let t=C(e.inhalt).props.typ;return t&&x.includes(t)?t:void 0}function E(e,t,n){let r=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/),i=`${t}: ${n}`;if(!r)return`---\n${i}\n---\n\n${e}`;let a=r[1],o=RegExp(`^${t}[ \\t]*:.*$`,`mi`),s=o.test(a)?a.replace(o,i):`${a}\n${i}`;return e.slice(0,r.index)+`---\n${s}\n---\n`+e.slice(r.index+r[0].length)}function D(e){let t=new Map;return e.forEach(e=>b(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function O(e){return e.trim().toLowerCase()}function k(e,t){let n=O(t);return e.find(e=>O(e.titel)===n)}function A(e,t){let n=O(t);return e.filter(e=>y(e.inhalt).some(e=>O(e)===n))}function j(e,t){return h(e,t,e=>`${e.titel} ${e.inhalt}`)}function M(e,n=`inbox`,i=``,o=!1){let s={id:t(),titel:e.trim()||`Ohne Titel`,inhalt:i,ordner:n,favorit:!1,vorlage:o,erstellt:v(),geaendert:v()};return{notiz:s,mutator:e=>{r(e).notizen=[s,...r(e).notizen],a(`notiz.neu`,s.titel)}}}function N(e,t){return n=>{if(t.inhalt!==void 0){let i=r(n).notizen.find(t=>t.id===e);i&&i.inhalt!==t.inhalt&&d(i.id,i.titel,i.inhalt)}r(n).notizen=r(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:v()}:n)}}function P(e){return N(e,{ordner:`archive`})}function F(e){return t=>{r(t).notizen=r(t).notizen.filter(t=>t.id!==e)}}function I(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function L(e=new Date){return`Daily ${n(e)}`}function R(e=new Date){return`Weekly ${I(e)}`}var z=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,B=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function V(e,t=new Date){let r={datum:n(t),datumlang:t.toLocaleDateString(`de-CH`,{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`}),woche:I(t),zeit:`${String(t.getHours()).padStart(2,`0`)}:${String(t.getMinutes()).padStart(2,`0`)}`};return e.replace(/\{\{\s*(datum|datumlang|woche|zeit)\s*\}\}/gi,(e,t)=>r[t.toLowerCase()]??``)}function H(e,t){let n=L(t),r=k(i(e).notizen,n);if(r)return{id:r.id};let{notiz:a,mutator:o}=M(n,`inbox`,V(i(e).notizen.find(e=>e.vorlage&&O(e.titel)===`vorlage: daily`)?.inhalt??z,t));return{id:a.id,mutator:o}}function U(e){return H(e,new Date)}function W(e){let t=k(i(e).notizen,R());if(t)return{id:t.id};let n=i(e).notizen.find(e=>e.vorlage&&O(e.titel)===`vorlage: weekly`),{notiz:r,mutator:a}=M(R(),`inbox`,V(n?.inhalt??B));return{id:r.id,mutator:a}}function G(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=O(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function K(e,t){return n=>{let i=r(n),a=i.notizen.find(t=>t.id===e),o=i.notizen.find(e=>e.id===t);if(!a||!o||a.id===o.id)return;d(a.id,a.titel,a.inhalt);let s=`${a.inhalt.replace(/\s*$/,``)}\n\n---\n## Aus „${o.titel}"\n\n${o.inhalt}`;i.notizen=i.notizen.map(n=>n.id===e?{...n,inhalt:s,geaendert:v()}:n.id===t?{...n,ordner:`archive`,geaendert:v()}:n)}}function q(e,t=35){let r=new Set(e.filter(e=>!e.vorlage&&/^Daily \d{4}-\d{2}-\d{2}$/.test(e.titel)).map(e=>e.titel.slice(6))),i=[];for(let e=t-1;e>=0;e--){let t=n(new Date(Date.now()-e*864e5));i.push({iso:t,hat:r.has(t)})}let a=0,o=+!r.has(n(new Date));for(let e=o;r.has(n(new Date(Date.now()-e*864e5)));e++)a++;return{tage:i,streak:a}}function J(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function Y(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function X(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=y(e.inhalt).length>0,r=A(t,e.titel).length>0;return!n&&!r})}function Z(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of y(e.inhalt)){let a=k(t,i),o=a?a.id:`ghost:${O(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function Q(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function $(){return e=>{let n=r(e),i=(e,n)=>({id:t(),titel:e,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:v(),geaendert:v()});n.notizen.some(e=>e.vorlage&&e.titel===`Vorlage: Arzt-Termin`)||(n.notizen=[i(`Vorlage: Arzt-Termin`,`---
typ: meeting
status: offen
---

#arzt

## Termin
Wann: 
Wo: 

## Meine Fragen
- 
- 

## Symptome / seit wann
- 

## Aktuelle Medikamente
- 

## Antworten & nächste Schritte
- [ ] 
`),...n.notizen]),n.notizen.some(e=>e.vorlage&&e.titel===`Vorlage: Buch`)||(n.notizen=[i(`Vorlage: Buch`,`---
typ: book
status: lese
---

#buch

## Buch
Titel: 
Autor: [[Autor]]

## Kernaussagen
- 

## Beste Zitate
> 

## Meine Gedanken
- 

## Umsetzen
- [ ] 
`),...n.notizen]),!n.notizen.some(e=>e.vorlage&&e.titel!==`Vorlage: Arzt-Termin`)&&(n.notizen=[i(`Vorlage: Daily`,z),i(`Vorlage: Weekly`,B),i(`Vorlage: Projekt`,`---
typ: project
status: aktiv
---

#projekt

## Ziel

## Nächste Schritte
- [ ] 

## Notizen
`),i(`Vorlage: Fach-Notiz`,`---
typ: topic
---

#schule

## Thema

## Kernpunkte
- 

## Beispiele

## Fragen an [[RED Teacher]]
- 
`),i(`Vorlage: Meeting`,`---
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
`),i(`Vorlage: Research`,`---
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
`),i(`Vorlage: Decision`,`---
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
`),...n.notizen])}}export{N as A,Y as C,$ as D,y as E,te as F,f as I,h as M,p as N,E as O,ee as P,T as S,b as T,I as _,P as a,M as b,G as c,V as d,Z as f,X as g,W as h,D as i,K as j,j as k,k as l,H as m,S as n,A as o,U as p,g as r,q as s,_ as t,J as u,Q as v,C as w,w as x,F as y};