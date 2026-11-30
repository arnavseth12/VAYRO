'use strict';
let weekOffset=0;
function priorityInputs(key){
  const saved=peekWeek(key).priorities;
  return el('div',{},...[0,1,2].map(i=>{
    const input=field(`Priority ${i+1}`,saved[i],v=>{weekData(key).priorities[i]=v;save()});input.className='wide';return input;
  }));
}
function week(m){
  const start=addDays(weekStart(),weekOffset*7), end=addDays(start,6);
  const fmt=d=>d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
  m.append(plannerTabs(),el('h1',{textContent:weekOffset===0?'This week':weekOffset===1?'Next week':'Week'}),
    el('div',{className:'form'},btn('←',()=>{weekOffset--;render()},{title:'Previous week'}),el('strong',{textContent:`${fmt(start)} – ${fmt(end)}`}),btn('→',()=>{weekOffset++;render()},{title:'Next week'}),btn('This week',()=>{weekOffset=0;render()})),
    el('h2',{textContent:'Priorities'}),priorityInputs(dayKey(start)));
  const old=weekOffset===0?leftovers():[];
  if(old.length)m.append(rollover(old,'From earlier'));
  m.append(el('p',{className:'muted',textContent:'Drag a task to another day, or use ⋯ to move it.'}));
  for(let n=0;n<7;n++){
    const d=addDays(start,n), key=dayKey(d);
    const day=el('section',{className:'day'+(key===dayKey()?' now':'')},el('h3',{textContent:niceDate(key)+(key===dayKey()?' · Today':'')}),
      ...eventsOn(d).map(eventRow),
      ...itemsOn(key).sort((a,b)=>a.done-b.done||b.top-a.top).map(i=>{const row=taskRow(i);row.draggable=true;row.ondragstart=e=>e.dataTransfer.setData('vayro-task',i.id);return row}),
      adder('Add to '+niceDate(key),v=>addTask(v,key)),eventForm(key));
    day.ondragover=e=>{if(e.dataTransfer.types.includes('vayro-task'))e.preventDefault()};
    day.ondrop=e=>{const i=allItems().find(x=>x.id===e.dataTransfer.getData('vayro-task'));if(i){e.preventDefault();setDate(i,key);render()}};
    m.append(day);
  }
  const later=anytime();
  if(later.length)m.append(el('h2',{textContent:'Anytime'}),...later.map(i=>taskRow(i,{star:false})));
  const ahead=[0,1,2,3,4,5,6].map(n=>addDays(start,7+n)).flatMap(d=>[
    ...state.events.filter(e=>e.date===dayKey(d)).map(e=>`${niceDate(e.date)} · ${e.title}`),
    ...itemsOn(dayKey(d)).filter(i=>!i.done).map(i=>`${niceDate(i.date)} · ${i.title}`)]);
  m.append(el('h2',{textContent:'Coming up the week after'}),...ahead.map(t=>el('div',{textContent:t})));
  if(!ahead.length)m.append(el('p',{className:'muted',textContent:'Nothing planned yet.'}));
}
