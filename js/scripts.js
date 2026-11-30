'use strict';
// name, group, background, sidebar, text, accent, font (s=sans, r=serif, m=mono)
const THEMES = `Paper,Clean,#ffffff,#f7f7f5,#2f2e2b,#2563eb,s
Snow,Clean,#fbfdff,#eef3f8,#1f2a37,#3b6ea8,s
Cream Library,Clean,#faf4e6,#f1e8d3,#3b3024,#8a5a2b,r
Newsprint,Clean,#f4f2ec,#eae7de,#111111,#222222,r
Sage,Soft,#f3f7f0,#e5eede,#26331f,#4d7c3a,s
Sakura,Soft,#fff5f7,#fde8ed,#45252e,#b83d63,s
Lavender,Soft,#f8f6ff,#eeeafc,#2e2945,#6d55c4,s
Sky,Soft,#f3faff,#e3f2fd,#17344a,#1877b5,s
Sunset,Soft,#fff6f0,#ffe9dc,#46271b,#c4502a,s
Chalk,Dark,#1f1f1f,#272727,#e6e6e6,#8ab4f8,s
Midnight,Dark,#0f1224,#171b33,#e3e5f5,#a58bff,s
Ocean,Dark,#0a1f2e,#102b3d,#dcf1f7,#3cc7c0,s
Forest,Dark,#122018,#192c21,#dfeee2,#82c785,s
Plum,Dark,#231a29,#2e2236,#efe4f3,#d18be0,s
Moon Night,Dark,#171a38,#202450,#e9e6ff,#c3b1ff,s
Notebook,Study,#fdfdf8,#f1f1e8,#24304a,#c0392b,r
Blueprint,Study,#0d3b66,#0a3157,#eef6ff,#9fd3ff,m
Café,Study,#f5ede3,#e9dccb,#3d2a1d,#8b5a36,r
Rainy Day,Study,#2b333d,#343d49,#dde4ec,#8fb3cf,s
Lo-fi Room,Study,#1e1730,#281f40,#eadcf7,#ff8fc7,s
Terminal,Study,#050b05,#0b150b,#6cff7a,#b5ffbc,m
High Contrast,Access,#000000,#000000,#ffffff,#ffe600,s
Low Blue Light,Access,#f1e2c4,#e7d4af,#3f2e14,#8c4b0f,r
Easy Read,Access,#fbf7ec,#f1ebda,#222222,#1d5f99,e`.split('\n').map(l=>{const [name,group,bg,side,text,accent,font]=l.split(',');return {name,group,bg,side,text,accent,font}});
const FONTS={s:'system-ui,sans-serif',r:'Georgia,serif',m:'ui-monospace,Menlo,monospace',e:'OpenDyslexic,Verdana,sans-serif'};

// [command, label, extra aliases]
const COMMANDS=[['page','New sub-page',''],['folder','New folder',''],['p','Text','text'],['h1','Heading 1',''],['h2','Heading 2',''],['h3','Heading 3',''],
['bullet','Bulleted list','ul bullets list'],['numlist','Numbered list','ol numbered'],['todo','To-do','check task'],['quote','Quote',''],['callout','Callout',''],['code','Code',''],['divider','Divider','hr line']];
const TYPES=COMMANDS.slice(2).map(c=>c[0]);
const SHORTCUTS={'-':'bullet','1.':'numlist','[]':'todo','#':'h1','##':'h2','###':'h3','>':'quote'};

const KEY='vayro-app-v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const block=(type='p',text='')=>({id:uid(),type,text});
const blank=()=>({nodes:[],settings:{theme:'Paper',onboarded:false,straight:false,goals:[]}});
let state=blank(), view={name:'home'}, storageOK=true;
try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))state=s}catch(e){}

