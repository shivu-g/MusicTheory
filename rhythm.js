// Fret & Key rhythm reader: read one bar of rhythm, hear it against the metronome, then tap it in time
// and see how close each tap was. Time inside a bar is counted in twelfths of a beat, so triplets fit:
// 16th = 3, 8th = 6, dotted 8th = 9, quarter = 12, dotted quarter = 18, half = 24, triplet 8th = 4.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('rh');if(!root||!window.GTHome)return;
const H=window.GTHome;

// each cell fills one or two beats; an event is [length, rest]
const C={
 Q:{b:1,e:[[12]]},QR:{b:1,e:[[12,1]]},H:{b:2,e:[[24]]},
 EE:{b:1,e:[[6],[6]]},RE:{b:1,e:[[6,1],[6]]},ER:{b:1,e:[[6],[6,1]]},
 SSSS:{b:1,e:[[3],[3],[3],[3]]},ESS:{b:1,e:[[6],[3],[3]]},SSE:{b:1,e:[[3],[3],[6]]},SES:{b:1,e:[[3],[6],[3]]},
 DES:{b:1,e:[[9],[3]]},DQE:{b:2,e:[[18],[6]]},EQE:{b:2,e:[[6],[12],[6]]},TRI:{b:1,e:[[4],[4],[4]],t:1}
};
const LV=[
 {n:'Quarters and halves',pool:['Q','Q','Q','QR','H'],a:'Quarter notes last one beat, half notes two. Count "1 2 3 4" and clap only where a note starts.'},
 {n:'Eighth notes',pool:['Q','QR','H','EE','EE','EE','RE','ER'],a:'Eighth notes split the beat in two. Count "1 & 2 & 3 & 4 &". A note after an eighth rest lands on the "&".'},
 {n:'Sixteenth notes',pool:['Q','EE','ER','SSSS','ESS','SSE','ESS','SSE'],a:'Sixteenth notes split the beat in four. Count "1 e & a". Keep the count going even where nothing is played.'},
 {n:'Syncopation and triplets',pool:['Q','EE','DQE','EQE','DES','TRI','TRI','SES','RE'],a:'Notes that land between the beats push the rhythm forward. Triplets fit three even notes in one beat: count "1 trip let".'}
];
const KEY='fk-rhythm';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),ql=parseInt(qs.get('lvl'),10);
const st={lv:Number.isInteger(ql)&&ql>=0&&ql<LV.length?ql:Number.isInteger(S.lv)&&S.lv>=0&&S.lv<LV.length?S.lv:0,
 best:S.best&&typeof S.best==='object'?S.best:{},loop:false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({lv:st.lv,best:st.best}))}catch(e){}};

// ---------- making a bar ----------
let ev=[],lastSig='',streak=0;
function make(){
 for(let tries=0;tries<60;tries++){const pool=LV[st.lv].pool,out=[];let beats=0,guard=0,cells=[];
  while(beats<4&&guard++<40){const k=pool[Math.floor(Math.random()*pool.length)],c=C[k];
   if(c.b===2&&(beats%2||beats+2>4))continue;cells.push(k);
   let t=beats*12;c.e.forEach((x,j)=>{out.push({t,len:x[0],rest:!!x[1],cell:k,g:cells.length-1,trip:!!c.t,j,n:c.e.length});t+=x[0]});beats+=c.b}
  if(beats!==4)continue;const notes=out.filter(e=>!e.rest).length,sig=cells.join(' ');
  if(notes<3||sig===lastSig)continue;
  if(st.lv>0&&!cells.some(k=>!['Q','QR','H'].includes(k)))continue;
  lastSig=sig;ev=out;return}
}

