// Fret & Key scale sequences: pick a scale, a key and a position, then a practice sequence (groups of 3, groups of 4,
// 3rds and so on). It shows the sequence as tab, lights each note on the neck and plays it in time with the metronome.
(function(){
'use strict';
const root=$('seq');if(!root||!window.GTHome)return;
const H=window.GTHome;
const SCALES=[
 {n:'Minor pentatonic',iv:[0,3,5,7,10],mi:true},
 {n:'Major pentatonic',iv:[0,2,4,7,9],mi:false},
 {n:'Major',iv:[0,2,4,5,7,9,11],mi:false},
 {n:'Natural minor',iv:[0,2,3,5,7,8,10],mi:true}
];
// g: builds the notes going one way from a list of positions; npb: notes per beat
const SEQS=[
 {n:'Up and down',npb:2,lv:'Start here',g:N=>N,a:'Every note of the position from the lowest to the highest, then back down. Eighth notes: two notes on each beat.'},
 {n:'Groups of 3',npb:3,lv:'Easy',g:N=>{const o=[];for(let i=0;i+2<N.length;i++)o.push(N[i],N[i+1],N[i+2]);return o},a:'Play three notes, then start again one note higher: 1 2 3, 2 3 4, 3 4 5. Played as triplets, three notes on each beat.'},
 {n:'Groups of 4',npb:4,lv:'Easy',g:N=>{const o=[];for(let i=0;i+3<N.length;i++)o.push(N[i],N[i+1],N[i+2],N[i+3]);return o},a:'Four notes, then start again one note higher: 1 2 3 4, 2 3 4 5. Sixteenth notes, four on each beat. The classic picking exercise.'},
 {n:'In 3rds',npb:2,lv:'Next step',g:N=>{const o=[];for(let i=0;i+2<N.length;i++)o.push(N[i],N[i+2]);return o},a:'Skip a note each time: 1 3, 2 4, 3 5. It sounds far more like a melody than running the scale, and it teaches you which notes sit a 3rd apart.'},
 {n:'Skip and return',npb:4,lv:'Next step',g:N=>{const o=[];for(let i=0;i+3<N.length;i++)o.push(N[i],N[i+2],N[i+1],N[i+3]);return o},a:'1 3 2 4, then 2 4 3 5. It jumps forward and steps back, so your fingers cannot run on autopilot.'}
];
const KEY='fk-seq';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10);
const ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const pick=(k,max,def)=>ok(qi(k),max)?qi(k):ok(S[k],max)?S[k]:def;
const st={r:pick('r',12,9),s:pick('s',SCALES.length,0),q:pick('q',SEQS.length,0),pos:Math.max(1,pick('pos',8,1)),
 dir:qs.get('dir')==='up'?0:qs.get('dir')==='both'?1:(S.dir===0?0:1),cnt:S.cnt!==false,lab:S.lab===1?1:0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// positions: one per scale note on the low E string, 2 notes per string for 5-note scales, 3 for 7-note scales
function positions(r,iv){const n=iv.length,nps=n===5?2:3,pcs=new Set(iv.map(v=>mod12(r+v)));
 return iv.map(v=>{let m=LOWM[0]+mod12(r+v-LOWM[0]);const out=[];for(let s=0;s<6;s++)for(let j=0;j<nps;j++){if(s||j){m++;while(!pcs.has(mod12(m)))m++}out.push({s,m})}
  let fr=out.map(d=>d.m-LOWM[d.s]);if(Math.min(...fr)<0)fr=fr.map(f=>f+12);return out.map((d,i)=>({s:d.s,f:fr[i],m:LOWM[d.s]+fr[i]}))})}
const rootName=()=>(SCALES[st.s].mi?RMIN:RMAJ)[st.r];
function noteName(m){const sc=SCALES[st.s],x=mod12(m-st.r),i=sc.iv.indexOf(x);
 // letter offsets for each scale, so names follow the key: C minor pentatonic has E♭, not D♯
 const LO={5:sc.mi?[0,2,3,4,6]:[0,1,2,4,5],7:[0,1,2,3,4,5,6]}[sc.iv.length];return i<0?'':spell(rootName(),LO[i],x)}
// the whole loop: notes up (and down), then the low root held, padded with rests to full 4/4 bars
function build(){const sc=SCALES[st.s],ps=positions(st.r,sc.iv),P=ps[Math.min(st.pos,ps.length)-1],q=SEQS[st.q];
 const up=q.g(P),down=q.g(P.slice().reverse());let seq=st.dir?up.concat(q.n==='Up and down'?down.slice(1):down):up.slice();
 const bar=q.npb*4;
 const home=P.find(d=>mod12(d.m-st.r)===0)||P[0];              // finish on the lowest home note in the position, held
 if(st.dir&&seq[seq.length-1]!==home)seq.push(home);
 while(seq.length%bar)seq.push(null);
 return {P,seq,npb:q.npb,bar,ps}}
let B=build();

// ---------- drawing ----------
function drawOpts(){
 btns('sScale',SCALES.map(x=>x.n),st.s,i=>{st.s=i;change()});
 btns('sRoot',RMAJ.map((x,i)=>SCALES[st.s].mi?RMIN[i]:x),st.r,i=>{st.r=i;change()});
 const ps=B.ps;btns('sPos',ps.map((_,i)=>String(i+1)),Math.min(st.pos,ps.length)-1,i=>{st.pos=i+1;change()});
 const box=$('sSeq');box.innerHTML='';SEQS.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.className='jpre';
  b.setAttribute('aria-pressed',String(st.q===i));b.innerHTML='<b>'+q.n+'</b><span>'+q.lv+'</span>';b.onclick=()=>{st.q=i;change()};box.appendChild(b)});
 btns('sDir',['Up only','Up and back down'],st.dir,i=>{st.dir=i;change()});
 btns('sLab',['Intervals','Note names'],st.lab,i=>{st.lab=i;save();drawNeck()});
 $('sCnt').setAttribute('aria-pressed',String(st.cnt));
 const q=SEQS[st.q];$('sName').textContent=rootName()+' '+SCALES[st.s].n.toLowerCase()+', position '+Math.min(st.pos,ps.length)+': '+q.n.toLowerCase();
 $('sAbout').textContent=q.a;
 const fs=B.P.map(d=>d.f);$('sWhere').textContent='Frets '+Math.min(...fs)+' to '+Math.max(...fs)+', starting on '+noteName(B.P[0].m)+' on the low E string. '+(B.seq.length/B.bar)+' bar'+(B.seq.length/B.bar>1?'s':'')+' at '+q.npb+' notes a beat.';
 try{history.replaceState(null,'','seq.html?r='+st.r+'&s='+st.s+'&pos='+st.pos+'&q='+st.q+'&dir='+(st.dir?'both':'up'))}catch(e){}}
