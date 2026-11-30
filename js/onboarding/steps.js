'use strict';
// Each step: draw(container, redraw). Add, remove or reorder steps here.
const GOALS=['Take notes','Track classes and dates','Write papers','Stay focused'];
let picked=null, themeFilter='All';
const heading=(w,title,sub)=>w.append(el('h1',{textContent:title}),el('p',{className:'muted',textContent:sub}));
const chips=(options,current,pick)=>el('div',{className:'chips'},...options.map(o=>{const b=btn(o,()=>pick(o));b.setAttribute('aria-pressed',current.includes(o));return b}));
const suggested=()=>TEMPLATES.filter(t=>t.goals.some(g=>state.settings.goals.includes(g)));

const STEPS=[
{name:'Welcome',draw(w,redraw){
  heading(w,'Welcome to Vayro','A calm daily planner that helps you stay organized without feeling overwhelmed. Setup takes about two minutes, and you can skip any step.');
  w.append(el('h3',{textContent:'What should we call you?'}),field('Your first name (optional)',state.settings.userName,v=>{state.settings.userName=v;save()}),
    el('details',{},el('summary',{textContent:'I already use Vayro'}),el('p',{},importButton()),syncPanel(redraw)));
}},
{name:'You',draw(w,redraw){
  const s=state.settings;
  heading(w,'What are you here for?','This decides which templates we suggest.');
  w.append(el('h3',{textContent:'I am in'}),chips(['High school','College','Grad school','Self-study'],[s.stage],v=>{s.stage=v;save();redraw()}),
    el('h3',{textContent:'I want to (pick any)'}),chips(GOALS,s.goals,g=>{s.goals=s.goals.includes(g)?s.goals.filter(x=>x!==g):[...s.goals,g];picked=null;save();redraw()}));
}},
{name:'Look',draw(w,redraw){
  heading(w,'Pick your look','Everything changes as you click. You can change it later.');
  w.append(el('div',{className:'mock'},el('h3',{textContent:'Biology 101: Cell structure'}),el('div',{textContent:'• Mitochondria make most of the cell\'s ATP'}),el('div',{textContent:'☐ Review before Friday'}),btn('Sample button',()=>{},{className:'primary'})),
    chips(['All',...new Set(THEMES.map(t=>t.group))],[themeFilter],g=>{themeFilter=g;redraw()}),themeGrid(redraw,themeFilter),lookControls(redraw));
}},
{name:'Habits',draw(w,redraw){
  heading(w,'Pick a few habits','Two or three is plenty. A missed day resets nothing.');
  const has=x=>state.habits.find(h=>same(h.name,x));
  const names=[...new Set([...HABIT_IDEAS,...state.habits.map(h=>h.name)])];
  w.append(chips(names,names.filter(has),x=>{const h=has(x);if(h)state.habits.splice(state.habits.indexOf(h),1);else addHabit(x);save();redraw()}),
    adder('Your own habit',v=>{if(!has(v))addHabit(v);redraw()},{redraw:false}));
}},
{name:'First tasks',draw(w,redraw){
  heading(w,'What matters today?','Add up to three top tasks. You can leave this empty.');
  const top=itemsOn(dayKey()).filter(i=>i.top);
  w.append(...top.map(i=>el('div',{textContent:'★ '+i.title})));
  if(top.length<MAX_TOP)w.append(adder('A top task for today',v=>{addTask(v,dayKey(),true);redraw()},{redraw:false}));
  w.append(el('p',{className:'muted',textContent:'Anything else on your mind can go to quick capture later. Press C anywhere.'}));
}},
{name:'Pet',draw(w,redraw){
  const p=state.pet;
  heading(w,'Meet your study buddy',p.hatched?'It grows when you write, finish to-dos and focus. It never shrinks.':'Tap the egg to hatch it.');
  const egg=btn(p.hatched?petFace():'🥚',()=>{
    if(p.hatched)return;
    egg.classList.add('wobble');
    setTimeout(()=>{p.hatched=true;save();redraw()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1000);
  },{className:'egg'});
  egg.setAttribute('aria-label',p.hatched?p.name:'Hatch the egg');
  w.append(egg);
  if(p.hatched)w.append(field('Pet name',p.name,v=>{p.name=v.trim()||'Moss';save()}),el('h3',{textContent:'Personality'}),
    chips(Object.keys(LINES),[p.personality],v=>{p.personality=v;save();redraw()}),el('p',{textContent:`${p.name} says: “${LINES[p.personality][0]}”`}));
}},
{name:'Classes',draw(w,redraw){
  heading(w,'Add your classes','Optional. Each one gets a folder with notes, assignments and syllabus pages.');
  w.append(weekPreview(),...state.classes.map(c=>el('div',{textContent:`🎓 ${c.name} · ${c.days.map(i=>DAYS[i]).join(', ')} ${c.start}`})),classForm(redraw));
}},
{name:'Templates',draw(w,redraw){
  const s=state.settings;
  if(!picked)picked=new Set(s.onboarded?[]:(suggested().length?suggested():TEMPLATES).slice(0,3).map(t=>t.id));
  heading(w,'Choose starter pages','Suggestions from your goals are ticked. All templates stay in the gallery.');
  const order=[...suggested(),...TEMPLATES.filter(t=>!suggested().includes(t))];
  w.append(el('div',{className:'cards'},...order.map(t=>{
    const done=s.installed.includes(t.id);
    const b=btn('',()=>{if(done)return;picked.has(t.id)?picked.delete(t.id):picked.add(t.id);redraw()},{className:'card',disabled:done});
    b.setAttribute('aria-pressed',picked.has(t.id));
    b.append(el('strong',{textContent:`${done||picked.has(t.id)?'☑':'☐'} ${t.icon} ${t.title}`}),el('div',{className:'muted',textContent:done?'Already added':t.desc}));
    return b;
  })));
}},
{name:'Pace',draw(w,redraw){
  const s=state.settings;
  heading(w,'Set your pace','A target to aim for. Missing it costs nothing.');
  w.append(el('h3',{textContent:'Daily focus minutes'}),chips(['30','60','90','120'],[s.focusTarget],v=>{s.focusTarget=v;save();redraw()}),
    el('h3',{textContent:'I focus best in the'}),chips(['Morning','Afternoon','Evening','Late night'],[s.bestTime],v=>{s.bestTime=v;save();redraw()}));
}},
{name:'Ready',draw(w){
  const s=state.settings;
  heading(w,`You're all set${s.userName?', '+s.userName:''}`,'Next stop: your Today page.');
  w.append(el('ul',{},...[`Theme: ${s.theme}`,state.pet.hatched?`Study buddy: ${state.pet.name}`:'Study buddy: not hatched yet',`Habits: ${state.habits.length}`,`Top tasks today: ${itemsOn(dayKey()).filter(i=>i.top).length}`,`Classes: ${state.classes.length}`,`Starter templates to add: ${picked?picked.size:0}`,`Focus target: ${s.focusTarget} min, ${s.bestTime.toLowerCase()}`].map(t=>el('li',{textContent:t}))));
}}];
