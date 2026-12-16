// Fret & Key tuner: listens through the microphone and shows how far the note is from the string you are tuning.
// Pitch detection is YIN (de Cheveigné and Kawahara, 2002) on a 2048-sample window, which handles the low E string
// and the strong overtones of a plucked string better than a plain autocorrelation.
(function(){
'use strict';
const SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
// Tunings low string to high string, as MIDI numbers. Flat names where the tuning is usually written with flats.
const TUNINGS=[
 {id:'std',name:'Standard',m:[40,45,50,55,59,64]},
 {id:'dropd',name:'Drop D',m:[38,45,50,55,59,64]},
 {id:'half',name:'Half step down',m:[39,44,49,54,58,63],flat:1},
 {id:'whole',name:'Whole step down',m:[38,43,48,53,57,62]},
 {id:'dadgad',name:'DADGAD',m:[38,45,50,55,57,62]},
 {id:'openg',name:'Open G',m:[38,43,50,55,59,62]},
 {id:'opend',name:'Open D',m:[38,45,50,54,57,62]},
 {id:'dropc',name:'Drop C',m:[36,43,48,53,57,62]},
 {id:'ddropd',name:'Double drop D',m:[38,45,50,55,59,62]},
 {id:'opene',name:'Open E',m:[40,47,52,56,59,64]},
 {id:'openc',name:'Open C',m:[36,43,48,55,60,64]}
];

// ---- pitch detection (pure, also run by the node test) ----
function yin(buf,sr,thr){thr=thr||0.12;
 const W=Math.floor(buf.length/2),tMin=Math.max(2,Math.floor(sr/1400)),tMax=Math.min(W-1,Math.ceil(sr/55));
 let rms=0;for(let i=0;i<buf.length;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/buf.length);
 if(rms<0.008)return {f:0,rms:rms,clar:0};
 const d=new Float32Array(tMax+2);
 for(let t=1;t<=tMax+1;t++){let s=0;for(let i=0;i<W;i++){const x=buf[i]-buf[i+t];s+=x*x}d[t]=s}
 // cumulative mean normalised difference
 const c=new Float32Array(tMax+2);c[0]=1;let run=0;
 for(let t=1;t<=tMax+1;t++){run+=d[t];c[t]=run>0?d[t]*t/run:1}
 let tau=-1;
 for(let t=tMin;t<=tMax;t++){if(c[t]<thr){while(t+1<=tMax&&c[t+1]<c[t])t++;tau=t;break}}
 if(tau<0){// no dip under the threshold: take the global minimum only if it is clearly periodic
  let best=tMin;for(let t=tMin;t<=tMax;t++)if(c[t]<c[best])best=t;if(c[best]>0.3)return {f:0,rms:rms,clar:0};tau=best}
 // parabolic interpolation around the dip
 const a=c[tau-1],b=c[tau],e=c[tau+1];let p=tau;const den=a+e-2*b;if(den>0)p=tau+(a-e)/(2*den);
 return {f:sr/p,rms:rms,clar:1-b};
}
const midiOf=(f,a4)=>69+12*Math.log2(f/(a4||440));
const freqOf=(m,a4)=>(a4||440)*Math.pow(2,(m-69)/12);
window.FKTuner={yin:yin,midiOf:midiOf,freqOf:freqOf,TUNINGS:TUNINGS};
if(typeof document==='undefined')return;
// "Play it on your guitar" for the games: hears each new note (3 steady readings after a gap or a change of note).
// FKTuner.micSwitch(button, statusEl, {onNote(m), muted(), test, ready, onStart(L), onStop()}) wires a role=switch button.
// With test set, a quiet tone stands in for the guitar: L.play(midi, delay, length) plays into the listener only.
function listen(o){const L={mic:null,play:null};let lastM=-1,quietN=9,hist=[];
 function loop(){const m=L.mic;if(!m)return;m.raf=requestAnimationFrame(loop);m.an.getFloatTimeDomainData(m.buf);
  if(o.muted&&o.muted()){hist=[];return}
  const r=yin(m.buf,m.an.context.sampleRate,.15);
  if(!(r.f>0)||r.rms<.012){if(++quietN>=4){hist=[];lastM=-1}return}
  const n=Math.round(midiOf(r.f));if(n<36||n>92)return;hist.push(n);if(hist.length>3)hist.shift();if(hist.length<3||hist.some(x=>x!==n))return;
  if(n!==lastM||quietN>=4){lastM=n;quietN=0;o.onNote(n)}else quietN=0}
 L.reset=()=>{hist=[];lastM=-1};
 L.on=async()=>{if(L.mic)return true;unlockAudio(true);const c=ctx(),m={};
  if(o.test){const os=c.createOscillator(),g=c.createGain();os.type='triangle';g.gain.value=0;os.connect(g);m.an=c.createAnalyser();m.an.fftSize=2048;g.connect(m.an);os.start();
   L.play=(q,d,len)=>{const t=c.currentTime+(d==null?.7:d);os.frequency.setValueAtTime(freqOf(q),t);g.gain.setValueAtTime(.3,t);g.gain.setValueAtTime(0,t+(len||.5))};m.stop=()=>{try{os.stop()}catch(e){}}}
  else{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){o.say('This browser cannot use the microphone.');return false}
   let sm;try{sm=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
   catch(e){o.say(e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then try again.':'No microphone was found.');return false}
   const src=c.createMediaStreamSource(sm);m.an=c.createAnalyser();m.an.fftSize=2048;src.connect(m.an);m.stop=()=>{try{src.disconnect()}catch(e){}sm.getTracks().forEach(t=>t.stop())}}
  m.buf=new Float32Array(m.an.fftSize);L.mic=m;quietN=9;L.reset();loop();return true};
 L.off=()=>{if(!L.mic)return;cancelAnimationFrame(L.mic.raf);L.mic.stop();L.mic=null;L.play=null};
 return L}
function micSwitch(btn,out,o){const say=t=>{out.textContent=t};
 const L=listen({onNote:o.onNote,muted:o.muted,test:o.test,say});
 L.stop=()=>{if(!L.mic)return;L.off();btn.setAttribute('aria-checked','false');say('');o.onStop&&o.onStop()};
 btn.addEventListener('click',async()=>{if(L.mic){L.stop();return}
  btn.disabled=true;if(!o.test)say('Waiting for the microphone…');const ok=await L.on();btn.disabled=false;
  if(ok){btn.setAttribute('aria-checked','true');say(o.ready||'Listening.');o.onStart&&o.onStart(L)}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)L.stop()});
 return L}
window.FKTuner.micSwitch=micSwitch;

const $=id=>document.getElementById(id);
const root=$('tuner');if(!root)return;
const KEY='fk-tuner';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
try{const qt=new URLSearchParams(location.search).get('t');if(qt)S.tun=qt}catch(e){}
S.tun=TUNINGS.some(t=>t.id===S.tun)?S.tun:'std';S.a4=(+S.a4>=415&&+S.a4<=466)?Math.round(+S.a4*10)/10:440;S.unit=S.unit==='hz'?'hz':'c';S.mode=S.mode==='chrom'?'chrom':'gtr';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({tun:S.tun,a4:S.a4,mode:S.mode,unit:S.unit}))}catch(e){}};
const tun=()=>TUNINGS.find(t=>t.id===S.tun);
const nm=(m,flat)=>(flat?FL:SH)[((m%12)+12)%12];

