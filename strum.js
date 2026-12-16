// Fret & Key strumming patterns: pick a pattern (or build one), and it strums a chord in time with the metronome
// at the top of the page, lighting each down, up and muted stroke as it comes so you can follow the hand motion.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('strum');if(!root||!window.GTHome)return;
const H=window.GTHome;

// D = down strum, U = up strum, X = muted down strum (a "chuck"), - = hand keeps moving but misses the strings.
// Downs sit on the even slots and ups on the odd slots, so the hand never stops: down on the beat, up in between.
const PATS=[
 {n:'Quarter notes',s:'D-D-D-D-',b:4,a:'One down strum on each beat. Start here, and keep the hand swinging up between strums.'},
 {n:'Eighth notes',s:'DUDUDUDU',b:4,a:'Down on each beat, up on each "and". The motion every other pattern is built from.'},
 {n:'Everyday strum',s:'D-DU-UDU',b:4,a:'Down, down up, up down up. Fits a huge number of pop, folk and campfire songs.'},
 {n:'Slow ballad',s:'D---D-DU',b:4,a:'Let the first strum ring for two beats, then fill the end of the bar.'},
 {n:'Rock with a chuck',s:'D-XUD-XU',b:4,a:'The muted chuck on beats 2 and 4 sounds like a snare drum. Rest the strumming hand on the strings as you strike.'},
 {n:'Offbeat skank',s:'-U-U-U-U',b:4,a:'Only the "and"s, short and crisp. The ska and reggae feel. Keep the down strokes silent.'},
 {n:'Waltz',s:'D-DUDU',b:3,a:'Three beats in a bar: a strong down on 1, then down up, down up.'},
 {n:'Sixteenth groove',s:'D-DU-UDUD-DU-UDU',b:4,a:'The everyday strum at double speed, four strokes per beat. Try it at a slow tempo first.'}
];
const CH=[['G','maj',7],['C','maj',0],['D','maj',2],['Em','m',4],['Am','m',9],['E','maj',4],['A','maj',9]];
const KEY='fk-strum';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const okPat=(s,len)=>typeof s==='string'&&s.length===len&&/^[DUX-]+$/.test(s);
const st={p:Number.isInteger(S.p)&&S.p>=-1&&S.p<PATS.length?S.p:2,own:okPat(S.own,8)||okPat(S.own,16)?S.own:'D-DU-UDU',
 c:Number.isInteger(S.c)&&S.c>=0&&S.c<CH.length?S.c:0,sw:!!S.sw,cnt:S.cnt!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const pat=()=>st.p===-1?{n:'Your pattern',s:st.own,b:4,a:'Tap a slot to change it. Numbered slots go down, muted, empty. The slots in between go up, empty.'}:PATS[st.p];

// ---------- drawing ----------
const GL={D:'↓',U:'↑',X:'✕','-':''},SAY={D:'down',U:'up',X:'muted down'};
function counts(p){const sp=p.s.length/p.b,out=[];for(let b=0;b<p.b;b++){const n=String(b+1);
 out.push(...(sp===2?[n,'&']:[n,'e','&','a']))}return out}
function drawPats(){const box=$('sPat');box.innerHTML='';
 [...PATS.map((p,i)=>({p,i})),{p:{n:'Build your own'},i:-1}].forEach(({p,i})=>{const b=document.createElement('button');b.type='button';
  b.className='jpre'+(i===-1?' own':'');b.setAttribute('aria-pressed',String(st.p===i));
  b.innerHTML='<b>'+p.n+'</b>'+(p.s?'<span>'+p.s.replace(/-/g,'·').replace(/(.{4})(?=.)/g,'$1 ')+'</span>':'<span>tap the slots</span>');
  b.onclick=()=>{if(J.on)halt();st.p=i;save();drawAll()};box.appendChild(b)})}
function drawGrid(){const p=pat(),g=$('sGrid'),cs=counts(p),sp=p.s.length/p.b,own=st.p===-1;g.innerHTML='';
 g.className='sgrid g'+p.s.length+(own?' own':'');g.style.setProperty('--n',p.s.length);
 [...p.s].forEach((c,k)=>{const el=document.createElement(own?'button':'div');if(own)el.type='button';
  el.className='scell'+(k%sp===0?' beat':'')+(c==='-'?' rest':'')+(c==='X'?' mute':'');el.dataset.k=k;
  const hand=k%2===0?'↓':'↑';
  el.innerHTML='<i>'+cs[k]+'</i><b>'+(GL[c]||'<span class="ghost">'+hand+'</span>')+'</b>';
  el.setAttribute('aria-label',cs[k]+': '+(c==='-'?'miss the strings':SAY[c]));
  if(own)el.onclick=()=>{const order=k%2===0?['D','X','-']:['U','-'],cur=st.own[k],nx=order[(order.indexOf(cur)+1)%order.length];
   st.own=st.own.slice(0,k)+nx+st.own.slice(k+1);save();drawGrid()};
  g.appendChild(el)});
 $('sName').textContent=p.n;$('sAbout').textContent=p.a;
 const ob=$('sOwnBtns');ob.hidden=!own;
 if(own){$('sLen').textContent=st.own.length===8?'Use 16 slots':'Use 8 slots'}
 const m=meterNow();$('sMeter').textContent=(m.t!==p.b||m.b!==4)?'Press Play and the metronome switches to '+p.b+'/4 for this pattern.':'';}
function drawOpts(){btns('sChord',CH.map(c=>c[0]),st.c,i=>{st.c=i;save()});
 const sw=$('sSwing');sw.setAttribute('aria-pressed',String(st.sw));sw.textContent=st.sw?'Swing: on':'Swing: off';
 const cn=$('sCount');cn.setAttribute('aria-pressed',String(st.cnt))}
function drawAll(){drawPats();drawGrid();drawOpts()}
$('sSwing').onclick=()=>{st.sw=!st.sw;save();drawOpts()};
$('sCount').onclick=()=>{st.cnt=!st.cnt;save();drawOpts()};
$('sLen').onclick=()=>{const a=[...st.own];
 st.own=a.length===8?a.map(c=>(c==='U'?'D':c)+'-').join(''):a.filter((c,k)=>k%2===0).map((c,k)=>k%2===0?c:(c==='-'?'-':'U')).join('');
 if(!okPat(st.own,8)&&!okPat(st.own,16))st.own='D-DU-UDU';save();drawGrid()};
$('sClear').onclick=()=>{st.own='-'.repeat(st.own.length);save();drawGrid()};
function meterNow(){const t=parseInt(($('mTop')||{}).textContent,10),b=parseInt(($('mBot')||{}).textContent,10);return {t:t||4,b:b||4}}

// ---------- sound ----------
let NB=null;
function noise(c){if(NB)return NB;const n=Math.floor(c.sampleRate*.08);NB=c.createBuffer(1,n,c.sampleRate);const d=NB.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);return NB}
function chuck(t){try{const c=ctx(),src=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();src.buffer=noise(c);
 bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=.9;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.004);
 g.gain.exponentialRampToValueAtTime(.001,t+.06);src.connect(bp);bp.connect(g);g.connect(AUD.bus||c.destination);src.start(t);src.stop(t+.09)}catch(e){}}
