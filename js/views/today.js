'use strict';
let wrapOpen=false;
const clock=t=>{const [h,min]=t.split(':').map(Number);return new Date(2000,0,1,h,min).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
// Events and timed tasks for a day, in one list by time.
function timeline(d){
  return [...eventsOn(d).map(e=>({time:e.time||'',row:()=>eventRow(e)})),
    ...itemsOn(dayKey(d)).filter(i=>i.time).map(i=>({time:i.time,row:()=>taskRow(i,{showTime:true})}))]
    .sort((a,b)=>a.time.localeCompare(b.time));
}
const section=(title,...children)=>el('section',{className:'today-block'},el('h2',{textContent:title}),...children);
const hint=text=>el('p',{className:'muted',textContent:text});

function today_(m){
  const s=state.settings, now=new Date(), key=dayKey();
  m.append(el('h1',{textContent:'Today'}),el('div',{className:'muted',textContent:now.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})+(s.userName?' · Hi, '+s.userName:'')}));
  if(s.step>0)m.append(btn('✨ Finish setup',()=>onboard(s.step),{className:'card'}));
  const priorities=peekWeek(weekKey()).priorities.filter(Boolean);
  if(priorities.length)m.append(hint('This week: '+priorities.join(' · ')));

  const items=itemsOn(key), top=items.filter(i=>i.top);
  m.append(section('Your top 3',...top.map(i=>taskRow(i,{showTime:true})),
    ...(top.length<MAX_TOP?[adder('Add a top task',v=>addTask(v,key,true))]:[])));

  // Top tasks stay in the list above, so they aren't repeated here.
  const coming=[...eventsOn(now).map(e=>({time:e.time||'',row:()=>eventRow(e)})),...items.filter(i=>i.time&&!i.top).map(i=>({time:i.time,row:()=>taskRow(i,{showTime:true})}))].sort((a,b)=>a.time.localeCompare(b.time));
  m.append(section('Coming up',...coming.map(x=>x.row()),...(coming.length?[]:[hint('Nothing scheduled.')]),eventForm(key)));

  const rest=items.filter(i=>!i.time&&!i.top);
  m.append(section('Also today',...rest.map(i=>taskRow(i)),adder('Add a task for today',v=>addTask(v,key))));

  const habits=habitsOn(now), routines=routinesOn(now);
  m.append(section('Daily habits',
    ...(habits.length?[el('div',{className:'chips'},...habits.map(h=>{const b=btn((h.log[key]?'● ':'○ ')+h.name,()=>{toggleHabit(h);render()});b.setAttribute('aria-pressed',!!h.log[key]);return b}))]:[btn(state.habits.length?'No habits today':'+ Set up habits',()=>go('habits'))]),
    ...routines.map(r=>routineCard(r))));

  m.append(btn('＋ Quick capture  (press C)',quickCapture,{className:'capturebar'}));

  const old=leftovers();
  if(old.length)m.append(rollover(old,'From earlier'));
  // After the wrap-up hour (or on request), ask about what's still open today.
  const open=items.filter(i=>!i.done), evening=now.getHours()>=Number(s.dayEnd);
  if(open.length&&(wrapOpen||evening&&s.wrapped!==key))m.append(rollover(open,'Wrap up your day',true),
    btn('Leave the rest for now',()=>{wrapOpen=false;s.wrapped=key;save();render()}));
  else if(open.length)m.append(btn('🌙 Wrap up my day',()=>{wrapOpen=true;render()}));
  else if(items.length)m.append(hint('Everything for today is done. Enjoy your evening.'));

  const waiting=unsorted().length;
  if(waiting)m.append(btn(`📥 ${waiting} in your inbox to sort when you're ready`,()=>go('inbox'),{className:'card'}));
  if([5,6,0].includes(now.getDay())&&!peekWeek(dayKey(resetWeeks().review)).resetDone&&!peekWeek(dayKey(resetWeeks().plan)).resetDone)m.append(btn('🌙 Take a few minutes for your weekly reset',()=>go('reset'),{className:'card'}));
  const last=get(s.last);
  if(last)m.append(btn('Continue where you left off: '+label(last),()=>openPage(last.id),{className:'card',id:'continue'}));
}
