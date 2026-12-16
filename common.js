
const col=f=>`var(--${f})`;
// text colour for a label on a coloured dot: dark on the gold 3rds/6ths (white there is too faint), white elsewhere
const INK=f=>f==='major'?'var(--ink)':f==='root'?'var(--root-ink)':'#fff';
const L='CDEFGAB', NAT=[0,2,4,5,7,9,11];
const RMAJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'], RMIN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const ACC={'-2':'♭♭','-1':'♭','0':'','1':'♯','2':'♯♯'};
const FAM=['root','minor','major','minor','major','perfect','tritone','perfect','minor','major','minor','major'];
function pcOf(n){let p=NAT[L.indexOf(n[0])];for(const c of n.slice(1))p+=c==='♯'?1:-1;return (p%12+12)%12}
function spell(root,lo,semi){const li=(L.indexOf(root[0])+lo)%7;const t=(pcOf(root)+semi)%12;let d=((t-NAT[li])%12+12)%12;if(d>6)d-=12;return L[li]+(ACC[d]??'')}
const OPENM=[64,59,55,50,45,40],LOWM=[40,45,50,55,59,64];
const PB=(spec,label)=>`<button type="button" class="pbtn" data-play="${spec}" aria-label="${label||'Play'}">▶</button>`;
const BOTH=ns=>`mc:${ns.join(',')}|${ns.join(',')}`;
const CQ={m:[[0,3,7],'m'],M:[[0,4,7],''],'°':[[0,3,6],'°'],'7':[[0,4,7,10],'7'],m7:[[0,3,7,10],'m7'],'ø':[[0,3,6,10],'m7♭5'],maj7:[[0,4,7,11],'maj7'],'°7':[[0,3,6,9],'°7']};
function chordOf(key,lo,semi,q){const root=spell(key,lo,semi),[iv,suf]=CQ[q],b=48+(pcOf(key)+semi)%12;return{name:root+suf,notes:iv.map((x,i)=>spell(root,i*2,x)).join(' '),midi:iv.map(x=>b+x)}}
function dot(x,y,txt,fam,r=13,midi){return `<g${midi!=null?` class="snd" data-play="m:${midi}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="${col(fam)}"${fam==='root'?' stroke="#2a2925" stroke-width="2"':''}/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${txt.length>2?9:11.5}" font-weight="700" fill="${INK(fam)}">${txt}</text></g>`}
function drawFret(id,rp,map,label){const x0=60,fw=66,y0=28,sh=32;
 let s=`<svg viewBox="0 0 880 230" role="img" aria-label="${label} on the guitar fretboard"><rect x="${x0}" y="${y0-12}" width="${fw*12}" height="${sh*5+24}" rx="4" fill="var(--wood)"/>`;
 [3,5,7,9].forEach(f=>s+=`<circle cx="${x0+(f-.5)*fw}" cy="${y0+sh*2.5}" r="6" fill="var(--line)"/>`);
 s+=`<circle cx="${x0+11.5*fw}" cy="${y0+sh*1.5}" r="6" fill="var(--line)"/><circle cx="${x0+11.5*fw}" cy="${y0+sh*3.5}" r="6" fill="var(--line)"/>`;
 for(let f=0;f<=12;f++){s+=`<line x1="${x0+f*fw}" y1="${y0-12}" x2="${x0+f*fw}" y2="${y0+sh*5+12}" stroke="${f?'var(--string)':'var(--ink)'}" stroke-width="${f?1.5:5}"/>`;
  if(f)s+=`<text x="${x0+(f-.5)*fw}" y="222" text-anchor="middle" font-size="12" font-weight="600" fill="var(--muted)">${f}</text>`}
 OPENM.forEach((o,i)=>s+=`<line x1="${x0}" y1="${y0+i*sh}" x2="${x0+12*fw}" y2="${y0+i*sh}" stroke="var(--string)" stroke-width="${1+i*.45}"/>`);
 OPENM.forEach((o,i)=>{for(let f=0;f<=12;f++){const m=map[((o+f-rp)%12+12)%12];if(m)s+=dot(f?x0+(f-.5)*fw:x0-28,y0+i*sh,m[0],m[1],13,o+f)}});
 document.getElementById(id).innerHTML=s+'</svg>'}
function drawPiano(id,rp,map,label){const ww=36,h=120,base=48;
 let s=`<svg viewBox="0 0 ${ww*14+2} ${h+6}" role="img" aria-label="${label} on the piano">`,tops='';
 for(let o=0;o<2;o++){NAT.forEach((p,k)=>{const x=1+(o*7+k)*ww,mi=base+o*12+p;s+=`<rect class="snd" data-play="m:${mi}" x="${x}" y="1" width="${ww}" height="${h}" rx="4" fill="var(--key-white)" stroke="var(--string)"/>`;
   const m=map[((p-rp)%12+12)%12];if(m)tops+=dot(x+ww/2,h-18,m[0],m[1],12,mi)});
  [[0,1],[1,3],[3,6],[4,8],[5,10]].forEach(([k,p])=>{const x=1+(o*7+k+1)*ww-11,mi=base+o*12+p;tops+=`<rect class="snd" data-play="m:${mi}" x="${x}" y="1" width="22" height="${h*.62}" rx="3" fill="var(--key-black)"/>`;
   const m=map[((p-rp)%12+12)%12];if(m)tops+=dot(x+11,h*.62-16,m[0],m[1],10.5,mi)})}
 document.getElementById(id).innerHTML=s+tops+'</svg>'}
function btns(id,items,cur,on){const el=document.getElementById(id);el.innerHTML='';items.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',String(cur===i));b.onclick=()=>on(i);el.appendChild(b)})}

const MAJ=[0,2,4,5,7,9,11];
// ---------- sound ----------
let ac;
const AUD={nodes:new Set(),timer:null,btn:null};
// a soft room around the recorded notes (not the metronome click): Dry, Room or Hall, saved in fk-room
const ROOMS=[['dry','Dry',0],['room','Room',.16],['hall','Hall',.3]];
let ROOM=(()=>{try{const v=localStorage.getItem('fk-room');return ROOMS.some(x=>x[0]===v)?v:'room'}catch(e){return 'room'}})();
function makeRoom(c){try{AUD.inst=c.createGain();AUD.inst.connect(AUD.bus);
 const sr=c.sampleRate,len=Math.floor(sr*1.9),pre=Math.floor(sr*.012),buf=c.createBuffer(2,len,sr);
 for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let lp=0;for(let i=pre;i<len;i++){const x=(i-pre)/sr,n=(Math.random()*2-1)*Math.exp(-x*3.4);lp+=(n-lp)*(.35-.25*Math.min(1,x/1.5));d[i]=lp}}
 const cv=c.createConvolver();cv.buffer=buf;AUD.wet=c.createGain();AUD.inst.connect(cv);cv.connect(AUD.wet);AUD.wet.connect(AUD.bus);setRoom(ROOM)}catch(e){AUD.inst=null}}
function setRoom(v){const r=ROOMS.find(x=>x[0]===v);if(!r)return;ROOM=v;try{localStorage.setItem('fk-room',v)}catch(e){}if(AUD.wet)AUD.wet.gain.value=r[2]*2.2}
function ctx(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;try{ac=new C({latencyHint:'interactive'})}catch(e){ac=new C()}AUD.bus=ac.createDynamicsCompressor();AUD.bus.threshold.value=-10;AUD.bus.ratio.value=4;AUD.bus.connect(ac.destination);makeRoom(ac)}
 if(ac.state!=='running'&&ac.state!=='closed'){try{const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}}return ac}
