// Fret & Key fingerpicking patterns: pick a pattern and a progression, and it plays the pattern in time with the
// metronome, as tab with the picking-hand finger (p i m a) under each note, lighting each step as it sounds.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('pick');if(!root||!window.GTHome)return;
const H=window.GTHome;
const LOW=[40,45,50,55,59,64];             // open strings, low E (0) to high e (5)
const SN=['E','A','D','G','B','e'];

// Open chord shapes, low E to high e (-1 = not played), with the bass string (the root) and an alternate bass string
// that the thumb swaps to. The alternate is the 5th or 3rd of the chord, as most fingerpicking books teach it.
const CH={
 G:{f:[3,2,0,0,0,3],b:0,a:2},  C:{f:[-1,3,2,0,1,0],b:1,a:2}, D:{f:[-1,0,0,2,3,2],b:2,a:1},
 Em:{f:[0,2,2,0,0,0],b:0,a:2}, Am:{f:[-1,0,2,2,1,0],b:1,a:2},E:{f:[0,2,2,1,0,0],b:0,a:2},
 A:{f:[-1,0,2,2,2,0],b:1,a:2}, F:{f:[-1,3,3,2,1,1],b:2,a:1}, Dm:{f:[-1,0,0,2,3,1],b:2,a:1},
 G7:{f:[3,2,0,0,0,1],b:0,a:2},  C7:{f:[-1,3,2,3,1,0],b:1,a:2}, D7:{f:[-1,0,0,2,1,2],b:2,a:1}
};
// Each step lists what sounds: B = bass string, A = alternate bass, 3 2 1 = G, B and high e strings. '-' = nothing.
// Two eighth-note steps per beat.
const PATS=[
 {n:'Thumb and pinch',s:'B+1 - A - B+1 - A -',b:4,lv:'First pattern',a:'The thumb plays a bass note on every beat, swapping between two bass strings. On beats 1 and 3 the ring finger plucks the high e at the same moment: that is a pinch.'},
 {n:'Arpeggio up',s:'B 3 2 1 B 3 2 1',b:4,lv:'First pattern',a:'Thumb, index, middle, ring: one note after another, low to high, twice a bar. Let every note ring.'},
 {n:'Up and down',s:'B 3 2 1 2 3 A 3',b:4,lv:'Easy',a:'Climb to the high e and come back down, with the thumb swapping to the other bass string near the end of the bar.'},
 {n:'Classical',s:'B 3 2 3 1 3 2 3',b:4,lv:'Easy',a:'p i m i a i m i. The index keeps coming back to the G string between the others. A pattern classical players learn early.'},
 {n:'Bass and pluck',s:'B - 3+2+1 - A - 3+2+1 -',b:4,lv:'Easy',a:'A bass note, then three fingers pluck together, like a "boom chick" played with the fingers. Good for folk and country.'},
 {n:'Travis picking',s:'B 2 A 1 B 2 A 1',b:4,lv:'Next step',a:'The thumb keeps a steady beat on the bass strings while the fingers fill the gaps in between. Get the thumb going alone first, then add the fingers.'},
 {n:'Travis with pinch',s:'B+1 2 A 3 B 2 A 1',b:4,lv:'Next step',a:'Travis picking with a pinch on beat 1, which makes the start of each bar stand out.'},
 {n:'Waltz',s:'B 3 2 1 2 3',b:3,lv:'Easy',a:'Three beats in a bar: a bass note, then up to the high e and back. Fits slow songs in 3/4.'}
];
const PROGS=[
 {n:'G Em C D',c:['G','Em','C','D']},{n:'C Am F G',c:['C','Am','F','G']},{n:'Am F C G',c:['Am','F','C','G']},
 {n:'D A Em G',c:['D','A','Em','G']},{n:'Am Dm E Am',c:['Am','Dm','E','Am']},{n:'G C D G',c:['G','C','D','G']},
 {n:'C G7 C',c:['C','C','G7','C']},{n:'Em only',c:['Em']}
];
const parse=s=>s.trim().split(/\s+/).map(x=>x==='-'?[]:x.split('+'));
const KEY='fk-pick';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qp=parseInt(qs.get('p'),10),qg=parseInt(qs.get('prog'),10);
const ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={p:ok(qp,PATS.length)?qp:ok(S.p,PATS.length)?S.p:0,g:ok(qg,PROGS.length)?qg:ok(S.g,PROGS.length)?S.g:0,
 two:!!S.two,cnt:S.cnt!==false,fing:S.fing!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const FING={B:'p',A:'p','3':'i','2':'m','1':'a'};
const strOf=(r,c)=>r==='B'?c.b:r==='A'?c.a:6-Number(r);   // role to string index (0 = low E)

// ---------- drawing ----------
function counts(p){const out=[];for(let b=0;b<p.b;b++)out.push(String(b+1),'&');return out}
function drawPats(){const box=$('pPat');box.innerHTML='';PATS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='jpre';
 b.setAttribute('aria-pressed',String(st.p===i));b.innerHTML='<b>'+p.n+'</b><span>'+p.lv+(p.b===3?', 3/4':'')+'</span>';
 b.onclick=()=>{const was=J.on;if(was)halt();st.p=i;save();drawAll();if(was)go()};box.appendChild(b)})}