let lock=-1; // string the player picked, -1 = pick the nearest string automatically
let stream=null,an=null,src=null,raf=0,buf=null,hist=[],lastSeen=0,inTuneSince=0;

function drawStrings(){const t=tun(),box=$('tuStrings');box.innerHTML='';
 t.m.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.className='tustr';b.dataset.i=i;
  b.setAttribute('aria-pressed',String(lock===i));
  b.innerHTML='<b>'+nm(m,t.flat)+'</b><small>'+(6-i)+(i===0?' low':i===5?' high':'')+'</small>';
  b.title='Play '+nm(m,t.flat)+' and tune string '+(6-i)+' to it';
  b.onclick=()=>{lock=lock===i?-1:i;drawStrings();refTone(m);setAuto()};box.appendChild(b)});
 setAuto()}
function setAuto(){const a=$('tuAuto');a.setAttribute('aria-pressed',String(lock<0));a.textContent=lock<0?'Picks the string for you':'Pick the string for me'}
function refTone(m){if(typeof tone!=='function')return;try{stopSound()}catch(e){}
 // the reference uses the same A4 as the tuner
 const shift=12*Math.log2(S.a4/440);tone(m+shift,0,2.6)}
function sel(id,items,cur,on){const s=$(id);s.innerHTML='';items.forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;if(String(v)===String(cur))o.selected=true;s.appendChild(o)});s.onchange=()=>on(s.value)}

