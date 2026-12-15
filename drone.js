// Fret & Key drone and modes: a drone on any root (an organ pad or a tanpura-style pluck cycle), the seven modes laid out
// against it with their formula, colour note and parent major, a playable neck, and a quiz that plays a mode over a drone.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('drone');if(!root)return;

const MODES=[
 {n:'Ionian',k:'major',s:[0,2,4,5,7,9,11],c:11,off:0,mood:'Bright and settled: the major scale. Every other mode is heard against it.',why:'Sitting a half step under the root, it pulls back up to it.'},
 {n:'Dorian',k:'minor',s:[0,2,3,5,7,9,10],c:9,off:2,mood:'Minor, but warmer and more hopeful than natural minor. Heard in funk, soul, jazz and many rock solos.',why:'Natural minor has a ♭6. Raising it lifts the minor sound.'},
 {n:'Phrygian',k:'minor',s:[0,1,3,5,7,8,10],c:1,off:4,mood:'Dark and tense, with a Spanish or heavy metal flavour.',why:'Just a half step above the root, it gives the dark, tense sound.'},
 {n:'Lydian',k:'major',s:[0,2,4,6,7,9,11],c:6,off:5,mood:'Bright and floating, almost dreamy. Common in film music.',why:'Raising the 4th makes major sound even brighter.'},
 {n:'Mixolydian',k:'major',s:[0,2,4,5,7,9,10],c:10,off:7,mood:'Major but relaxed and bluesy. Heard all over rock, blues and folk.',why:'Lowering the 7th takes the edge off major.'},
 {n:'Aeolian',k:'minor',s:[0,2,3,5,7,8,10],c:8,off:9,mood:'Sad and serious: the natural minor scale.',why:'It gives minor its heavy, sad pull.'},
 {n:'Locrian',k:'dim',s:[0,1,3,5,6,8,10],c:6,off:11,mood:'Unstable. It has no perfect 5th, so it never settles, even over a drone. Mostly used over half-diminished chords.',why:'It clashes with the drone\'s 5th, so the mode never settles.'}
];
const ORD=['1st','2nd','3rd','4th','5th','6th','7th'];
const DEG=(m,x)=>({0:'1',1:'♭2',2:'2',3:'♭3',4:'3',5:'4',6:m.n==='Lydian'?'♯4':'♭5',7:'5',8:'♭6',9:'6',10:'♭7',11:'7'})[x];
const ROOTS=RMAJ;
const LEVELS=[
 {n:'Major or minor',m:[0,5]},
 {n:'Four common modes',m:[0,4,1,5]},
 {n:'Six modes',m:[0,3,4,1,5,2]},
 {n:'All seven',m:[0,1,2,3,4,5,6]}
];
const KEY='fk-drone';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const qr=parseInt(qs.get('r'),10),qm=parseInt(qs.get('m'),10),ql=parseInt(qs.get('lvl'),10);
const st={r:ok(qr,12)?qr:ok(S.r,12)?S.r:2,m:ok(qm,7)?qm:ok(S.m,7)?S.m:1,snd:S.snd===1?1:0,five:S.five!==false,vol:typeof S.vol==='number'?S.vol:.6,
 lv:ok(ql,4)?ql:ok(S.lv,4)?S.lv:0,best:S.best&&typeof S.best==='object'?S.best:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const low=pc=>{let m=36+pc;if(m<40)m+=12;return m};      // drone root between low E and the D♯ above it
// Each mode is spelled from whichever name of its root gives the fewest sharps and flats (C♯ Dorian, not D♭ Dorian).
const ALT={1:['D♭','C♯'],3:['E♭','D♯'],6:['F♯','G♭'],8:['A♭','G♯'],10:['B♭','A♯']};
const accs=ns=>ns.join('').replace(/[^♯♭]/g,'').length;
const rootName=(r,m)=>{const c=ALT[r]||[ROOTS[r]];let best=c[0],bn=99;c.forEach(n=>{const k=accs(MODES[m].s.map((x,i)=>spell(n,i,x)));if(k<bn){bn=k;best=n}});return best};
const nameOf=(r,m)=>rootName(r,m)+' '+MODES[m].n;
const spelled=(r,m)=>{const md=MODES[m],n=rootName(r,m);return md.s.map((x,i)=>spell(n,i,x))};

// ---------- the drone ----------
const DR={on:false,g:null,nodes:[],timer:null,next:0,i:0,pc:null};
function masterGain(){const c=ctx();const g=c.createGain();g.gain.value=.0001;g.connect(AUD.bus||c.destination);return g}
function organVoice(m,dest,lvl){const c=ac,f=440*Math.pow(2,(m-69)/12),lp=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
 lp.type='lowpass';lp.frequency.value=700+m*4;lp.Q.value=.6;g.gain.value=lvl;
 const os=[['sawtooth',f,.0],['sawtooth',f,4],['triangle',f/2,0]].map(([t,fr,dt])=>{const o=c.createOscillator();o.type=t;o.frequency.value=fr;o.detune.value=dt;o.connect(lp);o.start();return o});
 lfo.frequency.value=.13+Math.random()*.08;lg.gain.value=180;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
 lp.connect(g);g.connect(dest);return [...os,lfo]}
function pluck(m,t,dest,lvl){const c=ac,f=440*Math.pow(2,(m-69)/12),lp=c.createBiquadFilter(),bp=c.createBiquadFilter(),g=c.createGain(),bg=c.createGain();
 lp.type='lowpass';lp.Q.value=1.2;lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(700,t+1.6);
 bp.type='bandpass';bp.frequency.value=f*9;bp.Q.value=4;bg.gain.setValueAtTime(.0001,t);bg.gain.exponentialRampToValueAtTime(.35,t+.25);bg.gain.exponentialRampToValueAtTime(.0001,t+3.6);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(lvl,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+4.2);
 [0,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.connect(bp);o.start(t);o.stop(t+4.3)});
 lp.connect(g);bp.connect(bg);bg.connect(g);g.connect(dest)}
