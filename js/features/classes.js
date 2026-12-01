'use strict';
const CLASS_COLORS=ACCENTS;
const blankClass=()=>({name:'',days:[],start:'09:00',end:'10:00',location:'',instructor:'',termStart:'',termEnd:''});

// One class creates its folder and starter pages.
function addClass(c){
  state.settings.show.classes=true;state.settings.show.notes=true;
  const folder=create('folder',null,c.name,{icon:'work'});
  create('page',folder.id,c.name+' notes');
  create('page',folder.id,c.name+' assignments',{blocks:[block('callout','Pick a date next to a to-do and it appears in your calendar.'),block('todo')]});
  create('page',folder.id,c.name+' syllabus',{blocks:[block('h2','Key dates'),block('todo'),block('h2','Grading'),block('bullet')]});
  state.classes.push({...c,id:uid(),folder:folder.id,color:CLASS_COLORS[state.classes.length%CLASS_COLORS.length]});
  save();
}
function removeClass(c){
  if(!confirm(`Remove ${c.name} from your schedule? Its folder and notes are kept.`))return;
  state.classes=state.classes.filter(x=>x.id!==c.id);save();render();
}
const meetsOn=(c,d)=>{const k=dayKey(d);return c.days.includes(d.getDay())&&(!c.termStart||k>=c.termStart)&&(!c.termEnd||k<=c.termEnd)};
// Every dated to-do on any page.
const dueItems=()=>pages().flatMap(p=>p.blocks.filter(b=>b.type==='todo'&&b.due).map(b=>({page:p,block:b,due:b.due,done:!!b.done})));
const inFolder=(n,id)=>{for(let p=n,i=0;p&&i<100;p=get(p.parent),i++)if(p.id===id)return true;return false};

function classForm(onAdd){
  const c=blankClass();
  const days=el('div',{className:'chips'},...[1,2,3,4,5,6,0].map(i=>{
    const b=btn(DAYS[i],()=>{c.days=c.days.includes(i)?c.days.filter(x=>x!==i):[...c.days,i];b.setAttribute('aria-pressed',c.days.includes(i))});
    b.setAttribute('aria-pressed','false');return b;
  }));
  const dated=(text,key)=>el('label',{},text+' ',field(text,'',v=>c[key]=v,'date'));
  return el('div',{},el('div',{className:'form'},field('Class name','',v=>c.name=v),field('Room','',v=>c.location=v),field('Instructor','',v=>c.instructor=v)),days,
    el('div',{className:'form'},el('label',{},'From ',field('Start time',c.start,v=>c.start=v,'time')),el('label',{},'to ',field('End time',c.end,v=>c.end=v,'time')),dated('Term starts','termStart'),dated('Term ends','termEnd')),
    btn('Add class',()=>{
      c.name=c.name.trim();
      if(!c.name||!c.days.length)return alert('Give the class a name and pick at least one day.');
      if(c.termStart&&c.termEnd&&c.termEnd<c.termStart)return alert('The term ends before it starts.');
      addClass(c);onAdd();
    },{className:'primary'}));
}
function weekPreview(){
  return el('div',{className:'week'},...[1,2,3,4,5,6,0].map(i=>el('div',{},el('strong',{textContent:DAYS[i]}),
    ...state.classes.filter(c=>c.days.includes(i)).sort((a,b)=>a.start.localeCompare(b.start)).map(c=>{const d=el('div',{textContent:`${c.start} ${c.name}`});d.style.borderLeft='3px solid '+c.color;d.style.paddingLeft='3px';return d}))));
}
