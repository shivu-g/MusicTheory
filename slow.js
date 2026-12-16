// Fret & Key: slow down a song. Opens an audio file from the device (nothing is uploaded), plays it slower with the
// pitch kept (the browser's preservesPitch), draws the wave, and loops a marked part, optionally speeding up each time.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('sd');if(!root)return;
const KEY='fk-slow';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={r:typeof S.r==='number'&&S.r>=.3&&S.r<=1.25?S.r:1,gap:!!S.gap,up:!!S.up,A:null,B:null,loop:false,url:null,peaks:null,waiting:0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({r:st.r,gap:st.gap,up:st.up}))}catch(e){}};
const au=new Audio();au.preload='auto';
const keepPitch=()=>{au.preservesPitch=true;au.mozPreservesPitch=true;au.webkitPreservesPitch=true};
keepPitch();
const fmt=t=>{if(!isFinite(t)||t<0)t=0;const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(t<60&&st.fine?1:0).replace(/\.0$/,'')};
const fmt1=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
const stat=t=>{$('sdStat').textContent=t};

// ---------- opening a file ----------
function open(f){if(!f)return;
 if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|wav|ogg|oga|aac|flac|opus|webm)$/i.test(f.name)){stat('');$('sdDrop').textContent='That does not look like an audio file. Try an MP3, M4A or WAV.';return}
 halt();if(st.url)URL.revokeObjectURL(st.url);st.url=URL.createObjectURL(f);
 st.A=st.B=null;st.loop=false;st.peaks=null;
 au.src=st.url;keepPitch();au.playbackRate=st.r;au.load();
 $('sdName').textContent=f.name.replace(/\.[a-z0-9]+$/i,'');$('sdMain').classList.remove('sdhide');$('sdDrop').textContent='Or drop another file here';
 stat('Loading…');drawLoop();draw();
 f.arrayBuffer().then(buf=>new Promise((res,rej)=>{const c=ctx();try{const p=c.decodeAudioData(buf,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}}))
  .then(b=>{st.peaks=peaks(b);draw();if($('sdStat').textContent==='Loading…')stat('')})
  .catch(()=>{st.peaks=null;draw()})}
$('sdFile').addEventListener('change',e=>{open(e.target.files[0]);e.target.value=''});
const drop=$('sdDrop');
['dragenter','dragover'].forEach(ev=>root.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(ev=>root.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over')}));
root.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files[0];if(f)open(f)});
au.addEventListener('loadedmetadata',()=>{$('sdDur').textContent=fmt(au.duration);if($('sdStat').textContent==='Loading…')stat('');draw()});
au.addEventListener('error',()=>{if(au.src)stat('This browser cannot play that file. MP3 or M4A work almost everywhere.')});
au.addEventListener('ended',()=>{if(st.loop&&st.A!=null)return;halt();au.currentTime=0;draw()});

// ---------- the wave ----------
function peaks(b){const n=1200,ch=b.numberOfChannels,len=b.length,step=Math.max(1,Math.floor(len/n)),out=new Float32Array(n);
 const d0=b.getChannelData(0),d1=ch>1?b.getChannelData(1):null;let mx=0;
 for(let i=0;i<n;i++){let p=0;const s0=i*step,e=Math.min(len,s0+step);for(let j=s0;j<e;j+=4){const v=Math.abs(d0[j])+(d1?Math.abs(d1[j]):0);if(v>p)p=v}out[i]=p;if(p>mx)mx=p}
 if(mx>0)for(let i=0;i<n;i++)out[i]/=mx;return out}
const can=$('sdCan'),wave=$('sdWave');
function cssv(n,d){return getComputedStyle(document.body).getPropertyValue(n).trim()||d}
function draw(){const w=wave.clientWidth,h=wave.clientHeight;if(!w)return;const dpr=window.devicePixelRatio||1;
 if(can.width!==Math.round(w*dpr)||can.height!==Math.round(h*dpr)){can.width=Math.round(w*dpr);can.height=Math.round(h*dpr)}
 const g=can.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const D=au.duration,acc=cssv('--acc','#7a1f4b'),ink=cssv('--ink','#1c2622');
 if(isFinite(D)&&D>0&&st.A!=null){const x0=st.A/D*w,x1=(st.B!=null?st.B:au.currentTime)/D*w;g.fillStyle='#fff';g.globalAlpha=.7;g.fillRect(Math.min(x0,x1),0,Math.abs(x1-x0),h);g.globalAlpha=1;
  g.fillStyle=acc;g.fillRect(x0-1,0,2,h);if(st.B!=null)g.fillRect(x1-1,0,2,h)}
 const P=st.peaks,cx=h/2;g.fillStyle=ink;g.globalAlpha=.55;
 if(P){const bw=2,gap=1,cols=Math.floor(w/(bw+gap));for(let i=0;i<cols;i++){const a=Math.floor(i/cols*P.length),b2=Math.max(a+1,Math.floor((i+1)/cols*P.length));let p=0;for(let j=a;j<b2;j++)if(P[j]>p)p=P[j];const y=Math.max(1,p*(h*.42));g.fillRect(i*(bw+gap),cx-y,bw,y*2)}}
 else{g.fillRect(0,cx-.5,w,1)}
 g.globalAlpha=1;
 if(isFinite(D)&&D>0){const x=au.currentTime/D*w;g.fillStyle=acc;g.fillRect(x-1.5,0,3,h);
  $('sdNow').textContent=fmt(au.currentTime);wave.setAttribute('aria-valuenow',String(Math.round(au.currentTime/D*100)));wave.setAttribute('aria-valuetext',fmt(au.currentTime)+' of '+fmt(D))}}
