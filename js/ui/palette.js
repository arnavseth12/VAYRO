'use strict';
function palette(){
  if($('#palette'))return $('#palette').remove();
  const input=el('input',{placeholder:'Jump to a page or run a command'}), list=el('div');
  input.style.width='100%';
  const box=el('div',{className:'pop',id:'palette'},input,list);
  Object.assign(box.style,{top:'12vh',left:'50%',transform:'translateX(-50%)',width:'min(520px,92vw)',maxHeight:'70vh'});
  let items=[],i=0;
  const pick=x=>{box.remove();x[1]()};
  const paint=()=>{list.replaceChildren(...items.map((x,j)=>btn(x[0],()=>pick(x),{className:j===i?'on':''})));list.children[i]?.scrollIntoView({block:'nearest'})};
  const filter=()=>{
    const q=input.value.toLowerCase();i=0;
    items=[...pages().map(p=>[label(p),()=>openPage(p.id)]),['+ New page',()=>newPage()],['+ New folder',()=>newFolder()],
      ['Go to Today',()=>go('today')],['Quick capture',quickCapture],['Plan the day',()=>go('day')],['Plan the week',()=>go('week')],['Goals and projects',()=>go('goals')],['Life areas',()=>go('areas')],['Habits',()=>go('habits')],['Weekly reset',()=>go('reset')],['Open calendar',()=>go('calendar')],['Browse templates',()=>go('gallery')],['Start focus session',startFocus],['Export backup',exportJSON],
      ...THEMES.map(t=>['Theme: '+t.name,()=>{state.settings.theme=t.name;state.settings.accent='';save();render()}])].filter(x=>x[0].toLowerCase().includes(q));
    paint();
  };
  input.oninput=filter;
  input.onkeydown=e=>{
    if(e.key==='Escape')box.remove();
    else if(e.key==='Enter'&&items[i])pick(items[i]);
    else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&items.length){e.preventDefault();i=(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;paint()}
  };
  document.body.append(box);filter();input.focus();
}
