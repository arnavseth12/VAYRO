'use strict';
// A routine is a short ordered list of steps that repeats on chosen days.
const ROUTINE_IDEAS={'Morning routine':['Drink water','Stretch','Check today\'s plan'],'Study warm-up':['Clear the desk','Phone away','Pick one task'],'Evening wind-down':['Pack for tomorrow','Tidy for 10 min','Screens off']};
function addRoutine(name,steps=[],days=[0,1,2,3,4,5,6]){state.routines.push({id:uid(),name:name.trim(),days,steps:steps.map(text=>({id:uid(),text})),log:{}});save()}
const routinesOn=d=>state.routines.filter(r=>r.days.includes(d.getDay()));
const routineDone=(r,key)=>r.steps.filter(s=>r.log[key]?.[s.id]).length;
function toggleRoutineStep(r,step,key=dayKey()){
  const day=r.log[key]||(r.log[key]={});
  if(day[step.id])delete day[step.id];else day[step.id]=true;
  save();
}
const openRoutines=new Set();
function routineCard(r,{edit=false}={}){
  const key=dayKey(), due=r.days.includes(new Date().getDay()), count=routineDone(r,key);
  const box=el('details',{className:'soft routine',open:openRoutines.has(r.id)},el('summary',{textContent:`${r.name} · ${due?(r.steps.length?`${count} of ${r.steps.length} today`:'add a first step'):r.days.map(i=>DAYS[i]).join(', ')}`}));
  box.ontoggle=()=>box.open?openRoutines.add(r.id):openRoutines.delete(r.id);
  for(const s of r.steps){
    const c=el('input',{type:'checkbox',checked:!!r.log[key]?.[s.id],disabled:!due});
    c.onchange=()=>{toggleRoutineStep(r,s);render()};
    const row=el('div',{className:'task'},el('label',{className:'tasktitle'},c,' '+s.text));
    if(edit)row.append(btn('↑',()=>{const i=r.steps.indexOf(s);if(i>0){r.steps.splice(i-1,0,...r.steps.splice(i,1));save();render()}},{title:'Move step up',disabled:r.steps[0]===s}),
      btn('✎',()=>{const t=ask('Rename step',s.text);if(t){s.text=t;save();render()}},{title:'Rename step'}),btn('×',()=>{r.steps.splice(r.steps.indexOf(s),1);save();render()},{title:'Remove step'}));
    box.append(row);
  }
  if(edit)box.append(editor(r,render),adder('Add a step to '+r.name,v=>{r.steps.push({id:uid(),text:v});save()}),
    btn('Delete routine',()=>{const at=state.routines.indexOf(r);state.routines.splice(at,1);save();render();toast('Routine removed',()=>{state.routines.splice(at,0,r);save();render()})}));
  return box;
}