// ---------- drawing ----------
const W=640,X0=58,X1=626,Y=82,UST=X1-X0-34;
const xAt=t=>X0+18+t/48*UST;
const syl=t=>{const o=t%12,b=Math.floor(t/12)+1;return o===0?String(b):o===3?'e':o===6?'&':o===9?'a':o===4?'trip':o===8?'let':''};
function head(x,hollow){return `<ellipse cx="${x}" cy="${Y}" rx="7.6" ry="5.4" transform="rotate(-22 ${x} ${Y})" ${hollow?'fill="var(--card)" stroke="currentColor" stroke-width="2.2"':'fill="currentColor"'}/>`}
function rest(x,len){
 if(len>=12)return `<path d="M${x-3} ${Y-20} L${x+4} ${Y-11} L${x-2} ${Y-3} L${x+5} ${Y+6} Q${x-6} ${Y+3} ${x+1} ${Y+14}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
 const one=y=>`<circle cx="${x-4}" cy="${y}" r="3.3" fill="currentColor"/><path d="M${x-5} ${y+1} Q${x} ${y+3} ${x+5} ${y-3}" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
 if(len>=6)return one(Y-9)+`<path d="M${x+5} ${Y-12} L${x-1} ${Y+12}" stroke="currentColor" stroke-width="2.2"/>`;
 return one(Y-12)+one(Y-3)+`<path d="M${x+6} ${Y-15} L${x-1} ${Y+12}" stroke="currentColor" stroke-width="2.2"/>`}
function flag(sx,n){let s='';for(let k=0;k<n;k++){const y=34+k*9;s+=`<path d="M${sx} ${y} c2 8 13 11 11 25 c-1 -9 -6 -12 -11 -14 z" fill="currentColor"/>`}return s}
function svgBar(list,opt){opt=opt||{};const w=opt.w||W,x0=opt.x0!=null?opt.x0:X0,x1=opt.x1||X1,beats=opt.beats||4,ust=x1-x0-34,xa=t=>x0+18+t/(beats*12)*ust;
 let s=`<svg viewBox="0 0 ${w} ${opt.h||132}" class="rhsvg" role="img" aria-label="${opt.label||'One bar of rhythm'}">`;
 s+=`<line x1="${x0-4}" y1="${Y}" x2="${x1}" y2="${Y}" stroke="var(--line)" stroke-width="2"/>`;
 if(!opt.mini){s+=`<text x="26" y="${Y-6}" class="rhts">4</text><text x="26" y="${Y+20}" class="rhts">4</text>`;
  s+=`<line x1="${x0-4}" y1="${Y-22}" x2="${x0-4}" y2="${Y+22}" stroke="var(--ink)" stroke-width="2"/><line x1="${x1-6}" y1="${Y-22}" x2="${x1-6}" y2="${Y+22}" stroke="var(--ink)" stroke-width="2"/><line x1="${x1}" y1="${Y-22}" x2="${x1}" y2="${Y+22}" stroke="var(--ink)" stroke-width="5"/>`}
 // beat counts that no note starts on, so the held beats stay counted
 for(let b=0;b<beats;b++)if(!list.some(e=>e.t===b*12))s+=`<text x="${xa(b*12)}" y="${Y+40}" class="rhsy dim">(${b+1})</text>`;
 const groups={};list.forEach((e,i)=>{(groups[e.g]=groups[e.g]||[]).push(i)});
 let beams='';
 Object.values(groups).forEach(ix=>{const notes=ix.filter(i=>!list[i].rest&&list[i].len<12);
  const beamed=notes.length>=2&&ix.every(i=>list[i].len<12);
  if(beamed){const sx=i=>xa(list[i].t)+6.8,a=sx(notes[0]),b=sx(notes[notes.length-1]);
   beams+=`<rect x="${a-1}" y="34" width="${b-a+2}" height="6" fill="var(--ink)"/>`;
   for(let k=0;k<notes.length;k++){const i=notes[k];if(list[i].len>3)continue;
    const prev=k>0&&list[notes[k-1]].len<=3,next=k<notes.length-1&&list[notes[k+1]].len<=3;
    if(next)beams+=`<rect x="${sx(i)-1}" y="44" width="${sx(notes[k+1])-sx(i)+2}" height="5" fill="var(--ink)"/>`;
    else if(!prev){const left=k===notes.length-1,x=sx(i);beams+=`<rect x="${left?x-11:x-1}" y="44" width="12" height="5" fill="var(--ink)"/>`}}
   if(list[ix[0]].trip)beams+=`<text x="${(a+b)/2}" y="27" class="rhsy">3</text>`;
   notes.forEach(i=>list[i].beamed=true)}
  });
 list.forEach((e,i)=>{const x=xa(e.t);let g=`<g class="rn" data-k="${i}">`;
  if(e.rest)g+=rest(x,e.len);
  else{g+=head(x,e.len>=24);g+=`<line x1="${x+6.8}" y1="${Y-2}" x2="${x+6.8}" y2="34" stroke="currentColor" stroke-width="2"/>`;
   if(e.len<12&&!e.beamed)g+=flag(x+6.8,e.len<=3?2:1);
   if(e.len===18||e.len===9)g+=`<circle cx="${x+15}" cy="${Y-3}" r="2.6" fill="currentColor"/>`}
  g+=`<text x="${x}" y="${Y+40}" class="rhsy${e.rest?' dim':''}">${e.rest?'('+syl(e.t)+')':syl(e.t)}</text>`;
  s+=g+'</g>'});
 s+=beams+(opt.extra||'')+'</svg>';list.forEach(e=>delete e.beamed);return s}
