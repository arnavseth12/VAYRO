'use strict';
// The gallery holds only pages you wrote.
const longDate=k=>fromKey(k).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
function journal(m){
  const entry=state.entries.find(e=>e.id===view.entry);
  if(entry)return journalPage(m,entry);
  m.append(el('div',{className:'form twhead'},el('h1',{textContent:'Your gallery'}),btn('Write a page',()=>go('typewriter'),{className:'primary'})));
  if(!state.entries.length){m.append(el('p',{className:'lead',textContent:'Nothing here yet. Your saved pages will collect here.'}));return}
  m.append(el('p',{className:'lead',textContent:`${state.entries.length} page${state.entries.length===1?'':'s'}, all yours.`}),
    el('div',{className:'gallery'},...[...state.entries].sort((a,b)=>b.created-a.created).map(e=>{
      const open=()=>{view={name:'journal',entry:e.id};render()};
      const card=btn('',open,{className:'paper leaf'});
      card.setAttribute('aria-label','Read page from '+longDate(e.date));
      card.append(el('span',{className:'sheet-date',textContent:longDate(e.date)}),...(e.photos.length?[snapshot(e.photos[0])]:[]),
        el('span',{className:'excerpt',textContent:e.text||'A page of photos'}),...(e.photos.length>1?[el('span',{className:'muted',textContent:`+ ${e.photos.length-1} more photo${e.photos.length>2?'s':''}`})]:[]));
      return card;
    })));
}
function journalPage(m,e){
  m.append(btn('← Back to gallery',()=>go('journal')),
    el('article',{className:'paper reading'},el('div',{className:'sheet-date',textContent:longDate(e.date)}),el('div',{className:'sheet-body',textContent:e.text}),
      el('div',{className:'snaps'},...e.photos.map(id=>snapshot(id)))),
    btn('Delete this page',async()=>{
      if(!confirm('Delete this page and its photos for good?'))return;
      state.entries.splice(state.entries.indexOf(e),1);save();go('journal');await Photos.remove(e.photos).catch(()=>{});
    },{className:'muted'}));
}
