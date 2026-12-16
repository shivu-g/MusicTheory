// Fret & Key note reader: learn to read notes on the treble staff the way guitar music is written
// (an octave above how it sounds). Name the note, or find it on the neck. Any correct place on the neck counts.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('nr');if(!root)return;

const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11],NATPC=[0,2,4,5,7,9,11];
const OPEN=[64,59,55,50,45,40],SN=['high e','B','G','D','A','low E'],SL=['e','B','G','D','A','E'];
const L=[
 {n:'Top three strings',s:[0,1,2],f:[0,3],acc:false,show:[0,5],a:'Notes on the G, B and high e strings, frets 0 to 3. They all sit on the staff itself.'},
 {n:'All six strings',s:[0,1,2,3,4,5],f:[0,3],acc:false,show:[0,5],a:'The whole first position, frets 0 to 3. The low notes hang below the staff on short ledger lines.'},
 {n:'Sharps and flats',s:[0,1,2,3,4,5],f:[0,4],acc:true,show:[0,5],a:'First position with sharps and flats. A sharp (♯) is one fret higher, a flat (♭) one fret lower.'},
 {n:'Up the neck',s:[0,1,2],f:[5,12],acc:false,show:[0,12],a:'Frets 5 to 12 on the top three strings. The notes climb above the staff on ledger lines.'}];
const KEY='fk-notereader';
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const qs=new URLSearchParams(location.search),ql=parseInt(qs.get('lvl'),10),qm=qs.get('mode');
const st={lv:Number.isInteger(ql)&&ql>=0&&ql<L.length?ql:Number.isInteger(S.lv)&&S.lv>=0&&S.lv<L.length?S.lv:0,
 mode:qm==='find'?1:qm==='name'?0:S.mode===1?1:0,best:S.best&&typeof S.best==='object'?S.best:{},runBest:S.runBest&&typeof S.runBest==='object'?S.runBest:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({lv:st.lv,mode:st.mode,best:st.best,runBest:st.runBest}))}catch(e){}};
const R={q:null,last:null,first:true,streak:0,done:false,marks:[],wrong:0,run:null,runN:0,timer:0,adv:0};

// ---------- notes ----------
// q = {m: sounding midi, l: letter index, a: -1/0/1, o: written octave}
function spell(m,pref){const pc=((m%12)+12)%12,w=m+12;let l,a=0;
 if(NATPC.includes(pc))l=LPC.indexOf(pc);else if(pref>0){l=LPC.indexOf(pc-1);a=1}else{l=LPC.indexOf((pc+1)%12);a=-1}
 const o=Math.floor((w-a)/12)-1;return {m,l,a,o}}
const nm=q=>LET[q.l]+(q.a>0?'♯':q.a<0?'♭':'');
const dn=q=>q.o*7+q.l;
function spots(m,a,b){const out=[];OPEN.forEach((om,s)=>{const f=m-om;if(f>=a&&f<=b)out.push({s,f})});return out}
function pool(){const lv=L[st.lv],set=new Set();lv.s.forEach(s=>{for(let f=lv.f[0];f<=lv.f[1];f++)set.add(OPEN[s]+f)});
 return [...set].filter(m=>lv.acc||NATPC.includes(m%12)).sort((x,y)=>x-y)}
function pick(){const p=pool();let m;for(let k=0;k<30;k++){m=p[Math.floor(Math.random()*p.length)];if(m!==R.last)break}
 R.last=m;return spell(m,Math.random()<.5?1:-1)}
let muteTill=0;const snd=m=>{try{unlockAudio(true);play('m:'+m)}catch(e){}muteTill=performance.now()+1300};

