'use strict';
function applyTheme(){
  testBanner();
  const s=state.settings, t=THEMES.find(x=>x.name===s.theme)||THEMES[0], r=document.documentElement.style;
  for(const k of ['bg','side','text'])r.setProperty('--'+k,t[k]);
  r.setProperty('--accent',s.accent||t.accent);
  const font=s.font||t.font;
  r.setProperty('--font',FONTS[font]);
  r.setProperty('--size',s.size);r.setProperty('--width',s.width);
  r.setProperty('--muted',`color-mix(in srgb, ${t.text} 68%, ${t.bg})`);
  r.setProperty('--line',`color-mix(in srgb, ${t.text} 18%, ${t.bg})`);
  r.setProperty('--hover',`color-mix(in srgb, ${t.text} 9%, transparent)`);
  document.body.style.letterSpacing=font==='e'?'0.03em':'';
}
function themeGrid(redraw,group='All'){
  return el('div',{className:'grid'},...THEMES.filter(t=>group==='All'||t.group===group).map(t=>{
    const b=btn(t.name,()=>{state.settings.theme=t.name;state.settings.accent='';save();applyTheme();redraw()},{className:'swatch'});
    Object.assign(b.style,{background:t.bg,color:t.text,fontFamily:FONTS[t.font],borderBottom:`6px solid ${t.accent}`});
    b.setAttribute('aria-pressed',state.settings.theme===t.name);return b;
  }));
}
function lookControls(redraw){
  const set=(k,v)=>{state.settings[k]=v;save();applyTheme();redraw()};
  const swatches=el('div',{className:'chips'},...ACCENTS.map(c=>{
    const b=btn('',()=>set('accent',c));b.style.cssText=`background:${c};width:28px;height:28px`;
    b.setAttribute('aria-label','Accent '+c);b.setAttribute('aria-pressed',state.settings.accent===c);return b;
  }),btn('Theme default',()=>set('accent','')));
  return el('div',{},el('div',{className:'muted',textContent:'Accent color'}),swatches,
    choose('Font',[['','Theme default'],['s','Sans'],['r','Serif'],['m','Mono']],state.settings.font,v=>set('font',v)),
    choose('Text size',[['15px','Small'],['16px','Medium'],['18px','Large']],state.settings.size,v=>set('size',v)),
    choose('Page width',[['720px','Narrow'],['1040px','Wide']],state.settings.width,v=>set('width',v)),
    ibtn('shuffle','Surprise me',()=>{state.settings.theme=THEMES[Math.floor(Math.random()*THEMES.length)].name;set('accent',ACCENTS[Math.floor(Math.random()*ACCENTS.length)])}));
}
