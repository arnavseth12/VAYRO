'use strict';
const linkNames=n=>[...new Set(n.blocks.flatMap(b=>[...b.text.matchAll(/\[\[([^\]]+)\]\]/g)].map(x=>x[1].trim())))].filter(Boolean);
function drawLinks(n){
  const box=$('#links');if(!box)return;box.replaceChildren();
  const out=linkNames(n), back=n.title?pages().filter(p=>p.id!==n.id&&linkNames(p).some(x=>same(x,n.title))):[];
  if(out.length)box.append(el('h4',{textContent:'Links on this page'}),...out.map(name=>btn('↗ '+name,()=>{const t=pages().find(p=>same(p.title,name));openPage((t||create('page',n.parent,name)).id)})));
  if(back.length)box.append(el('h4',{textContent:'Backlinks'}),...back.map(p=>btn(label(p),()=>openPage(p.id))));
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
    if(b.type==='todo'){const c=el('input',{type:'checkbox',checked:!!b.done});c.style.marginTop='7px';c.setAttribute('aria-label','Done');c.onchange=()=>{b.done=c.checked;b.doneAt=b.done?dayKey():'';row.classList.toggle('done',b.done);touch(n);if(b.done&&!b.rewarded&&b.text.trim()){b.rewarded=true;reward('todo')}};row.append(c)}
    const t=el('div',{className:'text',textContent:b.text});
    t.setAttribute('contenteditable','true');t.setAttribute('role','textbox');t.setAttribute('aria-label',b.type+' block');t.dataset.id=b.id;
    t.oninput=()=>{b.text=t.innerText.replace(/\n$/,'');n.cursor={id:b.id,pos:caret(t)};touch(n);countWords(n);slash(n,b,t);drawLinks(n)};
    t.onkeydown=e=>keys(e,n,b,t);
    t.onkeyup=t.onmouseup=()=>{n.cursor={id:b.id,pos:caret(t)};persist()};
    t.onpaste=e=>{e.preventDefault();insert(e.clipboardData.getData('text/plain').replace(/\r/g,''))};
    row.append(t);
    if(b.type==='todo'){const d=el('input',{type:'date',className:'due'+(b.due?'':' empty'),value:b.due||''});d.setAttribute('aria-label','Due date');d.onchange=()=>{b.due=d.value;d.classList.toggle('empty',!d.value);touch(n)};row.append(d)}
    return row;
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

