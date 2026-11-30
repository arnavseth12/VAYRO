'use strict';
function inbox(m){
  m.append(el('h1',{textContent:'Inbox'}),el('p',{className:'muted',textContent:'Get it out of your head now. Decide later.'}),adder('Capture a task, idea or reminder',v=>addCapture(v)));
  const open=unsorted(), ideas=state.inbox.filter(c=>c.kept);
  m.append(el('h2',{textContent:'To sort'}),...open.map(c=>captureRow(c)));
  if(!open.length)m.append(el('p',{className:'muted',textContent:'All sorted. Nice and clear.'}));
  if(ideas.length)m.append(el('h2',{textContent:'Ideas'}),...ideas.map(c=>captureRow(c)));
  const later=anytime();
  if(later.length)m.append(el('h2',{textContent:'On your list (no date)'}),...later.map(i=>taskRow(i,{star:false})));
}