window.addEventListener('resize',draw);
const timeAt=e=>{const r=wave.getBoundingClientRect(),D=au.duration;return isFinite(D)?Math.max(0,Math.min(D,(e.clientX-r.left)/r.width*D)):0};
let drag=null;
wave.addEventListener('pointerdown',e=>{if(!isFinite(au.duration))return;drag={x:e.clientX,t:timeAt(e),moved:false};wave.setPointerCapture(e.pointerId)});
wave.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)>8){drag.moved=true;const t=timeAt(e);st.A=Math.min(drag.t,t);st.B=Math.max(drag.t,t);draw()}});
wave.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;
 if(d.moved){if(st.B-st.A<.3){st.B=Math.min(au.duration,st.A+.3)}st.loop=true;au.currentTime=st.A;drawLoop();draw();stat('Loop marked. Press Play.')}
 else{au.currentTime=d.t;draw()}});
wave.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(e.key==='ArrowLeft'?-5:5)}});
function seek(d){if(!isFinite(au.duration))return;au.currentTime=Math.max(0,Math.min(au.duration-.05,au.currentTime+d));draw()}
$('sdBack').onclick=()=>seek(-5);$('sdFwd').onclick=()=>seek(5);

// ---------- playing and looping ----------
let raf=0;
function frame(){raf=0;if(au.paused&&!st.waiting){draw();return}
 if(st.loop&&st.A!=null&&st.B!=null&&!st.waiting&&au.currentTime>=st.B-.02)wrap();
 draw();raf=requestAnimationFrame(frame)}
function wrap(){
 if(st.up&&st.r<1){setRate(Math.min(1,Math.round((st.r+.05)*100)/100),true);stat(st.r>=1?'Back at full speed.':'Speed up: now '+Math.round(st.r*100)+'%')}
 if(st.gap){au.pause();au.currentTime=st.A;st.waiting=setTimeout(()=>{st.waiting=0;if($('sdGo').getAttribute('aria-pressed')==='true')au.play().catch(()=>{})},1500)}
 else au.currentTime=st.A}
au.addEventListener('timeupdate',()=>{if(document.hidden&&st.loop&&st.A!=null&&st.B!=null&&!st.waiting&&au.currentTime>=st.B-.1)wrap()});
function go(){if(!au.src)return;if($('sdGo').getAttribute('aria-pressed')==='true'){halt();return}
 if(st.loop&&st.A!=null&&st.B!=null&&(au.currentTime<st.A||au.currentTime>=st.B))au.currentTime=st.A;
 keepPitch();au.playbackRate=st.r;
 au.play().then(()=>{$('sdGo').textContent='❚❚ Pause';$('sdGo').setAttribute('aria-pressed','true');if(!raf)raf=requestAnimationFrame(frame)})
  .catch(()=>stat('Tap Play again to start.'))}
function halt(){clearTimeout(st.waiting);st.waiting=0;au.pause();$('sdGo').textContent='▶ Play';$('sdGo').setAttribute('aria-pressed','false')}
$('sdGo').onclick=go;

// ---------- speed ----------
const PRE=[.5,.6,.7,.8,.9,1];
function setRate(r,quiet){st.r=Math.max(.3,Math.min(1.25,Math.round(r*100)/100));au.playbackRate=st.r;keepPitch();save();drawSpeed();if(!quiet)stat('')}
function drawSpeed(){$('sdSpeed').textContent=Math.round(st.r*100)+'%';btns('sdPre',PRE.map(p=>Math.round(p*100)+'%'),PRE.indexOf(st.r),i=>setRate(PRE[i]))}
$('sdSlow').onclick=()=>setRate(st.r-.05);$('sdFast').onclick=()=>setRate(st.r+.05);