function setMode(){$('tuModeG').setAttribute('aria-pressed',String(S.mode==='gtr'));$('tuModeC').setAttribute('aria-pressed',String(S.mode==='chrom'));
 root.classList.toggle('chrom',S.mode==='chrom')}

// neighbour names show both spellings for a black key, as tuners usually do: G♯/A♭
const both=m=>{const i=((m%12)+12)%12;return SH[i]===FL[i]?SH[i]:SH[i]+'/'+FL[i]};
const fmt=(x,d)=>(x<0?'−':x>0?'+':'')+Math.abs(x).toFixed(d);
function setUnit(){$('tuUnitC').setAttribute('aria-pressed',String(S.unit!=='hz'));$('tuUnitH').setAttribute('aria-pressed',String(S.unit==='hz'))}
let lastTarget=null;
function ends(target){// scale ends: −50 and +50 cents, or the frequencies those stand for in Hz view
 if(S.unit==='hz'&&target!=null){$('tuLo').textContent=freqOf(target-.5,S.a4).toFixed(1);$('tuHi').textContent=freqOf(target+.5,S.a4).toFixed(1)}
 else{$('tuLo').textContent='−50';$('tuHi').textContent='+50'}}
function show(st){// st: null for silence, else {m (midi float), f}
 const note=$('tuNote'),oct=$('tuOct'),hint=$('tuHint'),dot=$('tuDot'),rd=$('tuRead');
 if(!st){root.classList.remove('live','good','flat','sharp');note.textContent=lastTarget!=null&&stream?nm(lastTarget,S.mode!=='chrom'&&tun().flat):'–';oct.textContent='';
  $('tuPrev').textContent='';$('tuNext').textContent='';
  rd.textContent=S.unit==='hz'?'–':'0';ends(null);
  hint.textContent=stream?'Pluck one open string and let it ring.':'Turn on Live tuner and allow the microphone.';dot.style.setProperty('--c','0');
  document.querySelectorAll('.tustr').forEach(b=>b.classList.remove('near'));return}
 const t=tun();let target;
 if(S.mode==='chrom'){target=Math.round(st.m)}
 else if(lock>=0){target=t.m[lock]}
 else{let bi=0;t.m.forEach((m,i)=>{if(Math.abs(st.m-m)<Math.abs(st.m-t.m[bi]))bi=i});target=t.m[bi];
  // far from every open string: fall back to the nearest note so the reading still means something
  if(Math.abs(st.m-target)>3.5)target=Math.round(st.m)}
 lastTarget=target;
 const raw=(st.m-target)*100,cents=Math.max(-99,Math.min(99,Math.round(raw)));
 const flat=S.mode!=='chrom'&&t.flat;
 note.textContent=nm(target,flat);oct.textContent=String(Math.floor(target/12)-1);
 $('tuPrev').textContent=both(target-1);$('tuNext').textContent=both(target+1);
 rd.textContent=S.unit==='hz'?st.f.toFixed(1):fmt(Math.max(-99,Math.min(99,Math.round(raw*10)/10)),1);
 ends(target);
 dot.style.setProperty('--c',String(Math.max(-50,Math.min(50,raw))/50));
 const good=Math.abs(cents)<=4;root.classList.add('live');root.classList.toggle('good',good);
 root.classList.toggle('flat',!good&&cents<0);root.classList.toggle('sharp',!good&&cents>0);
 const semis=Math.round(st.m-target);
 if(good)hint.textContent='In tune';
 else if(Math.abs(semis)>=1)hint.textContent='You are playing '+nm(Math.round(st.m),flat)+'. '+(semis<0?'Tune up a lot':'Tune down a lot')+(lock>=0?', or check you picked string '+(6-lock)+'.':'.');
 else hint.textContent=cents<0?'A little flat: tighten the string':'A little sharp: loosen the string';
 document.querySelectorAll('.tustr').forEach(b=>b.classList.toggle('near',S.mode!=='chrom'&&t.m[+b.dataset.i]===target));
}
let lastSt=null;