function valid(s){return !!s&&Array.isArray(s.nodes)&&!!s.settings&&s.nodes.every(n=>n&&typeof n.id==='string'&&(n.type==='folder'||Array.isArray(n.blocks)))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch(e){if(storageOK){storageOK=false;alert('Vayro could not save in this browser. Export a backup now so you do not lose work.')}}}
const get=id=>state.nodes.find(n=>n.id===id);
const kids=id=>state.nodes.filter(n=>n.parent===id);
const pages=()=>state.nodes.filter(n=>n.type==='page').sort((a,b)=>b.updated-a.updated);
const label=n=>(n.type==='folder'?'📁 ':'📄 ')+(n.title||'Untitled');
const $=s=>document.querySelector(s);
function el(tag,props={},...children){const e=Object.assign(document.createElement(tag),props);e.append(...children);return e}
const btn=(text,onclick,props={})=>el('button',{type:'button',textContent:text,onclick,...props});

function applyTheme(){
  const t=THEMES.find(x=>x.name===state.settings.theme)||THEMES[0], r=document.documentElement.style;
  for(const k of ['bg','side','text','accent'])r.setProperty('--'+k,t[k]);
  r.setProperty('--font',FONTS[t.font]);
  r.setProperty('--muted',`color-mix(in srgb, ${t.text} 68%, ${t.bg})`);
  r.setProperty('--line',`color-mix(in srgb, ${t.text} 18%, ${t.bg})`);
  r.setProperty('--hover',`color-mix(in srgb, ${t.text} 9%, transparent)`);
  document.body.style.letterSpacing=t.font==='e'?'0.03em':'';
}

function create(type,parent=null,title=''){
  const n={id:uid(),type,parent,title,updated:Date.now(),fav:false};
  if(type==='page')n.blocks=[block()];
  state.nodes.push(n);save();return n;
}
function newFolder(parent=null){const t=prompt('Folder name');if(t&&t.trim()){create('folder',parent,t.trim());render()}}
function newPage(parent=null){open(create('page',parent).id);$('#title').focus()}
function open(id){view={name:'page',id};state.settings.last=id;save();render()}
function go(name){view={name};render()}
function remove(n){
  const ids=new Set([n.id]);
  for(let grew=true;grew;){grew=false;for(const c of state.nodes)if(ids.has(c.parent)&&!ids.has(c.id)){ids.add(c.id);grew=true}}
  if(!confirm(`Delete "${n.title||'Untitled'}"${ids.size>1?` and the ${ids.size-1} item(s) inside it`:''}? This cannot be undone.`))return;
  state.nodes=state.nodes.filter(x=>!ids.has(x.id));
  if(ids.has(view.id))view={name:'home'};
  save();render();
}
function move(id,parent){
  for(let p=parent;p;p=get(p)?.parent)if(p===id)return; // no moving into itself
  const n=get(id);if(n){n.parent=parent;save();render()}
}

function treeRow(n,depth){
  const name=btn(label(n),()=>{if(n.type==='page')open(n.id);else{n.closed=!n.closed;save();render()}},{className:'name'});
  const row=el('div',{className:'row'+(view.id===n.id?' on':''),draggable:true},name,
    btn('+',()=>{n.closed=false;newPage(n.id)},{className:'act',title:'Add page inside'}),
    btn(n.fav?'★':'☆',()=>{n.fav=!n.fav;save();render()},{className:'act',title:'Favorite'}),
    btn('×',()=>remove(n),{className:'act',title:'Delete'}));
  row.style.paddingLeft=depth*14+'px';
  row.ondragstart=e=>e.dataTransfer.setData('vayro',n.id);
  row.ondragover=e=>e.preventDefault();
  row.ondrop=e=>{e.preventDefault();e.stopPropagation();move(e.dataTransfer.getData('vayro'),n.id)};
  return row;
}
function renderSide(){
  const s=$('#side');s.replaceChildren(btn('🏠 Home',()=>go('home')),btn('🔍 Search  (Ctrl/⌘ K)',palette),btn('⚙️ Settings',()=>go('settings')));
  const favs=state.nodes.filter(n=>n.fav);
  if(favs.length)s.append(el('div',{className:'label',textContent:'Favorites'}),...favs.map(n=>treeRow(n,0)));
  const head=el('div',{className:'label',textContent:'Pages (drop here to move to top level)'});
  head.ondragover=e=>e.preventDefault();
  head.ondrop=e=>{e.preventDefault();move(e.dataTransfer.getData('vayro'),null)};
  s.append(head);
  (function walk(parent,depth){for(const n of kids(parent)){s.append(treeRow(n,depth));if(!n.closed)walk(n.id,depth+1)}})(null,0);
  s.append(btn('+ New page',()=>newPage()),btn('+ New folder',()=>newFolder()));
}