function chordAt(k){const pr=PROGS[st.g].c;return pr[k%pr.length]}
function drawTab(name){const p=PATS[st.p],steps=parse(p.s),c=CH[name],cs=counts(p),t=$('pTab');
 t.style.setProperty('--n',steps.length);let h='';
 for(let s=5;s>=0;s--){h+='<div class="prow"><span class="pstr">'+SN[s]+'</span>';
  steps.forEach((st2,k)=>{const hit=st2.some(r=>strOf(r,c)===s);const fr=c.f[s];
   h+='<span class="pcell'+(k%2===0?' beat':'')+(hit?' hit':'')+'" data-k="'+k+'">'+(hit?(fr<0?0:fr):'')+'</span>'});h+='</div>'}
 h+='<div class="prow pfing"'+(st.fing?'':' hidden')+'><span class="pstr" title="Picking-hand finger">Finger</span>';
 steps.forEach((st2,k)=>{h+='<span class="pcell" data-k="'+k+'">'+st2.map(r=>FING[r]).filter((x,i,a)=>a.indexOf(x)===i).join('+')+'</span>'});h+='</div>';
 h+='<div class="prow pcount"><span class="pstr">Count</span>';cs.forEach((x,k)=>{h+='<span class="pcell" data-k="'+k+'">'+x+'</span>'});h+='</div>';
 t.innerHTML=h;
 $('pChordNow').textContent=name;
 const shape=c.f.map(x=>x<0?'x':x).join(' ');
 t.setAttribute('aria-label','Tab for '+name+', shape '+shape+' from low E to high e, '+p.n+' pattern');
 $('pShape').textContent='Hold '+name+' ('+c.f.map(x=>x<0?'x':x).join('')+', low E to high e). Thumb on the '+SN[c.b]+' and '+SN[c.a]+' strings.'}
function drawProg(){const box=$('pProg');box.innerHTML='';PROGS.forEach((g,i)=>{const b=document.createElement('button');b.type='button';
 b.textContent=g.n;b.setAttribute('aria-pressed',String(st.g===i));
 b.onclick=()=>{const was=J.on;if(was)halt();st.g=i;save();drawAll();if(was)go()};box.appendChild(b)});
 const chips=$('pChips');chips.innerHTML='';PROGS[st.g].c.forEach((n,k)=>{const s=document.createElement('span');s.className='pchip';s.dataset.k=k;s.textContent=n;chips.appendChild(s)})}