// ---------- drawing ----------
const G=12,YT=50,YB=YT+4*G,X0=0;
function clef(x,y,k){// G clef drawn as strokes; y = the G line, k = scale (1 = staff gap 10)
 return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path d="M2.2 1.6C-1.6 2.6-4.2-1.2-1.4-3.8C2.4-6.6 8-3 7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6C-11.8 2.2-9.6-6.4-3.4-12.2C1.8-17.2 6.8-22.4 6.2-30.6C5.8-36.8 2.6-40.6 0.2-37.6C-2.8-33.8-2.6-25 -0.6-16.6L4 12.2C5 18.2 0.4 21.6-3.4 18.4" stroke-width="2"/>
<path d="M7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6" stroke-width="3.2"/>
<circle cx="-2.6" cy="16.4" r="2.6" fill="currentColor" stroke="none"/></g>`}
function sharp(x,y){return `<g stroke="currentColor" stroke-linecap="round"><path d="M${x-2.6} ${y-11}v21M${x+2.6} ${y-12}v21" stroke-width="1.3"/><path d="M${x-6} ${y-2.5}l12-3.4M${x-6} ${y+4.5}l12-3.4" stroke-width="3"/></g>`}
function flat(x,y){return `<g stroke="currentColor" fill="none" stroke-linecap="round"><path d="M${x-3} ${y-15}v20" stroke-width="1.4"/><path d="M${x-3} ${y+5}C${x+1} ${y+2} ${x+7} ${y-2} ${x+5} ${y-5}C${x+3} ${y-8} ${x-1} ${y-5} ${x-3} ${y-2}" stroke-width="2.2"/></g>`}
function staff(notes,opt){opt=opt||{};const W=opt.w||220,H=164;
 let s=`<svg viewBox="0 0 ${W} ${H}" class="nrsvg" role="img" aria-label="${opt.label||'Treble staff'}">`;
 for(let i=0;i<5;i++)s+=`<line x1="4" y1="${YT+i*G}" x2="${W-4}" y2="${YT+i*G}" stroke="var(--string)" stroke-width="1.4"/>`;
 s+=clef(26,YB-G,1.22)+`<text x="23" y="${YB+40}" class="nr8">8</text>`;
 notes.forEach(n=>{const q=n.q,d=dn(q),x=n.x,y=YB-(d-30)*G/2,cls=n.cls?` class="${n.cls}"`:'';s+=`<g${cls}>`;
  for(let ld=28;ld>=d;ld-=2)s+=`<line x1="${x-13}" x2="${x+13}" y1="${YB-(ld-30)*G/2}" y2="${YB-(ld-30)*G/2}" stroke="var(--ink)" stroke-width="1.5"/>`;
  for(let ld=40;ld<=d;ld+=2)s+=`<line x1="${x-13}" x2="${x+13}" y1="${YB-(ld-30)*G/2}" y2="${YB-(ld-30)*G/2}" stroke="var(--ink)" stroke-width="1.5"/>`;
  if(q.a>0)s+=sharp(x-22,y);else if(q.a<0)s+=flat(x-22,y);
  s+=`<ellipse cx="${x}" cy="${y}" rx="8.2" ry="5.6" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(-22 ${x} ${y})"/>`;
  s+=`<ellipse cx="${x}" cy="${y}" rx="8.6" ry="5.6" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  if(n.lab)s+=`<text x="${x}" y="${H-6}" class="nrlab">${n.lab}</text>`;s+='</g>'});
 return s+'</svg>'}

let NX=null,NY=null;
function neck(){const [a,b]=L[st.lv].show,n=b-a+1,fw=b>6?38:Math.max(44,560/n),x0=46,sh=32,y0=18,W=x0+(n-1)*fw+12,Hh=y0+5*sh+28;
 const X=f=>f===0?x0-20:x0+(f-.5)*fw,Y=s=>y0+s*sh;NX=X;NY=Y;
 let g=`<svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="Guitar neck, frets ${a} to ${b}. Tap where the note is played.">`;
 g+=`<rect x="${x0}" y="${y0-8}" width="${W-x0-12}" height="${5*sh+16}" rx="4" fill="var(--t-peach)"/>`;
 for(let f=1;f<=b;f++)g+=`<line x1="${x0+f*fw}" y1="${y0-8}" x2="${x0+f*fw}" y2="${y0+5*sh+8}" stroke="var(--muted)" stroke-width="1.4" opacity=".55"/>`;
 g+=`<rect x="${x0-4}" y="${y0-8}" width="5" height="${5*sh+16}" fill="var(--ink)"/>`;
 [3,5,7,9].forEach(f=>{if(f<=b)g+=`<circle cx="${X(f)}" cy="${y0+2.5*sh}" r="5" fill="var(--muted)" opacity=".3"/>`});
 if(b>=12)[1.5,3.5].forEach(k=>g+=`<circle cx="${X(12)}" cy="${y0+k*sh}" r="5" fill="var(--muted)" opacity=".3"/>`);
 OPEN.forEach((m,s)=>g+=`<line x1="${x0-34}" y1="${Y(s)}" x2="${W-12}" y2="${Y(s)}" stroke="var(--ink)" stroke-width="${1+s*.35}" opacity=".85"/><text x="6" y="${Y(s)+4}" class="fbsn">${SL[s]}</text>`);
 for(let f=a;f<=b;f++)g+=`<text x="${X(f)}" y="${Hh-4}" text-anchor="middle" class="fbnum">${f}</text>`;
 for(let s=0;s<6;s++)for(let f=a;f<=b;f++)g+=`<rect class="fbcell" data-s="${s}" data-f="${f}" role="button" tabindex="0" aria-label="${SN[s]} string, ${f?'fret '+f:'open'}" x="${X(f)-(f===0?18:fw/2)}" y="${Y(s)-sh/2}" width="${f===0?36:fw}" height="${sh}" fill="transparent"/>`;
 g+='<g id="nrMarks"></g></svg>';$('nrNeck').innerHTML=g;
 $('nrNeck').querySelectorAll('.fbcell').forEach(el=>{const go=()=>tap(+el.dataset.s,+el.dataset.f);el.addEventListener('click',go);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});marks()}
function marks(){const el=$('nrMarks');if(!el)return;el.innerHTML=R.marks.map(k=>`<g class="fbm ${k.c}"><circle cx="${NX(k.f)}" cy="${NY(k.s)}" r="14"/><text x="${NX(k.f)}" y="${NY(k.s)+4.5}" text-anchor="middle">${k.t||''}</text></g>`).join('')}

// ---------- the quiz ----------
function where(m){const [a,b]=L[st.lv].show,p=spots(m,a,b);return p.map(o=>o.f?SN[o.s]+' string, fret '+o.f:'open '+SN[o.s]+' string').join(', or ')}
function drawQ(cls){$('nrStaff').innerHTML=staff([{q:R.q,x:140,cls}],{label:R.done?'The note '+nm(R.q):'A note on the treble staff. Which note is it?'})}
function next(){clearTimeout(R.adv);R.q=pick();R.first=true;R.done=false;R.wrong=0;R.marks=[];
 drawQ('');$('nrRes').textContent='';$('nrShow').hidden=true;
 $('nrAsk').textContent=st.mode===0?'Which note is this?':'Where do you play this note?';
 if(st.mode===0){$('nrOpts').hidden=false;$('nrNeckWrap').hidden=true;opts();micOff()}else{$('nrOpts').hidden=true;$('nrNeckWrap').hidden=false;neck();if(mic&&mic.play)mic.play(R.q.m)}}
function opts(){const q=R.q,box=$('nrOpts');box.innerHTML='';let list;
 if(!L[st.lv].acc)list=[...LET].map((c,l)=>({l,a:0}));
 else{const c=[{l:q.l,a:q.a}],add=o=>{if(!c.some(x=>x.l===o.l&&x.a===o.a)&&!(o.l===2&&o.a===1)&&!(o.l===6&&o.a===1)&&!(o.l===3&&o.a===-1)&&!(o.l===0&&o.a===-1))c.push(o)};
  [{l:q.l,a:0},{l:q.l,a:-q.a||1},{l:q.l,a:1},{l:q.l,a:-1},{l:(q.l+1)%7,a:q.a},{l:(q.l+6)%7,a:q.a},{l:(q.l+1)%7,a:0},{l:(q.l+6)%7,a:0}].forEach(add);
  list=c.slice(0,4).sort(()=>Math.random()-.5)}
 box.className='nropts'+(list.length>4?' seven':'');
 list.forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=LET[o.l]+(o.a>0?'♯':o.a<0?'♭':'');b.dataset.k=o.l+':'+o.a;
  b.onclick=()=>answer(o,b);box.appendChild(b)})}
function right(){R.done=true;$('nrShow').hidden=true;if(R.first){R.streak++;const k=st.lv+':'+st.mode;if(!R.run&&R.streak>(st.best[k]||0)){st.best[k]=R.streak;save()}}else if(!R.run)R.streak=0;
 if(R.run)R.runN++;snd(R.q.m);drawQ('nrok');
 const best=st.best[st.lv+':'+st.mode]||0;
 $('nrRes').textContent=(st.mode===0?'Yes, '+nm(R.q)+'. Play it on the '+where(R.q.m)+'.':'Yes, that is '+nm(R.q)+'.'+(spots(R.q.m,...L[st.lv].show).length>1?' The other places to play it are marked.':''))+
  (R.run?'':(R.first?' '+R.streak+' in a row.':'')+(best>1?' Best: '+best+'.':''));
 R.adv=setTimeout(next,R.run?450:1500)}
function wrongTry(msg){R.first=false;R.wrong++;if(!R.run)R.streak=0;$('nrRes').textContent=msg;if(R.wrong>=2&&!R.run)$('nrShow').hidden=false}
function answer(o,b){if(R.done)return;
 if(o.l===R.q.l&&o.a===R.q.a){b.classList.add('ok');[...$('nrOpts').children].forEach(x=>x.disabled=true);right()}
 else{b.classList.add('bad');b.disabled=true;wrongTry('Not '+b.textContent+'. '+hint())}}
function hint(){const d=dn(R.q);if(d<30)return 'The written note is below the staff: count down the ledger lines from E on the bottom line.';if(d>38)return 'The written note is above the staff: count up from F on the top line.';
 return d%2===0?'The written note sits on a line. Lines from the bottom are E, G, B, D, F.':'The written note sits in a space. Spaces from the bottom are F, A, C, E.'}
function tap(s,f,quiet){if(R.done)return;const m=OPEN[s]+f;
 if(m===R.q.m){R.marks=[{s,f,c:'ok',t:nm(R.q)}];spots(m,...L[st.lv].show).forEach(o=>{if(o.s!==s)R.marks.push({s:o.s,f:o.f,c:'show',t:nm(R.q)})});marks();right()}
 else{const t=spell(m,R.q.a||1);R.marks=R.marks.filter(k=>k.c!=='no');R.marks.push({s,f,c:'no',t:nm(t)});marks();if(!quiet)snd(m);
  const same=(m-R.q.m)%12===0;wrongTry(same?'Right letter, wrong octave. '+(m>R.q.m?'Go lower.':'Go higher.'):'You tapped '+nm(t)+'. '+hint())}}
function showMe(){if(R.done)return;R.first=false;
 if(st.mode===0){[...$('nrOpts').children].forEach(x=>{x.disabled=true;if(x.dataset.k===R.q.l+':'+R.q.a)x.classList.add('ok')})}
 else{R.marks=spots(R.q.m,...L[st.lv].show).map(o=>({s:o.s,f:o.f,c:'show',t:nm(R.q)}));marks()}
 R.done=true;snd(R.q.m);drawQ('');$('nrShow').hidden=true;$('nrRes').textContent='This is '+nm(R.q)+'. Play it on the '+where(R.q.m)+'.';R.adv=setTimeout(next,2600)}

// ---------- 60-second run ----------
function runBtn(){const b=$('nrRun');b.textContent=R.run?'Stop the run':'▶ 60-second run';b.setAttribute('aria-pressed',R.run?'true':'false')}
function startRun(){if(R.run){endRun(true);return}R.run={end:performance.now()+60000};R.runN=0;R.streak=0;runBtn();tick();R.timer=setInterval(tick,250);next()}
function tick(){if(!R.run)return;const left=Math.max(0,Math.ceil((R.run.end-performance.now())/1000));$('nrClock').textContent=left+' s left · '+R.runN+' right';if(left<=0)endRun(false)}
function endRun(stopped){clearInterval(R.timer);const n=R.runN,k=st.lv+':'+st.mode,b=st.runBest[k]||0;R.run=null;runBtn();clearTimeout(R.adv);
 if(stopped){$('nrClock').textContent='';next();return}
 if(n>b){st.runBest[k]=n;save()}
 $('nrClock').textContent='Time. You read '+n+' note'+(n===1?'':'s')+' in 60 seconds.'+(n>b&&b>0?' New best!':' Best: '+Math.max(n,b)+'.');R.done=true;
 [...$('nrOpts').children].forEach(x=>x.disabled=true)}

// ---------- reference staff ----------
function refs(){const el=$('nrOpenRef');if(el){const ms=[40,45,50,55,59,64];el.innerHTML=staff(ms.map((m,i)=>({q:spell(m,1),x:70+i*30,lab:SL[5-i]})),{w:260,label:'The six open strings on the staff: E, A, D, G, B and E, from low to high'})}
 const el2=$('nrLines');if(el2){const ls=[64,67,71,74,77].map(m=>spell(m-12,1)),sp=[65,69,72,76].map(m=>spell(m-12,1));
  el2.innerHTML=staff(ls.map((q,i)=>({q,x:66+i*24,lab:LET[q.l]})).concat(sp.map((q,i)=>({q,x:178+i*22,lab:LET[q.l]}))),{w:272,label:'Lines from the bottom: E, G, B, D, F. Spaces from the bottom: F, A, C, E.'})}}

// ---------- ui ----------
function ui(){btns('nrMode',['Name it','Find it on the neck'],st.mode,i=>{st.mode=i;R.streak=0;if(R.run)endRun(true);save();ui();next()});
 btns('nrLvl',L.map((l,i)=>(i+1)+'. '+l.n),st.lv,i=>{st.lv=i;R.streak=0;if(R.run)endRun(true);save();ui();next()});
 $('nrAbout').textContent=L[st.lv].a+(st.mode===0?' Pick the note name.':' Tap the string and fret where it is played. Any right place counts.');runBtn()}
$('nrShow').onclick=showMe;$('nrRun').onclick=startRun;$('nrHear').onclick=()=>R.q&&snd(R.q.m);
document.addEventListener('keydown',e=>{if(st.mode!==0||L[st.lv].acc||R.done||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 const l=LET.indexOf(e.key.toUpperCase());if(l<0)return;const b=[...$('nrOpts').children].find(x=>x.dataset.k===l+':0');if(b&&!b.disabled){e.preventDefault();answer({l,a:0},b)}});
// ---------- Find it on a real guitar: the microphone hears each new note (pitch by the tuner's FKTuner.yin) ----------
let mic=null,lastM=-1,quietN=9,micHist=[];
function heardNote(m){if(st.mode!==1||R.done)return;$('nrHeard').textContent='Heard '+nm(spell(m,R.q.a||1));
 const p=m===R.q.m?spots(m,0,15).find(o=>{const[a,b]=L[st.lv].show;return o.f>=a&&o.f<=b})||spots(m,0,15)[0]:spots(m,...L[st.lv].show)[0]||spots(m,0,15)[0];
 if(p)tap(p.s,p.f,true)}
function micLoop(){if(!mic)return;mic.raf=requestAnimationFrame(micLoop);
 mic.an.getFloatTimeDomainData(mic.buf);const T=window.FKTuner,r=T.yin(mic.buf,mic.an.context.sampleRate,.15);
 if(performance.now()<muteTill){micHist=[];return}
 if(!(r.f>0)||r.rms<.012){if(++quietN>=4){micHist=[];lastM=-1}return}
 let m=Math.round(T.midiOf(r.f));if(m<36||m>92)return;
 micHist.push(m);if(micHist.length>3)micHist.shift();if(micHist.length<3||micHist.some(x=>x!==m))return;
 if(m!==lastM||quietN>=4){lastM=m;quietN=0;heardNote(m)}else quietN=0}
async function micOn(){const b=$('nrMic');if(mic){micOff();return}
 if(!window.FKTuner){$('nrHeard').textContent='Listening is not available here.';return}
 unlockAudio(true);const c=ctx(),m={};
 if(location.hash==='#nr-test'){// test hook: plays each asked note into the listener only, a moment after it appears
  const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.value=0;o.connect(g);m.an=c.createAnalyser();m.an.fftSize=2048;g.connect(m.an);o.start();
  m.play=q=>{const t=c.currentTime+.7;o.frequency.setValueAtTime(440*Math.pow(2,(q-69)/12),t);g.gain.setValueAtTime(.3,t);g.gain.setValueAtTime(0,t+.5)};m.stop=()=>{try{o.stop()}catch(e){}}}
 else{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('nrHeard').textContent='This browser cannot use the microphone.';return}
  b.disabled=true;$('nrHeard').textContent='Waiting for the microphone…';let st0;
  try{st0=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch(e){b.disabled=false;$('nrHeard').textContent=e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then try again.':'No microphone was found.';return}
  const src=c.createMediaStreamSource(st0);m.an=c.createAnalyser();m.an.fftSize=2048;src.connect(m.an);m.stop=()=>{try{src.disconnect()}catch(e){}st0.getTracks().forEach(t=>t.stop())}}
 m.buf=new Float32Array(m.an.fftSize);mic=m;b.disabled=false;b.setAttribute('aria-checked','true');quietN=9;micHist=[];lastM=-1;
 $('nrHeard').textContent='Listening. Play the note.';micLoop();if(m.play&&R.q&&!R.done)m.play(R.q.m)}
function micOff(){if(!mic)return;cancelAnimationFrame(mic.raf);mic.stop();mic=null;$('nrMic').setAttribute('aria-checked','false');$('nrHeard').textContent=''}
$('nrMic').onclick=micOn;
document.addEventListener('visibilitychange',()=>{if(document.hidden)micOff()});
ui();refs();next();
})();