function loop(){raf=requestAnimationFrame(loop);if(!an)return;
 an.getFloatTimeDomainData(buf);const r=yin(buf,ac.sampleRate,0.12);const now=performance.now();
 if(r.f>0){const m=midiOf(r.f,S.a4);
  // a plucked string can jump an octave for a frame; keep a short median to steady the needle
  hist.push(m);if(hist.length>5)hist.shift();
  const s=hist.slice().sort((a,b)=>a-b),med=s[s.length>>1];
  lastSeen=now;lastSt={m:med,f:freqOf(med,S.a4)};show(lastSt)}
 else if(now-lastSeen>900){hist=[];lastSt=null;show(null)}
}

async function start(){const b=$('tuStart');
 if(stream){stop();return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('tuHint').textContent='This browser cannot use the microphone. Try Chrome, Safari or Firefox over a normal web link.';return}
 // #tuner-test: a built-in test tone (A string, 12 cents flat) instead of the microphone, to check the display
 if(location.hash==='#tuner-test'){const c=ctx(),o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=110*Math.pow(2,-12/1200);g.gain.value=.3;o.connect(g);
  an=c.createAnalyser();an.fftSize=4096;g.connect(an);o.start();stream={getTracks:()=>[{stop:()=>{try{o.stop()}catch(e){}}}]};src=g;buf=new Float32Array(an.fftSize);
  b.setAttribute('aria-checked','true');root.classList.add('on');hist=[];show(null);loop();return}
 b.disabled=true;$('tuHint').textContent='Waiting for the microphone…';
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){stream=null;b.disabled=false;
  $('tuHint').textContent=e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then turn on Live tuner again.':'No microphone was found.';return}
 const c=ctx();src=c.createMediaStreamSource(stream);an=c.createAnalyser();an.fftSize=4096;src.connect(an);buf=new Float32Array(an.fftSize);
 b.disabled=false;b.setAttribute('aria-checked','true');root.classList.add('on');hist=[];show(null);loop();
}
function stop(){cancelAnimationFrame(raf);raf=0;try{src&&src.disconnect()}catch(e){}
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;an=null;src=null;
 const b=$('tuStart');b.setAttribute('aria-checked','false');root.classList.remove('on','live','good','flat','sharp');lastSt=null;lastTarget=null;show(null)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)stop()});

sel('tuTun',TUNINGS.map(t=>[t.id,t.name+'  ('+t.m.map(m=>nm(m,t.flat)).join(' ')+')']),S.tun,v=>{S.tun=v;lock=-1;save();drawStrings()});
const a4in=$('tuA4');
function setA4(v){v=Math.round(Math.max(415,Math.min(466,+v||440))*10)/10;S.a4=v;a4in.value=v.toFixed(1);save();
 // the reading is in MIDI numbers against A4, so restart the short history when the reference moves
 hist=[];if(lastSt)show({m:midiOf(lastSt.f,S.a4),f:lastSt.f});else show(null)}
a4in.value=S.a4.toFixed(1);a4in.onchange=()=>setA4(a4in.value);
$('tuA4Dn').onclick=()=>setA4(S.a4-.5);$('tuA4Up').onclick=()=>setA4(S.a4+.5);
$('tuUnitC').onclick=()=>{S.unit='c';save();setUnit();lastSt?show(lastSt):show(null)};
$('tuUnitH').onclick=()=>{S.unit='hz';save();setUnit();lastSt?show(lastSt):show(null)};
// ticks every 10 cents along the line
(function(){const tk=root.querySelector('.tuticks2');for(let c=-50;c<=50;c+=10){const i=document.createElement('i');i.style.left=(50+c)+'%';if(c%50===0)i.className='maj';tk.appendChild(i)}})();
$('tuModeG').onclick=()=>{S.mode='gtr';save();setMode()};
$('tuModeC').onclick=()=>{S.mode='chrom';save();setMode()};
$('tuAuto').onclick=()=>{lock=-1;drawStrings()};
$('tuStart').onclick=start;
drawStrings();setMode();setUnit();show(null);
})();