function drawOpts(){$('pTwo').textContent=st.two?'Two bars per chord':'One bar per chord';
 $('pCnt').setAttribute('aria-pressed',String(st.cnt));$('pFing').setAttribute('aria-pressed',String(st.fing));
 const p=PATS[st.p];$('pName').textContent=p.n;$('pAbout').textContent=p.a;
 const m=meterNow();$('pMeter').textContent=(m.t!==p.b||m.b!==4)?'Press Play and the metronome switches to '+p.b+'/4 for this pattern.':'';
 const link='pick.html?p='+st.p+'&prog='+st.g;try{history.replaceState(null,'',link)}catch(e){}}
function drawAll(){drawPats();drawProg();drawOpts();drawTab(chordAt(0));markChip(-1)}
function markChip(k){document.querySelectorAll('#pChips .pchip').forEach(el=>el.classList.toggle('now',+el.dataset.k===k))}
$('pTwo').onclick=()=>{st.two=!st.two;save();drawOpts()};
$('pCnt').onclick=()=>{st.cnt=!st.cnt;save();drawOpts()};
$('pFing').onclick=()=>{st.fing=!st.fing;save();drawOpts();const r=document.querySelector('#pTab .pfing');if(r)r.hidden=!st.fing};
function meterNow(){const t=parseInt(($('mTop')||{}).textContent,10),b=parseInt(($('mBot')||{}).textContent,10);return {t:t||4,b:b||4}}

// ---------- playing ----------
const J={on:false,ph:'wait',beat:0,bar:0,watch:0,started:false,steps:null,P:null,cur:''};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(k,t){later(t,()=>document.querySelectorAll('#pTab .pcell').forEach(el=>el.classList.toggle('now',+el.dataset.k===k)))}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 const p=J.P;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('pStat').textContent='Count in: 1 bar';return}J.ph='play';J.beat=0;J.bar=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.beat=0;J.bar=0}
 const b=J.beat%p.b;if(b===0&&J.beat>0)J.bar++;
 const ci=st.two?Math.floor(J.bar/2):J.bar,name=chordAt(ci),c=CH[name],beat=H.beatDur();
 if(b===0){const k=ci%PROGS[st.g].c.length;later(t,()=>{if(J.cur!==name){J.cur=name;drawTab(name)}markChip(k);$('pStat').textContent='Playing '+name+'. Follow the lit step.'})}
 J.beat++;
 for(let h=0;h<2;h++){const idx=b*2+h,tt=t+h*beat/2,step=J.steps[idx]||[];light(idx,tt);
  step.forEach((r,j)=>{const s=strOf(r,c),fr=c.f[s];const m=LOW[s]+(fr<0?0:fr);
   tone(m,j*.004,Math.min(2.4,beat*(r==='B'||r==='A'?1.6:2.2)),tt)})}}
function go(){if(J.on){halt();return}
 const p=PATS[st.p];unlockAudio(true);const m=meterNow();if(m.t!==p.b||m.b!==4)H.setMeter(p.b,4);
 J.P=p;J.steps=parse(p.s);J.on=true;J.ph='wait';J.beat=0;J.bar=0;J.cur=chordAt(0);drawTab(J.cur);
 J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('pGo').textContent='■ Stop';$('pGo').setAttribute('aria-pressed','true');root.classList.add('playing');
 $('pStat').textContent=J.started?'Starting…':'Starting at the next bar…';$('pMeter').textContent='';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){J.on=false;clearInterval(J.watch);H.offTick(tick);if(J.started&&!fromMetro)H.stop();try{stopSound()}catch(e){}
 $('pGo').textContent='▶ Play';$('pGo').setAttribute('aria-pressed','false');root.classList.remove('playing');
 $('pStat').textContent='Tempo comes from the metronome at the top. 60 to 70 bpm is a good start.';
 document.querySelectorAll('#pTab .pcell').forEach(el=>el.classList.remove('now'));markChip(-1)}
$('pGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();setTimeout(drawOpts,400);
})();
