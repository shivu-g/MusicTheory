// Fret & Key licks: short phrases in blues, rock and country style, shown as tab in any key, played in time with the
// metronome (bends, slides, hammer-ons and vibrato included), with each note lit on the neck as it sounds.
(function(){
'use strict';
const root=$('lk');if(!root||!window.GTHome)return;
const H=window.GTHome;
// A note: [step, string (0 = low E), fret in A, flags]. Flags: h = hammer-on or pull-off from the note before it on that
// string, s = slide from it, b1/b2 = bend up 1 or 2 frets, ~ = vibrato. Notes on the same step sound together.
// res = steps per beat (4 = sixteenths, 3 = triplets). ch = the chord it fits over, in A.
const LICKS=[
 {n:'First bend',k:'Blues',sc:'mi',res:4,ch:'A7',a:'Bend the G string up two frets, then come down the box and land on the root with some vibrato. The bend should reach the same pitch as fret 9.',
  ns:[[0,3,7,'b2'],[4,4,5],[6,3,7],[8,3,5],[10,2,7,'~']]},
 {n:'Blue note',k:'Blues',sc:'mi',res:4,ch:'A7',a:'Hammer on up to the blue note (the ♭5) and pull straight back off it. One pick stroke sounds three notes.',
  ns:[[0,3,5],[2,3,7,'h'],[4,3,8,'h'],[6,3,7,'h'],[8,3,5,'h'],[10,2,7,'~']]},
 {n:'Double stops',k:'Blues',sc:'mi',res:4,ch:'A7',a:'Two strings at once, fretted with one finger flat across both (or left open in E). Hit them hard, then move the same shape down to fret 5.',
  ns:[[0,4,8],[0,5,8],[4,4,8],[4,5,8],[8,4,5],[8,5,5],[12,4,5],[12,5,5,'~']]},
 {n:'Rolling triplets',k:'Rock',sc:'mi',res:3,ch:'Am',a:'Three notes over and over in triplets, then a bend to finish. Keep the picking even: down up down, down up down.',
  ns:[[0,5,5],[1,4,8],[2,4,5],[3,5,5],[4,4,8],[5,4,5],[6,5,5],[7,4,8],[8,4,5],[9,3,7,'b2'],[12,3,7,'~']]},
 {n:'Fast run down',k:'Rock',sc:'mi',res:4,ch:'Am',a:'Two notes on each string, sixteenth notes, from the top of the box to the low root. Start slowly: it only sounds fast once every note is even.',
  ns:[[0,5,8],[1,5,5],[2,4,8],[3,4,5],[4,3,7],[5,3,5],[6,2,7],[7,2,5],[8,1,7],[10,1,5],[12,0,5,'~']]},
 {n:'Slide in',k:'Rock',sc:'mi',res:4,ch:'Am',a:'Slide up into the box on the G string, climb to the top string and bend the C up to D.',
  ns:[[0,3,4],[2,3,7,'s'],[4,4,5],[6,5,5],[8,5,8,'b2'],[12,5,5,'~']]},
 {n:'Major and sweet',k:'Country',sc:'ma',res:4,ch:'A',a:'Major pentatonic: brighter and happier than the minor licks. A hammer-on starts it, and it lands on the root.',
  ns:[[0,3,4],[2,3,6,'h'],[4,4,5],[6,4,7],[8,5,5],[10,4,7],[12,5,5,'~']]},
 {n:'Bend to the 3rd',k:'Country',sc:'ma',res:4,ch:'A',a:'Bend B up to C♯, the major 3rd, which makes it sound major straight away, then walk down to the root.',
  ns:[[0,3,4,'b2'],[4,4,5],[6,3,6],[8,3,4],[10,2,7,'~']]},
 {n:'Turnaround',k:'Endings',sc:'mi',res:3,ch:'A7 to E7',a:'The A on top stays while the line under it walks down a fret at a time: G, F♯, F, E. Then a low E leads back to the start of a blues.',
  ns:[[0,4,8],[0,5,5],[3,4,7],[3,5,5],[6,4,6],[6,5,5],[9,4,5],[9,5,5],[12,1,7,'~']]},
 {n:'Final ending',k:'Endings',sc:'mi',res:4,ch:'A',a:'Walk down to the low root and finish on a power chord with vibrato. Use it to end a song or a solo.',
  ns:[[0,2,7],[2,2,5],[4,1,7],[6,1,6],[8,1,5],[12,0,5,'~'],[12,1,7]]}
];
const KEY='fk-licks';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={l:ok(qi('l'),LICKS.length)?qi('l'):ok(S.l,LICKS.length)?S.l:0,r:ok(qi('r'),12)?qi('r'):ok(S.r,12)?S.r:9,
 loop:S.loop!==false,cnt:S.cnt!==false,back:S.back!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- the lick in the chosen key ----------
function build(){const L=LICKS[st.l];let o=mod12(st.r-9);const fs=L.ns.map(x=>x[2]);
 if(Math.min(...fs)+o-12>=0)o-=12; // the lowest place it fits, so E sits in open position
 if(Math.max(...fs)+o>15)o-=12;
 const ns=L.ns.map(([c,s,f,fl=''])=>{const b=/b(\d)/.exec(fl);return {c,s,f:f+o,m:LOWM[s]+f+o,leg:fl.includes('h'),sl:fl.includes('s'),bend:b?+b[1]:0,vib:fl.includes('~')}});
 const bar=L.res*4,len=Math.ceil((Math.max(...ns.map(n=>n.c))+1)/bar)*bar;
 // each note lasts until the next note on its string, or the end of the lick; legato and slides start from the note before
 ns.forEach(n=>{const nx=ns.filter(x=>x.s===n.s&&x.c>n.c).sort((a,b)=>a.c-b.c)[0];n.d=(nx?nx.c:len)-n.c;
  if(n.leg||n.sl){const pv=ns.filter(x=>x.s===n.s&&x.c<n.c).sort((a,b)=>b.c-a.c)[0];if(pv){n.from=pv.m+pv.bend;n.down=n.m<n.from}}});
 return {L,ns,bar,len,o,res:L.res}}
let B=build();
const keyName=()=>(B.L.sc==='mi'?RMIN:RMAJ)[st.r];
const chordIn=ch=>ch.replace(/\bA|\bE/g,x=>(B.L.sc==='mi'?RMIN:RMAJ)[mod12((x==='A'?9:4)+B.o)]);
function tok(n){let t=String(n.f);if(n.bend)t+='b'+(n.f+n.bend);if(n.leg)t=(n.down?'p':'h')+t;else if(n.sl)t=(n.down?'\\':'/')+t;if(n.vib)t+='~';return t}

// ---------- drawing ----------
function drawOpts(){const box=$('lkList');box.innerHTML='';let last='';
 LICKS.forEach((L,i)=>{if(L.k!==last){const h=document.createElement('span');h.className='lkcat';h.textContent=L.k;box.appendChild(h);last=L.k}
  const b=document.createElement('button');b.type='button';b.className='jpre';b.setAttribute('aria-pressed',String(st.l===i));
  b.innerHTML='<b>'+L.n+'</b><span>'+(L.sc==='mi'?'Minor pentatonic':'Major pentatonic')+(L.res===3?', triplets':'')+'</span>';b.onclick=()=>{st.l=i;change()};box.appendChild(b)});
 btns('lkKey',RMAJ.map((x,i)=>LICKS[st.l].sc==='mi'?RMIN[i]:x),st.r,i=>{st.r=i;change()});
 $('lkLoop').setAttribute('aria-pressed',String(st.loop));$('lkCnt').setAttribute('aria-pressed',String(st.cnt));$('lkBack').setAttribute('aria-pressed',String(st.back));
 const L=B.L;$('lkName').textContent=L.n+' in '+keyName();$('lkAbout').textContent=L.a;
 const fs=B.ns.map(n=>n.f);$('lkWhere').textContent='Fits over '+chordIn(L.ch)+'. '+(Math.min(...fs)?'Frets '+Math.min(...fs):'Open strings')+' to '+(Math.min(...fs)?'':'fret ')+Math.max(...fs.map((f,i)=>f+B.ns[i].bend))+', from the '+keyName()+' '+(L.sc==='mi'?'minor':'major')+' pentatonic.';
 try{history.replaceState(null,'','licks.html?l='+st.l+'&r='+st.r)}catch(e){}}
function drawNeck(){const seen={},dots=[];B.ns.forEach(n=>{const k=n.s+':'+n.f;if(seen[k])return;seen[k]=1;const iv=mod12(n.m-st.r);dots.push({s:n.s,f:n.f,txt:IVL[iv],fam:famOf(iv)})});
 const fs=B.ns.map(n=>n.f),lo=Math.min(...fs),hi=Math.max(...fs);neck('lkNeck',dots,B.L.n+' on the neck, frets '+lo+' to '+hi,{frets:Math.max(15,hi+3),win:[lo,hi]})}
function drawTab(){const t=$('lkTab'),nb=B.len/B.bar;let h='';
 for(let b=0;b<nb;b++){h+='<div class="lkbar" style="--n:'+B.bar+'">';
  for(let s=5;s>=0;s--){h+='<div class="lkrow"><span class="lkstr">'+SNM[s]+'</span>';
   for(let k=0;k<B.bar;k++){const c=b*B.bar+k,n=B.ns.find(x=>x.c===c&&x.s===s);h+='<span class="lkcell'+(n?' hit':'')+'" data-c="'+c+'">'+(n?tok(n):'')+'</span>'}h+='</div>'}
  h+='<div class="lkrow lkcount"><span class="lkstr"></span>';
  for(let k=0;k<B.bar;k++){const sub=k%B.res,beat=Math.floor(k/B.res)+1;h+='<span class="lkcell" data-c="'+(b*B.bar+k)+'">'+(sub===0?beat:B.res===3?['','&','a'][sub]:['','e','&','a'][sub])+'</span>'}
  h+='</div></div>'}
 t.innerHTML=h;t.setAttribute('aria-label','Tab: '+B.ns.slice().sort((a,b)=>a.c-b.c).map(n=>SNM[n.s]+' string '+tok(n)).join(', '))}
function drawAll(){B=build();drawOpts();drawNeck();drawTab()}
function change(){const was=J.on;if(was)halt();save();drawAll();if(was)go()}
$('lkLoop').onclick=()=>{st.loop=!st.loop;save();drawOpts()};
$('lkCnt').onclick=()=>{st.cnt=!st.cnt;save();drawOpts()};
$('lkBack').onclick=()=>{st.back=!st.back;save();drawOpts()};

// ---------- sound ----------
const hz=m=>440*Math.pow(2,(m-69)/12);
function pluck(n,t,dur,pk){const c=ctx();if(gtrNote(voiceFor('clean'),n,t,Math.max(.1,dur),{vel:n.leg?.72:1,slide:n.sl?.09:.03}))return;try{
 const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter(),f=hz(n.m);
 o.type='triangle';o2.type='sawtooth';g2.gain.value=.22;lp.type='lowpass';pk=pk||(n.leg?.13:.2);const end=Math.max(.1,dur);
 lp.frequency.setValueAtTime(n.leg?2400:3400,t);lp.frequency.exponentialRampToValueAtTime(600,t+Math.max(.08,Math.min(end,1.8)));
 [o,o2].forEach(osc=>{if(n.from){osc.frequency.setValueAtTime(hz(n.from),t);osc.frequency.exponentialRampToValueAtTime(f,t+(n.sl?.09:.02))}else osc.frequency.setValueAtTime(f,t);
  if(n.bend){osc.frequency.setValueAtTime(f,t+.05);osc.frequency.linearRampToValueAtTime(hz(n.m+n.bend),t+Math.min(.3,end*.6))}});
 if(n.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+Math.min(.25,end*.3));lg.gain.linearRampToValueAtTime(f*.02,t+Math.min(.6,end*.6));l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);l.start(t);l.stop(t+end+.1)}
 const D=1.9,v=pk*Math.pow(.0008/pk,Math.min(1,(end-.008)/D));
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.008);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+end);g.gain.exponentialRampToValueAtTime(.0001,t+end+.05);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(AUD.bus||c.destination);o.start(t);o2.start(t);o.stop(t+end+.1);o2.stop(t+end+.1);
 const nd={o,o2,g};AUD.nodes.add(nd);o.onended=()=>AUD.nodes.delete(nd)}catch(e){}}
