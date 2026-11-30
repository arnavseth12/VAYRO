'use strict';
// Placeholder art. Put the Moss sprites in assets/moss/ and swap petFace() to use them.
const STAGES=[[0,'🌱','Sprout'],[60,'🌿','Leafy'],[250,'🪴','Potted'],[700,'🌸','In bloom']];
const REWARDS={focus:[10,50],todo:[5,40],words:[1,20]}; // [xp, daily cap]
const LINES={
  Cheerful:['Let\'s do one small thing!','You\'re doing great!','So glad you\'re here!'],
  Calm:['One step at a time.','Nice and steady.','Whenever you\'re ready.'],
  Quiet:['…','Here with you.','Ready.']};

const stage=()=>STAGES.filter(s=>state.pet.xp>=s[0]).pop();
const sleepy=()=>!!state.pet.lastActive&&(fromKey(dayKey())-fromKey(state.pet.lastActive))/864e5>=2;
const petFace=()=>!state.pet.hatched?'🥚':sleepy()?'😴':stage()[1];
function today(){return state.pet.log[dayKey()]||(state.pet.log[dayKey()]={xp:0,focus:0,todo:0,words:0,typed:0,minutes:0})}

function reward(kind){
  if(!state.pet.hatched)return;
  const t=today(), [xp,cap]=REWARDS[kind];
  const gain=Math.min(xp,cap-t[kind]);
  const bonus=t.xp===0?5:0;
  if(gain<=0&&!bonus)return;
  t[kind]+=Math.max(gain,0);t.xp+=Math.max(gain,0)+bonus;state.pet.xp+=Math.max(gain,0)+bonus;
  state.pet.lastActive=dayKey();save();refreshPet();
}
// Only words beyond a page's previous best count, so delete-and-retype earns nothing.
function countWords(n){
  const count=wordCount(n), fresh=count-(n.wordHigh||0);
  if(fresh<=0)return;
  n.wordHigh=count;
  if(fresh>10)return; // large jumps are pastes, not writing
  const t=today(), before=Math.floor(t.typed/50);
  t.typed+=fresh;
  if(Math.floor(t.typed/50)>before)reward('words');else save();
}

function startFocus(){if(!state.pet.timer){state.pet.timer={end:Date.now()+25*60000};save();refreshPet()}}
function tick(){
  const timer=state.pet.timer;if(!timer)return;
  if(Date.now()>=timer.end){
    state.pet.timer=null;today().minutes+=25;save();reward('focus');refreshPet();
    alert('Focus session done. Take a 5-minute break.');
  }else{const left=Math.ceil((timer.end-Date.now())/1000), e=$('#countdown');if(e)e.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`}
}

function petBox(){
  const p=state.pet, box=el('div',{className:'petbox',id:'petbox'});
  if(!p.hatched){box.append(btn('🥚 Hatch your pet in setup',()=>onboard(STEPS.findIndex(s=>s.name==='Pet'))));return box}
  const s=stage(), next=STAGES[STAGES.indexOf(s)+1], t=p.log[dayKey()]||{xp:0,minutes:0};
  const bar=el('progress',{max:next?next[0]-s[0]:1,value:next?p.xp-s[0]:1});
  bar.setAttribute('aria-label','Growth progress');
  box.append(el('div',{},el('span',{className:'face',textContent:petFace()}),el('strong',{textContent:p.name})),bar,
    el('div',{className:'muted',textContent:`${s[2]} · ${p.xp} XP${next?` · ${next[0]-p.xp} to grow`:''}`}),
    el('div',{className:'muted',textContent:`Today: +${t.xp} XP · ${t.minutes}/${state.settings.focusTarget} focus min`}),
    el('div',{className:'muted',textContent:sleepy()?'Zzz… nothing is lost. Do one thing to wake me.':LINES[p.personality]?.[new Date().getDate()%3]||''}));
  if(p.timer)box.append(el('strong',{id:'countdown',textContent:'…'}),' ',btn('Stop',()=>{p.timer=null;save();refreshPet()}));
  else box.append(btn('▶ Focus 25 min',startFocus,{className:'primary'}));
  return box;
}
function refreshPet(){$('#petbox')?.replaceWith(petBox());tick()}
setInterval(tick,1000);
