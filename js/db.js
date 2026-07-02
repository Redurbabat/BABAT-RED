/* ===================== SPEICHER ===================== */
const KEY="meinOrganizer_v4";
let DB={
  pwHash:null, pinHash:null, profil:{name:"Ich",emoji:"🙂",email:""},
  theme:{grad1:"#feda75",grad2:"#d62976",grad3:"#962fbf",grad4:"#4f5bd5",accent:"#d62976",bg:"#fafafa",mode:"hell"},
  settings:{feiertage:true,lohn:0,sollProTag:8,sollProWoche:40,lastBackup:null,lang:"de",autoLockMin:0,loginMode:"pw",sync:{url:"",key:"",id:"meine-daten",auto:false},suchverlauf:[],kmRate:0.70,hiddenKats:[],backupHistory:[],workspace:"privat",activeTab:null},
  zitatVerlauf:[],
  kalender:[], kategorien:[
    {id:"k1",name:"Termin",color:"#4f5bd5"},{id:"k2",name:"Ferien",color:"#22c55e"},
    {id:"k3",name:"Schule",color:"#d62976"},{id:"k4",name:"Privat",color:"#f59e0b"},
    {id:"k5",name:"Geburtstag",color:"#f97316"}
  ],
  semester:[], faecher:[], stundenplan:[], hausaufgaben:[], todos:[],
  baustellen:[{id:"b0",name:"Standard"}], baustelle:[],
  notfallKontakte:[], passwoerter:[], tagebuch:[],
  finanzen:{eintraege:[],budget:0,kategorien:["Essen","Transport","Freizeit","Sonstiges"]},
  gewohnheiten:[], rezepte:[], einkaufsliste:[], flashcards:[], pruefungen:[],
  gesundheit:{gewicht:[],schlaf:[],blutdruck:[],wasser:[]},
  buecher:[], ziele:[], letzteAktionen:[],
  schnellNotiz:"", lieblingsZitate:[],
  nutzungsStats:{},
  kollegen:[], materialien:[],
  urlaubsTage:{gesamt:30,genommen:0},
  finanzenExtra:{sparZiele:[],wiederkehrend:[],schulden:[]},
  kontakte:[], autoTracking:{eintraege:[],fahrzeug:{name:"Mein Auto",kennzeichen:"",km:0}},
  erinnerungen:[], globalTimer:{aktiv:false,sek:0,label:""},
  sprachen:{},
  knowledge:{notes:[],activeId:null,query:"",category:"Alle"}
};
function save(){ try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){showError&&showError("Speicher voll! "+e.message)||console.error("Speicher:",e);} if(_sbUser){clearTimeout(_sbSaveTimer);_sbSaveTimer=setTimeout(sbSaveData,2000);} if(typeof syncAuto==="function")syncAuto(); if(typeof haptic==="function")haptic("light"); }
function load(){ const r=localStorage.getItem(KEY); if(r){try{DB=deepMerge(DB,JSON.parse(r));}catch(e){console.error("Daten beschädigt beim Laden:",e);}} }
function deepMerge(base,add){ for(const k in add){ if(Array.isArray(add[k])||typeof add[k]!=="object"||add[k]===null) base[k]=add[k]; else base[k]=deepMerge(base[k]||{},add[k]); } return base; }
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
async function hash(s){ const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join(""); }