function render(){closeMenu();applyTheme();renderSide();const m=el('div',{className:'wrap'});$('#main').replaceChildren(m);({home,page,settings})[view.name](m)}

function home(m){
  const list=pages();
  m.append(el('h1',{textContent:list.length?'Welcome back':'Start writing'}));
  if(!list.length){m.append(btn('Create your first page',()=>newPage(),{className:'primary'}),el('p',{className:'muted',textContent:'Or just start typing.'}));return}
  const last=get(state.settings.last)||list[0];
  const snippet=last.blocks.map(b=>b.text).filter(Boolean).join(' ').slice(0,140);
  m.append(el('div',{className:'muted',textContent:'Continue where you left off'}),
    btn('',()=>open(last.id),{className:'card',id:'continue'}));
  $('#continue').append(el('strong',{textContent:label(last)}),el('div',{className:'muted',textContent:snippet||'Empty page'}));
  m.append(el('h3',{textContent:'Recent'}),...list.slice(0,5).map(n=>btn(label(n),()=>open(n.id),{className:'card'})));
  $('#continue').focus();
}

function page(m){
  const n=get(view.id);if(!n){view={name:'home'};return home(m)}
  const parent=get(n.parent);
  if(parent)m.append(btn('← '+(parent.title||'Untitled'),()=>parent.type==='page'?open(parent.id):go('home'),{className:'muted'}));
  const title=el('input',{id:'title',value:n.title,placeholder:'Untitled'});
  title.setAttribute('aria-label','Page title');
  title.oninput=()=>{n.title=title.value;touch(n);renderSide()};
  title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();focusBlock(n.blocks[0].id)}};
  const body=el('div',{id:'body'});
  m.append(title,body);
  drawBlocks(n);
  const links=el('div',{id:'links'});m.append(links);drawLinks(n);
  const c=n.cursor;if(c&&n.blocks.some(b=>b.id===c.id))focusBlock(c.id,c.pos);
}
function touch(n){n.updated=Date.now();save()}

const linkNames=n=>[...new Set(n.blocks.flatMap(b=>[...b.text.matchAll(/\[\[([^\]]+)\]\]/g)].map(x=>x[1].trim())))].filter(Boolean);
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
function drawLinks(n){
  const box=$('#links');if(!box)return;box.replaceChildren();
  const out=linkNames(n), back=n.title?pages().filter(p=>p.id!==n.id&&linkNames(p).some(x=>same(x,n.title))):[];
  if(out.length)box.append(el('h4',{textContent:'Links on this page'}),...out.map(name=>btn('↗ '+name,()=>{const t=pages().find(p=>same(p.title,name));open((t||create('page',n.parent,name)).id)})));
  if(back.length)box.append(el('h4',{textContent:'Backlinks'}),...back.map(p=>btn(label(p),()=>open(p.id))));
}

function drawBlocks(n){
  let num=0;
  $('#body').replaceChildren(...n.blocks.map(b=>{
    num=b.type==='numlist'?num+1:0;
    const row=el('div',{className:`block ${b.type}${b.done?' done':''}`});
    if(b.type==='divider'){row.append(el('hr'),btn('×',()=>{n.blocks.splice(n.blocks.indexOf(b),1);touch(n);drawBlocks(n)},{title:'Delete divider'}));return row}
    if(b.type==='bullet')row.append(el('span',{className:'mark',textContent:'•'}));
    if(b.type==='numlist')row.append(el('span',{className:'mark',textContent:num+'.'}));
    if(b.type==='callout')row.append(el('span',{textContent:'💡'}));
    if(b.type==='todo'){const c=el('input',{type:'checkbox',checked:!!b.done});c.style.marginTop='7px';c.onchange=()=>{b.done=c.checked;row.classList.toggle('done',b.done);touch(n)};row.append(c)}
    const t=el('div',{className:'text',textContent:b.text});
    t.setAttribute('contenteditable','true');t.setAttribute('role','textbox');t.setAttribute('aria-label',b.type+' block');t.dataset.id=b.id;
    t.oninput=()=>{b.text=t.innerText.replace(/\n$/,'');n.cursor={id:b.id,pos:caret(t)};touch(n);slash(n,b,t);drawLinks(n)};
    t.onkeydown=e=>keys(e,n,b,t);
    t.onkeyup=t.onmouseup=()=>{n.cursor={id:b.id,pos:caret(t)};save()};
    t.onpaste=e=>{e.preventDefault();insert(e.clipboardData.getData('text/plain').replace(/\r/g,''))};
    row.append(t);return row;
  }));
}
const insert=text=>document.execCommand('insertText',false,text);
function caret(t){const s=getSelection();if(!s.rangeCount||!t.contains(s.anchorNode))return 0;const r=s.getRangeAt(0).cloneRange();r.selectNodeContents(t);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length}
function focusBlock(id,pos){
  const t=$(`[data-id="${CSS.escape(id)}"]`);if(!t)return;t.focus();
  const node=t.firstChild, r=document.createRange();
  if(node)r.setStart(node,Math.min(pos??node.length,node.length));else r.setStart(t,0);
  r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);
}
function addAfter(n,b,nb){n.blocks.splice(n.blocks.indexOf(b)+1,0,nb);return nb}