// ---------- audio unlock ----------
// Phones only let a page make sound after a tap, and an iPhone on silent mutes Web Audio unless the page is in "playback" mode.
// unlockAudio() runs inside every tap: it resumes the context, plays one silent sample, asks for playback mode, and starts a
// silent <audio> element, which moves iOS into the media audio category so the clicks are heard even with the silent switch on.
let SILENT_URL='';
function silentUrl(){if(SILENT_URL)return SILENT_URL;const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
 SILENT_URL=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));return SILENT_URL}
function unlockAudio(keep){try{const c=ctx();
  if(!AUD.unlocked){const buf=c.createBuffer(1,1,22050),src=c.createBufferSource();src.buffer=buf;src.connect(c.destination);src.start(0);AUD.unlocked=true}
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}
  if(!AUD.el){const a=document.createElement('audio');a.src=silentUrl();a.setAttribute('playsinline','');a.setAttribute('x-webkit-airplay','deny');a.preload='auto';a.volume=0.01;AUD.el=a}
  AUD.el.loop=!!keep;if(keep||AUD.el.paused){const p=AUD.el.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
function releaseAudio(){if(AUD.el){AUD.el.loop=false}}
['pointerdown','touchend','keydown','click'].forEach(ev=>document.addEventListener(ev,()=>unlockAudio(false),{capture:true,passive:true}));
function synthTone(m,when,dur,t0){try{ctx();
  const t=(t0!=null?t0:ac.currentTime+.03)+when,f=440*Math.pow(2,(m-69)/12),o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain(),lp=ac.createBiquadFilter();
  o.type='triangle';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f;g2.gain.value=.22;lp.type='lowpass';
  lp.frequency.setValueAtTime(3400,t);lp.frequency.exponentialRampToValueAtTime(650,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.2,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(AUD.bus||ac.destination);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);
  const n={o,o2,g};AUD.nodes.add(n);o.onended=()=>AUD.nodes.delete(n)}catch(e){}}
// ---------- recorded instrument sounds ----------
// Real recorded notes (MusyngKite soundfont, CC BY-SA 3.0, see sounds/CREDITS.md), one file every 3 half steps,
// pitched to the note in between. Each sound loads the first time it is needed; until a note's file is ready the
// simple synth tone plays instead, so nothing is ever silent.
const SMP={ver:1,list:{steel:[36,93],nylon:[36,93],clean:[36,93],drive:[36,87],mute:[36,75],piano:[24,105]},
 lvl:{steel:.5,nylon:.5,clean:.42,drive:.3,mute:.5,piano:.46},buf:{},off:{},load:{},ok:{},bad:{}};
const VOICES=[['steel','Steel-string guitar'],['nylon','Nylon-string guitar'],['clean','Electric guitar'],['piano','Piano'],['synth','Simple tone']];
let VOICE=(()=>{try{const v=localStorage.getItem('fk-voice');return VOICES.some(x=>x[0]===v)?v:'steel'}catch(e){return 'steel'}})();
function setVoice(v){if(!VOICES.some(x=>x[0]===v))return;VOICE=v;try{localStorage.setItem('fk-voice',v)}catch(e){}loadVoice(v);voiceNote();
 document.querySelectorAll('[data-voice-pick]').forEach(sel=>{sel.value=v})}
// a tool that suits another guitar (an electric for licks and blues) asks for it; it is used unless the player picked a sound themselves
function voiceFor(pref){return pref&&VOICE==='steel'&&SMP.list[pref]?pref:VOICE}
function smpKey(inst,m){const r=SMP.list[inst],k=r[0]+Math.round((m-r[0])/3)*3;return Math.max(r[0],Math.min(r[1],k))}
function smpBase(){const sc=document.querySelector('script[src*="common.js"]');return sc?sc.getAttribute('src').replace(/common\.js.*$/,''):''}
function decodeBuf(c,a){return new Promise((ok,no)=>{try{const p=c.decodeAudioData(a,ok,no);if(p&&p.then)p.then(ok,no)}catch(e){no(e)}})}
function leadIn(b){const d=b.getChannelData(0),n=Math.min(d.length,4000);for(let i=0;i<n;i++)if(Math.abs(d[i])>.004)return Math.max(0,i-8)/b.sampleRate;return 0}
function loadVoice(inst){if(!SMP.list[inst])return Promise.resolve();if(SMP.load[inst])return SMP.load[inst];
 let c;try{c=ctx()}catch(e){return Promise.resolve()}
 const r=SMP.list[inst],base=smpBase(),ms=[];for(let m=r[0];m<=r[1];m+=3)ms.push(m);
 // middle of the guitar first, so the notes people play most are ready soonest
 ms.sort((x,y)=>Math.abs(x-57)-Math.abs(y-57));
 return SMP.load[inst]=Promise.all(ms.map(m=>fetch(base+'sounds/'+inst+'/'+m+'.mp3?v='+SMP.ver).then(res=>{if(!res.ok)throw new Error(res.status);return res.arrayBuffer()})
  .then(a=>decodeBuf(c,a)).then(b=>{SMP.buf[inst+m]=b;SMP.off[inst+m]=leadIn(b);SMP.ok[inst]=(SMP.ok[inst]||0)+1;voiceNote()}).catch(()=>{SMP.bad[inst]=(SMP.bad[inst]||0)+1;voiceNote()})))}
function voiceNote(){const el=document.getElementById('mVoiceNote');if(!el)return;if(VOICE==='synth'){el.textContent='';return}
 const r=SMP.list[VOICE],all=Math.floor((r[1]-r[0])/3)+1,ok=SMP.ok[VOICE]||0,bad=SMP.bad[VOICE]||0;
 el.textContent=ok>=all?'Ready':ok+bad>=all?(ok?'Partly loaded':'Could not load, using simple tone'):'Loading '+ok+' of '+all}
// plays one recorded note; returns {src,g,rate} so a tool can bend or slide it, or null when the file is not ready yet
function sampleNote(inst,m,t,dur,o){o=o||{};if(!SMP.list[inst]){return null}
 const k=smpKey(inst,m),b=SMP.buf[inst+k];if(!b){loadVoice(inst);return null}
 try{const c=ctx(),src=c.createBufferSource(),g=c.createGain(),rate=Math.pow(2,(m-k)/12),lv=(SMP.lvl[inst]||.45)*(o.vel==null?1:o.vel);
  src.buffer=b;src.playbackRate.setValueAtTime(rate,t);
  g.gain.setValueAtTime(lv,t);const end=t+Math.max(.04,dur);g.gain.setValueAtTime(lv,end);g.gain.setTargetAtTime(.0001,end,o.rel||.07);
  src.connect(g);g.connect(o.dest||AUD.inst||AUD.bus||c.destination);src.start(t,SMP.off[inst+k]||0);src.stop(Math.min(end+.6,t+b.duration/rate+.05));
  const n={o:src,g};AUD.nodes.add(n);src.onended=()=>AUD.nodes.delete(n);return {src,g,rate}}catch(e){return null}}
// a guitar note with the moves players use: slide in from another note, bend, vibrato, palm-muted dead note.
// Returns false when the recorded file is not ready, so the caller can play its own synth version.
function gtrNote(inst,n,t,dur,o){o=o||{};if(inst==='synth')return false;
 const r=sampleNote(n.mute?'mute':inst,n.m,t,n.mute?Math.min(dur,.1):dur,{vel:o.vel,dest:o.dest});if(!r)return false;
 try{const pr=r.src.playbackRate,base=r.rate;
  if(n.from!=null){pr.setValueAtTime(base*Math.pow(2,(n.from-n.m)/12),t);pr.exponentialRampToValueAtTime(base,t+(o.slide||.07))}
  if(n.bend){pr.setValueAtTime(base,t+.05);pr.linearRampToValueAtTime(base*Math.pow(2,n.bend/12),t+Math.min(.3,dur*.6))}
  if(n.vib&&r.src.detune){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+Math.min(.25,dur*.3));
   lg.gain.linearRampToValueAtTime(32,t+Math.min(.6,dur*.6));l.connect(lg);lg.connect(r.src.detune);l.start(t);l.stop(t+dur+.6)}}catch(e){}
 return true}
function tone(m,when,dur,t0,inst,vel){try{ctx();const t=(t0!=null?t0:ac.currentTime+.03)+when,v=inst||VOICE;
  if(v!=='synth'){const r=sampleNote(v,m,t,dur,{vel});if(r)return r;
   // the recorded note is still on its way: wait a moment for it rather than playing the plain tone
   if(SMP.list[v]&&!soundsIn(v)){whenNote(v,m,700).then(()=>{const at=Math.max(t,ac.currentTime+.005);if(!sampleNote(v,m,at,dur,{vel}))synthTone(m,0,dur,at)});return}}
  synthTone(m,when,dur,t0)}catch(e){}}
// true once every recorded note of a sound has loaded (or failed), so nothing is left to wait for
function soundsIn(inst){inst=inst||VOICE;if(inst==='synth'||!SMP.list[inst])return true;const r=SMP.list[inst],all=Math.floor((r[1]-r[0])/3)+1;return (SMP.ok[inst]||0)+(SMP.bad[inst]||0)>=all}
// resolves when the recorded note nearest m is ready, or after ms
function whenNote(inst,m,ms){loadVoice(inst);const k=smpKey(inst,m),t0=performance.now();
 return new Promise(res=>{(function chk(){if(SMP.buf[inst+k]||soundsIn(inst)||performance.now()-t0>ms)return res();setTimeout(chk,30)})()})}
// players that start a whole riff or backing call this first, so the opening notes use the recorded sound.
// It shows a short loading word on the button, waits up to 2.5 s, then runs then().
function waitSounds(insts,then,btn){insts=[].concat(insts).filter(i=>i&&i!=='synth'&&SMP.list[i]);if(insts.every(soundsIn)){then();return}
 if(waitSounds.busy)return;waitSounds.busy=1;try{unlockAudio(true)}catch(e){}const lab=btn&&btn.textContent;if(btn)btn.textContent='Loading the sound…';
 Promise.race([Promise.all(insts.map(loadVoice)),new Promise(r=>setTimeout(r,2500))]).then(()=>{waitSounds.busy=0;if(btn&&btn.textContent==='Loading the sound…')btn.textContent=lab;then()})}
// start fetching the chosen sound soon after the page settles, and at the latest on the first tap
(function(){const go=()=>{if(VOICE!=='synth')loadVoice(VOICE)};
 if(document.readyState==='complete')setTimeout(go,1200);else window.addEventListener('load',()=>setTimeout(go,1200));
 document.addEventListener('pointerdown',go,{once:true,capture:true,passive:true})})();
function play(spec,t0){const [mode,list]=spec.split(':'),groups=list.split('|').map(g=>g.split(',').map(Number));let t=0;
 groups.forEach((ns,gi)=>{const m=mode.length>1?mode[gi%mode.length]:mode;
  if(m==='m'){ns.forEach(n=>{tone(n,t,1.1,t0);t+=.42})}else{const k=ns.length;ns.forEach((n,i)=>tone(n,t+i*(.022+Math.random()*.006),1.9,t0,null,(1-.18*i/k)*(.92+Math.random()*.08)));t+=1.2}
  t+=.15})}
// ---------- backing-track looper ----------
// a progression spec has several groups and starts with c, e.g. "cccc:48,52,55|..."
const isProg=s=>!!s&&s.includes('|')&&s.charAt(0)==='c';
const specDur=s=>s.split(':')[1].split('|').length*1.35;
function stopSound(){if(!ac)return;AUD.nodes.forEach(n=>{try{n.g.gain.cancelScheduledValues(ac.currentTime);n.g.gain.setTargetAtTime(.0001,ac.currentTime,.015);n.o.stop(ac.currentTime+.1);n.o2&&n.o2.stop(ac.currentTime+.1)}catch(e){}});AUD.nodes.clear()}
function stopLoop(){const was=!!AUD.btn;clearTimeout(AUD.timer);AUD.timer=null;if(AUD.btn){AUD.btn.setAttribute('aria-pressed','false');AUD.btn.textContent='↻ Loop'}AUD.btn=null;if(was)stopSound()}
function toggleLoop(btn,spec){const same=AUD.btn===btn;stopLoop();if(same)return;
 const src=()=>(btn._play&&btn._play.dataset.play)||spec;
 if(!isProg(src()))return;
 AUD.btn=btn;btn.setAttribute('aria-pressed','true');btn.textContent='■ Stop loop';
 ctx();let next=ac.currentTime+.05;
 const cycle=()=>{const s=src();if(AUD.btn!==btn)return;if(!isProg(s)){stopLoop();return}
  play(s,next);next+=specDur(s);
  AUD.timer=setTimeout(cycle,Math.max(50,(next-ac.currentTime-.3)*1000))};
 cycle()}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 const lb=t.closest('.loop-btn');if(lb){toggleLoop(lb,lb._play&&lb._play.dataset.play);return}
 const p=t.closest('[data-play]');if(p){stopLoop();play(p.dataset.play)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop()});
