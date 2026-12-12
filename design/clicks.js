/* Fret & Key: metronome click sounds, all made with the Web Audio API (no audio files).
   window.FKClick = { sounds: [{id, name, note}], get(), set(id), play(id, accent, when, ctx, dest) }
   play() books one click at audio time `when` on AudioContext `ctx`, into node `dest` (default ctx.destination).
   accent = true gives the louder, brighter beat-1 click. The choice is kept in localStorage under 'fk-click'.
   Every sound sits in the 800 Hz to 4 kHz range, where phone speakers are loudest, and is over in under 0.1 s
   (the wind-up bell on beat 1 rings a little longer). */
(function(){
'use strict';
var KEY='fk-click', DEFAULT='woodblock';
var sounds=[
  {id:'woodblock',name:'Woodblock',note:'A warm, hollow knock. Easy to hear without being harsh.'},
  {id:'rim',name:'Rim click',note:'A dry stick-on-rim crack, like a drummer counting in.'},
  {id:'tick',name:'Soft tick',note:'A short, rounded beep for quiet practice.'},
  {id:'windup',name:'Wind-up',note:'The tock of a pendulum metronome, with a little bell on beat 1.'}
];
var ids=sounds.map(function(s){return s.id});

var noiseByCtx=(typeof WeakMap==='function')?new WeakMap():null, ownCtx=null;
function noise(ctx){
  var b=noiseByCtx&&noiseByCtx.get(ctx);
  if(!b){var n=Math.floor(ctx.sampleRate*0.5),d,i;b=ctx.createBuffer(1,n,ctx.sampleRate);d=b.getChannelData(0);
    for(i=0;i<n;i++)d[i]=Math.random()*2-1;if(noiseByCtx)noiseByCtx.set(ctx,b)}
  return b;
}
// a fast attack and an exponential fall: the shape of a struck object
function env(g,t,peak,att,dec){
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),t+att);
  g.gain.exponentialRampToValueAtTime(0.0001,t+att+dec);
}
function tone(ctx,out,t,type,f,peak,att,dec,glide,lowpass){
  var o=ctx.createOscillator(),g=ctx.createGain(),last=o;
  o.type=type;o.frequency.setValueAtTime(f,t);
  if(glide)o.frequency.exponentialRampToValueAtTime(f*glide,t+att+dec);
  if(lowpass){var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(lowpass,t);lp.Q.setValueAtTime(0.7,t);o.connect(lp);last=lp}
  env(g,t,peak,att,dec);last.connect(g);g.connect(out);
  o.start(t);o.stop(t+att+dec+0.03);
}
function burst(ctx,out,t,ftype,f,q,peak,att,dec){
  var s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=noise(ctx);fl.type=ftype;fl.frequency.setValueAtTime(f,t);fl.Q.setValueAtTime(q,t);
  env(g,t,peak,att,dec);s.connect(fl);fl.connect(g);g.connect(out);
  s.start(t,Math.random()*0.3);s.stop(t+att+dec+0.03);
}

var voices={
  // two wooden modes (the body and a higher overtone) plus a short knock of filtered noise
  woodblock:function(ctx,out,t,a){
    var f=a?1175:880;
    tone(ctx,out,t,'sine',f,a?0.95:0.75,0.001,a?0.085:0.07,0.97);
    tone(ctx,out,t,'sine',f*2.72,a?0.3:0.22,0.001,0.028);
    burst(ctx,out,t,'bandpass',f*1.6,3,a?0.5:0.38,0.0005,0.012);
  },
  // bright cracking noise, a pitched ping from the rim and a quick high stick tick
  rim:function(ctx,out,t,a){
    burst(ctx,out,t,'bandpass',a?3600:3100,1.3,a?1.1:0.85,0.0005,a?0.022:0.018);
    tone(ctx,out,t,'triangle',a?1950:1650,a?0.5:0.4,0.0005,0.03,0.82);
    tone(ctx,out,t,'sine',a?620:540,0.22,0.0008,0.035);
    burst(ctx,out,t,'highpass',6500,0.7,0.3,0.0003,0.006);
  },
  // a rounded beep: triangle through a gentle low-pass, a fifth higher on beat 1
  tick:function(ctx,out,t,a){
    var f=a?2093:1568;
    tone(ctx,out,t,'triangle',f,a?0.85:0.62,0.003,a?0.05:0.04,0,f*1.6);
    tone(ctx,out,t,'sine',f*2,0.08,0.002,0.02);
  },
  // the escapement click, then the woody tock of the case; beat 1 adds the bell
  windup:function(ctx,out,t,a){
    burst(ctx,out,t,'highpass',2600,0.8,0.6,0.0004,0.006);
    tone(ctx,out,t+0.004,'triangle',1240,0.7,0.001,0.045,0.94);
    tone(ctx,out,t+0.004,'sine',2150,0.25,0.001,0.02);
    burst(ctx,out,t+0.004,'bandpass',1240,6,0.9,0.001,0.035);
    if(a){
      tone(ctx,out,t+0.006,'sine',2637,0.32,0.002,0.6);
      tone(ctx,out,t+0.006,'sine',3951,0.14,0.002,0.36);
      tone(ctx,out,t+0.006,'sine',6644,0.06,0.001,0.14);
    }
  }
};

function valid(id){return ids.indexOf(id)>=0}
function get(){var v=null;try{v=localStorage.getItem(KEY)}catch(e){}return valid(v)?v:DEFAULT}
function set(id){if(!valid(id))return get();try{localStorage.setItem(KEY,id)}catch(e){}return id}
function play(id,accent,when,ctx,dest){
  try{
    if(!ctx){if(!ownCtx){var C=window.AudioContext||window.webkitAudioContext;ownCtx=new C()}ctx=ownCtx;if(ctx.state==='suspended')ctx.resume()}
    var v=voices[valid(id)?id:get()];
    var t=(typeof when==='number'&&isFinite(when))?Math.max(when,ctx.currentTime):ctx.currentTime;
    var out=ctx.createGain();out.gain.setValueAtTime(0.72,t);out.connect(dest||ctx.destination);
    v(ctx,out,t,!!accent);
    setTimeout(function(){try{out.disconnect()}catch(e){}},Math.max(0,(t-ctx.currentTime)*1000)+900);
  }catch(e){}
}
window.FKClick={sounds:sounds,get:get,set:set,play:play};
})();