// ---------- loop marks ----------
function drawLoop(){const has=st.A!=null&&st.B!=null;
 $('sdLoop').textContent='Loop: '+(st.loop&&has?'on':'off');$('sdLoop').setAttribute('aria-pressed',String(st.loop&&has));$('sdLoop').disabled=!has;$('sdClear').disabled=st.A==null&&st.B==null;
 $('sdAB').innerHTML=st.A==null&&st.B==null?'<span class="muted">No loop marked yet.</span>':'<span>Loop from <b>'+(st.A!=null?fmt1(st.A):'?')+'</b> to <b>'+(st.B!=null?fmt1(st.B):'?')+'</b>'+(has?' ('+(st.B-st.A).toFixed(1)+' s)':'')+'</span>';
 const nz=$('sdNudge');nz.innerHTML='';if(!has)return;
 [['A',-.1,'Start a little earlier','Start −0.1 s'],['A',.1,'Start a little later','Start +0.1 s'],['B',-.1,'End a little earlier','End −0.1 s'],['B',.1,'End a little later','End +0.1 s']].forEach(([k,d,al,lab])=>{
  const b=document.createElement('button');b.type='button';b.textContent=lab;b.setAttribute('aria-label',al);
  b.onclick=()=>{const D=au.duration||0;st[k]=Math.max(0,Math.min(D,Math.round((st[k]+d)*10)/10));if(st.B-st.A<.2){if(k==='A')st.A=st.B-.2;else st.B=st.A+.2}if(k==='A'){au.currentTime=st.A}else{au.currentTime=Math.max(st.A,st.B-1.5)}drawLoop();draw()};nz.appendChild(b)})}
$('sdA').onclick=()=>{if(!au.src)return;st.A=au.currentTime;if(st.B!=null&&st.B<=st.A+.2)st.B=null;st.loop=false;drawLoop();draw();stat(st.B==null?'Now press End of loop where the part ends.':'')};
$('sdB').onclick=()=>{if(!au.src)return;const t=au.currentTime;if(st.A==null||t<=st.A+.2){stat('Mark the start first, then let it play past the part and press End of loop.');return}
 st.B=t;st.loop=true;au.currentTime=st.A;drawLoop();draw();stat('Looping that part.')};
$('sdLoop').onclick=()=>{st.loop=!st.loop;drawLoop();draw()};
$('sdClear').onclick=()=>{st.A=st.B=null;st.loop=false;drawLoop();draw();stat('')};
function tg(id,k,on,off){const b=$(id);const set=()=>{b.setAttribute('aria-pressed',String(st[k]))};set();b.onclick=()=>{st[k]=!st[k];set();save();stat(st[k]?on:off)}}
tg('sdGap','gap','A 1.5 second pause before each repeat gives you time to get ready.','');
tg('sdUp','up','Each time round it gets 5% faster, up to full speed.','');
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
// ---------- a short example, made from the site's own recorded guitar notes, for trying the page without a file ----------
const DEMO={bpm:96,bass:[[0,45,2],[2,45,2],[4,50,2],[6,50,2],[8,52,2],[10,52,2],[12,45,4]],
 mel:[[0,64,.5],[.5,67,.5],[1,69,1],[2,72,.5],[2.5,69,.5],[3,67,1],[4,69,.5],[4.5,72,.5],[5,74,1.5],[6.5,72,.5],[7,69,1],
  [8,67,.5],[8.5,69,.5],[9,76,1],[10,74,.5],[10.5,72,.5],[11,69,1],[12,67,.5],[12.5,64,.5],[13,69,3]]};
function wav(buf){const d=buf.getChannelData(0),n=d.length,v=new DataView(new ArrayBuffer(44+n*2)),sr=buf.sampleRate;
 const w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([v],{type:'audio/wav'})}
async function demo(){const b=$('sdDemo');b.disabled=true;stat('Making the example…');
 try{const beat=60/DEMO.bpm,all=DEMO.bass.concat(DEMO.mel),keys=[...new Set(all.map(x=>smpKey('steel',x[1])))],base=smpBase(),c=ctx(),bufs={};
  await Promise.all(keys.map(k=>fetch(base+'sounds/steel/'+k+'.mp3?v='+SMP.ver).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>decodeBuf(c,a)).then(x=>{bufs[k]=x})));
  const sr=22050,len=16*beat+1.6,oc=new OfflineAudioContext(1,Math.ceil(sr*len),sr);
  all.forEach(([bt,m,du],i)=>{const k=smpKey('steel',m),B=bufs[k],src=oc.createBufferSource(),g=oc.createGain(),t=bt*beat+.05,end=t+du*beat;
   src.buffer=B;src.playbackRate.value=Math.pow(2,(m-k)/12);const lv=i<DEMO.bass.length?.42:.55;
   g.gain.setValueAtTime(lv,t);g.gain.setValueAtTime(lv,end);g.gain.setTargetAtTime(.0001,end,.08);
   src.connect(g);g.connect(oc.destination);src.start(t,leadIn(B));src.stop(Math.min(len,end+.6))});
  const out=await oc.startRendering();const f=new File([wav(out)],'Example lick in A minor.wav',{type:'audio/wav'});open(f)}
 catch(e){stat('The example could not be made here. Open a song from your device instead.')}
 b.disabled=false}
$('sdDemo').onclick=demo;
drawSpeed();drawLoop();
})();
