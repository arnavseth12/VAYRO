'use strict';
// [command, label, extra aliases]
const COMMANDS=[['page','New sub-page',''],['folder','New folder',''],['p','Text','text'],['h1','Heading 1',''],['h2','Heading 2',''],['h3','Heading 3',''],
['bullet','Bulleted list','ul bullets list'],['numlist','Numbered list','ol numbered'],['todo','To-do','check task'],['quote','Quote',''],['callout','Callout',''],['code','Code',''],['divider','Divider','hr line']];
const TYPES=COMMANDS.slice(2).map(c=>c[0]);
const SHORTCUTS={'-':'bullet','1.':'numlist','[]':'todo','#':'h1','##':'h2','###':'h3','>':'quote'};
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
    b.text=b.text.slice(0,start)+`[[${sub.title}]]`+b.text.slice(start);touch(n);return openPage(sub.id);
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

