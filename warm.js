// Fret & Key finger warm-ups: chromatic one-finger-per-fret runs, finger orders, the spider and hammer-on/pull-off
// trills. Shown as tab with finger numbers on the neck, played in time with the metronome, with a log of clean tempos.
(function(){
'use strict';
const root=$('wu');if(!root||!window.GTHome)return;
const H=window.GTHome;
const ORDERS=[[1,2,3,4],[4,3,2,1],[1,3,2,4],[1,2,4,3],[1,4,2,3],[2,4,1,3]];
// each exercise returns one pass at start fret F as notes {s,f,fi,leg}; back(): the way down
const EX=[
 {n:'1 2 3 4 up the strings',lv:'Start here',a:'One finger per fret: fingers 1, 2, 3 and 4 on four frets in a row, on every string from low E to high e, then 4 3 2 1 on the way back down.',
  g:F=>{const o=[];for(let s=0;s<6;s++)for(let k=0;k<4;k++)o.push({s,f:F+k,fi:k+1});return o},
  b:F=>{const o=[];for(let s=5;s>=0;s--)for(let k=3;k>=0;k--)o.push({s,f:F+k,fi:k+1});return o}},
 {n:'Finger orders',lv:'Easy',ord:true,a:'The same four frets, but the fingers go in a different order on each string. Orders like 1 3 2 4 and 1 4 2 3 make each finger move on its own, which is what makes chords and solos clean.',
  g:(F,o4)=>{const o=[];for(let s=0;s<6;s++)o4.forEach(d=>o.push({s,f:F+d-1,fi:d}));return o},
  b:(F,o4)=>{const o=[];for(let s=5;s>=0;s--)o4.slice().reverse().forEach(d=>o.push({s,f:F+d-1,fi:d}));return o}},
 {n:'The spider',lv:'Next step',a:'Two strings at a time: finger 1 on the lower string, 2 on the next string up, 3 back on the lower one, 4 on the upper one. Then move up a string. Keep every finger down close to the fret until it is needed.',
  g:F=>{const o=[];for(let s=0;s<5;s++)o.push({s,f:F,fi:1},{s:s+1,f:F+1,fi:2},{s,f:F+2,fi:3},{s:s+1,f:F+3,fi:4});return o},
  b:F=>{const o=[];for(let s=4;s>=0;s--)o.push({s:s+1,f:F+3,fi:4},{s,f:F+2,fi:3},{s:s+1,f:F+1,fi:2},{s,f:F,fi:1});return o}},
 {n:'Hammer-ons and pull-offs',lv:'Next step',leg:true,a:'Pick only the first note of each group of four. Hammer the next finger down hard enough to sound the note (h), then pull it off with a little flick (p). Each string gets four pairs: fingers 1-2, 1-3, 1-4, then 2-4.',
  g:F=>{const o=[],P=[[1,2],[1,3],[1,4],[2,4]];for(let s=0;s<6;s++)P.forEach(([a,c])=>o.push({s,f:F+a-1,fi:a},{s,f:F+c-1,fi:c,leg:'h'},{s,f:F+a-1,fi:a,leg:'p'},{s,f:F+c-1,fi:c,leg:'h'}));return o},
  b:F=>{const o=[],P=[[1,2],[1,3],[1,4],[2,4]];for(let s=5;s>=0;s--)P.forEach(([a,c])=>o.push({s,f:F+a-1,fi:a},{s,f:F+c-1,fi:c,leg:'h'},{s,f:F+a-1,fi:a,leg:'p'},{s,f:F+c-1,fi:c,leg:'h'}));return o}}
];
const FRETS=[1,3,5,7,9];
const KEY='fk-warm';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const LOGK='fk-warm-log';let LOG={};try{LOG=JSON.parse(localStorage.getItem(LOGK)||'{}')||{}}catch(e){LOG={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10);
const ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const pick=(k,max,def)=>ok(qi(k),max)?qi(k):ok(S[k],max)?S[k]:def;
const st={x:pick('x',EX.length,0),o:pick('o',ORDERS.length,2),fr:pick('fr',FRETS.length,2),
 dir:qs.get('dir')==='up'?0:qs.get('dir')==='both'?1:(S.dir===0?0:1),climb:qs.get('climb')==='1'?1:qs.get('climb')==='0'?0:(S.climb===1?1:0),cnt:S.cnt!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const NPB=4,BAR=16;
const exKey=()=>st.x+(EX[st.x].ord?'-'+ORDERS[st.o].join(''):'');
const exName=()=>EX[st.x].ord?'Finger order '+ORDERS[st.o].join(' '):EX[st.x].n;

// the whole loop: one block per start fret (four with "move up"), padded with rests to full 4/4 bars
function build(){const e=EX[st.x],F0=FRETS[st.fr],o4=ORDERS[st.o],blocks=st.climb?4:1;let seq=[];
 for(let b=0;b<blocks;b++){const F=F0+b;let part=e.g(F,o4);if(st.dir)part=part.concat(e.b(F,o4));part.forEach(d=>{d.blk=b;d.F=F});seq=seq.concat(part)}
 while(seq.length%BAR)seq.push(null);
 return {seq,blocks}}
let B=build(),curBlk=0;

// ---------- drawing ----------
function drawOpts(){
 const box=$('wuEx');box.innerHTML='';EX.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.className='jpre';
  b.setAttribute('aria-pressed',String(st.x===i));b.innerHTML='<b>'+e.n+'</b><span>'+e.lv+'</span>';b.onclick=()=>{st.x=i;change()};box.appendChild(b)});
 $('wuOrdW').hidden=!EX[st.x].ord;
 btns('wuOrd',ORDERS.map(o=>o.join(' ')),st.o,i=>{st.o=i;change()});
 btns('wuFr',FRETS.map(f=>'Fret '+f),st.fr,i=>{st.fr=i;change()});
 btns('wuDir',['Up only','Up and back down'],st.dir,i=>{st.dir=i;change()});
 btns('wuClimb',['Stay here','Move up a fret each time'],st.climb,i=>{st.climb=i;change()});
 $('wuCnt').setAttribute('aria-pressed',String(st.cnt));
 $('wuName').textContent=exName();
 $('wuAbout').textContent=EX[st.x].a;
 const F=FRETS[st.fr],nb=B.seq.length/BAR;
 $('wuWhere').textContent='Frets '+F+' to '+(F+3+(st.climb?3:0))+(st.climb?', moving up one fret for each of 4 rounds':'')+'. '+nb+' bar'+(nb>1?'s':'')+' of sixteenth notes, four on each beat.';
 try{history.replaceState(null,'','warmup.html?x='+st.x+(EX[st.x].ord?'&o='+st.o:'')+'&fr='+st.fr+'&dir='+(st.dir?'both':'up')+'&climb='+st.climb)}catch(e){}}
const FINGFAM=['root','perfect','major','minor'];
function drawNeck(blk){curBlk=blk||0;const F=FRETS[st.fr]+curBlk,used={};
 B.seq.forEach(d=>{if(d&&d.blk===curBlk)used[d.s+'-'+d.f]=d});
 const dots=Object.values(used).map(d=>({s:d.s,f:d.f,txt:String(d.fi),fam:FINGFAM[d.fi-1]}));
 neck('wuNeck',dots,'Frets '+F+' to '+(F+3)+'. Each note is marked with the finger that plays it: 1 index, 2 middle, 3 ring, 4 little finger.',{frets:Math.max(12,F+4),win:[F,F+3]})}
function drawTab(){const t=$('wuTab');let h='';const nb=B.seq.length/BAR;
 for(let b=0;b<nb;b++){h+='<div class="wubar">';
  for(let s=5;s>=0;s--){h+='<div class="wurow"><span class="wustr">'+SNM[s]+'</span>';
   for(let k=0;k<BAR;k++){const i=b*BAR+k,d=B.seq[i],hit=d&&d.s===s;h+='<span class="wucell'+(hit?' hit':'')+'" data-k="'+i+'">'+(hit?(d.leg?'<i>'+d.leg+'</i>':'')+d.f:'')+'</span>'}h+='</div>'}
  h+='<div class="wurow wucount"><span class="wustr">'+(b+1)+'</span>';
  for(let k=0;k<BAR;k++){const i=b*BAR+k,sub=k%NPB;h+='<span class="wucell'+(sub?'':' beat')+'" data-k="'+i+'">'+(sub===0?String(k/NPB+1):['','e','&','a'][sub])+'</span>'}
  h+='</div></div>'}
 t.innerHTML=h;
 t.setAttribute('aria-label','Tab, '+nb+' bars of sixteenth notes. Fingers in order: '+B.seq.filter(Boolean).slice(0,24).map(d=>d.fi).join(' ')+(B.seq.filter(Boolean).length>24?' and so on':''))}
// clean tempo log, kept on this device
function bpmNow(){const v=parseInt(($('mBpm')||{}).value,10);return Number.isFinite(v)?v:null}
function drawLog(){const L=LOG[exKey()]||[],el=$('wuLog');
 if(!L.length){el.textContent='No tempos saved for this one yet. When you get through it cleanly, tap the button to keep a note of the tempo.';return}
 const best=L.reduce((a,b)=>b.bpm>a.bpm?b:a);
 el.textContent='Your best clean tempo: '+best.bpm+' bpm on '+best.d+'. Last few: '+L.slice(-5).map(x=>x.bpm+' ('+x.d+')').join(', ')+'.'}
$('wuSave').onclick=()=>{const v=bpmNow();if(!v)return;const L=LOG[exKey()]=LOG[exKey()]||[];
 L.push({bpm:v,d:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'})});if(L.length>30)L.splice(0,L.length-30);
 try{localStorage.setItem(LOGK,JSON.stringify(LOG))}catch(e){}drawLog();$('wuSaved').textContent='Saved '+v+' bpm.'};
function drawAll(){B=build();drawOpts();drawNeck(0);drawTab();drawLog();$('wuSaved').textContent=''}
function change(){const was=J.on;if(was)halt();save();drawAll();if(was)go()}
$('wuCnt').onclick=()=>{st.cnt=!st.cnt;save();drawOpts()};

// ---------- playing ----------
const J={on:false,ph:'wait',n:0,watch:0,started:false};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(i,t){later(t,()=>{document.querySelectorAll('#wuTab .wucell.now').forEach(el=>el.classList.remove('now'));
 document.querySelectorAll('#wuTab .wucell[data-k="'+i+'"]').forEach(el=>el.classList.add('now'));
 const d=B.seq[i];if(d&&d.blk!==curBlk)drawNeck(d.blk);
 document.querySelectorAll('#wuNeck g.now').forEach(el=>el.classList.remove('now'));
 if(d){const g=document.querySelector('#wuNeck g[data-play="m:'+(LOWM[d.s]+d.f)+'"]');if(g)g.classList.add('now')}})}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('wuStat').textContent='Count in: 1 bar';return}J.ph='play';J.n=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.n=0}
 if(J.n===0)later(t,()=>{$('wuStat').textContent='Playing. Follow the lit note.'});
 const step=H.beatDur()/NPB;
 for(let k=0;k<NPB;k++){const idx=J.n%B.seq.length,tt=t+k*step,d=B.seq[idx];light(idx,tt);
  if(d)tone(LOWM[d.s]+d.f,0,Math.min(.9,step*1.05),tt);J.n++}}
function go(){if(J.on){halt();return}
 unlockAudio(true);const t=parseInt(($('mTop')||{}).textContent,10),b=parseInt(($('mBot')||{}).textContent,10);if(t!==4||b!==4)H.setMeter(4,4);
 J.on=true;J.ph='wait';J.n=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('wuGo').textContent='■ Stop';$('wuGo').setAttribute('aria-pressed','true');
 $('wuStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);H.offTick(tick);if(was&&J.started&&!fromMetro)H.stop();try{stopSound()}catch(e){}
 $('wuGo').textContent='▶ Play along';$('wuGo').setAttribute('aria-pressed','false');
 $('wuStat').textContent='Tempo comes from the metronome at the top. Start slow, around 50 to 60 bpm.';
 document.querySelectorAll('#wuTab .wucell.now,#wuNeck g.now').forEach(el=>el.classList.remove('now'));if(curBlk)drawNeck(0)}
$('wuGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();
})();
