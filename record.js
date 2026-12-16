// Fret & Key: record yourself. Records the microphone with the browser's MediaRecorder, after an optional one-bar
// count-in from the site metronome, and lists the takes to play back or save. Nothing leaves the device.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('rc');if(!root)return;
const H=window.GTHome||null;
const KEY='fk-rec';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={cnt:S.cnt!==false,click:!!S.click,ph:'idle',stream:null,rec:null,chunks:[],t0:0,timer:0,meter:null,mctx:null,n:0,ourMetro:false,bar:0,takes:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({cnt:st.cnt,click:st.click}))}catch(e){}};
const fmt=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const stat=t=>{$('rcStat').textContent=t};
const can=!!(window.MediaRecorder&&(location.hash==='#record-test'||(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)));
function mime(){const L=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'];for(const m of L)try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return ''}
function ui(){const b=$('rcGo'),on=st.ph!=='idle';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Stop recording':'Start recording')}

// ---------- microphone and level ----------
async function mic(){if(st.stream&&st.stream.active)return st.stream;
 if(location.hash==='#record-test'){// test hook: a plucked tone instead of the microphone, so the page can be checked without one
  const C=window.AudioContext||window.webkitAudioContext;st.tctx=st.tctx||new C();const c=st.tctx,d=c.createMediaStreamDestination(),o=c.createOscillator(),g=c.createGain();
  o.frequency.value=196;g.gain.value=0;o.connect(g);g.connect(d);o.start();st.tpl=setInterval(()=>{const t=c.currentTime;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.5)},600);
  st.stream=d.stream}
 else st.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
 try{const C=window.AudioContext||window.webkitAudioContext;st.mctx=st.mctx||new C();if(st.mctx.state!=='running')st.mctx.resume();
  const src=st.mctx.createMediaStreamSource(st.stream),an=st.mctx.createAnalyser();an.fftSize=1024;src.connect(an);st.meter=an}catch(e){st.meter=null}
 return st.stream}
let raf=0;const buf=new Float32Array(1024);
function level(){raf=0;if(st.ph==='idle'||!st.meter){$('rcLvl').style.width='0';return}
 st.meter.getFloatTimeDomainData(buf);let p=0;for(let i=0;i<buf.length;i++){const v=Math.abs(buf[i]);if(v>p)p=v}
 $('rcLvl').style.width=Math.min(100,Math.round(Math.sqrt(p)*110))+'%';
 if(st.ph==='rec')$('rcTime').textContent=fmt((performance.now()-st.t0)/1000);
 raf=requestAnimationFrame(level)}

// ---------- recording ----------
async function go(){if(!can){stat('This browser cannot record. Try Chrome, Edge, Firefox or Safari 14.1 or later.');return}
 if(st.ph!=='idle'){stop();return}
 try{await mic()}catch(e){stat(e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in your browser settings, then try again.':'No microphone was found.');return}
 st.ph='wait';ui();if(!raf)raf=requestAnimationFrame(level);
 if(st.cnt&&H){st.ourMetro=!H.metroRunning();st.bar=0;stat('Count in: listen for one bar…');H.onTick(tick);H.start()}
 else{if(st.click&&H&&!H.metroRunning()){st.ourMetro=true;H.start()}begin()}}
function tick(t,i){if(i!==0||st.ph!=='wait')return;st.bar++;if(st.bar<2)return;
 H.offTick(tick);const ms=Math.max(0,(t-ctx().currentTime)*1000);
 setTimeout(()=>{if(st.ph!=='wait')return;if(!st.click&&st.ourMetro){H.stop();st.ourMetro=false}begin()},ms)}
function begin(){const m=mime();let r;try{r=m?new MediaRecorder(st.stream,{mimeType:m}):new MediaRecorder(st.stream)}catch(e){try{r=new MediaRecorder(st.stream)}catch(e2){stat('Recording could not start in this browser.');reset();return}}
 st.rec=r;st.chunks=[];r.ondataavailable=e=>{if(e.data&&e.data.size)st.chunks.push(e.data)};
 r.onstop=()=>{const type=r.mimeType||m||'audio/webm',blob=new Blob(st.chunks,{type});const secs=(performance.now()-st.t0)/1000;if(blob.size>0&&secs>.4)addTake(blob,type,secs);stat(secs>.4?'Saved as take '+st.n+'. Press play on it to listen.':'That was too short to keep.')};
 r.start(250);st.t0=performance.now();st.ph='rec';ui();stat('Recording. Press the button again to stop.');
 st.bpm=document.getElementById('mBpm')?+document.getElementById('mBpm').value:0}
function stop(){if(H)H.offTick(tick);const was=st.ph;
 if(was==='rec'&&st.rec&&st.rec.state!=='inactive')st.rec.stop();else stat('Stopped before recording started.');
 reset()}
function reset(){st.ph='idle';ui();if(st.ourMetro&&H){H.stop();st.ourMetro=false}
 if(st.stream){st.stream.getTracks().forEach(t=>t.stop());st.stream=null;st.meter=null}clearInterval(st.tpl);
 $('rcLvl').style.width='0'}

// ---------- takes ----------
function addTake(blob,type,secs){st.n++;const url=URL.createObjectURL(blob),ext=/mp4/.test(type)?'m4a':/ogg/.test(type)?'ogg':'webm';
 const tk={n:st.n,url,secs,ext,bpm:st.bpm,when:new Date()};st.takes.unshift(tk);draw()}
let cur=null;const au=new Audio();
au.addEventListener('ended',()=>{cur=null;draw()});
function play(tk){if(cur===tk&&!au.paused){au.pause();cur=null;draw();return}
 au.src=tk.url;au.currentTime=0;au.play().then(()=>{cur=tk;draw()}).catch(()=>stat('Tap play again to listen.'))}
function draw(){const ul=$('rcTakes');ul.innerHTML='';$('rcNone').style.display=st.takes.length?'none':'';
 st.takes.forEach(tk=>{const li=document.createElement('li');if(cur===tk)li.className='on';
  const nm=document.createElement('span');nm.className='nm';nm.innerHTML='Take '+tk.n+' · '+fmt(tk.secs)+'<small>'+tk.when.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+(tk.bpm?' · '+tk.bpm+' bpm on the metronome':'')+'</small>';li.appendChild(nm);
  const p=document.createElement('button');p.type='button';const on=cur===tk&&!au.paused;p.textContent=on?'❚❚ Pause':'▶ Play';p.setAttribute('aria-pressed',String(on));p.onclick=()=>play(tk);li.appendChild(p);
  const a=document.createElement('a');a.href=tk.url;a.download='Fret and Key take '+tk.n+'.'+tk.ext;a.textContent='Save';li.appendChild(a);
  const d=document.createElement('button');d.type='button';d.textContent='Delete';d.setAttribute('aria-label','Delete take '+tk.n);
  d.onclick=()=>{if(cur===tk){au.pause();cur=null}URL.revokeObjectURL(tk.url);st.takes=st.takes.filter(x=>x!==tk);draw()};li.appendChild(d);
  ul.appendChild(li)})}
function tg(id,k){const b=$(id),set=()=>b.setAttribute('aria-pressed',String(st[k]));set();b.onclick=()=>{st[k]=!st[k];set();save()}}
tg('rcCnt','cnt');tg('rcClick','click');
$('rcGo').onclick=go;
window.addEventListener('pagehide',()=>{if(st.ph!=='idle')stop()});
if(!can)stat('This browser cannot record. Try Chrome, Edge, Firefox or Safari 14.1 or later.');
draw();
})();
