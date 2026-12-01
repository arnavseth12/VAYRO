'use strict';
// Small pieces shared by the planner screens.
function toast(message,undo){
  $('#toast')?.remove();
  const box=el('div',{id:'toast'},el('span',{textContent:message}));
  box.setAttribute('role','status');
  if(undo)box.append(btn('Undo',()=>{box.remove();undo()}));
  document.body.append(box);setTimeout(()=>box.remove(),6000);
}
// Returns trimmed text, or '' if cancelled or left empty.
const ask=(question,value='')=>(prompt(question,value)||'').trim();
// A text box that adds on Enter or the button.
function adder(placeholder,onAdd,{redraw=true}={}){
  const input=field(placeholder,'',()=>{});
  const add=()=>{const v=input.value.trim();if(!v)return;onAdd(v);input.value='';if(redraw){render();$(`[aria-label="${CSS.escape(placeholder)}"]`)?.focus()}};
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add()}};
  return el('div',{className:'adder'},input,btn('Add',add));
}
function datePicker(text,value,onPick){
  const d=el('input',{type:'date',value});d.setAttribute('aria-label',text);
  // Typing a year fires early (0002, 0020...), so wait for a real one.
  d.onchange=()=>{if(d.value>='2000')onPick(d.value)};
  return d;
}
function taskRow(i,{star=true,redraw=render,showTime=false,goal=true}={}){
  const box=el('input',{type:'checkbox',checked:i.done});
  box.setAttribute('aria-label','Done: '+i.title);
  box.onchange=()=>{setDone(i,box.checked);redraw()};
  const title=el('span',{className:'tasktitle',textContent:i.title});
  const row=el('div',{className:'task'+(i.done?' done':'')},box,...(showTime&&i.time?[el('span',{className:'time',textContent:clock(i.time)})]:[]),title);
  const parent=goal&&i.goalId&&state.goals.find(g=>g.id===i.goalId);
  if(parent)title.append(el('span',{className:'muted',textContent:' · '+parent.title}));
  if(i.page)row.append(iconBtn('note','Open note: '+(i.page.title||'Untitled'),()=>openPage(i.page.id)));
  if(star&&!i.done){const s=iconBtn('star',i.top?'Remove from top tasks':'Make a top task',()=>toggleTop(i));s.classList.add('star');if(i.top)s.classList.add('filled');row.append(s)}
  const menu=el('details',{className:'more'},el('summary',{title:'More'},icon('more')),el('div',{},
    btn('Rename',()=>{const t=ask('Rename task',i.title);if(t){if(i.task)i.task.title=t;else i.block.text=t;changed(i);redraw()}}),
    btn('Today',()=>{setDate(i,dayKey());redraw()}),btn('Tomorrow',()=>{setDate(i,dayKey(addDays(new Date(),1)));redraw()}),
    datePicker('Pick a date',i.date,v=>{setDate(i,v);redraw()}),
    ...timeControl(i,redraw),
    ...(i.task?[btn('Anytime (no date)',()=>{setDate(i,'');redraw()})]:[]),btn('Drop',()=>drop(i))));
  row.append(menu);
  return row;
}
// Applied with a button so the list doesn't redraw while you're still typing.
function timeControl(i,redraw){
  const input=el('input',{type:'time',value:i.time});input.setAttribute('aria-label','Time for '+i.title);
  const set=v=>{source(i).time=v;changed(i);redraw()};
  return [input,btn('Set time',()=>set(input.value)),...(i.time?[btn('Clear time',()=>set(''))]:[])];
}
// Gentle rollover: each unfinished task gets a choice, with no red alarms.
function rollover(items,title,wrap=false){
  const tomorrow=dayKey(addDays(new Date(),1));
  return el('section',{className:'soft'},el('h2',{textContent:title}),
    el('p',{className:'muted',textContent:wrap?'Nice work showing up. What should happen to the rest?':'These didn\'t happen yet, and that\'s okay. What would you like to do with each?'}),
    ...items.map(i=>el('div',{className:'leftover'},el('div',{},el('strong',{textContent:i.title}),el('span',{className:'muted',textContent:wrap?'':' · '+niceDate(i.date)})),
      el('div',{className:'chips'},
        btn(wrap?'Tomorrow':'Do today',()=>{setDate(i,wrap?tomorrow:dayKey());render()}),
        el('label',{},'Reschedule ',datePicker('Reschedule '+i.title,'',v=>{setDate(i,v);render()})),
        ...(i.task?[btn('Keep on the list',()=>{setDate(i,'');render()})]:[]),
        btn('Drop',()=>drop(i)),btn('Done',()=>{setDone(i,true);render()})))));
}
function eventRow(e){
  const row=el('div',{className:'ev'},el('span',{className:'muted',textContent:e.time?clock(e.time)+(e.end?' – '+clock(e.end):''):'All day'}),el('span',{textContent:e.title}));
  row.style.borderColor=e.color||'var(--accent)';
  if(e.event)row.append(iconBtn('edit','Rename event',()=>{const t=ask('Rename event',e.title);if(t){e.event.title=t;save();render()}}),iconBtn('close','Remove event',()=>{const at=state.events.indexOf(e.event);state.events.splice(at,1);save();render();toast('Event removed',()=>{state.events.splice(at,0,e.event);save();render()})}));
  return row;
}
function eventForm(date){
  const v={title:'',time:'',end:''};
  return el('details',{},el('summary',{textContent:'Add an event'}),el('div',{className:'form'},field('Event name','',x=>v.title=x),
    field('Event start time','',x=>v.time=x,'time'),field('Event end time','',x=>v.end=x,'time'),
    btn('Add event',()=>{
      if(!v.title.trim())return toast('Give the event a name.');
      if(v.end&&v.time&&v.end<v.time)return toast('The event ends before it starts.');
      addEvent(v.title,date,v.time,v.end);render();
    })));
}
