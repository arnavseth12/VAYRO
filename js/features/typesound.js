'use strict';
// Typewriter sounds made in the browser, so there are no audio files to load.
const TypeSound=(()=>{
  let ctx;
  function audio(){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    ctx=ctx||new A();if(ctx.state==='suspended')ctx.resume();return ctx;
  }
  function noise(a,at,length,freq,volume){
    const buffer=a.createBuffer(1,Math.ceil(a.sampleRate*length),a.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,4);
    const src=a.createBufferSource(), filter=a.createBiquadFilter(), gain=a.createGain();
    src.buffer=buffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.9;gain.gain.value=volume;
    src.connect(filter).connect(gain).connect(a.destination);src.start(at);
  }
  function tone(a,at,freq,length,volume){
    const o=a.createOscillator(), gain=a.createGain();o.frequency.value=freq;
    gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+length);
    o.connect(gain).connect(a.destination);o.start(at);o.stop(at+length);
  }
  return {
    get on(){return state.settings.typeSound!==false},
    play(kind='key'){
      if(!this.on)return;
      try{
        const a=audio();if(!a)return;const t=a.currentTime, vary=.85+Math.random()*.3;
        if(kind==='space'){noise(a,t,.07,700*vary,.5);tone(a,t,110,.06,.12)}
        else if(kind==='return'){
          for(let i=0;i<7;i++)noise(a,t+i*.035,.025,2400,.22); // carriage ratchet
          tone(a,t+.26,2093,.7,.12);tone(a,t+.26,4186,.4,.03); // bell
        }else if(kind==='stuck')tone(a,t,90,.12,.2);
        else{noise(a,t,.05,2200*vary,.75);noise(a,t+.012,.04,900*vary,.35);tone(a,t,160*vary,.04,.1)}
      }catch(e){console.warn('Sound unavailable',e)}
    }
  };
})();
