// Fret & Key "Play it back": hear a short melody from one scale position, then find it on the neck by ear.
// It starts on a note that is shown; you tap the rest in order. Any place on the neck with the right pitch counts.
(function(){
'use strict';
const root=$('ec');if(!root)return;
const SCALES=[{n:'Minor pentatonic',iv:[0,3,5,7,10],mi:true},{n:'Major pentatonic',iv:[0,2,4,7,9],mi:false},{n:'Major',iv:[0,2,4,5,7,9,11],mi:false}];
const LV=[{n:'Level 1',d:'3 notes, each one next door in the box',len:3,leap:1},{n:'Level 2',d:'4 notes, small skips',len:4,leap:2},
 {n:'Level 3',d:'5 notes, bigger skips',len:5,leap:3},{n:'Level 4',d:'6 notes, anywhere in the box',len:6,leap:4}];
const SN=['low E','A','D','G','B','high E'];
const KEY='fk-echo';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={r:ok(qi('r'),12)?qi('r'):ok(S.r,12)?S.r:9,s:ok(qi('s'),3)?qi('s'):ok(S.s,3)?S.s:0,lv:ok(qi('lvl'),4)?qi('lvl'):ok(S.lv,4)?S.lv:0,
 pos:ok(qi('pos')-1,7)?qi('pos'):ok(S.pos-1,7)?S.pos:1,box:S.box!==false,best:S.best&&typeof S.best==='object'?S.best:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// the scale's positions, as in the Scale finder: 2 notes a string for 5-note scales, 3 for 7-note scales
function positions(r,iv){const n=iv.length,nps=n===5?2:3,pcs=new Set(iv.map(v=>mod12(r+v)));
 return iv.map(v=>{let m=LOWM[0]+mod12(r+v-LOWM[0]);const out=[];for(let s=0;s<6;s++)for(let j=0;j<nps;j++){if(s||j){m++;while(!pcs.has(mod12(m)))m++}out.push({s,m})}
  let fr=out.map(d=>d.m-LOWM[d.s]);if(Math.min(...fr)<0)fr=fr.map(f=>f+12);return out.map((d,i)=>({s:d.s,f:fr[i],m:LOWM[d.s]+fr[i]}))})}
const sc=()=>SCALES[st.s],keyName=()=>(sc().mi?RMIN:RMAJ)[st.r];
function noteName(m){const iv=sc().iv,x=mod12(m-st.r),i=iv.indexOf(x),LO={5:sc().mi?[0,2,3,4,6]:[0,1,2,4,5],7:[0,1,2,3,4,5,6]}[iv.length];return i<0?'':spell(keyName(),LO[i],x)}
let P=[],WIN=[0,4];
function place(){const ps=positions(st.r,sc().iv);if(st.pos>ps.length)st.pos=1;P=ps[st.pos-1].slice().sort((a,b)=>a.m-b.m);
 const fs=P.map(d=>d.f);WIN=[Math.max(0,Math.min(...fs)-1),Math.max(...fs)+1]}

// ---------- the round ----------
const R={mel:[],at:1,wrong:0,first:true,done:false,marks:[],score:0,tries:0,streak:0};
function melody(){const L=LV[st.lv],homes=P.map((d,i)=>mod12(d.m-st.r)===0?i:-1).filter(i=>i>=0);
 // start on a home note near the middle of the box, then walk; no note twice in a row
 let i=homes.sort((a,b)=>Math.abs(a-P.length/2)-Math.abs(b-P.length/2))[Math.random()<.6?0:Math.min(1,homes.length-1)];const out=[i];
 while(out.length<L.len){let st2=1+Math.floor(Math.random()*L.leap);if(Math.random()<.5)st2=-st2;let j=i+st2;
  if(j<0||j>=P.length)j=i-st2;if(j<0||j>=P.length||P[j].m===P[i].m)continue;out.push(j);i=j}
 return out.map(k=>P[k])}
function newRound(){R.mel=melody();R.at=1;R.wrong=0;R.first=true;R.done=false;R.marks=[{s:R.mel[0].s,f:R.mel[0].f,c:'',t:noteName(R.mel[0].m)}];
 $('ecRes').textContent='It starts on the lit note, '+noteName(R.mel[0].m)+'. Tap the other '+(R.mel.length-1)+' notes in order.';
 $('ecShow').hidden=true;$('ecNext').hidden=true;drawNeck();drawProgress();setTimeout(()=>hear(1),250)}
function hear(speed){const d=speed>1?.75:.5;stopSound();R.mel.forEach((n,k)=>tone(n.m,k*d,d*1.6));hush(R.mel.length*d+d*1.6)}
function drawProgress(){$('ecDots').innerHTML=R.mel.map((n,k)=>'<span class="ecdot'+(k<R.at?' got':'')+(k===R.at&&!R.done?' cur':'')+'">'+(k<R.at||R.done?noteName(n.m):'')+'</span>').join('');
 $('ecDots').setAttribute('aria-label',R.done?'The melody: '+R.mel.map(n=>noteName(n.m)).join(', '):'Note '+(R.at+1)+' of '+R.mel.length)}
function tap(s,f,quiet){const m=LOWM[s]+f;if(!quiet)tone(m,0,.7);if(R.done)return;const want=R.mel[R.at];
 if(m===want.m){R.marks=R.marks.filter(k=>k.c!=='no');R.marks.push({s,f,c:'ok',t:noteName(m)});R.at++;
  if(R.at>=R.mel.length){R.done=true;R.tries++;if(R.first){R.score++;R.streak++}else R.streak=0;
   const k=st.s+':'+st.lv;if(R.streak>(st.best[k]||0)){st.best[k]=R.streak;save()}
   $('ecRes').textContent=(R.first?'Yes, all of it by ear. ':'Got there. ')+'The melody was '+R.mel.map(n=>noteName(n.m)).join(', ')+'.';
   $('ecShow').hidden=true;$('ecNext').hidden=false;$('ecNext').focus();setTimeout(()=>hear(1),400)}
  else $('ecRes').textContent='Right. Now note '+(R.at+1)+' of '+R.mel.length+'.'}
 else{R.first=false;R.wrong++;R.marks=R.marks.filter(k=>k.c!=='no');R.marks.push({s,f,c:'no',t:''});
  const up=want.m>R.mel[R.at-1].m;$('ecRes').textContent='Not that one. Note '+(R.at+1)+' goes '+(up?'up':'down')+' from the one before'+(m===R.mel[R.at-1].m?'':m>want.m?', and it is lower than what you tapped':', and it is higher than what you tapped')+'.';
  if(R.wrong>=2)$('ecShow').hidden=false}
 drawMarks();drawProgress();drawScore()}
function showMe(){R.first=false;R.done=true;R.tries++;R.streak=0;R.marks=R.mel.map((n,k)=>({s:n.s,f:n.f,c:k<R.at?'ok':'show',t:noteName(n.m)}));R.at=R.mel.length;
 $('ecRes').textContent='Here it is: '+R.mel.map(n=>noteName(n.m)).join(', ')+'. Listen once more and play it yourself.';$('ecShow').hidden=true;$('ecNext').hidden=false;
 drawMarks();drawProgress();drawScore();hear(2)}
function drawScore(){const k=st.s+':'+st.lv;$('ecScore').textContent=R.tries?('First time right: '+R.score+' of '+R.tries+'. Streak '+R.streak+'. Best streak '+(st.best[k]||0)+'.'):(st.best[k]?'Best streak at this level: '+st.best[k]+'.':'')}

// ---------- the neck ----------
let NX=null,NY=null;
function drawNeck(){const [a,b]=WIN,n=b-a+1,fw=Math.max(46,520/n),x0=46,sh=32,y0=18,W=x0+(b-(a?a-1:0))*fw+12,Hh=y0+5*sh+28,base=a?a-1:0;
 const X=f=>f===0?x0-20:x0+(f-base-.5)*fw,Y=s=>y0+(5-s)*sh;NX=X;NY=Y;
 let g=`<svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="Guitar neck, frets ${a} to ${b}. Tap the notes of the melody.">`;
 g+=`<rect x="${x0}" y="${y0-8}" width="${W-x0-12}" height="${5*sh+16}" rx="4" fill="var(--t-peach)"/>`;
 for(let f=base+1;f<=b;f++)g+=`<line x1="${x0+(f-base)*fw}" y1="${y0-8}" x2="${x0+(f-base)*fw}" y2="${y0+5*sh+8}" stroke="var(--muted)" stroke-width="1.4" opacity=".55"/>`;
 if(!base)g+=`<rect x="${x0-4}" y="${y0-8}" width="5" height="${5*sh+16}" fill="var(--ink)"/>`;
 [3,5,7,9,15].forEach(f=>{if(f>base&&f<=b)g+=`<rect x="${X(f)-3}" y="${y0+2.5*sh-3}" width="6" height="6" transform="rotate(45 ${X(f)} ${y0+2.5*sh})" fill="var(--muted)" opacity=".22"/>`});
 if(b>=12&&base<12)[1.5,3.5].forEach(k=>g+=`<rect x="${X(12)-3}" y="${y0+k*sh-3}" width="6" height="6" transform="rotate(45 ${X(12)} ${y0+k*sh})" fill="var(--muted)" opacity=".22"/>`);
 for(let s=0;s<6;s++)g+=`<line x1="${base?x0:x0-34}" y1="${Y(s)}" x2="${W-12}" y2="${Y(s)}" stroke="var(--ink)" stroke-width="${1+(5-s)*.35}" opacity=".85"/><text x="${base?20:6}" y="${Y(s)+4}" class="fbsn">${SNM[s]}</text>`;
 for(let f=a;f<=b;f++)if(f)g+=`<text x="${X(f)}" y="${Hh-4}" text-anchor="middle" class="fbnum">${f}</text>`;
 if(st.box)P.forEach(d=>g+=mod12(d.m-st.r)?`<circle cx="${X(d.f)}" cy="${Y(d.s)}" r="6.5" fill="var(--paper,#fff)" stroke="var(--ink)" stroke-width="1.6" opacity=".55"/>`:`<circle cx="${X(d.f)}" cy="${Y(d.s)}" r="7" fill="var(--ink)" opacity=".5"/>`);
 for(let s=0;s<6;s++)for(let f=a;f<=b;f++)g+=`<rect class="fbcell" data-s="${s}" data-f="${f}" role="button" tabindex="0" aria-label="${SN[s]} string, ${f?'fret '+f:'open'}" x="${X(f)-(f===0?18:fw/2)}" y="${Y(s)-sh/2}" width="${f===0?36:fw}" height="${sh}" fill="transparent"/>`;
 g+='<g id="ecMarks"></g></svg>';$('ecNeck').innerHTML=g;
 $('ecNeck').querySelectorAll('.fbcell').forEach(el=>{const go=()=>tap(+el.dataset.s,+el.dataset.f);el.addEventListener('click',go);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});drawMarks()}
function drawMarks(){const el=$('ecMarks');if(!el)return;el.innerHTML=R.marks.map(k=>`<g class="fbm ${k.c}"><circle cx="${NX(k.f)}" cy="${NY(k.s)}" r="14"/><text x="${NX(k.f)}" y="${NY(k.s)+4.5}" text-anchor="middle">${k.t||''}</text></g>`).join('')}

// ---------- settings ----------
function drawOpts(){btns('ecScale',SCALES.map(x=>x.n),st.s,i=>{st.s=i;st.pos=1;restart()});
 btns('ecKey',RMAJ.map((x,i)=>sc().mi?RMIN[i]:x),st.r,i=>{st.r=i;restart()});
 const ps=positions(st.r,sc().iv);btns('ecPos',ps.map((x,i)=>String(i+1)),st.pos-1,i=>{st.pos=i+1;restart()});
 const box=$('ecLv');box.innerHTML='';LV.forEach((L,i)=>{const b=document.createElement('button');b.type='button';b.className='jpre';b.setAttribute('aria-pressed',String(st.lv===i));
  b.innerHTML='<b>'+L.n+'</b><span>'+L.d+'</span>';b.onclick=()=>{st.lv=i;restart()};box.appendChild(b)});
 $('ecBox').setAttribute('aria-pressed',String(st.box));
 $('ecWhere').textContent=keyName()+' '+sc().n.toLowerCase()+', position '+st.pos+', frets '+Math.min(...P.map(d=>d.f))+' to '+Math.max(...P.map(d=>d.f))+'.';
 try{history.replaceState(null,'','echo.html?r='+st.r+'&s='+st.s+'&pos='+st.pos+'&lvl='+st.lv+location.hash)}catch(e){}}
function restart(){save();place();R.score=0;R.tries=0;R.streak=0;drawOpts();newRound();drawScore()}
$('ecBox').onclick=()=>{st.box=!st.box;save();drawOpts();drawNeck()};
$('ecHear').onclick=()=>hear(1);$('ecSlow').onclick=()=>hear(2);$('ecShow').onclick=showMe;$('ecNext').onclick=newRound;
$('ecBoxHear').onclick=()=>{stopSound();const up=P.map(d=>d.m),all=up.concat(up.slice(0,-1).reverse());all.forEach((m,k)=>tone(m,k*.28,.5));hush(all.length*.28+.5)};
// ---------- answering on a real guitar: the microphone hears each new note (pitch by the tuner's FKTuner.yin) ----------
let mic=null,muteTill=0,lastM=-1,quietN=9,micHist=[];
function hush(sec){muteTill=performance.now()+sec*1000+350;micHist=[];lastM=-1}
function heardNote(m){if(R.done)return;const want=R.mel[R.at];
 $('ecHeard').textContent='Heard '+(noteName(m)||['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][mod12(m)]);
 if(m===want.m||(mod12(m)===mod12(want.m)&&Math.abs(m-want.m)===12)){tap(want.s,want.f,true);return}
 let p=P.find(d=>d.m===m);if(!p)for(let s=0;s<6&&!p;s++){const f=m-LOWM[s];if(f>=WIN[0]&&f<=WIN[1])p={s,f}}
 if(!p){const k=m+(m<want.m?12:-12);p=P.find(d=>d.m===k);if(!p)for(let s=0;s<6&&!p;s++){const f=k-LOWM[s];if(f>=WIN[0]&&f<=WIN[1])p={s,f}}}
 if(p)tap(p.s,p.f,true)}
function micLoop(){if(!mic)return;mic.raf=requestAnimationFrame(micLoop);
 mic.an.getFloatTimeDomainData(mic.buf);const T=window.FKTuner,r=T.yin(mic.buf,mic.an.context.sampleRate,.15),now=performance.now();
 if(now<muteTill)return;
 if(!(r.f>0)||r.rms<.012){if(++quietN>=4){micHist=[];lastM=-1}return}
 let m=Math.round(T.midiOf(r.f));while(m<38)m+=12;while(m>90)m-=12;
 micHist.push(m);if(micHist.length>3)micHist.shift();
 if(micHist.length<3||micHist.some(x=>x!==m))return;
 if(m!==lastM||quietN>=4){lastM=m;quietN=0;heardNote(m)}else quietN=0}
async function micOn(){const b=$('ecMic');if(mic){micOff();return}
 if(!window.FKTuner){$('ecHeard').textContent='Listening is not available here.';return}
 unlockAudio(true);const c=ctx(),m={};
 if(location.hash==='#echo-test'){// test hook: plays the rest of the melody into the listener only, one clean note at a time
  const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.value=0;o.connect(g);m.an=c.createAnalyser();m.an.fftSize=2048;g.connect(m.an);
  const t0=c.currentTime+.6;R.mel.slice(R.at).forEach((n,k)=>{const t=t0+k*.7;o.frequency.setValueAtTime(440*Math.pow(2,(n.m-69)/12),t);g.gain.setValueAtTime(.3,t);g.gain.setValueAtTime(0,t+.5)});
  o.start();m.stop=()=>{try{o.stop()}catch(e){}}}
 else{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('ecHeard').textContent='This browser cannot use the microphone.';return}
  b.disabled=true;$('ecHeard').textContent='Waiting for the microphone…';let st0;
  try{st0=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch(e){b.disabled=false;$('ecHeard').textContent=e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then try again.':'No microphone was found.';return}
  const src=c.createMediaStreamSource(st0);m.an=c.createAnalyser();m.an.fftSize=2048;src.connect(m.an);m.stop=()=>{try{src.disconnect()}catch(e){}st0.getTracks().forEach(t=>t.stop())}}
 m.buf=new Float32Array(m.an.fftSize);mic=m;b.disabled=false;b.setAttribute('aria-checked','true');quietN=9;micHist=[];lastM=-1;
 $('ecHeard').textContent='Listening. Play the next note.';micLoop()}
function micOff(){if(!mic)return;cancelAnimationFrame(mic.raf);mic.stop();mic=null;$('ecMic').setAttribute('aria-checked','false');$('ecHeard').textContent=''}
$('ecMic').onclick=micOn;
document.addEventListener('visibilitychange',()=>{if(document.hidden)micOff()});
place();drawOpts();R.mel=melody();R.at=1;R.marks=[{s:R.mel[0].s,f:R.mel[0].f,c:'',t:noteName(R.mel[0].m)}];drawNeck();drawProgress();drawScore();
$('ecRes').textContent='Press Hear it, then tap the notes on the neck. It starts on the lit note, '+noteName(R.mel[0].m)+'.';
})();
