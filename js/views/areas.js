'use strict';
const AREA_HINTS={home:'Chores, repairs, shopping lists',work:'Classes, work projects, deadlines',health:'Appointments, workouts, meals',money:'Bills, budgets, savings goals. Don\'t store passwords or card numbers.',people:'Birthdays, gift ideas, who to call'};
function newAreaNote(area){openPage(create('page',null,'',{area}).id);$('#title').focus()}
function areas(m){
  const current=areaInfo(view.area);
  if(!current){
    m.append(el('h1',{textContent:'Notes and life areas'}),el('div',{className:'cards'},...AREAS.map(([id,glyph,name])=>{
      const count=pages().filter(p=>p.area===id).length;
      return ibtn(glyph,`${name} · ${count} note${count===1?'':'s'}`,()=>{view={name:'areas',area:id};render()},{className:'card'});
    })));
    const loose=pages().filter(p=>!p.area);
    if(loose.length)m.append(el('h2',{textContent:'Other notes'}),el('p',{className:'muted',textContent:'Open a note to give it an area.'}),...loose.map(p=>ibtn(nodeIcon(p),label(p),()=>openPage(p.id),{className:'card'})));
    return;
  }
  const [id,glyph,name]=current;
  m.append(btn('← All areas',()=>go('areas'),{className:'muted'}),el('h1',{className:'titled'},icon(glyph),name),el('p',{className:'muted',textContent:AREA_HINTS[id]}),
    el('h2',{textContent:'Notes'}),...pages().filter(p=>p.area===id).map(p=>ibtn(nodeIcon(p),label(p),()=>openPage(p.id),{className:'card'})),
    btn('+ New note',()=>newAreaNote(id),{className:'primary'}));
  const upcoming=state.goals.filter(g=>g.area===id&&!g.done).flatMap(stepsOf).filter(t=>!t.done&&t.date).sort((a,b)=>a.date.localeCompare(b.date));
  if(upcoming.length)m.append(el('h2',{textContent:'Planned steps'}),...upcoming.map(t=>el('div',{textContent:`${niceDate(t.date)} · ${t.title}`})));
  const list=state.goals.filter(g=>g.area===id&&!g.done);
  m.append(el('h2',{textContent:'Goals'}),...list.map(goalCard),adder('New goal in '+name,v=>addGoal(v,id)));
}