function draw(extra){$('rhStaff').innerHTML=svgBar(ev,{extra,label:'One bar of rhythm: '+ev.map(e=>(e.rest?'rest on ':'')+syl(e.t)).join(', ')})}
const mark=(i,c)=>{const g=document.querySelector('#rhStaff .rn[data-k="'+i+'"]');if(g){g.classList.remove('now','ok','near','miss');if(c)g.classList.add(c)}};

// ---------- sound ----------
function tock(t,len){const c=ctx();if(VOICE!=='synth'&&sampleNote('mute',55,t,Math.min(.4,Math.max(.09,len*.7)),{vel:1,rel:.04}))return;try{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter();
 o.type='triangle';o2.type='square';o.frequency.value=392;o2.frequency.value=196;g2.gain.value=.08;lp.type='lowpass';lp.frequency.value=2200;
 const end=Math.min(.45,Math.max(.09,len*.7));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.32,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+end);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(AUD.bus||c.destination);o.start(t);o2.start(t);o.stop(t+end+.05);o2.stop(t+end+.05);
 const nd={o,o2,g};AUD.nodes.add(nd);o.onended=()=>AUD.nodes.delete(nd)}catch(e){}}

// ---------- playing and tapping ----------
// R.mode: 'listen' or 'tap'; R.ph: wait (before the count-in bar), count (count-in bar running), play, rec, end
const R={mode:null,ph:null,mine:false,barT:0,beat:.6,taps:[],timers:[]};
const later=(f,ms)=>R.timers.push(setTimeout(f,Math.max(0,ms)));
function meterNow(){const t=parseInt(($('mTop')||{}).textContent,10),b=parseInt(($('mBot')||{}).textContent,10);return {t:t||4,b:b||4}}
function setStat(t){$('rhStat').textContent=t}
function halt(msg){R.timers.forEach(clearTimeout);R.timers=[];if(R.mine&&H.metroRunning())H.stop();R.mode=null;R.ph=null;R.mine=false;
 $('rhListen').setAttribute('aria-pressed','false');$('rhListen').textContent='▶ Listen';$('rhTry').setAttribute('aria-pressed','false');$('rhTry').textContent='Tap it';
 $('rhPad').classList.remove('live');ev.forEach((e,i)=>{const g=document.querySelector('#rhStaff .rn[data-k="'+i+'"]');if(g)g.classList.remove('now')});if(msg!=null)setStat(msg)}
function go(mode){if(R.mode){const was=R.mode;halt('');if(was===mode)return}
 if(mode==='listen'&&!waitSounds.ok){waitSounds(VOICE==='synth'?'synth':'mute',()=>{waitSounds.ok=1;go(mode);waitSounds.ok=0},$('rhListen'));return}
 unlockAudio(true);const m=meterNow();if(m.t!==4||m.b!==4)H.setMeter(4,4);
 draw();$('rhRes').innerHTML='';R.mode=mode;R.ph='wait';R.taps=[];R.barT=0;
 const b=$(mode==='listen'?'rhListen':'rhTry');b.setAttribute('aria-pressed','true');b.textContent='■ Stop';
 setStat(mode==='listen'?'Count in: four clicks, then the rhythm plays.':'Count in: four clicks, then tap the rhythm on the pad.');
 if(!H.metroRunning()){R.mine=true;H.start()}}
