'use strict';
function newFolder(parent=null){const t=prompt('Folder name');if(t&&t.trim()){create('folder',parent,t.trim());render()}}
function newPage(parent=null){openPage(create('page',parent).id);$('#title').focus()}
function openPage(id){view={name:'page',id};state.settings.last=id;persist();render()}
function go(name){view={name};render()}

function remove(n){
  const ids=new Set([n.id]);
  for(let grew=true;grew;){grew=false;for(const c of state.nodes)if(ids.has(c.parent)&&!ids.has(c.id)){ids.add(c.id);grew=true}}
  if(!confirm(`Delete "${n.title||'Untitled'}"${ids.size>1?` and the ${ids.size-1} item(s) inside it`:''}? This cannot be undone.`))return;
  state.nodes=state.nodes.filter(x=>!ids.has(x.id));
  if(ids.has(view.id))view={name:'today'};
  save();render();
}
// Moves a node into a parent, or just before another node.
function move(id,parent,beforeId){
  const n=get(id);if(!n||id===beforeId)return;
  for(let p=parent;p;p=get(p)?.parent)if(p===id)return; // no moving into itself
  n.parent=parent;
  state.nodes.splice(state.nodes.indexOf(n),1);
  const at=beforeId?state.nodes.findIndex(x=>x.id===beforeId):-1;
  state.nodes.splice(at<0?state.nodes.length:at,0,n);
  save();render();
}

function treeRow(n,depth){
  const name=btn(label(n),()=>{if(n.type==='page')openPage(n.id);else{n.closed=!n.closed;save();render()}},{className:'name'});
  const row=el('div',{className:'row'+(view.id===n.id?' on':''),draggable:true},name,
    btn('+',()=>{n.closed=false;newPage(n.id)},{className:'act',title:'Add page inside'}),
    btn(n.fav?'★':'☆',()=>{n.fav=!n.fav;save();render()},{className:'act',title:'Favorite'}),
    btn('×',()=>remove(n),{className:'act',title:'Delete'}));
  row.style.paddingLeft=depth*14+'px';
  // Drop on the top edge to reorder, anywhere else to move inside.
  const top=e=>e.clientY-row.getBoundingClientRect().top<row.offsetHeight*.3;
  row.ondragstart=e=>e.dataTransfer.setData('vayro',n.id);
  row.ondragover=e=>{e.preventDefault();row.classList.toggle('before',top(e))};
  row.ondragleave=()=>row.classList.remove('before');
  row.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('vayro');top(e)?move(id,n.parent,n.id):move(id,n.id)};
  return row;
}

function renderSide(){
  const nav=(text,name)=>btn(text,()=>go(name),{className:view.name===name?'on':''});
  const s=$('#side');
  const planning=['day','week','calendar'].includes(view.name);
  const planner=btn('🗓️ Planner',()=>go('day'),{className:planning?'on':''});
  const areaLinks=el('div',{className:'sub'},...AREAS.map(([id,icon,name])=>btn(icon+' '+name,()=>{view={name:'areas',area:id};render()},{className:view.name==='areas'&&view.area===id?'on':''})));
  s.replaceChildren(el('div',{className:'brand',textContent:'Vayro'}),nav('☀️ Today','today'),planner,btn('＋ Quick capture  (C)',quickCapture),nav('📥 Inbox'+(unsorted().length?` (${unsorted().length})`:''),'inbox'),
    nav('🌱 Habits and routines','habits'),nav('🎯 Goals and projects','goals'),btn('🗂️ Life areas',()=>go('areas'),{className:view.name==='areas'&&!view.area?'on':''}),areaLinks,nav('🌙 Weekly reset','reset'),
    el('div',{className:'label',textContent:'More'}),btn('🔍 Search  (Ctrl/⌘ K)',palette),nav('🧰 Templates','gallery'),nav('⚙️ Settings','settings'));
  const favs=state.nodes.filter(n=>n.fav);
  if(favs.length)s.append(el('div',{className:'label',textContent:'Favorites'}),...favs.map(n=>treeRow(n,0)));
  const head=el('div',{className:'label',textContent:'Notes (drop here for top level)'});
  head.ondragover=e=>e.preventDefault();
  head.ondrop=e=>{e.preventDefault();move(e.dataTransfer.getData('vayro'),null)};
  s.append(head);
  const seen=new Set();
  (function walk(parent,depth){for(const n of kids(parent)){if(seen.has(n.id))continue;seen.add(n.id);s.append(treeRow(n,depth));if(!n.closed)walk(n.id,depth+1)}})(null,0);
  s.append(btn('+ New page',()=>newPage()),btn('+ New folder',()=>newFolder()),petBox(),el('div',{className:'muted sync-status',textContent:'Remote save: '+Sync.info.message}));
}
