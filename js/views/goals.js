'use strict';
function targetInput(g){
  const d=el('input',{type:'date',value:g.target||''});d.setAttribute('aria-label','Target date for '+g.title);
  d.onchange=()=>{if(!d.value||d.value>='2000'){g.target=d.value;save();render()}};return d;
}
function targetText(k){
  const n=Math.round((fromKey(k)-fromKey(dayKey()))/864e5);
  return n>1?`${n} days to go`:n===1?'Due tomorrow':n===0?'Due today':'Target date passed. Pick a new one whenever you like.';
}
function moveStep(t){
  const mine=state.tasks.filter(x=>x.goalId===t.goalId), prev=mine[mine.indexOf(t)-1];if(!prev)return;
  state.tasks.splice(state.tasks.indexOf(t),1);state.tasks.splice(state.tasks.indexOf(prev),0,t);save();render();
}
function goalCard(g){
  const steps=stepsOf(g), done=steps.filter(t=>t.done).length;
  const bar=el('progress',{max:steps.length||1,value:done});bar.setAttribute('aria-label','Progress on '+g.title);
  const area=choose('Area',areaOptions(),g.area,v=>{g.area=v;save();render()});area.className='muted';
  return el('section',{className:'soft'},el('h3',{textContent:(g.done?'Completed: ':'')+g.title}),
    ...(g.target&&!g.done?[el('div',{className:'muted',textContent:targetText(g.target)})]:[]),bar,
    el('div',{className:'muted',textContent:steps.length?`${done} of ${steps.length} steps done`:'Break it into a first small step.'}),
    ...steps.map(t=>{const row=taskRow(taskItem(t),{star:!!t.date,goal:false});if(t.date)row.insertBefore(el('span',{className:'muted',textContent:niceDate(t.date)}),row.children[2]);
      if(!t.done&&steps[0]!==t)row.insertBefore(btn('↑',()=>moveStep(t),{title:'Move step up: '+t.title}),row.lastChild);return row}),
    ...(g.done?[]:[adder('Add a step to '+g.title,v=>addStep(g,v))]),
    el('details',{},el('summary',{className:'muted',textContent:'Goal options'}),...(shows('areas')?[area]:[]),el('label',{className:'muted'},'Target date ',targetInput(g)),
    el('div',{className:'chips'},btn(g.done?'Reopen':'Mark goal complete',()=>{g.done=!g.done;save();render()}),btn('Rename',()=>{const t=ask('Rename goal',g.title);if(t){g.title=t;save();render()}}),btn('Delete goal',()=>removeGoal(g)))));
}
function goals(m){
  let area='';
  m.append(el('h1',{textContent:'Goals and projects'}),el('p',{className:'muted',textContent:'Turn something big, like “get healthier” or “study for exams”, into small steps. Use the three-dot menu to put a step on a day.'}),
    ...(shows('areas')?[choose('New goal area',areaOptions(),'',v=>area=v)]:[]),adder('New goal or project',v=>addGoal(v,area)));
  const active=state.goals.filter(g=>!g.done), finished=state.goals.filter(g=>g.done);
  m.append(...active.map(goalCard));
  if(!active.length)m.append(el('div',{className:'chips'},...['Get healthier','Study for exams'].map(x=>btn('+ '+x,()=>{addGoal(x,x==='Get healthier'?'health':'work');render()}))));
  if(finished.length)m.append(el('h2',{textContent:'Completed'}),...finished.map(goalCard));
}