function drawNeck(){const fs=B.P.map(d=>d.f),lo=Math.min(...fs),hi=Math.max(...fs),nf=Math.max(15,hi+1);
 const dots=B.P.map(d=>{const iv=mod12(d.m-st.r);return {s:d.s,f:d.f,txt:st.lab?noteName(d.m):IVL[iv],fam:famOf(iv)}});
 neck('sNeck',dots,rootName()+' '+SCALES[st.s].n+', position '+st.pos+', frets '+lo+' to '+hi,{frets:nf,win:[lo,hi]})}
function drawTab(){const t=$('sTab');let h='';const nb=B.seq.length/B.bar;
 for(let b=0;b<nb;b++){h+='<div class="qbar" style="--n:'+B.bar+'">';
  for(let s=5;s>=0;s--){h+='<div class="qrow"><span class="qstr">'+SNM[s]+'</span>';
   for(let k=0;k<B.bar;k++){const i=b*B.bar+k,d=B.seq[i];h+='<span class="qcell'+(k%B.npb===0?' beat':'')+(d&&d.s===s?' hit':'')+'" data-k="'+i+'">'+(d&&d.s===s?d.f:'')+'</span>'}h+='</div>'}
  h+='<div class="qrow qcount"><span class="qstr">'+(b+1)+'</span>';
  for(let k=0;k<B.bar;k++){const i=b*B.bar+k,beat=Math.floor(k/B.npb)+1,sub=k%B.npb;
   const lab=sub===0?String(beat):B.npb===2?'&':B.npb===3?['','&','a'][sub]:['','e','&','a'][sub];h+='<span class="qcell" data-k="'+i+'">'+lab+'</span>'}
  h+='</div></div>'}
 t.innerHTML=h;
 t.setAttribute('aria-label','Tab for the sequence, '+nb+' bars. The notes in order: '+B.seq.filter(Boolean).map(d=>noteName(d.m)).join(' '))}
function drawAll(){B=build();drawOpts();drawNeck();drawTab()}
function change(){const was=J.on;if(was)halt();save();drawAll();if(was)go()}
$('sCnt').onclick=()=>{st.cnt=!st.cnt;save();drawOpts()};
$('sHear').onclick=()=>{halt();unlockAudio(true);const ms=B.P.map(d=>d.m);play('m:'+ms.concat(ms.slice(0,-1).reverse()).join(','))};

// ---------- playing ----------
const J={on:false,ph:'wait',n:0,watch:0,started:false};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(i,t){later(t,()=>{document.querySelectorAll('#sTab .qcell.now').forEach(el=>el.classList.remove('now'));
 document.querySelectorAll('#sTab .qcell[data-k="'+i+'"]').forEach(el=>el.classList.add('now'));
 document.querySelectorAll('#sNeck g.now').forEach(el=>el.classList.remove('now'));const d=B.seq[i];
 if(d){const g=document.querySelector('#sNeck g[data-play="m:'+d.m+'"]');if(g)g.classList.add('now')}})}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('sStat').textContent='Count in: 1 bar';return}J.ph='play';J.n=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.n=0}
 if(J.n===0)later(t,()=>{$('sStat').textContent='Playing. Follow the lit note.'});
 const beat=H.beatDur(),step=beat/B.npb;
 for(let k=0;k<B.npb;k++){const idx=J.n%B.seq.length,tt=t+k*step,d=B.seq[idx];light(idx,tt);
  if(d)tone(d.m,0,Math.min(1.2,step*(idx===B.seq.length-1||!B.seq[idx+1]?3:1.05)),tt);J.n++}}
function go(){if(J.on){halt();return}
 unlockAudio(true);const t=parseInt(($('mTop')||{}).textContent,10),b=parseInt(($('mBot')||{}).textContent,10);if(t!==4||b!==4)H.setMeter(4,4);
 J.on=true;J.ph='wait';J.n=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('sGo').textContent='■ Stop';$('sGo').setAttribute('aria-pressed','true');root.classList.add('playing');
 $('sStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);H.offTick(tick);if(was&&J.started&&!fromMetro)H.stop();try{stopSound()}catch(e){}
 $('sGo').textContent='▶ Play along';$('sGo').setAttribute('aria-pressed','false');root.classList.remove('playing');
 $('sStat').textContent='Tempo comes from the metronome at the top. Start slow, around 60 bpm.';
 document.querySelectorAll('#sTab .qcell.now,#sNeck g.now').forEach(el=>el.classList.remove('now'))}
$('sGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();
})();
