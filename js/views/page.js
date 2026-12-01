'use strict';
const ICONS=['file','note','book','flask','target','calendar','check','chart','leaf','grid','bag','bulb','star','work'];
function page(m){
  const n=get(view.id);if(!n){view={name:'today'};return today_(m)}
  const parent=get(n.parent);
  if(parent)m.append(btn('← '+(parent.title||'Untitled'),()=>parent.type==='page'?openPage(parent.id):go('today'),{className:'muted'}));
  const icon=choose('Icon',ICONS.map(i=>[i,i[0].toUpperCase()+i.slice(1)]),nodeIcon(n),v=>{n.icon=v;touch(n);render()});
  icon.className='muted';
  const title=el('input',{id:'title',value:n.title,placeholder:'Untitled'});
  title.setAttribute('aria-label','Page title');
  title.oninput=()=>{n.title=title.value;touch(n);renderSide()};
  title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();focusBlock(n.blocks[0].id)}};
  const area=choose('Area',areaOptions(),n.area||'',v=>{n.area=v;touch(n)});area.className='muted';
  const links=el('div',{id:'links'});
  if(shows('areas'))m.append(area);
  m.append(icon,title,el('div',{id:'body'}),links);
  drawBlocks(n);drawLinks(n);
  const c=n.cursor;if(c&&n.blocks.some(b=>b.id===c.id))focusBlock(c.id,c.pos);
}
function touch(n){n.updated=Date.now();save()}