const LOOPABLE=['pPlay','diaPlay','mkPlay','sfPlay','mvPlay','vlPlay','slPlay','pdPlay'];
document.addEventListener('DOMContentLoaded',()=>{
 LOOPABLE.forEach(id=>{const b=document.getElementById(id);if(!b||b.nextElementSibling&&b.nextElementSibling.classList.contains('loop-btn'))return;
  const l=document.createElement('button');l.type='button';l.className='pbtn loop-btn';l.setAttribute('aria-pressed','false');l.setAttribute('aria-label','Loop this progression');l.textContent='↻ Loop';l._play=b;b.after(l)});
 // ---------- checkpoint tracker ----------
 const page=document.body.dataset.page,KEY='gtm_progress_v2';
 if(!page)return;
 let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){st={}}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
 document.querySelectorAll('section').forEach(sec=>{if(!sec.querySelector('.badge.check'))return;
  const ul=sec.querySelector('ul');if(!ul)return;const head=ul.previousElementSibling&&ul.previousElementSibling.tagName==='H3'?ul.previousElementSibling:sec.querySelector('.card h3');
  const lis=[...ul.children].filter(x=>x.tagName==='LI');
  const pill=document.createElement('span');pill.className='chk-pill';pill.setAttribute('role','status');
  const core=lis.filter(l=>!l.classList.contains('opt')),upd=()=>{const n=core.filter(l=>l.querySelector('input').checked).length;pill.textContent=n+' / '+core.length+' completed';pill.classList.toggle('all',n===core.length)};
  lis.forEach((li,idx)=>{const id=page+'-'+idx,lab=document.createElement('label'),cb=document.createElement('input'),sp=document.createElement('span');
   cb.type='checkbox';cb.dataset.chk=id;cb.checked=!!st[id];sp.innerHTML=li.innerHTML;lab.className='chk-item';lab.append(cb,sp);li.innerHTML='';li.append(lab);li.classList.add('chk-li');
   cb.addEventListener('change',()=>{if(cb.checked)st[id]=true;else delete st[id];save();upd()})});
  if(head){head.classList.add('chk-head');head.append(pill)}
  upd()})});
