'use strict';
// Test mode swaps in a temporary workspace. While it is on, nothing is saved or synced,
// so reloading the page also brings your real planner back.
let sandbox=null;
function resetScreens(){weekOffset=0;monthOffset=0;resetStep=0;dayShown='';wrapOpen=false;openRoutines.clear();Photos.forgetTemp();reminded.clear();$('.overlay')?.remove();$('#toast')?.remove();$('#capture')?.remove();$('#palette')?.remove()}
function enterTestMode(kind){
  const real=sandbox?sandbox.real:state;
  resetScreens();
  sandbox={real};
  state=normalize({nodes:[],settings:{theme:real.settings.theme}});
  view={name:'today'};
  if(kind==='sample'){loadSample();state.settings.onboarded=true}
  render();
  if(kind==='onboarding')onboard(0);
}
function exitTestMode(){
  if(!sandbox)return;
  resetScreens();
  state=sandbox.real;sandbox=null;view={name:'admin'};render();
  toast('Back to your real planner. Nothing from the test was saved.');
  Sync.now();
}
function testBanner(){
  $('#testbar')?.remove();
  if(sandbox)document.body.append(el('div',{id:'testbar'},el('span',{textContent:'Test mode: nothing here is saved'}),btn('Restart setup',()=>enterTestMode('onboarding')),btn('Exit test mode',exitTestMode)));
}

// Sample data, dated around today.
function loadSample(){
  const day=n=>dayKey(addDays(new Date(),n));
  state.settings.userName='Sam';
  for(const [id] of SECTIONS)state.settings.show[id]=true;
  for(const t of ['Finish biology notes','Go for a 20-minute walk','Call the dentist'])addTask(t,day(0),true);
  addTask('Pick up groceries',day(0)).time='17:30';
  addTask('Reply to study group',day(0));
  addTask('Return library book',day(-1));
  addTask('Draft history outline',day(2));
  addEvent('Class',day(0),'14:00','15:00');addEvent('Dinner with family',day(1),'18:30');
  for(const h of ['Water','Read','Tidy for 10 min'])addHabit(h);
  addRoutine('Morning routine',ROUTINE_IDEAS['Morning routine']);
  const g=addGoal('Study for exams','work');g.target=day(14);
  for(const x of ['List exam topics','Make flashcards','Take a practice test'])addStep(g,x);
  setDate(taskItem(stepsOf(g)[0]),day(1));
  const h=addGoal('Get healthier','health');addStep(h,'Walk after lunch');
  addCapture('Gift idea for Mom','Idea');addCapture('Renew bus pass','Reminder');
  create('page',null,'Apartment list',{area:'home',blocks:[block('todo','Light bulbs'),block('todo','Dish soap')]});
  create('page',null,'Monthly budget',{area:'money',blocks:[block('p','Rent, food, transport')]});
  addClass({...blankClass(),name:'Biology 101',days:[1,3,5],start:'10:00',end:'10:50'});
  weekData(weekKey()).priorities=['Pass the bio quiz','Sleep earlier',''];
  state.entries.push({id:uid(),date:day(-1),created:Date.now()-864e5,photos:[],text:'Rainy all morning. Finished the reading I kept putting off and felt lighter after.\nCalled home. Slept better.'});
  view={name:'today'};
}