function keys(e,n,b,t){
  if(e.isComposing)return;
  if(menu){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();menu.i=(menu.i+(e.key==='ArrowDown'?1:-1)+menu.items.length)%menu.items.length;paintMenu();return}
    if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();run(menu.items[menu.i][0]);return}
    if(e.key==='Escape'){e.preventDefault();closeMenu();return}
  }
  const pos=caret(t), i=n.blocks.indexOf(b);
  if(e.key===' '&&b.type==='p'&&SHORTCUTS[b.text.slice(0,pos)]){
    e.preventDefault();b.type=SHORTCUTS[b.text.slice(0,pos)];b.text=b.text.slice(pos);touch(n);drawBlocks(n);focusBlock(b.id,0);
  }else if(e.key==='Enter'&&(e.shiftKey||b.type==='code'&&!(e.ctrlKey||e.metaKey))){
    e.preventDefault();insert('\n');
  }else if(e.key==='Enter'){
    e.preventDefault();
    const list=['bullet','numlist','todo'].includes(b.type);
    if(list&&!b.text){b.type='p';touch(n);drawBlocks(n);return focusBlock(b.id)}
    const nb=addAfter(n,b,block(list?b.type:'p',b.text.slice(pos)));b.text=b.text.slice(0,pos);touch(n);drawBlocks(n);focusBlock(nb.id,0);
  }else if(e.key==='Backspace'&&pos===0&&getSelection().isCollapsed){
    if(b.type!=='p'){e.preventDefault();b.type='p';touch(n);drawBlocks(n);focusBlock(b.id,0)}
    else if(i>0){
      e.preventDefault();const prev=n.blocks[i-1];
      if(prev.type==='divider'){n.blocks.splice(i-1,1);touch(n);drawBlocks(n);return focusBlock(b.id,0)}
      const at=prev.text.length;prev.text+=b.text;n.blocks.splice(i,1);touch(n);drawBlocks(n);focusBlock(prev.id,at);
    }
  }else if(e.key==='ArrowUp'&&pos===0||e.key==='ArrowDown'&&pos===b.text.length){
    const step=e.key==='ArrowUp'?-1:1;let j=i+step;while(n.blocks[j]?.type==='divider')j+=step;
    if(n.blocks[j]){e.preventDefault();focusBlock(n.blocks[j].id,step<0?undefined:0)}
  }
}

