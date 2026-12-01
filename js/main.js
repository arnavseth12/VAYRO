'use strict';
const VIEWS={today:today_,day,inbox,week,goals,areas,habits,reset,page,calendar,community,typewriter,journal,settings,admin};
function render(){
  closeMenu();applyTheme();renderSide();
  const m=el('div',{className:'wrap'});$('#main').replaceChildren(m);VIEWS[view.name](m);
}
addEventListener('keydown',e=>{
  if($('.overlay'))return;
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='k'){e.preventDefault();palette();return}
  if(view.name==='typewriter'){
    // Start typing anywhere on the daily page and it lands on the paper.
    if(!mod&&!e.altKey&&e.key.length===1&&!e.target.closest('input,textarea,select,button,summary'))$('#typeinput')?.focus();
    return;
  }
  // C captures from anywhere you aren't already typing.
  if(!mod&&!e.altKey&&e.key.toLowerCase()==='c'&&!e.target.closest('input,textarea,select,[contenteditable="true"]')){e.preventDefault();quickCapture()}
});
addEventListener('mousedown',e=>{if(menu&&!menu.box.contains(e.target))closeMenu()});
navigator.storage?.persist?.().catch(()=>{});
if(state.settings.straight&&get(state.settings.last))view={name:'page',id:state.settings.last};
render();
if(!state.settings.onboarded&&location.hash!=='#admin')onboard(state.settings.step||0);
setInterval(checkReminders,5000);
if(location.hash==='#admin'&&!$('.overlay'))go('admin');
Sync.start();
