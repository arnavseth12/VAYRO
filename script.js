'use strict';
// Remote saving. The browser copy is always saved first; this mirrors it to your Luma server.
// There are no accounts yet: a long random "sync code" identifies your workspace.
// When accounts arrive, replace the code in request() with the signed-in session.
const Sync=(()=>{
  const META='vayro-sync-v1';
  // Kept apart from the workspace so the sync code never ends up in a backup file.
  let meta={url:'',code:'',rev:0,dirty:false};
  try{meta={...meta,...JSON.parse(localStorage.getItem(META))}}catch(e){}
  let timer=null, busy=false, edits=0, message=meta.code?'Not checked yet':'Off';

  const keep=()=>{try{localStorage.setItem(META,JSON.stringify(meta))}catch(e){}};
  const say=text=>{message=text;document.querySelectorAll('.sync-status').forEach(e=>e.textContent='Remote save: '+text)};
  const newCode=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');

  async function request(method,body){
    const res=await fetch(meta.url.replace(/\/+$/,'')+'/api/state',{method,body:body&&JSON.stringify(body),
      headers:{Authorization:'Bearer '+meta.code,'Content-Type':'application/json'}});
    const json=await res.json().catch(()=>({}));
    if(!res.ok&&res.status!==404&&res.status!==409)throw new Error(json.error||'Server error '+res.status);
    return {status:res.status,...json};
  }

  function adopt(remote){
    if(sandbox)throw new Error('Paused in test mode');
    if(!valid(remote.data))throw new Error('The server copy is not a Luma workspace');
    replaceState(remote.data);meta.rev=remote.rev;meta.dirty=false;keep();render();
    if(state.settings.onboarded)document.querySelector('.overlay')?.remove();
  }

  // True only when there is nothing here that loading the server copy could lose.
  const isEmpty=()=>['nodes',...LISTS].every(k=>!state[k].length)&&!Object.keys(state.weeks).length&&!state.draft;

  // Both sides changed. Never overwrite silently.
  async function conflict(remote){
    if(confirm('Your saved copy on the server has different changes.\n\nOK: load the server copy (a backup of this browser\'s copy is downloaded first).\nCancel: keep this browser\'s copy and replace the server copy.')){
      exportJSON();adopt(remote);say('Loaded server copy');
    }else{meta.rev=remote.rev;meta.dirty=true;keep();await push()}
  }

  async function push(){
    // A sync already in flight must never upload test data.
    if(sandbox)throw new Error('Paused in test mode');
    const sent=edits, res=await request('PUT',{baseRev:meta.rev,data:state});
    if(res.status===409)return conflict(res);
    if(res.status===404)throw new Error('No Luma server found at that address');
    meta.rev=res.rev;meta.dirty=edits!==sent;keep();say('Saved at '+new Date().toLocaleTimeString());
  }

  async function run(){
    if(!meta.code||busy||sandbox)return;
    busy=true;say('Saving…');
    try{
      const remote=await request('GET');
      if(remote.status===404){if(remote.error!=='empty')throw new Error('No Luma server found at that address');meta.rev=0;await push()}
      else if(remote.rev!==meta.rev){
        if(!meta.dirty&&meta.rev>0||isEmpty()){adopt(remote);say('Loaded latest copy')}
        else await conflict(remote);
      }else if(meta.dirty)await push();
      else say('Up to date');
      busy=false;if(meta.dirty)schedule();
    }catch(e){busy=false;say('Failed ('+e.message+'). Your notes are still saved in this browser.')}
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(run,2000)}

  addEventListener('online',run);
  addEventListener('focus',run);
  return {
    changed(){edits++;if(meta.code){meta.dirty=true;keep();schedule()}},
    start:run, now:run, newCode,
    get info(){return {...meta,message}},
    connect(url,code){meta={url:url.trim(),code:code.trim(),rev:0,dirty:true};keep();return run()},
    disconnect(){clearTimeout(timer);meta={url:'',code:'',rev:0,dirty:false};keep();say('Off')}
  };
})();