let menu=null;
function closeMenu(){menu?.box.remove();menu=null}
function slash(n,b,t){
  closeMenu();if(b.type==='code')return;
  const pos=caret(t), match=b.text.slice(0,pos).match(/(?:^|\s)\/(\w*)$/);if(!match)return;
  const q=match[1].toLowerCase();
  const items=COMMANDS.filter(([c,name,a])=>[c,...a.split(' '),name.toLowerCase()].some(x=>x&&x.startsWith(q)));
  if(!items.length)return;
  const box=el('div',{className:'pop'});document.body.append(box);
  menu={box,items,i:0,n,b,start:pos-q.length-1,end:pos};paintMenu();
  const r=t.getBoundingClientRect();
  box.style.left=Math.min(r.left,innerWidth-260)+'px';
  box.style.top=(r.bottom+310>innerHeight?Math.max(8,r.top-box.offsetHeight-4):r.bottom+4)+'px';
}
function paintMenu(){menu.box.replaceChildren(...menu.items.map(([c,name],i)=>btn(`${name}   /${c}`,()=>run(c),{className:i===menu.i?'on':'',onmousedown:e=>e.preventDefault()})));menu.box.children[menu.i].scrollIntoView({block:'nearest'})}
function run(cmd){
  const {n,b,start,end}=menu;closeMenu();
  b.text=b.text.slice(0,start)+b.text.slice(end);
  if(cmd==='page'){
    const sub=create('page',n.id,(prompt('Page name')||'').trim()||'Untitled');
    b.text=b.text.slice(0,start)+`[[${sub.title}]]`+b.text.slice(start);touch(n);return open(sub.id);
  }
  if(cmd==='folder'){touch(n);drawBlocks(n);return newFolder(n.parent)}
  if(cmd==='divider'){
    let after=b;
    if(b.text)after=addAfter(n,b,block('divider'));else b.type='divider';
    const next=addAfter(n,after,block());touch(n);drawBlocks(n);return focusBlock(next.id);
  }
  if(TYPES.includes(cmd))b.type=cmd;
  touch(n);drawBlocks(n);focusBlock(b.id,start);
}

function palette(){
  if($('#palette'))return $('#palette').remove();
  const input=el('input',{placeholder:'Jump to a page or run a command'}), list=el('div');
  input.style.width='100%';
  const box=el('div',{className:'pop',id:'palette'},input,list);
  Object.assign(box.style,{top:'12vh',left:'50%',transform:'translateX(-50%)',width:'min(520px,92vw)',maxHeight:'70vh'});
  let items=[],i=0;
  const pick=x=>{box.remove();x[1]()};
  const paint=()=>{list.replaceChildren(...items.map((x,j)=>btn(x[0],()=>pick(x),{className:j===i?'on':''})));list.children[i]?.scrollIntoView({block:'nearest'})};
  const filter=()=>{const q=input.value.toLowerCase();i=0;items=[...pages().map(p=>[label(p),()=>open(p.id)]),['+ New page',()=>newPage()],['+ New folder',()=>newFolder()],['Go home',()=>go('home')],['Export backup',exportJSON],...THEMES.map(t=>['Theme: '+t.name,()=>{state.settings.theme=t.name;save();render()}])].filter(x=>x[0].toLowerCase().includes(q));paint()};
  input.oninput=filter;
  input.onkeydown=e=>{
    if(e.key==='Escape')box.remove();
    else if(e.key==='Enter'&&items[i])pick(items[i]);
    else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&items.length){e.preventDefault();i=(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;paint()}
  };
  document.body.append(box);filter();input.focus();
}

function themeGrid(redraw){
  return el('div',{className:'grid'},...THEMES.map(t=>{
    const b=btn(t.name,()=>{state.settings.theme=t.name;save();applyTheme();redraw()},{className:'swatch'});
    Object.assign(b.style,{background:t.bg,color:t.text,fontFamily:FONTS[t.font],borderBottom:`6px solid ${t.accent}`});
    b.title=t.group;b.setAttribute('aria-pressed',state.settings.theme===t.name);return b;
  }));
}