function onTick(t,i,per,td,lv){if(!R.mode)return;const c=ctx(),bar=per*td,ms=(t-c.currentTime)*1000;
 if(lv>=0&&(R.ph==='count')){const n=Math.round(i*td/(bar/4))+1;later(()=>{if(R.ph==='count')setStat((R.mode==='tap'?'Get ready: ':'Count in: ')+n+(n<4?'…':''))},ms)}
 if(i!==0)return;
 if(R.ph==='wait'){R.ph='count';const n=1;later(()=>{if(R.ph==='count')setStat((R.mode==='tap'?'Get ready: ':'Count in: ')+n+'…')},ms);return}
 if(R.ph==='count'||(R.ph==='play'&&st.loop)){R.barT=t;R.beat=bar/4;
  if(R.mode==='listen'){R.ph='play';later(()=>setStat(st.loop?'Playing on a loop. Count along.':'Playing. Count along.'),ms);
   ev.forEach((e,k)=>{const at=t+e.t/12*R.beat;if(!e.rest)tock(at,e.len/12*R.beat);
    later(()=>mark(k,'now'),(at-c.currentTime)*1000);later(()=>mark(k,null),(at+e.len/12*R.beat-c.currentTime)*1000-30)})}
  else{R.ph='rec';later(()=>{setStat('Tap now.');$('rhPad').classList.add('live')},ms-60)}
  return}
 if(R.ph==='play'){R.ph='end';later(()=>halt('Press Tap it when you are ready to try it yourself.'),ms);return}
 if(R.ph==='rec'){R.ph='end';later(()=>{$('rhPad').classList.remove('live');score()},ms+R.beat*520);later(()=>{if(R.mine&&H.metroRunning())H.stop();R.mine=false},ms+300)}}