function droneStart(){if(DR.on)droneStop(true);unlockAudio(true);ctx();
 DR.g=masterGain();DR.on=true;DR.pc=st.r;const m=low(st.r),c=ac,now=c.currentTime;
 DR.g.gain.setValueAtTime(.0001,now);DR.g.gain.exponentialRampToValueAtTime(level(),now+.8);
 if(st.snd===0){DR.nodes=[...organVoice(m,DR.g,.16),...organVoice(m+12,DR.g,.1),...(st.five?organVoice(m+7,DR.g,.1):[])]}
 else{DR.next=now+.05;DR.i=0;const cyc=st.five?[m+7,m+12,m+12,m]:[m+12,m+12,m+12,m],gap=[.8,.8,.8,1.2];
  const pump=()=>{if(!DR.on)return;while(DR.next<ac.currentTime+.6){pluck(cyc[DR.i%4],DR.next,DR.g,DR.i%4===3?.2:.15);DR.next+=gap[DR.i%4];DR.i++}};
  pump();DR.timer=setInterval(pump,150)}
 drawDrone()}
function droneStop(quick){if(!DR.on)return;DR.on=false;clearInterval(DR.timer);const g=DR.g,ns=DR.nodes,c=ac,now=c.currentTime,len=quick?.08:.5;
 try{g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(Math.max(.0001,g.gain.value),now);g.gain.exponentialRampToValueAtTime(.0001,now+len)}catch(e){}
 setTimeout(()=>{ns.forEach(o=>{try{o.stop()}catch(e){}});try{g.disconnect()}catch(e){}},len*1000+120);DR.nodes=[];drawDrone()}
function level(){return Math.max(.0002,st.vol*.9)}
function drawDrone(){const b=$('dGo');b.textContent=DR.on?'■ Stop drone':'▶ Start drone';b.setAttribute('aria-pressed',String(DR.on));
 $('dNow').textContent=DR.on?'Drone on '+ROOTS[DR.pc]+(st.five?' with its 5th':'')+'. Play or sing the notes of the mode over it.':'The drone is off.';
 root.classList.toggle('playing',DR.on)}