function download(name,text){const a=el('a',{href:URL.createObjectURL(new Blob([text])),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportJSON(){download('vayro-backup.json',JSON.stringify(state,null,2))}
function toMarkdown(n){
  const pre={h1:'# ',h2:'## ',h3:'### ',bullet:'- ',numlist:'1. ',quote:'> ',callout:'> 💡 '};
  return `# ${n.title||'Untitled'}\n\n`+n.blocks.map(b=>b.type==='divider'?'---':b.type==='code'?'```\n'+b.text+'\n```':b.type==='todo'?`- [${b.done?'x':' '}] ${b.text}`:(pre[b.type]||'')+b.text).join('\n\n');
}
function exportMarkdown(){
  const path=n=>{const out=[];for(let p=get(n.parent);p;p=get(p.parent))out.unshift(p.title||'Untitled');return out.join(' / ')};
  download('vayro-notes.md',pages().map(n=>(path(n)?`<!-- ${path(n)} -->\n`:'')+toMarkdown(n)).join('\n\n\n'));
}
async function importJSON(file){
  try{
    const s=JSON.parse(await file.text());if(!valid(s))throw 0;
    if(!confirm('Replace everything here with this backup?'))return;
    state=s;state.settings.onboarded=true;view={name:'home'};save();render();
  }catch(e){alert('That file is not a Vayro backup.')}
}
function importButton(){const f=el('input',{type:'file',accept:'.json'});f.onchange=()=>f.files[0]&&importJSON(f.files[0]).then(()=>{if(state.settings.onboarded)$('.overlay')?.remove()});return el('label',{textContent:'Import a backup: '},f)}

function check(text,checked,onchange){const c=el('input',{type:'checkbox',checked});c.onchange=()=>onchange(c.checked);return el('label',{},c,' '+text)}
function settings(m){
  m.append(el('h1',{textContent:'Settings'}),el('h3',{textContent:'Theme'}),themeGrid(render),
    check('Open straight into my last page',state.settings.straight,v=>{state.settings.straight=v;save()}),
    el('h3',{textContent:'Data and backup'}),el('p',{className:'muted',textContent:'Notes are stored only in this browser. Export a backup often.'}),
    btn('Export backup (JSON)',exportJSON,{className:'primary'}),' ',btn('Export notes (Markdown)',exportMarkdown),el('p',{},importButton()),
    btn('Run setup again',()=>onboard(1)));
}

function onboard(step){
  $('.overlay')?.remove();
  const w=el('div',{className:'wrap'}), o=el('div',{className:'overlay'},w);document.body.append(o);
  const finish=()=>{
    const first=!state.settings.onboarded;state.settings.onboarded=true;save();o.remove();
    if(first&&!pages().length){
      const n=create('page',null,'Welcome to Vayro');
      n.blocks=[block('p','Try these. Tick each one off as you go.'),block('todo','Type /bullet on a new line'),block('todo','Make a sub-page with /page'),block('todo','Press Ctrl or ⌘ + K'),block('todo','Link a page by typing [[its name]]'),block()];
      open(n.id);focusBlock(n.blocks.at(-1).id);
    }else render();
  };
  const next=()=>step<3?onboard(step+1):finish();
  if(step===1)w.append(el('h1',{textContent:'Welcome to Vayro'}),el('p',{textContent:'A calm place for your notes.'}),el('p',{},importButton()));
  if(step===2){
    const stage=el('select',{},...['High school','College','Grad school','Self-study'].map(x=>el('option',{textContent:x})));
    stage.value=state.settings.stage||'College';state.settings.stage=stage.value;stage.onchange=()=>{state.settings.stage=stage.value;save()};
    w.append(el('h1',{textContent:'What are you here for?'}),el('label',{textContent:'I am in '},stage),el('div',{},...['Take notes','Track classes and dates','Write papers','Stay focused','Tame email'].map(g=>check(g,state.settings.goals?.includes(g),v=>{state.settings.goals=(state.settings.goals||[]).filter(x=>x!==g).concat(v?[g]:[]);save()}))));
  }
  if(step===3)w.append(el('h1',{textContent:'Pick your look'}),themeGrid(()=>onboard(3)));
  w.append(el('p',{},btn(step===3?'Start writing':'Continue',next,{className:'primary'}),' ',btn('Skip',next)));
}

addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(state.settings.onboarded)palette();return}
  // On an empty Home, typing starts a new page.
  if(view.name==='home'&&!pages().length&&e.target===document.body&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!$('.overlay')&&!$('#palette')){
    e.preventDefault();const n=create('page');n.blocks[0].text=e.key;open(n.id);focusBlock(n.blocks[0].id);
  }
});
addEventListener('mousedown',e=>{if(menu&&!menu.box.contains(e.target))closeMenu()});
navigator.storage?.persist?.().catch(()=>{});
if(state.settings.straight&&get(state.settings.last))view={name:'page',id:state.settings.last};
render();
if(!state.settings.onboarded)onboard(1);
