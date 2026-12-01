'use strict';
// A short guided review: look back, tie up loose ends, clear the inbox, look ahead.
let resetStep=0;
const resetSteps=()=>['Look back','Loose ends','Inbox',...(shows('goals')?['Goals']:[]),'Look ahead'];
// Friday to Sunday you plan the coming week. Otherwise you plan the one you're in.
function resetWeeks(){
  const weekend=[5,6,0].includes(new Date().getDay());
  const plan=addDays(weekStart(),weekend?7:0);
  return {review:addDays(plan,-7),plan};
}
function reset(m){
  const steps=resetSteps();resetStep=Math.min(resetStep,steps.length-1);const current=steps[resetStep];
  const {review,plan}=resetWeeks(), reviewKey=dayKey(review), reviewEnd=dayKey(addDays(review,6));
  m.append(el('h1',{textContent:'Weekly reset'}),el('div',{className:'muted',textContent:`Step ${resetStep+1} of ${steps.length} · ${current}`}));
  if(current==='Look back'){
    const done=allItems().filter(i=>i.done&&i.doneAt>=reviewKey&&i.doneAt<=reviewEnd);
    m.append(el('h2',{textContent:`You finished ${done.length} task${done.length===1?'':'s'}`}),...done.map(i=>el('div',{},icon('check'),' '+i.title)),
      ...(shows('habits')?state.habits:[]).map(h=>{const c=habitWeek(h,review);return el('div',{className:'muted',textContent:`${h.name}: ${c.done} of ${c.planned} days`})}));
    const note=el('textarea',{value:peekWeek(reviewKey).reflection,placeholder:'What went well? What would make next week easier?',rows:4});
    note.setAttribute('aria-label','Reflection');note.oninput=()=>{weekData(reviewKey).reflection=note.value;save()};
    m.append(el('h3',{textContent:'Reflect (optional)'}),note);
  }else if(current==='Loose ends'){
    const old=leftovers();
    m.append(old.length?rollover(old,'Move unfinished tasks'):el('p',{textContent:'No loose ends from earlier days.'}));
  }else if(current==='Inbox'){
    const open=unsorted();
    m.append(...open.map(c=>captureRow(c)));
    if(!open.length)m.append(el('p',{textContent:'Your inbox is clear.'}));
  }else if(current==='Goals'){
    const active=state.goals.filter(g=>!g.done);
    m.append(el('h2',{textContent:'One next step per goal'}),...active.map(g=>{
      const next=nextStep(g);
      return el('div',{className:'leftover'},el('strong',{textContent:g.title}),next?taskRow(taskItem(next),{goal:false,star:false}):adder('Next step for '+g.title,v=>addStep(g,v)),
        ...(next?[el('div',{className:'muted',textContent:next.date?'Planned for '+niceDate(next.date):'Use the three-dot menu to put it on a day.'})]:[]));
    }));
    if(!active.length)m.append(el('p',{className:'muted',textContent:'No active goals. You can skip this.'}));
  }else{
    const upcoming=[0,1,2,3,4,5,6].flatMap(n=>{const d=addDays(plan,n);return [...eventsOn(d).map(e=>`${niceDate(dayKey(d))} · ${e.title}`),...itemsOn(dayKey(d)).filter(i=>!i.done).map(i=>`${niceDate(i.date)} · ${i.title}`)]});
    m.append(el('h2',{textContent:'Week of '+niceDate(dayKey(plan))}),...upcoming.map(t=>el('div',{textContent:t})));
    if(!upcoming.length)m.append(el('p',{className:'muted',textContent:'A blank week so far.'}));
    m.append(el('h3',{textContent:'Choose your priorities'}),priorityInputs(dayKey(plan)));
  }
  const last=resetStep===steps.length-1;
  m.append(el('div',{className:'nav'},...(resetStep?[btn('← Back',()=>{resetStep--;render()})]:[]),
    btn(last?'Finish reset':'Continue',()=>{
      if(!last){resetStep++;render();return}
      weekData(dayKey(plan)).resetDone=dayKey();save();
      resetStep=0;weekOffset=Math.round((plan-weekStart())/(7*864e5));go('week');toast('Reset done. You\'re ready.');
    },{className:'primary'})));
}