$('dGo').onclick=()=>{if(DR.on)droneStop();else droneStart()};
$('dVol').value=Math.round(st.vol*100);
$('dVol').oninput=e=>{st.vol=e.target.value/100;save();if(DR.on&&DR.g){DR.g.gain.cancelScheduledValues(ac.currentTime);DR.g.gain.setTargetAtTime(level(),ac.currentTime,.05)}};
function drawOpts(){btns('dRoot',ROOTS,st.r,i=>{st.r=i;save();if(DR.on)droneStart();drawMode()});
 btns('dSnd',['Organ','Tanpura'],st.snd,i=>{st.snd=i;save();drawOpts();if(DR.on)droneStart()});
 btns('dFive',['Root only','Root and 5th'],st.five?1:0,i=>{st.five=i===1;save();drawOpts();if(DR.on)droneStart()})}

// ---------- the mode ----------
function drawMode(){btns('dMode',MODES.map(m=>m.n),st.m,i=>{st.m=i;save();drawMode()});
 const md=MODES[st.m],notes=spelled(st.r,st.m),name=nameOf(st.r,st.m);
 $('dName').textContent=name;$('dMood').textContent=md.mood;
 const f=$('dForm');f.innerHTML='';md.s.forEach((x,i)=>{const s=document.createElement('button');s.type='button';s.className='dchip'+(x===md.c?' col':'')+(i===0?' root':'');
  s.innerHTML='<b>'+DEG(md,x)+'</b><span>'+notes[i]+'</span>';s.setAttribute('aria-label',DEG(md,x)+', '+notes[i]+(x===md.c?', the colour note':'')+'. Play it.');
  s.onclick=()=>{unlockAudio(false);tone(melo(st.r)+x,0,1.6)};f.appendChild(s)});
 const parName=spell(rootName(st.r,st.m),(7-st.m)%7,(12-md.off)%12);
 $('dCol').innerHTML='The colour note is <b>'+DEG(md,md.c)+' ('+notes[md.s.indexOf(md.c)]+')</b>. '+md.why+' Lean on it over the drone to hear what makes '+md.n+' different.';
 $('dPar').textContent=st.m===0?name+' is the same as '+rootName(st.r,0)+' major.':name+' uses the same notes as '+parName+' major, starting from its '+ORD[st.m]+' note.';
 const map={};md.s.forEach(x=>{map[x]=[DEG(md,x),x===0?'root':x===md.c?'go':FAM[x]]});
 drawFret('dNeck',st.r,map,name);
 try{history.replaceState(null,'','drone.html?r='+st.r+'&m='+st.m)}catch(e){}}
const melo=pc=>52+((pc-4+12)%12);   // scale register: low E string octave up to the D♯ above
const RUN={on:false,t:[],g:null};
function runScale(r,m,btn,done){stopRun();unlockAudio(true);ctx();const md=MODES[m],b=melo(r),seq=[...md.s.map(x=>b+x),b+12,...md.s.slice().reverse().map(x=>b+x)],dt=.42,c=ac,t0=c.currentTime+.15;
 const useDrone=!(DR.on&&DR.pc===r);let tmp=null,ns=[];
 if(useDrone){tmp=masterGain();tmp.gain.setValueAtTime(.0001,t0-.1);tmp.gain.exponentialRampToValueAtTime(.4,t0+.3);
  ns=[...organVoice(low(r),tmp,.15),...organVoice(low(r)+7,tmp,.09)]}
 const lead=1.0;seq.forEach((n,i)=>tone(n,0,.5,t0+lead+i*dt));
 const end=t0+lead+seq.length*dt+.6;
 if(tmp){tmp.gain.setValueAtTime(.4,end-.4);tmp.gain.exponentialRampToValueAtTime(.0001,end)}
 RUN.on=true;RUN.g=tmp;RUN.ns=ns;RUN.btn=btn;if(btn){btn.dataset.label=btn.textContent;btn.textContent='■ Stop';btn.setAttribute('aria-pressed','true')}
 RUN.t.push(setTimeout(()=>{stopRun();if(done)done()},(end-c.currentTime)*1000+150))}
