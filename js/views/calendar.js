'use strict';
let monthOffset=0;
function calendar(m){
  const now=new Date(), first=new Date(now.getFullYear(),now.getMonth()+monthOffset,1);
  const due=dueItems();
  m.append(plannerTabs(),el('h1',{textContent:'Calendar and classes'}),
    el('div',{className:'form'},btn('←',()=>{monthOffset--;render()},{title:'Previous month'}),el('strong',{textContent:first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}),btn('→',()=>{monthOffset++;render()},{title:'Next month'}),btn('This month',()=>{monthOffset=0;render()})));
  const grid=el('div',{className:'month'},...DAYS.map(d=>el('div',{className:'head',textContent:d})));
  const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  for(let i=0;i<Math.ceil((first.getDay()+days)/7)*7;i++){
    const d=addDays(first,i-first.getDay()), inMonth=d.getMonth()===first.getMonth();
    const cell=el('div',{className:dayKey(d)===dayKey()?'today':''});
    if(inMonth){
      cell.append(String(d.getDate()),
        ...state.classes.filter(c=>meetsOn(c,d)).map(c=>{const e=el('span',{className:'event',textContent:c.name,title:`${c.name} ${c.start}–${c.end}`});e.style.borderColor=c.color;return e}),
        ...state.events.filter(v=>v.date===dayKey(d)).map(v=>el('span',{className:'event',textContent:v.title,title:v.title})),
        ...state.tasks.filter(t=>t.date===dayKey(d)).map(t=>el('span',{className:'event',textContent:(t.done?'✓ ':'')+t.title,title:t.title})),
        ...due.filter(x=>x.due===dayKey(d)).map(x=>btn((x.done?'✓ ':'📌 ')+(x.block.text||'To-do'),()=>openPage(x.page.id),{className:'event',title:x.block.text})));
    }
    grid.append(cell);
  }
  m.append(el('div',{className:'scroll'},grid),el('h2',{textContent:'Your classes'}));
  if(state.classes.length){
    const row=(tag,cells)=>el('tr',{},...cells.map(c=>el(tag,{},c)));
    m.append(el('div',{className:'scroll'},el('table',{},row('th',['Class','Schedule','Next due','']),...state.classes.map(c=>{
      const next=due.filter(x=>!x.done&&x.due>=dayKey()&&inFolder(x.page,c.folder)).sort((a,b)=>a.due.localeCompare(b.due))[0];
      return row('td',[btn('🎓 '+c.name,()=>{const p=pages().find(p=>inFolder(p,c.folder));if(p)openPage(p.id)}),`${c.days.map(i=>DAYS[i]).join(', ')} ${c.start}–${c.end}`,next?`${next.block.text||'To-do'} (${niceDate(next.due)})`:'—',btn('×',()=>removeClass(c),{title:'Remove class'})]);
    }))));
  }else m.append(el('p',{className:'muted',textContent:'No classes yet. Add one and its folder and weekly schedule are made for you.'}));
  m.append(el('h2',{textContent:'Coming up'}));
  const soon=due.filter(x=>!x.done&&x.due>=dayKey()).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,10);
  m.append(...soon.map(x=>btn(`${niceDate(x.due)} · ${x.block.text||'To-do'} (${x.page.title||'Untitled'})`,()=>openPage(x.page.id))));
  if(!soon.length)m.append(el('p',{className:'muted',textContent:'No dated to-dos ahead.'}));
  m.append(el('h2',{textContent:'Add a class'}),classForm(render));
}