H.onTick(onTick);
function tap(){if(!R.mode||R.mode!=='tap')return;const c=ctx(),lat=(c.outputLatency||c.baseLatency||0);
 const t=c.currentTime-lat;if(R.ph==='rec'||(R.ph==='end'&&t<R.barT+4.5*R.beat))R.taps.push(t);
 const p=$('rhPad');p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit')}
// the taps that came before this try's bar belong to nobody; keep only those near the bar
function score(){const beat=R.beat,t0=R.barT,notes=ev.map((e,i)=>({i,e,at:t0+e.t/12*beat})).filter(n=>!n.e.rest);
 const taps=R.taps.filter(t=>t>t0-beat*.5&&t<t0+4*beat+beat*.5).sort((a,b)=>a-b),used=new Set();
 const good=Math.max(.07,beat*.12),near=Math.max(.13,beat*.22);
 const res=notes.map((n,k)=>{const prev=k?notes[k-1].at:-1e9,next=k<notes.length-1?notes[k+1].at:1e9,win=Math.min(near*1.6,(n.at-prev)/2,(next-n.at)/2);
  let bi=-1,bd=1e9;taps.forEach((t,j)=>{if(used.has(j))return;const d=t-n.at;if(Math.abs(d)<=win&&Math.abs(d)<Math.abs(bd)){bd=d;bi=j}});
  if(bi<0)return {n,k:'miss'};used.add(bi);return {n,d:bd,k:Math.abs(bd)<=good?'ok':Math.abs(bd)<=near?'near':'miss',tap:taps[bi]}});
 const extra=taps.filter((t,j)=>!used.has(j));
 res.forEach(r=>mark(r.n.i,r.k));
 const tx=t=>xAt((t-t0)/beat*12);let marks='';
 res.forEach(r=>{if(r.tap!=null){const x=Math.max(X0,Math.min(X1,tx(r.tap)));marks+=`<path d="M${x} 6 L${x} 20" stroke="var(--${r.k==='ok'?'go':r.k==='near'?'major':'tritone'})" stroke-width="3" stroke-linecap="round"/>`}});
 extra.forEach(t=>{const x=Math.max(X0,Math.min(X1,tx(t)));marks+=`<path d="M${x-5} 8 L${x+5} 18 M${x+5} 8 L${x-5} 18" stroke="var(--tritone)" stroke-width="2.6" stroke-linecap="round"/>`});
 const keep=res.map(r=>r.k);draw(marks);res.forEach((r,j)=>mark(r.n.i,keep[j]));
 const ok=res.filter(r=>r.k==='ok').length,all=res.length,clean=ok===all&&!extra.length;
 const where=r=>{const s=syl(r.n.e.t);return /^\d$/.test(s)?'beat '+s:'the '+s+' of '+(Math.floor(r.n.e.t/12)+1)};
 const bad=res.find(r=>r.k!=='ok');let tip='';
 if(bad)tip=bad.d==null?'You missed the note on '+where(bad)+'.':'The note on '+where(bad)+' was '+(Math.abs(bad.d)>near?'too ':'a little ')+(bad.d<0?'early':'late')+'.';
 else if(extra.length)tip=extra.length===1?'One extra tap where no note starts.':extra.length+' extra taps where no note starts.';
 const ds=res.filter(r=>r.d!=null).map(r=>r.d),mean=ds.length?ds.reduce((a,b)=>a+b,0)/ds.length:0;
 let lag='';if(ds.length>=3&&Math.abs(mean)>.05&&res.filter(r=>r.d!=null&&Math.sign(r.d)===Math.sign(mean)).length>=ds.length-1)
  lag=' On average your taps were '+Math.round(Math.abs(mean)*1000)+' ms '+(mean>0?'late':'early')+'.'+(mean>0?' Bluetooth headphones add delay, so the phone speaker or wired headphones work best here.':'');
 if(clean){streak++;const b=st.best[st.lv]||0;if(streak>b){st.best[st.lv]=streak;save()}}else streak=0;
 const best=st.best[st.lv]||0;
 $('rhRes').innerHTML=`<p class="rhsum ${clean?'good':''}"><b>${clean?'Spot on.':ok+' of '+all+' notes on time.'}</b> ${clean?(streak>1?streak+' clean bars in a row.':'Every note on time.'):tip}${lag}</p>`+
  `<p class="cap">Marks above the staff show your taps: green on time, amber close, pink off or extra.${best?' Best run at this level: '+best+' clean bar'+(best>1?'s':'')+' in a row.':''}</p>`;
 halt(clean?'Press New rhythm for the next one'+(st.lv<LV.length-1&&streak>=3?', or try the next level.':'.'):'Press Listen to hear it again, or Tap it to try again.')}

// ---------- controls ----------
function lvUi(){btns('rhLvl',LV.map((l,i)=>(i+1)+'. '+l.n),st.lv,i=>{st.lv=i;streak=0;save();lvUi();fresh()});$('rhAbout').textContent=LV[st.lv].a}
function fresh(){halt('');make();draw();$('rhRes').innerHTML='';setStat('Count it out loud, press Listen to check, then Tap it.')}
$('rhListen').onclick=()=>go('listen');
$('rhTry').onclick=()=>go('tap');
$('rhNew').onclick=fresh;
$('rhLoop').onclick=()=>{st.loop=!st.loop;$('rhLoop').setAttribute('aria-pressed',String(st.loop));$('rhLoop').textContent='↻ Loop: '+(st.loop?'on':'off');};
$('rhPad').addEventListener('pointerdown',e=>{e.preventDefault();tap()});
$('rhPad').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tap()}});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;
 if(e.key==='f'||e.key==='j'||e.key==='F'||e.key==='J'){e.preventDefault();tap()}});

// little pictures for the counting table
document.querySelectorAll('[data-cell]').forEach(el=>{const k=el.dataset.cell,c=C[k];if(!c)return;let t=0;
 const list=c.e.map((x,j)=>{const e={t,len:x[0],rest:!!x[1],g:0,trip:!!c.t};t+=x[0];return e});
 el.innerHTML=svgBar(list,{mini:1,w:c.b===2?220:140,x0:6,x1:c.b===2?214:134,beats:c.b,h:128,label:el.dataset.say||k})});

lvUi();make();draw();setStat('Count it out loud, press Listen to check, then Tap it.');
})();
setTimeout(()=>{try{if(VOICE!=='synth')loadVoice('mute')}catch(e){}},1500);
