'use strict';
const KEY='vayro-app-v1';
const LISTS=['classes','tasks','inbox','events','habits','routines','goals'];
const defaults=()=>({nodes:[],classes:[],tasks:[],inbox:[],events:[],habits:[],routines:[],goals:[],weeks:{},
  pet:{name:'Moss',personality:'Cheerful',hatched:false,xp:0,lastActive:null,log:{},timer:null},
  settings:{theme:'Paper',accent:'',font:'',size:'16px',width:'720px',onboarded:false,step:0,straight:false,goals:[],stage:'College',userName:'',focusTarget:'60',dayEnd:'18',wrapped:'',bestTime:'Evening',installed:[]}});

function valid(s){return !!s&&Array.isArray(s.nodes)&&!!s.settings&&LISTS.every(k=>s[k]===undefined||Array.isArray(s[k]))&&s.nodes.every(n=>n&&typeof n.id==='string'&&(n.type==='folder'||Array.isArray(n.blocks)))}
// Fills in anything an older save or backup doesn't have.
function normalize(s){const d=defaults();return {...d,...s,pet:{...d.pet,...s.pet},settings:{...d.settings,...s.settings}}}

let state=defaults(), view={name:'today'}, storageOK=true;
try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))state=normalize(s)}catch(e){console.warn('Could not read saved data',e)}

function persist(){
  try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}
  catch(e){if(storageOK){storageOK=false;alert('Vayro could not save in this browser. Export a backup now so you do not lose work.')}}
}
// Call after every change: saves here first, then queues the remote copy.
function save(){persist();Sync.changed()}
function replaceState(s){state=normalize(s);if(view.id&&!get(view.id))view={name:'today'};persist()}

const get=id=>state.nodes.find(n=>n.id===id);
const kids=id=>state.nodes.filter(n=>n.parent===id);
const pages=()=>state.nodes.filter(n=>n.type==='page').sort((a,b)=>b.updated-a.updated);
const label=n=>(n.icon||(n.type==='folder'?'📁':'📄'))+' '+(n.title||'Untitled');
const block=(type='p',text='')=>({id:uid(),type,text});
const wordCount=n=>n.blocks.reduce((sum,b)=>sum+(b.text.match(/\S+/g)||[]).length,0);

function create(type,parent=null,title='',extra={}){
  const n={id:uid(),type,parent,title,updated:Date.now(),fav:false,...extra};
  if(type==='page'){n.blocks=n.blocks||[block()];n.wordHigh=wordCount(n)}
  state.nodes.push(n);save();return n;
}