// ---------- sound picker in the metronome's ••• panel, on every page ----------
(function(){const add=()=>{const ex=document.getElementById('mExtra');if(!ex||ex.querySelector('[data-voice-pick]'))return;
 const l=document.createElement('label');l.className='mlab mvoice';l.textContent='Sound ';
 const s=document.createElement('select');s.setAttribute('data-voice-pick','');s.setAttribute('aria-label','Sound for the notes and chords');
 VOICES.forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;if(v===VOICE)o.selected=true;s.appendChild(o)});
 s.onchange=()=>{setVoice(s.value);try{unlockAudio(false);stopSound();tone(52,0,1.2);tone(56,.04,1.2);tone(59,.08,1.2);tone(64,.12,1.4)}catch(e){}};
 l.appendChild(s);const nt=document.createElement('small');nt.id='mVoiceNote';nt.className='mvnote';nt.setAttribute('aria-live','polite');l.appendChild(nt);ex.appendChild(l);voiceNote();
 const rl=document.createElement('label');rl.className='mlab mvoice';rl.textContent='Room ';const rs=document.createElement('select');rs.setAttribute('aria-label','How much room sound around the notes');
 ROOMS.forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;if(v===ROOM)o.selected=true;rs.appendChild(o)});
 rs.onchange=()=>{setRoom(rs.value);try{unlockAudio(false);stopSound();tone(52,0,1.2);tone(56,.04,1.2);tone(59,.08,1.2);tone(64,.12,1.4)}catch(e){}};rl.appendChild(rs);ex.appendChild(rl)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add()})();