// a quiet backing chord: root, 5th, octave and the chord's 3rd (or 7th for a 7 chord), low on the neck
function backing(t,dur,bar){const ch=B.L.ch.split(' to ')[bar>0&&B.L.ch.includes(' to ')?1:0],rt=mod12((ch[0]==='E'?4:9)+B.o);
 const lo=40+mod12(rt-4),third=/m/.test(ch)?3:4,iv=/7/.test(ch)?[0,7,10,third+12]:[0,7,12,third+12];
 iv.forEach((x,i)=>pluck({m:lo+x},t+i*.012,dur,.05))}

// ---------- playing ----------
const J={on:false,ph:'wait',beat:0,watch:0,started:false};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(c,t){later(t,()=>{const hit=B.ns.filter(n=>n.c===c);
 document.querySelectorAll('#lkTab .lkcount .lkcell.now').forEach(el=>el.classList.remove('now'));
 const cnt=document.querySelector('#lkTab .lkcount .lkcell[data-c="'+c+'"]');if(cnt)cnt.classList.add('now');
 if(!hit.length)return; // a held note stays lit until the next note starts
 document.querySelectorAll('#lkTab .lkcell.hit.now,#lkNeck g.now').forEach(el=>el.classList.remove('now'));
 document.querySelectorAll('#lkTab .lkcell.hit[data-c="'+c+'"]').forEach(el=>el.classList.add('now'));
 hit.forEach(n=>{const g=document.querySelector('#lkNeck g[data-play="m:'+n.m+'"]');if(g)g.classList.add('now')})})}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('lkStat').textContent='Count in: 1 bar';return}J.ph='play';J.beat=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.beat=0}
 else if(J.ph==='done'){halt();return}
 const beats=B.len/B.res,b=J.beat%beats;
 if(J.beat>0&&b===0&&!st.loop){J.ph='done';return}
 const bd=H.beatDur(),step=bd/B.res;
 if(b===0)later(t,()=>{$('lkStat').textContent=st.loop?'Playing on a loop. Follow the lit note.':'Playing once. Follow the lit note.'});
 if(st.back&&b%4===0)backing(t,Math.min(3.5,bd*4*.95),Math.floor(b/4));
 for(let k=0;k<B.res;k++){const c=b*B.res+k,tt=t+k*step;light(c,tt);B.ns.filter(n=>n.c===c).forEach(n=>pluck(n,tt,Math.min(2.4,n.d*step*1.02)))}
 J.beat++}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds(voiceFor('clean'),()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('lkGo'));return}
 unlockAudio(true);const tp=parseInt(($('mTop')||{}).textContent,10),bt=parseInt(($('mBot')||{}).textContent,10);if(tp!==4||bt!==4)H.setMeter(4,4);
 J.on=true;J.ph='wait';J.beat=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('lkGo').textContent='■ Stop';$('lkGo').setAttribute('aria-pressed','true');root.classList.add('playing');
 $('lkStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);H.offTick(tick);if(was&&J.started&&!fromMetro)H.stop();
 $('lkGo').textContent='▶ Play';$('lkGo').setAttribute('aria-pressed','false');root.classList.remove('playing');
 $('lkStat').textContent='Tempo comes from the metronome at the top. Learn it slowly, around 60 to 70 bpm.';
 document.querySelectorAll('#lkTab .lkcell.now,#lkNeck g.now').forEach(el=>el.classList.remove('now'))}
$('lkGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();
})();
// fetch the electric guitar notes early so the first play uses them
setTimeout(()=>{try{loadVoice(voiceFor('clean'))}catch(e){}},1500);
