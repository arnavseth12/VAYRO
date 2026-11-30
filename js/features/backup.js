'use strict';
function download(name,text){const a=el('a',{href:URL.createObjectURL(new Blob([text])),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportJSON(){download('vayro-backup.json',JSON.stringify(state,null,2))}
function toMarkdown(n){
  const pre={h1:'# ',h2:'## ',h3:'### ',bullet:'- ',numlist:'1. ',quote:'> ',callout:'> 💡 '};
  return `# ${n.title||'Untitled'}\n\n`+n.blocks.map(b=>b.type==='divider'?'---':b.type==='code'?'```\n'+b.text+'\n```':b.type==='todo'?`- [${b.done?'x':' '}] ${b.text}${b.due?` (due ${b.due})`:''}`:(pre[b.type]||'')+b.text).join('\n\n');
}
function exportMarkdown(){
  const path=n=>{const out=[];for(let p=get(n.parent);p;p=get(p.parent))out.unshift(p.title||'Untitled');return out.join(' / ')};
  download('vayro-notes.md',pages().map(n=>(path(n)?`<!-- ${path(n)} -->\n`:'')+toMarkdown(n)).join('\n\n\n'));
}
async function importJSON(file){
  try{
    const s=JSON.parse(await file.text());if(!valid(s))throw 0;
    if(!confirm('Replace everything here with this backup?'))return;
    view={name:'today'};replaceState(s);state.settings.onboarded=true;save();render();
  }catch(e){alert('That file is not a Vayro backup.')}
}
function importButton(){const f=el('input',{type:'file',accept:'.json'});f.onchange=()=>f.files[0]&&importJSON(f.files[0]).then(()=>{if(state.settings.onboarded)$('.overlay')?.remove()});return el('label',{textContent:'Import a backup: '},f)}
