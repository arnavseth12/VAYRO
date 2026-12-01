'use strict';
const AREAS=[['home','home','Home'],['work','work','School / Work'],['health','heart','Health'],['money','coin','Money'],['people','people','People']];
const areaInfo=id=>AREAS.find(a=>a[0]===id);
const areaOptions=()=>[['','No area'],...AREAS.map(([id,,name])=>[id,name])];

// A goal's steps are ordinary tasks, so a step with a date shows up in the planner.
const stepsOf=g=>state.tasks.filter(t=>t.goalId===g.id);
function addGoal(title,area=''){const g={id:uid(),title:title.trim(),area,done:false};state.goals.push(g);save();return g}
function addStep(g,title){const t=addTask(title);t.goalId=g.id;save();return t}
const nextStep=g=>stepsOf(g).find(t=>!t.done);
function removeGoal(g){
  const at=state.goals.indexOf(g), before=state.tasks.slice();
  state.goals.splice(at,1);state.tasks=state.tasks.filter(t=>t.goalId!==g.id);save();render();
  toast('Goal and its steps removed',()=>{state.goals.splice(at,0,g);state.tasks=[...state.tasks,...before.filter(t=>t.goalId===g.id)];save();render()});
}
