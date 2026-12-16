// Fret & Key bend trainer: pick a string, fret and bend size, hear the target, then bend with the microphone on and
// watch a marker move from the fretted note to the target. Pitch detection is the tuner's (window.FKTuner.yin).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('bt');if(!root||!window.FKTuner)return;
const T=window.FKTuner;
const NM=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const STR=[['G',55,'G'],['B',59,'B'],['high e',64,'e'],['D',50,'D']];
const FRETS=[5,7,8,10,12,14];
const AMT=[[1,'Half step (1 fret)'],[2,'Whole step (2 frets)'],[3,'One and a half (3 frets)']];
const KEY='fk-bend';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const okI=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const st={s:okI(S.s,STR.length)?S.s:0,f:okI(S.f,FRETS.length)?S.f:1,a:okI(S.a,AMT.length)?S.a:1,best:S.best&&typeof S.best==='object'?S.best:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({s:st.s,f:st.f,a:st.a,best:st.best}))}catch(e){}};
const start=()=>STR[st.s][1]+FRETS[st.f],target=()=>start()+AMT[st.a][0];
const bkey=()=>st.s+'-'+st.f+'-'+st.a;
const nm=m=>NM[((m%12)+12)%12];
// the meter runs from half a step below the fretted note to half a step past the target
const lo=()=>start()-.5,hi=()=>target()+.5,pct=m=>Math.max(0,Math.min(100,(m-lo())/(hi()-lo())*100));
const TOL=.15; // within 15 cents counts as on target

function draw(){
 btns('btStr',STR.map(x=>x[0]),st.s,i=>{st.s=i;save();draw()});
 btns('btFr',FRETS.map(f=>'Fret '+f),st.f,i=>{st.f=i;save();draw()});
 btns('btAmt',AMT.map(x=>x[1]),st.a,i=>{st.a=i;save();draw()});
 const s=start(),t=target(),f=FRETS[st.f],a=AMT[st.a][0];
 $('btWhat').textContent='Bend fret '+f+' on the '+STR[st.s][0]+' string up to '+nm(t);
 $('btHow').textContent='Fret '+f+' is '+nm(s)+'. Bend it until it sounds like fret '+(f+a)+' on the same string ('+nm(t)+'), '+(a===1?'a half step':a===2?'a whole step':'a step and a half')+' higher.';
 const g=$('btGoal');g.style.left=pct(t)+'%';g.style.width=(TOL*2/(hi()-lo())*100)+'%';
 $('btTicks').innerHTML=[[s,'Fretted','fret '+f],[t,'Target','like fret '+(f+a)]].map(([m,l,sub])=>'<span class="bttick" style="left:'+pct(m)+'%"><b>'+nm(m)+'</b>'+l+'<br>'+sub+'</span>').join('');
 const b=st.best[bkey()];$('btBest').textContent=b?'Your longest hold on this bend: '+b.toFixed(1)+' s':'';
 if(!live){$('btRead').textContent='';$('btSub').textContent='Turn on the microphone, play the fretted note and bend.'}}

// ---------- hearing it ----------
const vo=()=>voiceFor('clean');
$('btHearT').onclick=()=>{unlockAudio(true);try{stopSound()}catch(e){}const t=ctx().currentTime+.05;
 if(!gtrNote(vo(),{m:target()},t,1.6,{}))tone(target(),0,1.6)};
$('btHearB').onclick=()=>{unlockAudio(true);try{stopSound()}catch(e){}const t=ctx().currentTime+.05;
 // fretted note, then the bend up to the target, held with a little vibrato at the end
 if(!gtrNote(vo(),{m:start(),bend:AMT[st.a][0]},t,2.2,{})){tone(start(),0,.5);tone(target(),.5,1.4)}};

// ---------- listening ----------
let live=false,stream=null,an=null,src=null,buf=null,raf=0,hist=[],seen=0,on0=0,held=0;
function loop(){raf=requestAnimationFrame(loop);if(!an)return;
 an.getFloatTimeDomainData(buf);const r=T.yin(buf,an.context.sampleRate,.15),now=performance.now();
 if(r.f>0){let m=T.midiOf(r.f);while(m<start()-6)m+=12;while(m>target()+6)m-=12;
  hist.push(m);if(hist.length>3)hist.shift();const sm=hist.slice().sort((a,b)=>a-b)[hist.length>>1];seen=now;show(sm,now)}
 else if(now-seen>700){hist=[];root.classList.remove('live','good');on0=0;$('btRead').textContent='';$('btSub').textContent='Play the fretted note and bend.'}}
function show(m,now){root.classList.add('live');$('btMark').style.left=pct(m)+'%';
 const t=target(),s=start(),d=m-t,good=Math.abs(d)<=TOL;root.classList.toggle('good',good);
 if(good){if(!on0)on0=now;held=(now-on0)/1000;$('btRead').textContent='On target';$('btSub').textContent='Held '+held.toFixed(1)+' s';
  const k=bkey();if(held>=.5&&held>(st.best[k]||0)){st.best[k]=Math.round(held*10)/10;save();$('btBest').textContent='Your longest hold on this bend: '+st.best[k].toFixed(1)+' s'}}
 else{on0=0;const c=Math.round(d*100);
  if(m<s+.25){$('btRead').textContent='Not bent yet';$('btSub').textContent=nm(Math.round(m))+', push the string'}
  else if(d<0){$('btRead').textContent=Math.abs(c)+' cents short';$('btSub').textContent='Push a little further'}
  else{$('btRead').textContent=c+' cents too far';$('btSub').textContent='Let it down a little'}}}
async function go(){const b=$('btGo');if(live){stop();return}
 unlockAudio(true);const c=ctx();
 if(location.hash==='#bend-test'){// test hook: a tone that bends from the fretted note to the target and holds
  const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';g.gain.value=.25;o.connect(g);
  const f0=T.freqOf(start()),f1=T.freqOf(target()),t0=c.currentTime;o.frequency.setValueAtTime(f0,t0);o.frequency.setValueAtTime(f0,t0+1);o.frequency.linearRampToValueAtTime(f1,t0+2.5);
  an=c.createAnalyser();an.fftSize=2048;g.connect(an);o.start();stream={getTracks:()=>[{stop:()=>{try{o.stop()}catch(e){}}}]};src=g}
 else{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('btSub').textContent='This browser cannot use the microphone.';return}
  b.disabled=true;$('btSub').textContent='Waiting for the microphone…';
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch(e){b.disabled=false;stream=null;$('btSub').textContent=e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then try again.':'No microphone was found.';return}
  src=c.createMediaStreamSource(stream);an=c.createAnalyser();an.fftSize=2048;src.connect(an)}
 buf=new Float32Array(an.fftSize);b.disabled=false;b.setAttribute('aria-checked','true');live=true;hist=[];on0=0;
 $('btSub').textContent='Play the fretted note and bend.';loop()}
function stop(){cancelAnimationFrame(raf);raf=0;try{src&&src.disconnect()}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());
 stream=null;an=null;src=null;live=false;$('btGo').setAttribute('aria-checked','false');root.classList.remove('live','good');draw()}
$('btGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live)stop()});
draw();
})();
