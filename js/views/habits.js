'use strict';
const HABIT_IDEAS=['Drink water','Read 10 minutes','Review notes','Move your body','Plan tomorrow','Sleep on time','Tidy your desk','Step outside'];
function dayPicker(onChange,initial=[0,1,2,3,4,5,6]){
  let days=[...initial];
  return el('div',{className:'chips'},...[1,2,3,4,5,6,0].map(i=>{
    const b=btn(DAYS[i],()=>{days=days.includes(i)?days.filter(x=>x!==i):[...days,i];b.setAttribute('aria-pressed',days.includes(i));onChange(days)});b.setAttribute('aria-pressed',initial.includes(i));return b;
  }));
}
// Rename and change repeat days, for habits and routines.
function editor(item,redraw){
  let days=[...item.days];
  const name=field('Name for '+item.name,item.name,()=>{});
  return el('details',{},el('summary',{className:'muted',textContent:'Edit name and days'}),name,dayPicker(d=>days=d,item.days),
    btn('Save changes',()=>{
      if(!name.value.trim())return toast('It needs a name.');
      if(!days.length)return toast('Pick at least one day.');
      item.name=name.value.trim();item.days=days;save();redraw();
    },{className:'primary'}));
}
function habits(m){
  const start=weekStart();
  m.append(el('h1',{textContent:'Habits and routines'}),el('p',{className:'muted',textContent:'Small and steady. A missed day resets nothing.'}));
  for(const h of state.habits){
    const count=habitWeek(h,start);
    const dots=el('div',{className:'dots'},...[0,1,2,3,4,5,6].map(i=>{
      const d=addDays(start,i), key=dayKey(d), planned=h.days.includes(d.getDay());
      const b=btn(DAYS[d.getDay()]+(h.log[key]?' ✓':''),()=>{toggleHabit(h,key);render()},{disabled:key>dayKey()||(!planned&&!h.log[key])});
      b.setAttribute('aria-pressed',!!h.log[key]);b.setAttribute('aria-label',`${h.name}, ${niceDate(key)}`);return b;
    }));
    m.append(el('section',{className:'soft'},el('div',{className:'task'},el('strong',{className:'tasktitle',textContent:h.name}),el('span',{className:'muted',textContent:`${count.done} of ${count.planned} this week`}),
      btn('×',()=>{const at=state.habits.indexOf(h);state.habits.splice(at,1);save();render();toast('Habit removed',()=>{state.habits.splice(at,0,h);save();render()})},{title:'Remove habit'})),dots,editor(h,render)));
  }
  if(state.routines.length)m.append(el('h2',{textContent:'Routines'}),...state.routines.map(r=>routineCard(r,{edit:true})));
  let routineDays=[0,1,2,3,4,5,6];
  const newRoutine=(name,steps)=>{if(!routineDays.length)return toast('Pick at least one day.');addRoutine(name,steps,[...routineDays]);openRoutines.add(state.routines.at(-1).id);render()};
  const addRoutineBox=el('details',{className:'soft'},el('summary',{textContent:'+ New routine'}),el('p',{className:'muted',textContent:'A few steps you do in order.'}),dayPicker(d=>routineDays=d),adder('New routine',v=>newRoutine(v,[]),{redraw:false}),
    el('div',{className:'chips'},...Object.entries(ROUTINE_IDEAS).filter(([n])=>!state.routines.some(r=>same(r.name,n))).map(([n,steps])=>btn('+ '+n,()=>newRoutine(n,steps)))));
  let days=[0,1,2,3,4,5,6];
  const dayChips=dayPicker(d=>days=d);
  const add=name=>{if(!days.length)return toast('Pick at least one day.');addHabit(name,[...days]);render()};
  m.append(el('details',{className:'soft',open:!state.habits.length},el('summary',{textContent:'+ New habit'}),el('div',{className:'muted',textContent:'On these days:'}),dayChips,adder('New habit',add,{redraw:false}),
    el('div',{className:'chips'},...HABIT_IDEAS.filter(x=>!state.habits.some(h=>same(h.name,x))).map(x=>btn('+ '+x,()=>add(x))))),addRoutineBox);
}
