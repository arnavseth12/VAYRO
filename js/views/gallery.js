'use strict';
function toBlocks(body){
  const rules=[['## ','h2'],['# ','h1'],['- ','bullet'],['1. ','numlist'],['[] ','todo'],['> ','quote'],['! ','callout']];
  return body.split('\n').map(line=>{
    if(line==='---')return block('divider');
    const num=line.match(/^\d+\. (.*)$/);if(num)return block('numlist',num[1]);
    const r=rules.find(r=>line.startsWith(r[0]));
    return r?block(r[1],line.slice(r[0].length)):block('p',line);
  });
}
// Copies a template into a new folder (or a single page) and returns the first page.
function installTemplate(t,parent=null){
  const home=t.pages.length>1?create('folder',parent,t.title,{icon:t.icon}).id:parent;
  const made=t.pages.map(([title,body])=>create('page',home,title,{icon:t.icon,blocks:toBlocks(body)}));
  if(!state.settings.installed.includes(t.id))state.settings.installed.push(t.id);
  save();return made[0];
}
let galleryCat='All', gallerySearch='';
function gallery(m){
  const cats=['All',...new Set(TEMPLATES.map(t=>t.cat))], cards=el('div',{className:'cards'});
  const draw=()=>{
    const q=gallerySearch.toLowerCase();
    cards.replaceChildren(...TEMPLATES.filter(t=>(galleryCat==='All'||t.cat===galleryCat)&&(t.title+' '+t.desc).toLowerCase().includes(q)).map(t=>
      el('div',{className:'card'},el('strong',{textContent:`${t.icon} ${t.title}`}),el('div',{className:'muted',textContent:t.desc}),
        el('details',{},el('summary',{textContent:'Preview'}),...t.pages.map(([title,body])=>el('div',{className:'muted'},el('strong',{textContent:title}),el('pre',{textContent:body,style:'white-space:pre-wrap;font:inherit'})))),
        btn('Use template',()=>openPage(installTemplate(t).id),{className:'primary'}))));
    if(!cards.children.length)cards.append(el('p',{className:'muted',textContent:'No templates match.'}));
  };
  m.append(el('h1',{textContent:'Templates'}),field('Search templates',gallerySearch,v=>{gallerySearch=v;draw()}),
    el('div',{className:'chips'},...cats.map(c=>{const b=btn(c,()=>{galleryCat=c;render()});b.setAttribute('aria-pressed',c===galleryCat);return b})),cards);
  draw();
}