function stopRun(){RUN.t.forEach(clearTimeout);RUN.t=[];if(!RUN.on)return;RUN.on=false;try{stopSound()}catch(e){}
 if(RUN.g){const g=RUN.g,ns=RUN.ns;try{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(.0001,ac.currentTime,.05)}catch(e){}setTimeout(()=>{ns.forEach(o=>{try{o.stop()}catch(e){}});try{g.disconnect()}catch(e){}},400)}
 if(RUN.btn){RUN.btn.textContent=RUN.btn.dataset.label;RUN.btn.setAttribute('aria-pressed','false')}RUN.btn=null}
$('dPlay').onclick=e=>{if(RUN.on&&RUN.btn===e.currentTarget){stopRun();return}runScale(st.r,st.m,e.currentTarget)};

// ---------- quiz ----------
const Q={r:0,m:0,done:false,streak:0,asked:false};
function drawLv(){btns('qLv',LEVELS.map(l=>l.n),st.lv,i=>{st.lv=i;save();drawLv();newQ(false)});
 const b=st.best[st.lv]||0;$('qBest').textContent=b?'Best streak at this level: '+b:''}
function opts(){const box=$('qOpts');box.innerHTML='';LEVELS[st.lv].m.slice().sort((a,b)=>a-b).forEach(mi=>{const b=document.createElement('button');b.type='button';b.dataset.m=mi;
 b.textContent=st.lv===0?(mi===0?'Major (Ionian)':'Minor (Aeolian)'):MODES[mi].n;b.disabled=!Q.asked;b.onclick=()=>answer(mi,b);box.appendChild(b)})}
function newQ(play){const pool=LEVELS[st.lv].m;let m;do{m=pool[Math.floor(Math.random()*pool.length)]}while(pool.length>1&&m===Q.m&&Math.random()<.6);
 Q.m=m;Q.r=Math.floor(Math.random()*12);if(play&&DR.on)droneStop(true);Q.done=false;Q.tries=0;Q.asked=!!play;opts();$('qRes').textContent=play?'Listen to the drone, then the scale. Which mode is it?':'Press Play to hear a mode over a drone.';$('qRes').className='qres';
 $('qNext').hidden=true;$('qAgain').hidden=!play;if(play)runScale(Q.r,Q.m,null)}
function answer(mi,b){if(Q.done)return;Q.tries++;
 if(mi===Q.m){Q.done=true;b.classList.add('ok');if(Q.tries===1){Q.streak++;if(Q.streak>(st.best[st.lv]||0)){st.best[st.lv]=Q.streak;save()}}else Q.streak=0;
  const md=MODES[Q.m];$('qRes').textContent='Yes, '+nameOf(Q.r,Q.m)+'. Its colour note is the '+DEG(md,md.c)+'.'+(Q.streak>1?' Streak: '+Q.streak+'.':'');$('qRes').className='qres good';
  [...$('qOpts').children].forEach(x=>x.disabled=true);$('qNext').hidden=false;drawLv()}
 else{b.classList.add('no');b.disabled=true;Q.streak=0;const md=MODES[mi];
  $('qRes').textContent='Not '+md.n+'. '+hint(mi,Q.m);$('qRes').className='qres bad'}}
function hint(wrong,right){const a=MODES[wrong],b=MODES[right];
 if(a.k!==b.k&&b.k!=='dim')return 'Listen to the 3rd first: this one sounds '+(b.k==='major'?'major':'minor')+'.';
 if(b.k==='dim')return 'Listen for the 5th: something about this one never settles.';
 return 'It is '+b.k+'. Listen for the note that differs: '+(b.k==='major'?'the 4th and the 7th':'the 2nd and the 6th')+'.'}
$('qPlay').onclick=()=>newQ(true);
$('qAgain').onclick=()=>runScale(Q.r,Q.m,null);
$('qNext').onclick=()=>newQ(true);
$('qShow').onclick=()=>{st.r=Q.r;st.m=Q.m;save();drawOpts();drawMode();$('dMode').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};

document.addEventListener('visibilitychange',()=>{if(document.hidden){droneStop(true);stopRun()}});
drawOpts();drawDrone();drawMode();drawLv();newQ(false);
if(qs.get('quiz')==='1')setTimeout(()=>$('quiz').scrollIntoView({block:'start'}),50);
})();
