'use strict';
// Day, week and month are three views of the same tasks and events.
function plannerTabs(){
  return el('div',{className:'chips'},...[['day','Day'],['week','Week'],['calendar','Month']].map(([v,t])=>{const b=btn(t,()=>go(v));b.setAttribute('aria-pressed',view.name===v);return b}));
}
let dayShown='';
function day(m){
  const key=dayShown||dayKey(), d=fromKey(key), show=k=>{dayShown=k===dayKey()?'':k;render()};
  m.append(plannerTabs(),el('h1',{textContent:key===dayKey()?'Today\'s plan':niceDate(key)}),
    el('div',{className:'form'},btn('←',()=>show(dayKey(addDays(d,-1))),{title:'Previous day'}),el('strong',{textContent:niceDate(key)}),btn('→',()=>show(dayKey(addDays(d,1))),{title:'Next day'}),datePicker('Go to day',key,show),btn('Today',()=>show(dayKey()))));
  const entries=timeline(d), loose=itemsOn(key).filter(i=>!i.time);
  m.append(el('h2',{textContent:'Timed'}),...entries.map(x=>x.row()));
  if(!entries.length)m.append(el('p',{className:'muted',textContent:'Nothing at a set time. Use the three-dot menu on a task to give it one.'}));
  m.append(eventForm(key),el('h2',{textContent:'Any time of day'}),...loose.map(i=>taskRow(i)),adder('Add a task for this day',v=>addTask(v,key)));
}
