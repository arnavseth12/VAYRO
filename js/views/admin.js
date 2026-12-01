'use strict';
function admin(m){
  m.append(btn('← Settings',()=>go('settings'),{className:'muted'}),el('h1',{textContent:'Admin'}));
  if(!Admin.signedIn)return adminGate(m);
  const card=(title,text,...actions)=>el('section',{className:'soft'},el('h3',{textContent:title}),el('p',{className:'muted',textContent:text}),el('div',{className:'chips'},...actions));
  const count=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
  const real=sandbox?sandbox.real:state;
  m.append(
    card('Try things safely','Test mode uses a temporary planner. Your real one is not changed, saved over or synced.',
      btn('Try onboarding',()=>enterTestMode('onboarding'),{className:'primary'}),btn('Try with sample data',()=>enterTestMode('sample')),btn('Try an empty planner',()=>{enterTestMode('empty');state.settings.onboarded=true;render()}),
      ...(sandbox?[btn('Exit test mode',exitTestMode)]:[])),
    card('Jump to a setup step','Opens that step in test mode.',...STEPS.map((s,i)=>btn(`${i+1}. ${s.name}`,()=>{enterTestMode('empty');onboard(i)}))),
    card('Your real planner',[count(real.tasks.length,'task'),count(real.entries.length,'daily page'),count(real.habits.length,'habit'),count(real.routines.length,'routine'),count(real.goals.length,'goal'),count(real.nodes.filter(n=>n.type==='page').length,'note'),`${Math.ceil(JSON.stringify(real).length/1024)} KB`].join(' · '),
      ...(sandbox?[el('span',{className:'muted',textContent:'Exit test mode to manage it.'})]:[
        btn('Export backup',exportJSON),btn('Run setup on my real planner',()=>onboard(0)),
        btn('Erase my planner…',async()=>{
          if(prompt('This erases the planner, daily pages and photos in this browser and turns off remote save. A backup downloads first.\n\nType ERASE to continue.')!=='ERASE')return;
          if(!await exportJSON()&&!confirm('Some photos are missing from the backup. Erase anyway?'))return;
          Sync.disconnect();await Photos.clear().catch(()=>{});state=defaults();persist();resetScreens();view={name:'today'};render();onboard(0);
        })])),
    card('Admin login','Saved only in this browser. It hides this screen but does not encrypt or protect your notes.',
      btn('Log out',()=>{if(sandbox)exitTestMode();Admin.logout();view={name:'admin'};render()}),
      btn('Reset admin login',()=>{if(!confirm('Remove the admin login? Your planner data stays.'))return;if(sandbox)exitTestMode();Admin.forget();view={name:'admin'};render()})));
}
function adminGate(m){
  const creating=!Admin.exists(), v={name:'',password:'',again:''};
  const error=el('p',{className:'error'});error.setAttribute('role','alert');
  const submit=el('button',{type:'submit',className:'primary',textContent:creating?'Create admin login':'Log in'});
  const form=el('form',{className:'login'},field('Admin username','',x=>v.name=x),field('Admin password','',x=>v.password=x,'password'),...(creating?[field('Repeat password','',x=>v.again=x,'password')]:[]),submit,error);
  form.onsubmit=async e=>{
    e.preventDefault();error.textContent='';
    const name=v.name.trim();
    if(!name||!v.password){error.textContent='Enter a username and password.';return}
    if(creating&&v.password.length<6){error.textContent='Use at least 6 characters.';return}
    if(creating&&v.password!==v.again){error.textContent='The passwords don\'t match.';return}
    submit.disabled=true;
    try{
      if(creating)await Admin.create(name,v.password);
      else if(!await Admin.login(name,v.password)){error.textContent='That username or password is wrong.';submit.disabled=false;return}
      render();
    }catch(err){error.textContent=err.message;submit.disabled=false}
  };
  m.append(el('p',{className:'muted',textContent:creating?'Choose a login for this browser. There is no default password.':'Log in to open the testing tools.'}),form);
  if(!creating)m.append(btn('Forgot it? Reset the admin login',()=>{if(confirm('Remove the admin login so you can make a new one? Your planner data stays.')){Admin.forget();render()}},{className:'muted'}));
}
