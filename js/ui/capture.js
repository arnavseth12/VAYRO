'use strict';
// Quick capture: save now, sort later.
function quickCapture(){
  if($('#capture'))return;
  const input=el('input',{placeholder:'A task, idea or reminder…'});input.setAttribute('aria-label','Quick capture');
  const box=el('div',{className:'pop',id:'capture'},el('strong',{textContent:'Quick capture'}),input,el('div',{className:'muted',textContent:'Enter saves it to your inbox. Esc closes.'}));
  let kind='Task';
  const kinds=el('div',{className:'chips'},...['Task','Idea','Reminder'].map(k=>{const b=btn(k,()=>{kind=k;[...kinds.children].forEach(c=>c.setAttribute('aria-pressed',c===b));input.focus()});b.setAttribute('aria-pressed',k===kind);return b}));
  const back=document.activeElement;
  const shut=()=>{box.remove();back?.focus?.()};
  const keep=()=>{if(!input.value.trim())return shut();addCapture(input.value,kind);box.remove();render();toast('Saved to your inbox')};
  input.onkeydown=e=>{if(e.key==='Escape')shut();else if(e.key==='Enter'&&!e.isComposing)keep()};
  box.append(kinds,btn('Save',keep,{className:'primary'}),btn('Cancel',shut));
  document.body.append(box);input.focus();
}
function captureRow(c,redraw=render){
  const sort=(date,top)=>{addTask(c.text,date,top);removeCapture(c);redraw()};
  const row=el('div',{className:'leftover'},el('div',{},el('span',{textContent:c.text}),el('span',{className:'muted',textContent:c.kind?' · '+c.kind:''})));
  const chips=el('div',{className:'chips'},btn('Today',()=>sort(dayKey())),btn('Tomorrow',()=>sort(dayKey(addDays(new Date(),1)))),
    el('label',{},'On a date ',datePicker('Date for '+c.text,'',v=>sort(v))),btn('Anytime',()=>sort('')),
    ...(c.kept?[]:[btn('Keep as idea',()=>{c.kept=true;save();redraw()})]),
    !shows('areas')?btn('Make a note',()=>{create('page',null,c.text.slice(0,60),{blocks:[block('p',c.text),block()]});setShow('notes',true);removeCapture(c);redraw();toast('Added to your notes')}):choose('Save as note in',[['-','Choose…'],...areaOptions()],'-',area=>{if(area==='-')return;create('page',null,c.text.slice(0,60),{area,blocks:[block('p',c.text),block()]});setShow('notes',true);removeCapture(c);redraw();toast('Added to your notes')}),
    btn('Delete',()=>{const at=state.inbox.indexOf(c);removeCapture(c);redraw();toast('Deleted',()=>{state.inbox.splice(at,0,c);save();redraw()})}));
  row.append(chips);return row;
}