function midis(){const c=CH[st.c],v=H.standard(c[2],H.CTX[c[1]].iv,0);return v&&v.midis?v.midis:[]}
function stroke(c,t,len){const ms=midis();if(!ms.length)return;
 if(c==='D'){const n=ms.length;ms.forEach((m,k)=>tone(m,k*.011,len,t,null,1-.05*k/n))}
 else if(c==='U'){ms.slice(-4).reverse().forEach((m,k)=>tone(m,k*.012,len*.8,t,null,.64-.04*k))}
 else if(c==='X'){chuck(t);ms.slice(0,3).forEach((m,k)=>tone(m,k*.006,.05,t,VOICE==='synth'?'synth':'mute'))}}

// ---------- playing ----------
const J={on:false,ph:'wait',b:0,watch:0,started:false,P:null};
function light(k,t){const ms=Math.max(0,(t-ac.currentTime)*1000);setTimeout(()=>{if(!J.on)return;
 document.querySelectorAll('#sGrid .scell').forEach(el=>el.classList.toggle('now',+el.dataset.k===k))},ms)}
function offs(sp,beat){if(sp===2)return st.sw?[0,beat*2/3]:[0,beat/2];return st.sw?[0,beat*.29,beat*.5,beat*.79]:[0,beat/4,beat/2,beat*3/4]}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('sStat').textContent='Count in: 1 bar';return}J.ph='play';J.b=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.b=0}
 const p=J.P,beat=H.beatDur(),sp=p.s.length/p.b,b=J.b%p.b,o=offs(sp,beat);
 if(J.b===0)$('sStat').textContent='Playing. Follow the lit slot.';J.b++;
 for(let k=0;k<sp;k++){const idx=b*sp+k,c=p.s[idx],tt=t+o[k];light(idx,tt);
  if(c!=='-')stroke(c,tt,Math.min(1.4,beat*(c==='D'?.95:.6)))}}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds([VOICE,VOICE==='synth'?'synth':'mute'],()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('sGo'));return}
 const p=pat();if(!/[DUX]/.test(p.s)){$('sStat').textContent='Add at least one strum first.';return}
 unlockAudio(true);const m=meterNow();if(m.t!==p.b||m.b!==4)H.setMeter(p.b,4);
 J.P=p;J.on=true;J.ph='wait';J.b=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('sGo').textContent='■ Stop';$('sGo').setAttribute('aria-pressed','true');root.classList.add('playing');
 $('sStat').textContent=J.started?'Starting…':'Starting at the next bar…';$('sMeter').textContent='';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){J.on=false;clearInterval(J.watch);H.offTick(tick);if(J.started&&!fromMetro)H.stop();try{stopSound()}catch(e){}
 $('sGo').textContent='▶ Play';$('sGo').setAttribute('aria-pressed','false');root.classList.remove('playing');
 $('sStat').textContent='Tempo comes from the metronome at the top.';
 document.querySelectorAll('#sGrid .scell').forEach(el=>el.classList.remove('now'))}
$('sGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();setTimeout(drawGrid,400);
})();
setTimeout(()=>{try{if(VOICE!=='synth')loadVoice('mute')}catch(e){}},1500);
