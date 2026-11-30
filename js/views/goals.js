'use strict';
function goalCard(g){
  const steps=stepsOf(g), done=steps.filter(t=>t.done).length;
  const bar=el('progress',{max:steps.length||1,value:done});bar.setAttribute('aria-label','Progress on '+g.title);
  const area=choose('Area',areaOptions(),g.area,v=>{g.area=v;save();render()});area.className='muted';
  return el('section',{className:'soft'},el('h3',{textContent:(g.done?'✓ ':'')+g.title}),area,bar,
    el('div',{className:'muted',textContent:steps.length?`${done} of ${steps.length} steps done`:'Break it into a first small step.'}),
    ...steps.map(t=>{const row=taskRow(taskItem(t),{star:!!t.date,goal:false});if(t.date)row.insertBefore(el('span',{className:'muted',textContent:niceDate(t.date)}),row.children[2]);return row}),
    ...(g.done?[]:[adder('Add a step to '+g.title,v=>addStep(g,v))]),
    el('div',{className:'chips'},btn(g.done?'Reopen':'Mark goal complete',()=>{g.done=!g.done;save();render()}),btn('Delete goal',()=>removeGoal(g))));
}
function goals(m){
  let area='';
  m.append(el('h1',{textContent:'Goals and projects'}),el('p',{className:'muted',textContent:'Turn something big, like “get healthier” or “study for exams”, into small steps. Use ⋯ to put a step on a day.'}),
    choose('New goal area',areaOptions(),'',v=>area=v),adder('New goal or project',v=>addGoal(v,area)));
  const active=state.goals.filter(g=>!g.done), finished=state.goals.filter(g=>g.done);
  m.append(...active.map(goalCard));
  if(!active.length)m.append(el('div',{className:'chips'},...['Get healthier','Study for exams'].map(x=>btn('+ '+x,()=>{addGoal(x,x==='Get healthier'?'health':'work');render()}))));
  if(finished.length)m.append(el('h2',{textContent:'Completed'}),...finished.map(goalCard));
}
