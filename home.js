/* Fret & Key home page: the sticky metronome and the main tools.
   Needs common.js (sound, spelling, piano helpers) and neck.js (fretboard and chord boxes).
   Sections: metronome (top bar), chord finder, scale finder, transposer + capo helper, circle of fifths.
   window.GTHome exposes the pure helpers so scripts/verify.js can test them. */
(function(){
'use strict';
const NOTES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const SHN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FLN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const NAMESETS=[NOTES,SHN,FLN];
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const has=id=>!!document.getElementById(id);

/* =====================================================================
   1. Metronome (sticky top bar). Web Audio look-ahead scheduler, so the
   click stays steady even when the page is busy.
   ===================================================================== */
// The time signature is two numbers the user picks: MT.top (beats in a bar) over MT.bot (the note that gets the beat).
// meter() turns them into n pulses per bar, g = accent groups, per = pulses per bpm beat, eighth = the bpm counts the bottom note
const TOPS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],BOTS=[2,4,8,16];
const SUBS=[[1,'♩ Beats'],[2,'♫ Eighths'],[3,'Triplets'],[4,'Sixteenths']];
function groups(n,small){if(n<=4)return[n];if(n===5)return[3,2];if(n===6)return[3,3];if(n===7)return small?[2,2,3]:[4,3];
 const g=[];let r=n;while(r>0){if(r===4){g.push(2,2);r=0}else if(r===2){g.push(2);r=0}else{g.push(3);r-=3}}return g}
function meterOf(top,bot){const small=bot>=8;
 if(small&&top%3===0&&top>3)return{id:top+'/'+bot,n:top,g:Array(top/3).fill(3),per:3};
 return{id:top+'/'+bot,n:top,g:groups(top,small),per:1,eighth:small}}
const MT=Object.assign({bpm:100,top:4,bot:4,sub:1,acc:true},store.get('gtm-home-metro',{}));
if(typeof MT.meter==='string'&&/^\d+\/\d+$/.test(MT.meter)&&!store.get('gtm-home-metro',{}).top){const [t,b]=MT.meter.split('/').map(Number);MT.top=t;MT.bot=b}
delete MT.meter;
MT.bpm=Math.max(30,Math.min(260,+MT.bpm||100));if(!TOPS.includes(+MT.top))MT.top=4;if(!BOTS.includes(+MT.bot))MT.bot=4;MT.top=+MT.top;MT.bot=+MT.bot;
const meter=()=>meterOf(MT.top,MT.bot);
const subsOn=()=>{const m=meter();return m.per>1||m.eighth?1:MT.sub};
const perBar=()=>meter().n*subsOn();
const tickDur=()=>{const m=meter();return 60/MT.bpm/m.per/subsOn()};
function level(i){const s=subsOn();if(i%s)return -1;const p=i/s;if(p===0)return MT.acc?2:0;let c=0;for(const g of meter().g){if(p===c)return MT.acc?1:0;c+=g}return 0}
// speed trainer: raise the tempo by RAMP.step bpm every RAMP.bars bars while it plays (off on each page load)
const RAMP={step:0,bars:4},RAMPS=[0,2,5];
// silent bars: the click plays some bars and drops out for others, so you can hear whether you kept time on your own
const GAP={on:0,off:0},GAPS=[[0,0],[2,2],[3,1],[4,4],[1,1]];
function gapNow(){if(!GAP.off)return false;const b=Math.floor(tickI/perBar());return b%(GAP.on+GAP.off)>=GAP.on}
let running=false,nextT=0,tickI=0,timerId=null,rafId=0;const queue=[];
// other tools (the progression player) can follow the beat: each listener gets (time, tick in bar, ticks per bar, tick length, level)
const TICKL=[];
let NOISE=null;
function noiseBuf(c){if(NOISE&&NOISE.sampleRate===c.sampleRate)return NOISE;const n=Math.floor(c.sampleRate*.03),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);NOISE=b;return b}
// one click: a short pitched blip plus a filtered noise tick, so it cuts through on small phone speakers.
// lv 2 = beat 1 (accent), 1 = group start, 0 = beat, -1 = subdivision
function clickAt(t,lv){try{const c=ctx(),out=AUD.bus||c.destination,o=c.createOscillator(),g=c.createGain(),f=lv===2?1760:lv===1?1320:lv===0?1100:880,pk=lv===2?.9:lv===1?.7:lv===0?.55:.28;
 o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+.04);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.002);g.gain.exponentialRampToValueAtTime(.0005,t+(lv===2?.09:.06));o.connect(g);g.connect(out);o.start(t);o.stop(t+.12);
 const n=c.createBufferSource(),hp=c.createBiquadFilter(),ng=c.createGain();n.buffer=noiseBuf(c);hp.type='highpass';hp.frequency.value=lv===2?2500:3500;ng.gain.value=pk*.7;n.connect(hp);hp.connect(ng);ng.connect(out);n.start(t);
 MCOUNT.n++}catch(e){}}
const MCOUNT={n:0};
// look further ahead while the page is in the background, where timers fire about once a second
const ahead=()=>document.hidden?2.2:.12;
function sched(){let c;try{c=ctx()}catch(e){return}if(c.state!=='running')return;if(nextT<c.currentTime)nextT=c.currentTime+.03;while(nextT<c.currentTime+ahead()){const i=tickI%perBar();if(RAMP.step&&i===0&&tickI>0&&(tickI/perBar())%RAMP.bars===0&&MT.bpm<260){MT.bpm=Math.min(260,MT.bpm+RAMP.step);mSave();setTimeout(mUi,0)}if(!gapNow())clickAt(nextT,level(i));for(const f of TICKL){try{f(nextT,i,perBar(),tickDur(),level(i))}catch(e){}}queue.push({t:nextT,i});nextT+=tickDur();tickI++}}
function frame(){if(!running)return;let c;try{c=ctx()}catch(e){return}while(queue.length&&queue[0].t<=c.currentTime){const q=queue.shift();light(q.i)}rafId=requestAnimationFrame(frame)}
let wake=null,hinted=false;
function wakeOn(){try{if(navigator.wakeLock&&!wake)navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>{wake=null})}).catch(()=>{})}catch(e){}}
function wakeOff(){try{if(wake)wake.release()}catch(e){}wake=null}
function silentHint(){if(hinted)return;hinted=true;const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);if(!ios||navigator.audioSession)return;
 const t=document.createElement('div');t.className='mtoast';t.setAttribute('role','status');t.textContent='No click? Turn off silent mode and turn the volume up.';document.body.appendChild(t);setTimeout(()=>t.remove(),5000)}
function mStart(){unlockAudio(true);let c;try{c=ctx()}catch(e){return}running=true;tickI=0;queue.length=0;
 const go=()=>{if(!running||timerId)return;nextT=c.currentTime+.08;sched();timerId=setInterval(sched,25);if(window.requestAnimationFrame)rafId=requestAnimationFrame(frame)};
 if(c.state==='running')go();else{c.resume().then(go,go);setTimeout(go,300)}
 wakeOn();silentHint();mUi()}
function mStop(){running=false;clearInterval(timerId);timerId=null;queue.length=0;if(window.cancelAnimationFrame)cancelAnimationFrame(rafId);releaseAudio();wakeOff();light(-1);mUi()}
function mSave(){store.set('gtm-home-metro',MT);try{localStorage.setItem('gtm-bpm',MT.bpm)}catch(e){}}
function setBpm(v){MT.bpm=Math.max(30,Math.min(260,Math.round(+v)||MT.bpm));mSave();mUi()}
function dotsHtml(){const m=meter();let s='',p=0;m.g.forEach(g=>{s+='<span class="mgrp">';for(let k=0;k<g;k++,p++)s+=`<i data-p="${p}" class="${p===0?'one':k===0?'grp1':''}"></i>`;s+='</span>'});return s}
function light(i){const s=subsOn(),el=document.getElementById('mDots');if(!el)return;
 if(i>=0&&i%s)return;const p=i<0?-1:i/s;el.querySelectorAll('i').forEach(d=>d.classList.toggle('on',+d.dataset.p===p));
 const n=document.getElementById('mCount');if(n)n.textContent=p<0?'':String(p+1)}
function mUi(){if(!has('mPlay'))return;const b=$('mPlay');b.textContent=running?'■':'▶';b.setAttribute('aria-pressed',String(running));b.setAttribute('aria-label',running?'Stop the metronome':'Start the metronome');
 if(document.activeElement!==$('mBpm'))$('mBpm').value=MT.bpm;$('mSlide').value=MT.bpm;$('mTop').textContent=MT.top;$('mBot').textContent=MT.bot;$('mSig').setAttribute('aria-label','Time signature '+MT.top+' over '+MT.bot);$('mTopDn').disabled=MT.top<=TOPS[0];$('mTopUp').disabled=MT.top>=TOPS[TOPS.length-1];$('mBotDn').disabled=MT.bot<=BOTS[0];$('mBotUp').disabled=MT.bot>=BOTS[BOTS.length-1];$('mSub').value=String(MT.sub);
 const m=meter();$('mSub').disabled=m.per>1||!!m.eighth;$('mAcc').setAttribute('aria-pressed',String(MT.acc));
 $('mUnit').textContent=m.per>1?'bpm ♩.':m.eighth?(MT.bot===16?'bpm ♬':'bpm ♪'):MT.bot===2?'bpm ½':'bpm';
 if(has('mTempoName'))$('mTempoName').textContent=tempoName(MT.bpm);
 if($('mDots').dataset.meter!==m.id){$('mDots').innerHTML=dotsHtml();$('mDots').dataset.meter=m.id}}
const TEMPI=[[60,'Largo'],[66,'Larghetto'],[76,'Adagio'],[108,'Andante'],[120,'Moderato'],[156,'Allegro'],[176,'Vivace'],[200,'Presto'],[999,'Prestissimo']];
const tempoName=b=>TEMPI.find(t=>b<t[0])[1];
const taps=[];
function initMetro(){if(!has('mPlay'))return;
 $('mSub').innerHTML=SUBS.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
 $('mPlay').onclick=()=>running?mStop():mStart();
 if(has('mMore')){$('mMore').onclick=()=>{const o=$('mMore').getAttribute('aria-expanded')!=='true';$('mMore').setAttribute('aria-expanded',String(o));$('top').classList.toggle('mopen',o)}}
 $('mDn').onclick=()=>setBpm(MT.bpm-1);$('mUp').onclick=()=>setBpm(MT.bpm+1);
 $('mDn5').onclick=()=>setBpm(MT.bpm-5);$('mUp5').onclick=()=>setBpm(MT.bpm+5);
 $('mBpm').addEventListener('change',e=>setBpm(e.target.value));
 $('mBpm').addEventListener('keydown',e=>{if(e.key==='Enter'){setBpm(e.target.value);e.target.blur()}});
 $('mSlide').addEventListener('input',e=>setBpm(e.target.value));
 const setSig=(t,b)=>{MT.top=t;MT.bot=b;mSave();const was=running;if(was)mStop();mUi();if(was)mStart()};
 const stepIn=(list,v,d)=>list[Math.max(0,Math.min(list.length-1,list.indexOf(v)+d))];
 $('mTopDn').onclick=()=>setSig(stepIn(TOPS,MT.top,-1),MT.bot);$('mTopUp').onclick=()=>setSig(stepIn(TOPS,MT.top,1),MT.bot);
 $('mBotDn').onclick=()=>setSig(MT.top,stepIn(BOTS,MT.bot,-1));$('mBotUp').onclick=()=>setSig(MT.top,stepIn(BOTS,MT.bot,1));

 $('mSub').addEventListener('change',e=>{MT.sub=+e.target.value;mSave();const was=running;if(was)mStop();mUi();if(was)mStart()});
 $('mAcc').onclick=()=>{MT.acc=!MT.acc;mSave();mUi()};
 if(has('mRamp')&&!has('mGap')){const g=document.createElement('button');g.type='button';g.id='mGap';g.title='Test your timing: the click plays for some bars, then goes quiet while you keep playing';
  $('mRamp').after(g);const gl=()=>{g.setAttribute('aria-pressed',String(!!GAP.off));g.textContent=GAP.off?'Silent bars: '+GAP.on+' on, '+GAP.off+' off':'Silent bars: off'};gl();
  g.onclick=()=>{const k=GAPS.findIndex(x=>x[0]===GAP.on&&x[1]===GAP.off),n=GAPS[(k+1)%GAPS.length];GAP.on=n[0];GAP.off=n[1];gl()}}
 if(has('mRamp')){const rl=()=>{const b=$('mRamp');b.setAttribute('aria-pressed',String(!!RAMP.step));b.textContent=RAMP.step?'Speed up +'+RAMP.step+' every 4 bars':'Speed up: off'};rl();$('mRamp').onclick=()=>{RAMP.step=RAMPS[(RAMPS.indexOf(RAMP.step)+1)%RAMPS.length];rl()}}
 $('mTap').onclick=()=>{const t=performance.now();if(taps.length&&t-taps[taps.length-1]>2000)taps.length=0;taps.push(t);if(taps.length>5)taps.shift();
  if(taps.length>=2){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);setBpm(60000/d)}};
 document.addEventListener('keydown',e=>{if(e.code!=='Space'&&e.key!==' ')return;const t=e.target,tag=t&&t.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='BUTTON'||(t&&t.isContentEditable)||(t&&t.closest&&t.closest('[role="button"]')))return;e.preventDefault();running?mStop():mStart()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running){wakeOn();try{ctx()}catch(e){}}});
 mUi()}

/* =====================================================================
   2. Chords: types, spelling and a fretboard search that finds every
   playable shape (open, barre and closed) for any chord and bass note.
   ===================================================================== */
// [id, button label, symbol suffix, long name, intervals (9ths written as 13 to 15)]
const CT=[
 ['maj','maj','','major',[0,4,7]],['m','min','m','minor',[0,3,7]],['5','5','5','power chord',[0,7]],
 ['sus2','sus2','sus2','suspended 2nd',[0,2,7]],['sus4','sus4','sus4','suspended 4th',[0,5,7]],
 ['dim','dim','dim','diminished',[0,3,6]],['aug','aug','aug','augmented',[0,4,8]],
 ['6','6','6','major 6th',[0,4,7,9]],['m6','m6','m6','minor 6th',[0,3,7,9]],
 ['7','7','7','dominant 7th',[0,4,7,10]],['maj7','maj7','maj7','major 7th',[0,4,7,11]],['m7','m7','m7','minor 7th',[0,3,7,10]],
 ['m7b5','m7♭5','m7♭5','half-diminished',[0,3,6,10]],['dim7','dim7','dim7','diminished 7th',[0,3,6,9]],
 ['mmaj7','m(maj7)','m(maj7)','minor major 7th',[0,3,7,11]],['7sus4','7sus4','7sus4','dominant 7th sus4',[0,5,7,10]],
 ['add9','add9','add9','added 9th',[0,4,7,14]],['madd9','m(add9)','m(add9)','minor added 9th',[0,3,7,14]],
 ['9','9','9','dominant 9th',[0,4,7,10,14]],['maj9','maj9','maj9','major 9th',[0,4,7,11,14]],['m9','m9','m9','minor 9th',[0,3,7,10,14]],
 ['69','6/9','6/9','six-nine',[0,4,7,9,14]],['7b9','7♭9','7♭9','dominant 7th flat 9',[0,4,7,10,13]],['7s9','7♯9','7♯9','dominant 7th sharp 9',[0,4,7,10,15]]];
const CTX=Object.fromEntries(CT.map(c=>[c[0],{id:c[0],btn:c[1],suf:c[2],long:c[3],iv:c[4]}]));
const LET={0:0,1:1,2:1,3:2,4:2,5:3,6:4,7:4,8:4,9:5,10:6,11:6,13:1,14:1,15:1};
const IVLAB={0:'R',1:'♭2',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9',15:'♯9'};
const letterOf=(t,x)=>t.id==='dim7'&&x===9?6:LET[x];
const ivLab=(t,x)=>t.id==='dim7'&&x===9?'𝄫7':IVLAB[x];
const ivFam=(t,x)=>x===0?'root':[8,13,15].includes(x)?'tritone':t.id==='dim7'&&x===9?'minor':famOf(mod12(x));
// spell a note from a root name; falls back to a plain name when the letter spelling would be odd (triple accidentals)
function tone1(root,t,x,names){const n=spell(root,letterOf(t,x),mod12(x));return /♯♯|♭♭/.test(n)&&!(t.id==='dim7'&&x===9)?names[mod12(pcOf(root)+x)]:n}
const toneNames=(root,t,names)=>t.iv.map(x=>tone1(root,t,x,names||NOTES));
const symbol=(root,t,bassName)=>root+t.suf+(bassName?'/'+bassName:'');

const OPEN6=[40,45,50,55,59,64];
const fcache=new Map();
/* every playable fingering of a chord on a standard-tuned guitar (frets 0 to 15).
   Rules: each played string sounds a chord tone; the lowest note is the bass asked for;
   all tones are present (the 5th may be left out of 4- and 5-note chords);
   frets span at most 4 (index to little finger); at most one muted string inside the shape;
   at most 4 fingers, where one finger may barre the lowest fretted fret. */
function fingerings(rootPc,iv,bassIv){
 const key=rootPc+'|'+iv.join(',')+'|'+(bassIv||0);if(fcache.has(key))return fcache.get(key);
 const pcs=iv.map(mod12),set=new Set(pcs.map(p=>mod12(rootPc+p))),need=new Set(pcs.filter(p=>!(pcs.length>=4&&p===7)));
 const bassPc=mod12(rootPc+(bassIv||0)),minPlayed=Math.min(4,Math.max(3,need.size));
 const opts=OPEN6.map(m=>{const a=[-1];for(let f=0;f<=15;f++)if(set.has(mod12(m+f)))a.push(f);return a});
 const out=[],fr=[];
 (function go(s,lo,hi){if(s===6){test();return}
  for(const f of opts[s]){let l=lo,h=hi;if(f>0){l=Math.min(lo,f);h=Math.max(hi,f);if(h-l>3)continue}fr[s]=f;go(s+1,l,h)}})(0,99,-1);
 function test(){
  const played=[];for(let s=0;s<6;s++)if(fr[s]>=0)played.push(s);
  if(played.length<minPlayed)return;
  const first=played[0],last=played[played.length-1];let inner=0,hardMute=0;for(let s=first;s<=last;s++)if(fr[s]<0){inner++;if(fr[s-1]===0)hardMute++}if(inner>1)return;
  const mid=played.map(s=>OPEN6[s]+fr[s]),bass=Math.min(...mid);
  if(OPEN6[first]+fr[first]!==bass||mod12(bass)!==bassPc)return;
  const got=new Set(mid.map(m=>mod12(m-rootPc)));for(const p of need)if(!got.has(p))return;
  const fretted=played.filter(s=>fr[s]>0),opens=played.length-fretted.length;
  let fingers=fretted.length,barre=0,fm=0,span=0;
  if(fretted.length){const fs=fretted.map(s=>fr[s]);fm=Math.min(...fs);span=Math.max(...fs)-fm;
   const at=fretted.filter(s=>fr[s]===fm);
   if(at.length>=2){const a=at[0],b=at[at.length-1];let ok=true;for(let s=a;s<=b;s++)if(fr[s]<fm){ok=false;break}
    if(ok){barre=b-a+1;fingers=1+fretted.filter(s=>fr[s]>fm).length}}}
  if(fingers>4)return;
  const maxF=fm+span,top=5-last;let inOpen=0;
  for(let s=first+1;s<last;s++)if(fr[s]===0&&fr[s-1]>0&&fr[s+1]>0&&(fr[s+1]>=3||maxF>=4))inOpen++;
  // lower is easier: fingers, stretch, barres, muted strings inside or on top, thin voicings and odd open strings all cost.
  // a muted string right above an open one is hard to damp, because no finger sits next to it
  let sc=fingers+span*1.1+(barre>=4?1.6:barre>=2?.6:0)+inner*2.5+hardMute*1.5+top*.9+inOpen*1.5+Math.max(0,fm-7)*.12-opens*.35-played.length*.3+(span>=3?1.2:0)+(played.length<4?.8:0);
  if(opens&&maxF>4)sc+=2.5;
  if(barre&&barre<4&&fingers===fretted.length)barre=0;
  // open strings far up the neck are possible but rarely used, so they stay out of the shape lists
  const cat=opens?(maxF<=5?'open':'high'):barre>=4?'barre':'closed';
  out.push({fr:fr.slice(),sc:+sc.toFixed(2),cat,label:sc<=3?'Easy':sc<=6.5?'Medium':'Hard',fingers,barre,fm,span,opens,played:played.length,bassS:first,midis:mid})}
 out.sort((a,b)=>a.sc-b.sc);fcache.set(key,out);return out}
// the shape to show for a chord: easiest one with at least 4 strings, so it sounds full
const easiest=(rootPc,iv,bassIv)=>{const l=fingerings(rootPc,iv,bassIv);const ok=l.filter(v=>v.cat!=='high');return ok.find(v=>v.played>=4)||ok[0]||l[0]||null};
// the usual full shape (5 or 6 strings when there is a comfortable one), used for before/after and the capo table
const standard=(rootPc,iv,bassIv)=>{const l=fingerings(rootPc,iv,bassIv),ok=l.filter(v=>v.cat!=='high');const b4=ok.find(v=>v.played>=4),b5=ok.find(v=>v.played>=5&&v.label!=='Hard');return (b5&&(!b4||b5.sc<=b4.sc+1.5)?b5:b4)||ok[0]||l[0]||null};
// a short, varied list per category: one shape per neck position and bass string
// v is u with one or more strings left out (same frets otherwise)
const subOf=(v,u)=>{if(v===u||v.played>=u.played)return false;for(let s=0;s<6;s++)if(v.fr[s]>=0&&v.fr[s]!==u.fr[s])return false;return true};
// drop near-duplicates: of two shapes where one is the other minus a string, keep the easier (on a tie, the fuller one)
function dedupe(list){const c=list.filter(v=>v.cat!=='high').slice(0,400);const drop=new Set();
 for(const v of c)for(const u of c){if(!subOf(v,u))continue;if(u.sc-v.sc>2.5||(u.label==='Hard'&&v.label!=='Hard'))drop.add(u);else drop.add(v)}
 return list.filter(v=>!drop.has(v))}
function pickShapes(list){const res={open:[],barre:[],closed:[]},seen=new Set();list=dedupe(list);
 for(const v of list){if(!res[v.cat])continue;const k=v.cat+'|'+(v.cat==='open'?v.bassS+'|'+v.played:v.fm+'|'+v.bassS);if(seen.has(k))continue;seen.add(k);if(res[v.cat].length<8)res[v.cat].push(v)}
 Object.values(res).forEach(a=>a.sort((x,y)=>(x.played<4)-(y.played<4)||x.fm-y.fm||x.sc-y.sc));return res}
const fretStr=v=>v.fr.map(f=>f<0?'x':f).join(' ');
function boxFor(v,rootPc,t,label,shiftPlay){const map={};t.iv.forEach(x=>map[mod12(x)]=x);
 const dots=[];v.fr.forEach((f,s)=>{if(f<0)return;const x=map[mod12(OPEN6[s]+f-rootPc)];dots.push({s,f,txt:ivLab(t,x),fam:ivFam(t,x)})});
 let svg=box(dots,label);if(shiftPlay){const ms=v.midis.map(m=>m+shiftPlay);svg=svg.replace(/data-play="[^"]*"/,`data-play="${BOTH(ms)}"`)}return svg}
// piano keys from lo to hi with exact notes marked. mark: midi -> [txt, fam]. Keys carry data-play (sound) and data-pc.
function keys(id,mark,lo,hi,label){const ww=26,h=104,WH=[0,2,4,5,7,9,11];const whites=[];for(let m=lo;m<=hi;m++)if(WH.includes(mod12(m)))whites.push(m);
 let s=`<svg viewBox="0 0 ${whites.length*ww+2} ${h+4}" role="img" aria-label="${esc(label)} on the piano">`,top='';
 whites.forEach((m,i)=>{const x=1+i*ww;s+=`<rect class="snd" data-play="m:${m}" data-pc="${mod12(m)}" x="${x}" y="1" width="${ww}" height="${h}" rx="3" fill="var(--key-white)" stroke="var(--string)"/>`;
  if(mark[m])top+=dot(x+ww/2,h-16,mark[m][0],mark[m][1],10.5)});
 whites.forEach((m,i)=>{const b=m+1;if(b>hi||WH.includes(mod12(b)))return;const x=1+(i+1)*ww-8;
  top+=`<rect class="snd" data-play="m:${b}" data-pc="${mod12(b)}" x="${x}" y="1" width="16" height="${h*.6}" rx="2" fill="var(--key-black)"/>`;
  if(mark[b])top+=dot(x+8,h*.6-13,mark[b][0],mark[b][1],8.5)});
 $(id).innerHTML=s+top.replace(/<g>/g,'<g style="pointer-events:none">')+'</svg>'}
// close voicing for the piano: bass note first, other tones stacked above, 9ths above the 7th
function pianoVoicing(rootPc,t,bassIv){const iv=t.iv.slice(),bx=bassIv||0;const low=iv.filter(x=>x<12),hiT=iv.filter(x=>x>=12);
 const k=low.indexOf(bx),ord=k>=0?low.slice(k).concat(low.slice(0,k)):low;let m=60+mod12(rootPc+bx);if(m>67)m-=12;const out=[m];
 ord.slice(1).concat(hiT).forEach(x=>{let n=out[out.length-1]+1;while(mod12(n-rootPc)!==mod12(x))n++;out.push(n)});return out}

/* ---------- note picker: one octave of piano keys you tap (used for roots and scale notes) ----------
   state(p) returns '' | 'on' | 'home'; tap(p) is called with the pitch class. */
const WHITE_PC=[0,2,4,5,7,9,11],BLACK_PC=[[1,0],[3,1],[6,3],[8,4],[10,5]];
function noteStrip(id,names,state,tap,label){const el=$(id);if(!el)return;el.classList.add('octave');el.setAttribute('role','group');el.setAttribute('aria-label',label||'Notes');
 const key=(p,cls,style)=>{const st=state(p);return `<button type="button" class="ok ${cls}${st?' '+st:''}" data-pc="${p}" aria-pressed="${!!st}" aria-label="${esc(names[p])}${st==='home'?', home note':''}"${style?` style="${style}"`:''}><span>${esc(names[p])}</span></button>`};
 el.innerHTML='<div class="okw">'+WHITE_PC.map(p=>key(p,'w')).join('')+'</div>'+BLACK_PC.map(([p,i])=>key(p,'b',`left:calc(${(i+1)*100/7}% - var(--bk)/2)`)).join('');
 if(!el._wired){el._wired=1;el.addEventListener('click',e=>{const b=e.target.closest('.ok');if(!b)return;el._tap(+b.dataset.pc)})}
 el._tap=tap}
// chord types a beginner needs first; the rest sit behind "More chords"
const COMMON_T=['maj','m','7','maj7','m7','sus2','sus4','5'];
function typeChips(cur,on){const common=CT.filter(c=>COMMON_T.includes(c[0])),more=CT.filter(c=>!COMMON_T.includes(c[0]));
 const mk=(id,list)=>{const el=$(id);el.innerHTML=list.map(c=>`<button type="button" data-t="${c[0]}" aria-pressed="${c[0]===cur}">${esc(c[1]==='maj'?'major':c[1]==='min'?'minor':c[1])}</button>`).join('');el.onclick=e=>{const b=e.target.closest('[data-t]');if(b)on(b.dataset.t)}};
 mk('cfType',common);if(has('cfTypeMore')){mk('cfTypeMore',more);const open=more.some(c=>c[0]===cur)||$('cfMoreT').getAttribute('aria-expanded')==='true';$('cfTypeMore').hidden=!open;$('cfMoreT').setAttribute('aria-expanded',String(open));$('cfMoreT').textContent=open?'Fewer chords':'More chords ('+more.length+')'}}
// one button for note spelling: tap to go common, sharps, flats and round again
function nameTog(id,cur,on){const b=$(id);if(!b)return;if(b.tagName!=='BUTTON'){btns(id,['Common','♯','♭'],cur,on);return}
 const L=['♯/♭','♯','♭'],T=['Note names: mixed, as usually written. Tap for sharps.','Note names: sharps. Tap for flats.','Note names: flats. Tap for mixed.'];
 b.textContent=L[cur];b.title=T[cur];b.setAttribute('aria-label',T[cur]);b.setAttribute('aria-pressed',String(cur>0));b.onclick=()=>on((cur+1)%3)}
// CAGED: name the shape a fingering is built on, from its lowest string (the root) and where that root sits in the hand
function cagedOf(v){if(v.played<4)return '';const s0=v.bassS,rf=v.fr[s0],fs=v.fr.filter(f=>f>=0),lo=Math.min(...fs),hi=Math.max(...fs);
 if(s0===0)return rf===lo?'E':rf===hi&&hi-lo>=2?'G':'';
 if(s0===1)return rf===lo?'A':rf===hi&&hi-lo>=2?'C':'';
 if(s0===2&&rf===lo)return 'D';return ''}
// rows of shapes: a few open chords, then one of each CAGED shape up the neck, never repeating a shape already shown above
function shapeRows(list,groups,bassIv){const out=[];
 const tidy=v=>{const p=v.fr.map((f,s)=>f>=0?s:-1).filter(s=>s>=0);return v.label!=='Hard'&&Math.max(...v.fr)<=4&&p[p.length-1]-p[0]+1===p.length};
 const open=groups.open.filter(tidy).sort((x,y)=>x.sc-y.sc).slice(0,3);open.forEach(v=>{v.form=''});
 if(open.length)out.push(['Open position',open.length+' shape'+(open.length>1?'s':'')+'. Uses open strings near the nut. Usually the easiest.',open]);
 const seen=new Set(open.map(fretStr));
 if(!bassIv){const used=new Set(open.map(cagedOf).filter(Boolean)),best={};
  dedupe(list).forEach(v=>{if(v.cat!=='barre'&&v.cat!=='closed')return;if(seen.has(fretStr(v)))return;const f=cagedOf(v);if(!f||used.has(f))return;
   const c=best[f];if(!c||v.sc<c.sc-.01||(Math.abs(v.sc-c.sc)<.01&&v.fm<c.fm))best[f]=v});
  const row=Object.keys(best).map(f=>Object.assign(best[f],{form:f})).sort((x,y)=>x.fm-y.fm);
  if(row.length>=2){out.push(['CAGED shapes',row.length+' shape'+(row.length>1?'s':'')+' up the neck, low to high. '+(used.size?'Shapes already shown above are left out. ':'')+'Each one moves with the chord.',row]);return out}}
 const mv=[].concat(groups.barre,groups.closed).filter(v=>!seen.has(fretStr(v))).sort((x,y)=>x.sc-y.sc).slice(0,4).sort((x,y)=>x.fm-y.fm);mv.forEach(v=>{v.form=''});
 if(mv.length)out.push(['Up the neck',mv.length+' shape'+(mv.length>1?'s':'')+'. No open strings, so you can slide them anywhere.',mv]);
 return out}
/* ---------- chord finder UI ---------- */
const CF=Object.assign({r:0,t:'maj',b:0,names:0,sel:null},store.get('gtm-home-cf',{}));
if(!CTX[CF.t])CF.t='maj';
function cfRootName(){return NAMESETS[CF.names][CF.r]}
function cfRender(){if(!has('cfRoot'))return;const t=CTX[CF.t],names=NAMESETS[CF.names],root=cfRootName(),rp=CF.r;
 noteStrip('cfRoot',names,p=>p===CF.r?'on':'',i=>{CF.r=i;CF.sel=null;cfRender();const v=easiest(i,CTX[CF.t].iv,CF.b);if(v)play(BOTH(v.midis))},'Root note');$('cfRoot').classList.add('mini');
 nameTog('cfNames',CF.names,i=>{CF.names=i;cfRender()});
 typeChips(CF.t,t=>{CF.t=t;CF.b=0;CF.sel=null;cfRender();const v=easiest(CF.r,CTX[t].iv,0);if(v)play(BOTH(v.midis))});
 const tn=toneNames(root,t,names),low=t.iv.filter(x=>x<12);if(!low.includes(CF.b))CF.b=0;
 const invNames=['Root position','1st inversion','2nd inversion','3rd inversion'];
 btns('cfInv',low.map((x,i)=>x===0?'Root position':(invNames[i]||'Bass '+ivLab(t,x))+' ('+tn[t.iv.indexOf(x)]+' in bass)'),low.indexOf(CF.b),i=>{CF.b=low[i];CF.sel=null;cfRender()});
 const bassName=CF.b?tn[t.iv.indexOf(CF.b)]:'';
 $('cfSym').textContent=symbol(root,t,bassName);if(CF.url!==false)try{history.replaceState(null,'','?chord='+encodeURIComponent($('cfSym').textContent.replace(/♯/g,'#').replace(/♭/g,'b'))+location.hash)}catch(e){}
 $('cfFull').textContent=root+' '+t.long+(CF.b?', '+invNames[low.indexOf(CF.b)].toLowerCase()+' ('+bassName+' in the bass)':'');
 $('cfNotes').textContent='Notes: '+tn.join(' ')+'  ·  Formula: '+t.iv.map(x=>ivLab(t,x)).join(' ');
 // guitar shapes
 const list=fingerings(rp,t.iv,CF.b),groups=pickShapes(list);
 const rows=shapeRows(list,groups,CF.b);
 let html='';if(!list.length)html='<p class="cap">No comfortable guitar shape for this chord with that bass note. Try another inversion.</p>';
 rows.forEach(([h,p,a])=>{if(!a.length)return;
  html+=`<div class="shgrp"><h4>${h} <span class="cap">${p}</span></h4><div class="shrow">`+
  a.map(v=>{const id=fretStr(v);return `<button type="button" class="shcard${CF.sel===id?' on':''}" data-fr="${id}" aria-label="${esc(symbol(root,t,bassName))} shape ${id}${v.form?', '+v.form+' shape':''}, ${v.label}">${boxFor(v,rp,t,symbol(root,t,bassName)+' '+id)}<span class="frs">${id}</span><span class="cap"><i class="dif ${v.label}"></i>${v.form?v.form+' shape':v.label}${v.fm>1?' · fret '+v.fm:''}</span></button>`}).join('')+'</div></div>'});
 $('cfShapes').innerHTML=html;
 const all=[].concat(...rows.map(r=>r[2]));let sel=all.find(v=>fretStr(v)===CF.sel)||all[0]||null;
 // full neck: every chord tone dimmed, the chosen shape bright
 const map={};t.iv.forEach(x=>map[mod12(x)]=x);const dots=[];
 for(let s=0;s<6;s++)for(let f=0;f<=15;f++){const x=map[mod12(OPEN6[s]+f-rp)];if(x===undefined)continue;const on=sel&&sel.fr[s]===f;dots.push({s,f,txt:ivLab(t,x),fam:ivFam(t,x),dim:!on})}
 neck('cfNeck',dots,symbol(root,t,bassName)+' across the fretboard',{frets:15});
 $('cfSel').textContent=sel?`Highlighted: ${fretStr(sel)} (low E to high e). Faint dots are the same chord tones elsewhere on the neck.`:'';
 // piano
 const pv=pianoVoicing(rp,t,CF.b),mark={};pv.forEach(m=>{const x=map[mod12(m-rp)];mark[m]=[ivLab(t,x),ivFam(t,x)]});
 keys('cfPiano',mark,48,Math.max(83,pv[pv.length-1]),symbol(root,t,bassName));
 $('cfPPlay').innerHTML=PB(BOTH(pv),'Play '+symbol(root,t,bassName)+' on the piano')+(sel?' '+PB(BOTH(sel.midis),'Play the highlighted guitar shape').replace('▶','▶ Guitar'):'');
 $('cfPPlay').querySelector('button').textContent='▶ Piano';
 store.set('gtm-home-cf',{r:CF.r,t:CF.t,b:CF.b,names:CF.names})}
function initChords(){if(!has('cfShapes'))return;
 if(has('cfMoreT'))$('cfMoreT').onclick=()=>{const o=$('cfMoreT').getAttribute('aria-expanded')!=='true';$('cfMoreT').setAttribute('aria-expanded',String(o));cfRender()};
 $('cfShapes').addEventListener('click',e=>{const c=e.target.closest('.shcard');if(!c)return;CF.sel=c.dataset.fr;
  if(!e.target.closest('[data-play]')){const svg=c.querySelector('[data-play]');if(svg)play(svg.dataset.play)}
  document.querySelectorAll('#cfShapes .shcard').forEach(b=>b.classList.toggle('on',b===c));cfRenderNeckOnly()});
 if(has('cfLefty')){const lb=$('cfLefty'),lu=()=>lb.setAttribute('aria-pressed',LEFTY()?'true':'false');lu();lb.onclick=()=>{try{localStorage.setItem('gtm-lefty',LEFTY()?'0':'1')}catch(e){}lu();cfRender()}}
 if(has('cfNameF'))$('cfNameF').addEventListener('submit',e=>{e.preventDefault();const v=$('cfName').value.trim(),msg=$('cfNameMsg');if(!v){msg.textContent='';return}
  const c=parseChords(v)[0];if(!c||c.bad){msg.textContent='I could not read that. Try C, F#m, Bb7, Cmaj7 or D/F#.';return}
  CF.r=c.pc;CF.t=c.t.id;CF.sel=null;if(c.flat)CF.names=2;else if(/#|♯/.test(c.raw))CF.names=1;else CF.names=0;
  const bi=c.bass>=0?mod12(c.bass-c.pc):0;CF.b=c.t.iv.some(x=>x<12&&x===bi)?bi:0;
  msg.textContent=c.bass>=0&&!CF.b?'That bass note is not in the chord, so it shows the chord in root position.':'';
  if(CTX[CF.t]&&!$('cfType').querySelector('[data-t="'+CF.t+'"]'))$('cfMoreT').setAttribute('aria-expanded','true');
  cfRender();const w=easiest(CF.r,CTX[CF.t].iv,CF.b);if(w)play(BOTH(w.midis))});
 const qch=new URLSearchParams(location.search).get('chord');if(qch){const c=parseChords(qch.slice(0,20))[0];if(c&&!c.bad){CF.r=c.pc;CF.t=c.t.id;CF.sel=null;if(c.flat)CF.names=2;else if(/#|♯/.test(c.raw))CF.names=1;else CF.names=0;const bi=c.bass>=0?mod12(c.bass-c.pc):0;CF.b=c.t.iv.some(x=>x<12&&x===bi)?bi:0}}
 cfRender()}
function cfRenderNeckOnly(){const keep=CF.sel;const y=window.scrollY;cfRender();CF.sel=keep;window.scrollTo(0,y)}

/* =====================================================================
   3. Scale finder
   ===================================================================== */
const SCALES=[['major (Ionian)',[0,2,4,5,7,9,11]],['natural minor (Aeolian)',[0,2,3,5,7,8,10]],['Dorian',[0,2,3,5,7,9,10]],['Phrygian',[0,1,3,5,7,8,10]],['Lydian',[0,2,4,6,7,9,11]],['Mixolydian',[0,2,4,5,7,9,10]],['Locrian',[0,1,3,5,6,8,10]],
 ['major pentatonic',[0,2,4,7,9]],['minor pentatonic',[0,3,5,7,10]],['blues',[0,3,5,6,7,10]],['major blues',[0,2,3,4,7,9]],['harmonic minor',[0,2,3,5,7,8,11]],['melodic minor',[0,2,3,5,7,9,11]],
 ['Phrygian dominant',[0,1,4,5,7,8,10]],['Lydian dominant',[0,2,4,6,7,9,10]],['altered',[0,1,3,4,6,8,10]],['Dorian ♭2',[0,1,3,5,7,9,10]],['Lydian augmented',[0,2,4,6,8,9,11]],['Mixolydian ♭6',[0,2,4,5,7,8,10]],['Locrian ♮2',[0,2,3,5,6,8,10]],
 ['harmonic major',[0,2,4,5,7,8,11]],['double harmonic',[0,1,4,5,7,8,11]],['Hungarian minor',[0,2,3,6,7,8,11]],['whole tone',[0,2,4,6,8,10]],['diminished (whole-half)',[0,2,3,5,6,8,9,11]],['diminished (half-whole)',[0,1,3,4,6,7,9,10]],['chromatic',[0,1,2,3,4,5,6,7,8,9,10,11]]];
// when the picked notes are exactly a chord, say which (scale finder)
function chordHint(set,names){if(set.size<3||set.size>4)return'';const out=[];
 for(const r of [...set].sort((a,b)=>a-b))for(const t of CT){const iv=t[4].map(mod12);if(new Set(iv).size!==set.size)continue;if(iv.every(x=>set.has(mod12(r+x))))out.push(t[2]?names[r]+t[2]+' ('+t[3]+')':names[r]+' major')}
 return out.length?'These notes make '+out.slice(0,2).join(' or ')+'. ':''}
const DEGL=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
function degLabels(iv){if(iv.length!==7)return iv.map(x=>DEGL[x]);return iv.map((x,i)=>{const d=x-MAJ[i];return (d<0?'♭'.repeat(-d):d>0?'♯'.repeat(d):'')+(i+1)})}
function scaleNames(rootName,iv,names){const pc=pcOf(rootName);if(iv.length===7){const sp=iv.map((x,i)=>spell(rootName,i,x));if(sp.every(n=>!/♯♯|♭♭/.test(n)))return sp}return iv.map(x=>names[mod12(pc+x)])}
// every scale (on any root) that holds all the selected notes; fewer extra notes first
function matchScales(sel,home){const res=[];if(!sel.size)return res;const seen=new Set();
 for(let r=0;r<12;r++){if(home!=null&&home>=0&&r!==home)continue;SCALES.forEach(([name,iv],si)=>{const set=new Set(iv.map(x=>mod12(r+x)));for(const p of sel)if(!set.has(p))return;
  const sig=r+'|'+[...set].sort((a,b)=>a-b).join(',')+'|'+name;if(seen.has(sig))return;seen.add(sig);
  res.push({r,name,iv,si,extra:iv.length-sel.size,rootIn:sel.has(r)})})}
 res.sort((a,b)=>(a.si===26)-(b.si===26)||a.extra-b.extra||(b.rootIn-a.rootIn)||a.si-b.si||a.r-b.r);
 // the chromatic scale holds every note, so it only shows when nothing else fits
 const nc=res.filter(x=>x.si!==26);return nc.length?nc:res}
const SF=Object.assign({sel:[0,4,7],home:-1,names:0,pick:null,all:false,on:'p',pos:0},store.get('gtm-home-sf',{}));
const sSel=new Set(SF.sel);
function sfSave(){SF.sel=[...sSel];store.set('gtm-home-sf',{sel:SF.sel,home:SF.home,names:SF.names,on:SF.on,pos:SF.pos})}
// guitar fretboard note picker, frets 0 to 12: tap any spot to switch that note on or off everywhere
function gtrPicker(id,names,state,tap){const el=$(id);if(!el)return;const N=12,x0=44,fw=46,y0=22,sh=28,W=x0+N*fw+10,H=y0+sh*5+40;
 let s=`<rect x="${x0}" y="${y0-12}" width="${N*fw}" height="${sh*5+24}" rx="4" fill="var(--wood)"/>`;
 [3,5,7,9].forEach(f=>s+=`<circle cx="${x0+(f-.5)*fw}" cy="${y0+sh*2.5}" r="5" fill="var(--line)"/>`);s+=`<circle cx="${x0+11.5*fw}" cy="${y0+sh*1.5}" r="5" fill="var(--line)"/><circle cx="${x0+11.5*fw}" cy="${y0+sh*3.5}" r="5" fill="var(--line)"/>`;
 for(let f=0;f<=N;f++){s+=`<line x1="${x0+f*fw}" y1="${y0-12}" x2="${x0+f*fw}" y2="${y0+sh*5+12}" stroke="${f?'var(--string)':'var(--ink)'}" stroke-width="${f?1.5:5}"/>`;if(f)s+=`<text x="${x0+(f-.5)*fw}" y="${H-6}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--muted)">${f}</text>`}
 for(let i=0;i<6;i++)s+=`<line x1="${x0}" y1="${y0+i*sh}" x2="${x0+N*fw}" y2="${y0+i*sh}" stroke="var(--string)" stroke-width="${1+i*.45}"/>`;
 let hit='',dots='';for(let st=0;st<6;st++)for(let f=0;f<=N;f++){const m=OPEN6[st]+f,p=mod12(m),x=f?x0+(f-.5)*fw:x0-22,y=y0+(5-st)*sh,on=state(p);
  hit+=`<rect class="gp" data-pc="${p}" data-m="${m}" x="${x-(f?fw/2:22)}" y="${y-sh/2}" width="${f?fw:44}" height="${sh}" fill="transparent"><title>${esc(names[p])}</title></rect>`;
  if(on)dots+=`<circle cx="${x}" cy="${y}" r="11.5" fill="${on==='home'?'var(--root)':'var(--go)'}"${on==='home'?' stroke="var(--ink)" stroke-width="2"':''}/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="${on==='home'?'var(--root-ink)':'#10140f'}">${esc(names[p])}</text>`}
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Guitar neck. Tap a spot to switch that note on or off.">`+lefty(s+`<g style="pointer-events:none">${dots}</g>`+hit,W)+'</svg>';
 if(!el._wired){el._wired=1;el.addEventListener('click',e=>{const r=e.target.closest('.gp');if(!r)return;const p=+r.dataset.pc;tone(+r.dataset.m,0,.6);el._tap(p)})}el._tap=tap}
function sfRender(){if(!has('sfNotes'))return;try{const a=[...sSel].sort((x,y)=>x-y);history.replaceState(null,'',(a.length?'?notes='+a.join('-')+(SF.home>=0?'&home='+SF.home:'')+(SF.pos?'&pos='+SF.pos:''):location.pathname)+location.hash)}catch(e){}const names=NAMESETS[SF.names];
 noteStrip('sfNotes',names,p=>sSel.has(p)?(SF.home===p?'home':'on'):'',p=>{sSel.has(p)?sSel.delete(p):sSel.add(p);if(sSel.has(p))tone(60+p,0,.6);SF.pick=null;sfRender()},'Notes you are playing');
 nameTog('sfNames',SF.names,i=>{SF.names=i;sfRender()});
 if(has('sfPickOn')){btns('sfPickOn',['Piano','Guitar'],SF.on==='g'?1:0,i=>{SF.on=i?'g':'p';sfRender()});$('sfNotes').hidden=SF.on==='g';$('sfGtrWrap').hidden=SF.on!=='g';
  if(SF.on==='g')gtrPicker('sfGtr',names,p=>sSel.has(p)?(SF.home===p?'home':'on'):'',p=>{sSel.has(p)?sSel.delete(p):sSel.add(p);SF.pick=null;sfRender()})}
 if(SF.home>=0&&!sSel.has(SF.home))SF.home=-1;
 $('sfHome').innerHTML='<option value="-1">Any note</option>'+[...sSel].sort((a,b)=>a-b).map(p=>`<option value="${p}"${SF.home===p?' selected':''}>${names[p]}</option>`).join('');
 // input piano: tap keys to toggle notes
 const mark={};for(let m=48;m<=71;m++)if(sSel.has(mod12(m)))mark[m]=[names[mod12(m)],SF.home===mod12(m)?'root':'go'];
 if(has('sfKeys'))keys('sfKeys',mark,48,71,'Notes you picked');
 const res=matchScales(sSel,SF.home);const shown=SF.all?res:res.slice(0,12);
 if(!sSel.size){$('sfOut').innerHTML='<p class="cap">Tap at least one note above, on the buttons or on the keys.</p>'}
 else if(!res.length){$('sfOut').innerHTML='<p class="cap">No scale in the list holds all of these notes'+(SF.home>=0?' with that home note':'')+'.</p>'}
 else $('sfOut').innerHTML=`<p class="cap">${esc(chordHint(sSel,names))}${res.length>1?res.length+' matches. Best fits first: fewest extra notes, and the home note among your notes.':'1 match.'}</p><div class="sfres">`+shown.map((x,k)=>{const rn=names[x.r],id=x.r+'|'+x.si,on=(SF.pick||((res[0].r+'|'+res[0].si)))===id;
  return `<button type="button" class="sfr${on?' on':''}" data-id="${id}" aria-pressed="${on}"><b>${esc(rn+' '+x.name)}</b><span>${x.extra?'+'+x.extra+' other note'+(x.extra>1?'s':''):'exact match'}</span></button>`}).join('')+'</div>'+
  (res.length>12?`<button type="button" class="pbtn" id="sfMore">${SF.all?'Show fewer':'Show all '+res.length}</button>`:'');
 const pk=res.find(x=>x.r+'|'+x.si===SF.pick)||res[0];sfDraw(pk);sfSave()}
function sfDraw(x){if(!x){$('sfTitle').textContent='';$('sfInfo').textContent='';$('sfNeck').innerHTML='';$('sfPiano').innerHTML='';$('sfPlayBtn').hidden=true;delete $('sfPlayBtn').dataset.play;return}
 const names=NAMESETS[SF.names],rn=names[x.r],nn=scaleNames(rn,x.iv,names),dl=degLabels(x.iv);
 $('sfTitle').textContent=rn+' '+x.name;$('sfInfo').textContent='Notes: '+nn.join(' ')+'  ·  Degrees: '+dl.join(' ');
 const map={};x.iv.forEach((v,i)=>{const p=mod12(x.r+v);map[v]=[dl[i],v===0?'root':sSel.has(p)?'go':'perfect']});
 const ps=sfPositions(x),pi=SF.pos>=1&&SF.pos<=ps.length?SF.pos:0,pp=pi?ps[pi-1]:null,nf=pp?Math.max(15,...pp.map(d=>d.f)):15;
 if(has('sfPos')){$('sfPosRow').hidden=!ps.length;if(ps.length)btns('sfPos',['Whole neck'].concat(ps.map((_,i)=>String(i+1))),pi,i=>{SF.pos=i;sfRender()});
  $('sfPosCap').textContent=!ps.length?'':pp?`Position ${pi} starts at fret ${pp[0].f} on the low E string, with ${x.iv.length===7?'three':'two'} notes on each string${x.iv.length===6?' plus the blue note':''}. Play it from the lowest note up.`:`Each position is one hand shape, ${x.iv.length===7?'three':'two'} notes on each string${x.iv.length===6?' plus the blue note':''}. Position 1 starts on the home note.`}
 let dots=scaleDots(x.r,map,null,nf);if(pp){const on=new Set(pp.map(d=>d.s+':'+d.f));dots.forEach(d=>{d.dim=!on.has(d.s+':'+d.f)})}
 const fs=pp?pp.map(d=>d.f):[],lo=pp?Math.min(...fs):0,hi=pp?Math.max(...fs):0;
 neck('sfNeck',dots,rn+' '+x.name+(pp?', position '+pi+', frets '+lo+' to '+hi:'')+' on the fretboard',pp?{frets:nf,win:[lo,hi]}:{frets:nf});
 if(pp){const w=$('sfNeck').parentElement;w.scrollLeft=Math.max(0,(60+(Math.max(lo,1)-1)*792/nf)/880*w.scrollWidth-24)}
 const pm={};x.iv.concat([12]).forEach((v,i)=>{const m=60+x.r+v;const lab=i===x.iv.length?dl[0]:dl[i];pm[m]=[lab,v%12===0?'root':sSel.has(mod12(x.r+v))?'go':'perfect']});
 keys('sfPiano',pm,48,83,rn+' '+x.name);
 $('sfPlayBtn').hidden=false;$('sfPlayBtn').textContent=pp?'▶ Play position '+pi:'▶ Play scale';$('sfPlayBtn').dataset.play='m:'+(pp?pp.map(d=>LOWM[d.s]+d.f):x.iv.concat([12]).map(v=>48+x.r+v)).join(',')}
// scale positions: one per scale note on the low E string, position 1 on the home note; 2 notes per string for 5-note scales, 3 for 7-note scales
function sfPositions(x){const n=x.iv.length;
 if(n===6){// blues scales: the pentatonic boxes plus the blue note wherever it falls inside the box
  for(const b of x.iv.slice(1)){const p5=x.iv.filter(v=>v!==b),k=p5.join();if(k!=='0,3,5,7,10'&&k!=='0,2,4,7,9')continue;
   return sfPositions({r:x.r,iv:p5}).map(pp=>{const fs=pp.map(d=>d.f),lo=Math.min(...fs),hi=Math.max(...fs),add=[];
    for(let s=0;s<6;s++)for(let f=lo;f<=hi;f++)if(mod12(LOWM[s]+f-x.r)===b)add.push({s,f});
    return pp.concat(add).sort((a,c)=>(LOWM[a.s]+a.f)-(LOWM[c.s]+c.f))})}
  return[]}
 if(n!==5&&n!==7)return[];const nps=n===5?2:3,pcs=new Set(x.iv.map(v=>mod12(x.r+v)));
 return x.iv.map(v=>{let m=LOWM[0]+mod12(x.r+v-LOWM[0]);const out=[];for(let s=0;s<6;s++)for(let j=0;j<nps;j++){if(s||j){m++;while(!pcs.has(mod12(m)))m++}out.push({s,m})}
  let fr=out.map(d=>d.m-LOWM[d.s]);if(Math.min(...fr)<0)fr=fr.map(f=>f+12);return out.map((d,i)=>({s:d.s,f:fr[i]}))})}
function initScales(){if(!has('sfNotes'))return;
 $('sfOut').addEventListener('click',e=>{const b=e.target.closest('.sfr');if(b){SF.pick=b.dataset.id;sfRender();return}if(e.target.closest('#sfMore')){SF.all=!SF.all;sfRender()}});
 if(has('sfKeys'))$('sfKeys').addEventListener('click',e=>{const k=e.target.closest('[data-pc]');if(!k)return;const p=+k.dataset.pc;sSel.has(p)?sSel.delete(p):sSel.add(p);SF.pick=null;sfRender()});
 $('sfHome').addEventListener('change',e=>{SF.home=+e.target.value;SF.pick=null;sfRender()});
 $('sfClear').onclick=()=>{sSel.clear();SF.home=-1;SF.pick=null;sfRender()};
 const qp=new URLSearchParams(location.search),qn=qp.get('notes');if(qn&&/^\d{1,2}(-\d{1,2}){0,11}$/.test(qn)){const ns=qn.split('-').map(Number).filter(n=>n>=0&&n<12);if(ns.length){sSel.clear();ns.forEach(n=>sSel.add(n));const h=parseInt(qp.get('home'),10);SF.home=h>=0&&h<12&&sSel.has(h)?h:-1;SF.pick=null;if(has('sfHome'))$('sfHome').value=String(SF.home)}const pq=parseInt(qp.get('pos'),10);SF.pos=pq>=1&&pq<=7?pq:0}
 // MIDI: every note you play is added to the selection
 document.addEventListener('fkmidi',ev=>{const n=ev.detail.on;if(n==null)return;const p=mod12(n);sSel.has(p)?sSel.delete(p):sSel.add(p);SF.pick=null;sfRender()});
 sfRender()}

/* =====================================================================
   4. Chord transposer and capo helper
   ===================================================================== */
const SUFALIAS=[[/^(maj|M|Δ)?$/,'maj'],[/^(m|min|-)$/,'m'],[/^5$/,'5'],[/^sus2$/,'sus2'],[/^(sus4?|sus)$/,'sus4'],[/^(dim|°|o)$/,'dim'],[/^(aug|\+|\+5|#5|♯5)$/,'aug'],
 [/^(6|maj6|M6)$/,'6'],[/^(m6|min6|-6)$/,'m6'],[/^(7|dom7)$/,'7'],[/^(maj7|M7|Δ7|Δ|ma7)$/,'maj7'],[/^(m7|min7|-7)$/,'m7'],[/^(m7b5|m7♭5|ø|ø7|-7b5|min7b5)$/,'m7b5'],[/^(dim7|°7|o7)$/,'dim7'],
 [/^(m\(?maj7\)?|mM7|m\(M7\)|minmaj7|-maj7)$/,'mmaj7'],[/^(7sus4?|7sus)$/,'7sus4'],[/^(add9|add2|\(add9\))$/,'add9'],[/^(m\(?add9\)?|madd2|m\(add2\))$/,'madd9'],[/^9$/,'9'],[/^(maj9|M9|Δ9)$/,'maj9'],[/^(m9|min9|-9)$/,'m9'],[/^(6\/9|69|6add9)$/,'69'],[/^(7b9|7♭9)$/,'7b9'],[/^(7#9|7♯9)$/,'7s9']];
const TRE=/^([A-Ga-g])([#b♯♭]?)([^/\s]*)(?:\/([A-Ga-g])([#b♯♭]?))?$/;
const accPc=(l,a)=>mod12(NAT['CDEFGAB'.indexOf(l.toUpperCase())]+(a==='#'||a==='♯'?1:a==='b'||a==='♭'?-1:0));
function typeOf(suf){for(const [re,id] of SUFALIAS)if(re.test(suf))return CTX[id];
 // unknown symbol: keep the basic sound so it still transposes and gets a shape
 if(/^(m(?!aj)|min|-)/.test(suf))return /7/.test(suf)?CTX.m7:CTX.m;if(/^(dim|°)/.test(suf))return CTX.dim;if(/^(aug|\+)/.test(suf))return CTX.aug;
 if(/^(maj|M|Δ)/.test(suf))return CTX.maj7;if(/^sus/.test(suf))return CTX.sus4;if(/^(7|9|11|13)/.test(suf))return CTX['7'];return CTX.maj}
function parseChords(txt){return txt.split(/[\s,|]+/).filter(Boolean).map(tok=>{const m=TRE.exec(tok);if(!m)return{raw:tok,bad:true};
 const pc=accPc(m[1],m[2]),t=typeOf(m[3]);return{raw:tok,pc,suf:m[3],t,bass:m[4]?accPc(m[4],m[5]):-1,flat:m[2]==='b'||m[2]==='♭'}})}
// key detection: the major or minor key whose diatonic chords fit the most chords, first chord as tie-break
const DIA_M=[[0,'M'],[2,'m'],[4,'m'],[5,'M'],[7,'M'],[9,'m'],[11,'d']];
function qualOf(t){const iv=t.iv;if(iv.includes(3)&&iv.includes(6))return'd';if(iv.includes(3))return'm';return'M'}
function detectKey(ch){const ok=ch.filter(c=>!c.bad);if(!ok.length)return{pc:0,minor:false};let best=null;
 for(let k=0;k<12;k++){let s=0;ok.forEach((c,i)=>{const q=qualOf(c.t),hit=DIA_M.some(([d,dq])=>mod12(k+d)===c.pc&&(dq===q||(dq==='M'&&q==='M')));if(hit)s+=1;if(i===0&&c.pc===k)s+=.6;if(i===0&&c.pc===mod12(k+9))s+=.5;if(i===ok.length-1&&(c.pc===k||c.pc===mod12(k+9)))s+=.3});
  if(!best||s>best.s)best={k,s}}
 const f=ok[0],minor=qualOf(f.t)==='m'&&f.pc===mod12(best.k+9);return{pc:minor?mod12(best.k+9):best.k,minor,majPc:best.k}}
const FLATMAJ=new Set([5,10,3,8,1]);// F B♭ E♭ A♭ D♭ use flats; F♯ uses sharps, matching the key buttons
function namesForKey(majPc){return FLATMAJ.has(majPc)?FLN:[2,4,6,7,9,11].includes(majPc)?SHN:NOTES}
const KEYMAJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],KEYMIN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
function chordName(c,shift,names){if(c.bad)return c.raw;const r=names[mod12(c.pc+shift)];return r+c.suf+(c.bass>=0?'/'+names[mod12(c.bass+shift)]:'')}
function bestFor(pc,t,bassPc){const bi=bassPc>=0?t.iv.findIndex(x=>mod12(x)===mod12(bassPc-pc)):-1;let v=bi>0?standard(pc,t.iv,t.iv[bi]):null;return v||standard(pc,t.iv,0)}
// simpler chords to try when a shape gets hard: each drops colour notes but keeps the chord's job
const SIMPLER={maj9:['maj7','maj'],'9':['7'],m9:['m7','m'],'69':['6','maj'],add9:['maj'],madd9:['m'],'7b9':['7'],'7s9':['7'],'7sus4':['7','sus4'],mmaj7:['m'],maj7:['maj'],m7:['m'],'6':['maj'],m6:['m'],'7':['maj'],dim7:['dim'],sus2:['maj'],sus4:['maj']};
function easierWays(pc,t,cur){const out=[];if(!cur||cur.label==='Easy')return out;
 const l=dedupe(fingerings(pc,t.iv,0)),away=v=>(v.cat==='open')!==(cur.cat==='open')||Math.abs(v.fm-cur.fm)>=3,fit=v=>v.barre<4&&v.cat!=='high'&&v.sc<cur.sc-.8&&away(v)&&!subOf(v,cur)&&!subOf(cur,v),alt=l.find(v=>fit(v)&&v.played>=4)||l.find(v=>fit(v)&&v.played>=3);if(alt)out.push({kind:'shape',v:alt,t,pc});
 for(const id of SIMPLER[t.id]||[]){const tt=CTX[id],v=easiest(pc,tt.iv,0);if(v&&v.sc<cur.sc-1&&(!alt||v.sc<alt.sc)){out.push({kind:'chord',v,t:tt,pc});break}}
 return out}
const TR=Object.assign({txt:'G D Em C',shift:0,capo:null},store.get('gtm-home-tr',{}));
function trCompute(){const ch=parseChords(TR.txt),key=detectKey(ch),toMaj=mod12(key.majPc+TR.shift),names=namesForKey(toMaj),srcNames=namesForKey(key.majPc);
 return{ch,key,toMaj,names,srcNames}}
function trRender(){if(!has('trIn'))return;try{const q='?chords='+encodeURIComponent(TR.txt.trim().replace(/\s+/g,' ').slice(0,300))+(mod12(TR.shift)?'&up='+mod12(TR.shift):'');if(TR.txt.trim())history.replaceState(null,'',q+location.hash)}catch(e){}const {ch,key,toMaj,names,srcNames}=trCompute(),sh=mod12(TR.shift),toPc=mod12(key.pc+TR.shift);
 const kn=(pc,minor)=>(minor?KEYMIN:KEYMAJ)[pc]+(minor?' minor':' major');
 $('trKey').textContent=ch.some(c=>!c.bad)?kn(key.pc,key.minor):'no chords yet';
 if(has('trNum')){const RN=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'],num=c=>{let r=RN[mod12(c.pc-key.pc)];const q=qualOf(c.t);if(q!=='M')r=r.replace(/[IV]+/,x=>x.toLowerCase());return q==='d'?r+'°':r};
  const ok0=ch.filter(c=>!c.bad);$('trNum').textContent=ok0.map(num).join(' – ');$('trNumRow').hidden=!ok0.length}
 if(has('trJam')){const JM=key.minor?{'0m':'i','2dim':'ii°','3maj':'IIIm','5m':'iv','7m':'v','7maj':'V','8maj':'VI','10maj':'VII','0m7':'i7','5m7':'iv7','7m7':'v7','2m7b5':'iiø7','8maj7':'VImaj7','77':'V7','11dim':'vii°'}:{'0maj':'I','2m':'ii','4m':'iii','5maj':'IV','7maj':'V','9m':'vi','11dim':'vii°','07':'I7','57':'IV7','77':'V7','0maj7':'Imaj7','5maj7':'IVmaj7','2m7':'ii7','4m7':'iii7','9m7':'vi7','10maj':'♭VII','8maj':'♭VI','3maj':'♭III','5m':'iv','2maj':'II','4maj':'III'};
  const ok1=ch.filter(c=>!c.bad).slice(0,16),ns=ok1.map(c=>JM[mod12(c.pc-key.pc)+c.t.id]);
  $('trJamRow').hidden=!ok1.length||ns.some(n=>!n);if(!$('trJamRow').hidden)$('trJam').href=`jam.html?key=${toPc}&q=${key.minor?'min':'maj'}&prog=${encodeURIComponent(ns.join('-'))}`}
 noteStrip('trTo',(key.minor?KEYMIN.map(n=>n+'m'):KEYMAJ),p=>p===toPc?'on':p===key.pc?'home':'',p=>{TR.shift=mod12(p-key.pc);TR.capo=null;trRender()},'New key');
 const signed=TR.shift>6?TR.shift-12:TR.shift;
 $('trShift').textContent=signed===0?'Tap a key above to move the song. The outlined key is where it starts.':`${signed>0?'Up':'Down'} ${Math.abs(signed)} half step${Math.abs(signed)>1?'s':''}: ${kn(key.pc,key.minor)} → ${kn(toPc,key.minor)}`;
 const bad=ch.filter(c=>c.bad).map(c=>c.raw);$('trBad').textContent=bad.length?'Not read as chords: '+bad.join(', '):'';
 // cards: before and after shapes, plus an easier way when the new shape is hard
 const ok=ch.filter(c=>!c.bad);
 $('trCards').innerHTML=ok.map((c,i)=>{const from=chordName(c,0,srcNames),to=chordName(c,sh,names),npc=mod12(c.pc+sh),nb=c.bass>=0?mod12(c.bass+sh):-1;
  const bv=bestFor(c.pc,c.t,c.bass),av=bestFor(npc,c.t,nb);
  const ways=easierWays(npc,c.t,av);
  let w='';ways.forEach(x=>{const nm=names[x.pc]+x.t.suf;w+=`<div class="trway"><b>${x.kind==='shape'?(av&&x.v.label===av.label?'Another way to play it':'Easier shape'):'Simpler chord: '+esc(nm)}</b>${boxFor(x.v,x.pc,x.t,nm+' '+fretStr(x.v))}<span class="frs">${fretStr(x.v)}</span><span class="cap"><i class="dif ${x.v.label}"></i>${x.v.label}${x.kind==='chord'?' · leaves out the '+dropNote(c.t,x.t):''}</span></div>`});
  if(!sh)return `<div class="trcard"><div class="trh"><b>${esc(to)}</b></div><div class="trway">${av?boxFor(av,npc,c.t,to+' '+fretStr(av)):'<p class="cap">no shape</p>'}${av?`<span class="frs">${fretStr(av)}</span><span class="cap"><i class="dif ${av.label}"></i>${av.label}</span>`:''}</div>`+(w?`<div class="trways">${w}</div>`:'')+'</div>';
  return `<div class="trcard"><div class="trh"><span>${esc(from)}</span><i>→</i><b>${esc(to)}</b></div><div class="trpair">`+
   `<div><span class="cap">Before</span>${bv?boxFor(bv,c.pc,c.t,from+' '+fretStr(bv)):'<p class="cap">no shape</p>'}${bv?`<span class="frs">${fretStr(bv)}</span><span class="cap"><i class="dif ${bv.label}"></i>${bv.label}</span>`:''}</div>`+
   `<div><span class="cap">After</span>${av?boxFor(av,npc,c.t,to+' '+fretStr(av)):'<p class="cap">no shape</p>'}${av?`<span class="frs">${fretStr(av)}</span><span class="cap"><i class="dif ${av.label}"></i>${av.label}</span>`:''}</div></div>`+
   (w?`<div class="trways">${w}</div>`:'')+'</div>'}).join('');
 $('trOut').textContent=ok.map(c=>chordName(c,sh,names)).join('  ');
 const prog=ok.map(c=>{const v=bestFor(mod12(c.pc+sh),c.t,c.bass>=0?mod12(c.bass+sh):-1);return v?v.midis:pianoVoicing(mod12(c.pc+sh),c.t,0)});
 if(prog.length)$('trPlay').dataset.play='c'.repeat(Math.max(2,prog.length))+':'+prog.map(m=>m.join(',')).join('|')+(prog.length<2?'|'+prog[0].join(','):'');else delete $('trPlay').dataset.play;$('trPlay').disabled=!prog.length;
 capoRender(ok,sh,names,toMaj);store.set('gtm-home-tr',{txt:TR.txt,shift:TR.shift})}
function dropNote(a,b){const gone=a.iv.filter(x=>!b.iv.includes(x));return gone.map(x=>ivLab(a,x)).join(' and ')||'colour note'}
// capo helper: for each capo fret, the shapes you would finger so the song still sounds in the new key
function capoTable(ok,sh){const rows=[];for(let cp=0;cp<=9;cp++){let tot=0,miss=0;const shapes=ok.map(c=>{const pc=mod12(c.pc+sh-cp),bp=c.bass>=0?mod12(c.bass+sh-cp):-1,v=bestFor(pc,c.t,bp);if(!v)miss++;tot+=v?v.sc:9;return{c,pc,bp,v}});
 rows.push({cp,tot:tot+cp*.15+miss*5,shapes,easy:shapes.filter(s=>s.v&&s.v.label==='Easy').length})}
 const best=rows.reduce((a,b)=>b.tot<a.tot?b:a,rows[0]);return{rows,best}}
function capoRender(ok,sh,names,toMaj){const nk=cp=>toMaj==null?NOTES:namesForKey(mod12(toMaj-cp));if(!has('capoRows'))return;if(!ok.length){$('capoRows').innerHTML='';$('capoShapes').innerHTML='';return}
 const {rows,best}=capoTable(ok,sh);if(TR.capo==null||TR.capo>9)TR.capo=best.cp;
 // show only the best capo (and any that tie with it) plus the one picked; a drop-down reaches every other fret
 const tied=rows.filter(r=>r.easy===best.easy&&r.tot<=best.tot+.6),showRows=rows.filter(r=>tied.includes(r)||r.cp===TR.capo);
 const lab=r=>(r.cp?'Capo '+r.cp:'No capo')+' · '+r.easy+' of '+r.shapes.length+' easy'+(tied.includes(r)?' ★':'');
 $('capoRows').innerHTML=showRows.map(r=>{const N=nk(r.cp),shapeNames=r.shapes.map(s=>N[s.pc]+s.c.suf+(s.bp>=0?'/'+N[s.bp]:''));
  return `<button type="button" class="caporow${TR.capo===r.cp?' on':''}${r.easy?'':' meh'}" data-cp="${r.cp}" aria-pressed="${TR.capo===r.cp}"><b>${r.cp?'Capo '+r.cp:'No capo'}${tied.includes(r)?' ★':''}</b><span>${esc(shapeNames.join('  '))}</span><i>${r.easy} of ${r.shapes.length} easy</i></button>`}).join('')+
  `<label class="capopick"><span>Try another fret</span><select id="capoPick" aria-label="Try another capo fret">${rows.map(r=>`<option value="${r.cp}"${r.cp===TR.capo?' selected':''}>${esc(lab(r))}</option>`).join('')}</select></label>`;
 const row=rows[TR.capo];
 $('capoNote').textContent=(row.cp?`Capo on fret ${row.cp}: finger these shapes and the song sounds in the new key.`:'Without a capo you play the new chords as they are.')+(tied.includes(row)?' ★ marks the easiest capo position for these chords.':` The ★ row (${best.cp?'capo '+best.cp:'no capo'}) is easier.`);
 $('capoShapes').innerHTML=row.shapes.map(s=>{const N=nk(row.cp),nm=N[s.pc]+s.c.suf+(s.bp>=0?'/'+N[s.bp]:''),real=chordName(s.c,sh,names);
  return `<div class="trway"><b>${esc(nm)}${row.cp?` <span class="cap">sounds ${esc(real)}</span>`:''}</b>${s.v?boxFor(s.v,s.pc,s.c.t,nm+' shape, '+(row.cp?'capo '+row.cp:'no capo'),row.cp):'<p class="cap">no shape</p>'}${s.v?`<span class="frs">${fretStr(s.v)}</span><span class="cap"><i class="dif ${s.v.label}"></i>${s.v.label}</span>`:''}</div>`}).join('')}
function initTranspose(){if(!has('trIn'))return;
 const qc=new URLSearchParams(location.search).get('chords');if(qc){TR.txt=qc.slice(0,300);const u=parseInt(new URLSearchParams(location.search).get('up'),10);TR.shift=u>0&&u<12?u:0;TR.capo=null}
 $('trIn').value=TR.txt;
 const go=()=>{TR.txt=$('trIn').value;TR.capo=null;trRender()};
 $('trIn').addEventListener('input',go);
 $('trUp').onclick=()=>{TR.shift=mod12(TR.shift+1);TR.capo=null;trRender()};
 $('trDn').onclick=()=>{TR.shift=mod12(TR.shift-1);TR.capo=null;trRender()};
 $('trReset').onclick=()=>{TR.shift=0;TR.capo=null;trRender()};
 if(has('trQuick')){const Q=['C','D','E','F','G','A','Am','Dm','Em','Bm','B7','E7','A7','B♭','F♯m'];$('trQuick').innerHTML=Q.map(q=>`<button type="button" data-q="${q}">${q}</button>`).join('');
  $('trQuick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;$('trIn').value=($('trIn').value.trim()+' '+b.dataset.q).trim();go()}}
 $('trAddRoot').innerHTML=NOTES.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
 $('trAddType').innerHTML=CT.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');
 $('trAdd').onclick=()=>{const t=CTX[$('trAddType').value],nm=NOTES[+$('trAddRoot').value]+t.suf;$('trIn').value=($('trIn').value.trim()+' '+nm).trim();go()};
 $('trClear').onclick=()=>{$('trIn').value='';go()};
 const capoGo=cp=>{TR.capo=cp;const {ch,names,toMaj}=trCompute();capoRender(ch.filter(c=>!c.bad),mod12(TR.shift),names,toMaj)};
 $('capoRows').addEventListener('click',e=>{const b=e.target.closest('.caporow');if(b)capoGo(+b.dataset.cp)});
 $('capoRows').addEventListener('change',e=>{if(e.target.id==='capoPick')capoGo(+e.target.value)});
 trRender()}

/* =====================================================================
   5. Circle of fifths (from the toolkit, unchanged in behaviour)
   ===================================================================== */
function initCircle(){if(!has('cfSvg'))return;
const RING=[['C',0],['G',7],['D',2],['A',9],['E',4],['B',11],['F♯',6],['D♭',1],['A♭',8],['E♭',3],['B♭',10],['F',5]];
const MINR=['A','E','B','F♯','C♯','G♯','E♭','B♭','F','C','G','D'];
const SHARPS=['F♯','C♯','G♯','D♯','A♯','E♯','B♯'],FLATS=['B♭','E♭','A♭','D♭','G♭','C♭','F♭'];
const MAJQ=['M','m','m','M','M','m','°'],MAJR=['I','ii','iii','IV','V','vi','vii°'],MINQ=['m','°','M','m','m','M','M'],MINR_=['i','ii°','III','iv','v','VI','VII'];
const MAJS=[0,2,4,5,7,9,11],MINS=[0,2,3,5,7,8,10];
let key={i:0,minor:false};
const asc=t=>t.replace(/♯/g,'#').replace(/♭/g,'b');{const qk=new URLSearchParams(location.search).get('key');if(qk&&qk.length<5){const mi=/m$/.test(qk),nm=mi?qk.slice(0,-1):qk,i=(mi?MINR.map(asc):RING.map(r=>asc(r[0]))).findIndex(x=>x.toLowerCase()===nm.toLowerCase());if(i>=0)key={i,minor:mi}}}
const tonicName=()=>key.minor?MINR[key.i]:RING[key.i][0];
const tonicPc=()=>key.minor?mod12(RING[key.i][1]+9):RING[key.i][1];
function chords(){const root=tonicName(),sc=key.minor?MINS:MAJS,q=key.minor?MINQ:MAJQ,r=key.minor?MINR_:MAJR;
 return sc.map((s,d)=>{const nm=spell(root,d,s),qq=q[d],iv=qq==='M'?[0,4,7]:qq==='m'?[0,3,7]:[0,3,6],b=48+mod12(tonicPc()+s);
  return{name:nm+(qq==='m'?'m':qq==='°'?'°':''),q:qq,rn:r[d],pc:mod12(tonicPc()+s),notes:iv.map((x,k)=>spell(nm,k*2,x)).join(' '),midi:iv.map(x=>b+x)}})}
function sig(){const maj=key.minor?mod12(tonicPc()+3):tonicPc(),i=RING.findIndex(r=>r[1]===maj);
 if(i===0)return'no sharps or flats';if(i<6)return i+' sharp'+(i>1?'s':'')+' ('+SHARPS.slice(0,i).join(', ')+')';if(i===6)return'6 sharps (F♯, C♯, G♯, D♯, A♯, E♯) or 6 flats (B♭, E♭, A♭, D♭, G♭, C♭)';const f=12-i;return f+' flat'+(f>1?'s':'')+' ('+FLATS.slice(0,f).join(', ')+')'}
function render(){try{history.replaceState(null,'','?key='+encodeURIComponent(asc(tonicName())+(key.minor?'m':''))+location.hash)}catch(e){}
 const ch=chords(),M=new Set(),m=new Set(),D=new Set();ch.forEach(c=>{(c.q==='M'?M:c.q==='m'?m:D).add(c.pc)});
 const S=400,cx=S/2,cy=S/2,R1=S/2-30,R2=R1-70;let s='<svg viewBox="0 0 '+S+' '+S+'" role="group" aria-label="Circle of fifths">';
 s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R1+27)+'" fill="none" stroke="var(--line)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(R2-27)+'" fill="none" stroke="var(--line)"/>';
 RING.forEach(([nm,pc],i)=>{const a=(-90+i*30)*Math.PI/180;
  [[R1,nm,pc,false],[R2,MINR[i],mod12(pc+9),true]].forEach(([R,lbl,p,mn])=>{const x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),isRoot=key.i===i&&key.minor===mn;
   const inK=mn?(m.has(p)||D.has(p)):M.has(p);let fill='var(--card)',stroke='var(--line)',tc='var(--muted)';
   const dimHere=mn&&!isRoot&&D.has(p)&&!m.has(p);
   if(isRoot){fill='var(--root)';stroke='var(--root)';tc='var(--root-ink)'}
   else if(inK){const f=mn&&D.has(p)&&!m.has(p)?'var(--tritone)':mn?'var(--minor)':'var(--major)';fill=f;stroke=f;tc='#14120f'}
   s+='<g class="cfn" tabindex="0" role="button" data-i="'+i+'" data-m="'+(mn?1:0)+'" aria-label="'+lbl+(mn?' minor':' major')+(dimHere?', the diminished chord '+lbl+'° in this key':'')+(isRoot?', selected':'')+'"><circle cx="'+x+'" cy="'+y+'" r="'+(mn?19:25)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(isRoot?3:1.5)+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="'+(mn?13:16)+'" font-weight="700" fill="'+tc+'">'+lbl+(mn?(dimHere?'°':'m'):'')+'</text></g>'})});
 {const mj=key.minor?mod12(tonicPc()+3):tonicPc(),si=RING.findIndex(r=>r[1]===mj),ss=si===0?'no ♯ or ♭':si<6?si+' ♯':si===6?'6 ♯ or 6 ♭':(12-si)+' ♭',kn=tonicName()+(key.minor?' minor':' major');
  s+='<g class="cfc" role="button" tabindex="0" aria-label="Play the home chord of '+kn+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+(R2-32)+'" fill="transparent"/><text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-size="44" font-weight="700" fill="var(--ink)" style="font-family:\'Barlow Condensed\',sans-serif">'+tonicName()+(key.minor?'m':'')+'</text><text x="'+cx+'" y="'+(cy+30)+'" text-anchor="middle" font-size="14" fill="var(--muted)">'+(key.minor?'minor':'major')+' · '+ss+'</text><text x="'+cx+'" y="'+(cy+50)+'" text-anchor="middle" font-size="12" fill="var(--muted)">tap to hear</text></g>'}
 $('cfSvg').innerHTML=s+'</svg>';
 const t=tonicName()+(key.minor?' minor':' major');$('cfTitle').textContent='Key of '+t;$('cfSig').innerHTML='<b>Key signature:</b> '+sig()+'.';
 const relI=key.minor?RING[key.i][0]+' major':MINR[key.i]+' minor';$('cfRel').innerHTML='<b>Relative '+(key.minor?'major':'minor')+':</b> '+relI+'. Same notes, different home.';
 $('cfChords').innerHTML=ch.map(c=>'<button type="button" class="cfch" data-play="mc:'+c.midi.join(',')+'|'+c.midi.join(',')+'" aria-label="Play '+c.name+'"><i>'+c.rn+'</i><b>'+c.name+'</b><span>'+c.notes+'</span></button>').join('');
 if(has('cfKeys'))btns('cfKeys',RING.map(r=>r[0]),key.minor?-1:key.i,i=>{key={i,minor:false};render()});
 if(has('cfProgs')){const P=key.minor?PROG_MIN:PROG_MAJ;
  $('cfProgs').innerHTML=P.map(([nm,steps,why],k)=>{const cs=steps.map(d=>ch[d]),names=cs.map(c=>c.name.replace('°','dim'));
   return `<div class="prog cfprog"><div class="prn"><b>${esc(cs.map(c=>c.name).join('  '))}</b><span>${esc(steps.map(d=>ch[d].rn).join(' – '))} · ${esc(why)}</span></div><div class="plays"><button type="button" class="pbtn" data-prog="${k}" aria-label="Play ${esc(nm)}">▶ Play</button><a class="pbtn" href="transposer.html?chords=${encodeURIComponent(names.join(' '))}">Shapes &amp; capo</a><a class="pbtn" href="jam.html?key=${mod12(ch[0].midi[0])}&amp;q=${key.minor?'min':'maj'}&amp;prog=${encodeURIComponent(steps.map(d=>key.minor&&ch[d].rn==='III'?'IIIm':ch[d].rn).join('-'))}">Strum along</a></div></div>`}).join('')}}
const PROG_MAJ=[['pop',[0,4,5,3],'the most used pop order'],['three chord',[0,3,4,0],'blues, rock and folk'],['fifties',[0,5,3,4],'doo-wop and ballads'],['sad pop',[5,3,0,4],'starts on the minor chord'],['jazz turn',[1,4,0,0],'the ii–V–I of jazz']];
const PROG_MIN=[['epic',[0,5,2,6],'film and rock'],['minor three',[0,3,4,0],'minor blues feel'],['descending',[0,6,5,6],'falls step by step'],['andalusian',[0,6,5,4],'flamenco sound, which usually turns the last chord major']];
function playProg(cs){cs.forEach((c,k)=>{const t0=k*1.05;c.midi.forEach((x,j)=>tone(x,t0+.035*j,1.2))})}
function pick(g){key={i:+g.dataset.i,minor:g.dataset.m==='1'};render();const c=chords()[0];tone(c.midi[0],0,1.1);c.midi.slice(1).forEach((x,k)=>tone(x,.03*(k+1),1.4))}
const home=()=>{const c=chords()[0];tone(c.midi[0],0,1.1);c.midi.slice(1).forEach((x,k)=>tone(x,.03*(k+1),1.4))};
$('cfSvg').addEventListener('click',e=>{const g=e.target.closest('.cfn');if(g)pick(g);else if(e.target.closest('.cfc'))home()});
$('cfSvg').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;if(e.target.closest('.cfc')){e.preventDefault();home();return}const g=e.target.closest('.cfn');if(!g)return;e.preventDefault();pick(g);const f=document.querySelector('#cfSvg .cfn[data-i="'+key.i+'"][data-m="'+(key.minor?1:0)+'"]');if(f)f.focus()});
$('cfProgs')&&$('cfProgs').addEventListener('click',e=>{const b=e.target.closest('[data-prog]');if(!b)return;const P=key.minor?PROG_MIN:PROG_MAJ,ch=chords();playProg(P[+b.dataset.prog][1].map(d=>ch[d]))});
$('cfScale').onclick=()=>{const sc=key.minor?MINS:MAJS,b=48+tonicPc();play('m:'+sc.concat([12]).map(x=>b+x).join(','))};
render()}

/* ---------- section nav: mark the section in view ---------- */
function initNav(){const links=[...document.querySelectorAll('.tb-nav a[href^="#"]')];if(!links.length||!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-45% 0px -50% 0px'});
 links.forEach(a=>{const s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s)})}

window.GTHome={onTick:f=>{if(!TICKL.includes(f))TICKL.push(f)},offTick:f=>{const k=TICKL.indexOf(f);if(k>=0)TICKL.splice(k,1)},start:()=>{if(!running)mStart()},stop:()=>{if(running)mStop()},beatDur:()=>tickDur()*subsOn(),boxFor,shapeRows,cagedOf,metroClicks:()=>MCOUNT.n,metroRunning:()=>running,fingerings,easiest,standard,pickShapes,parseChords,detectKey,matchScales,pianoVoicing,toneNames,capoTable,easierWays,CT,CTX,fretStr,meterOf,level:i=>level(i),setMeter:(t,b)=>{MT.top=t;MT.bot=b;mUi()},setSub:s=>{MT.sub=s;mUi()}};
function audioDebug(){if(location.hash!=='#audiodebug')return;const d=document.createElement('div');d.id='audioDebug';d.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99;background:#000;color:#0f0;font:12px monospace;padding:6px 8px;border-radius:6px';document.body.appendChild(d);setInterval(()=>{d.textContent='audio:'+(typeof ac!=='undefined'&&ac?ac.state+' t='+ac.currentTime.toFixed(2):'none')+' clicks:'+MCOUNT.n+' running:'+running+' session:'+(navigator.audioSession?navigator.audioSession.type:'n/a')},250)}
/* ---------- home: show course progress on the Learning block ---------- */
function initBook(){const b=document.querySelector('a.book'),st=b&&b.querySelector('.steps');if(!st)return;let P={};try{P=JSON.parse(localStorage.getItem('gtm_progress_v2')||'{}')||{}}catch(e){}
 const A=[5,5,5,4,6,6,5,5,5,5,5,5,3],SK={1:[4],2:[3],5:[5],6:[5],8:[4],9:[2,4],10:[4],11:[2,3,4],12:[2,3]},T=A.map((t,c)=>t-(SK[c+1]||[]).length),cnt=A.map((t,c)=>{let n=0;for(let i=0;i<t;i++)if(!(SK[c+1]||[]).includes(i)&&P['ch'+(c+1)+'-'+i])n++;return n});if(!cnt.some(n=>n))return;
 st.classList.add('live');[...st.children].forEach((i,c)=>{i.className=cnt[c]>=T[c]?'on':cnt[c]?'half':''});
 const nx=cnt.findIndex((n,c)=>n<T[c]),sp=b.querySelector('span:not(.steps)'),done=cnt.filter((n,c)=>n>=T[c]).length;
 if(sp)sp.textContent=nx<0?'All 13 chapters done. Revisit any chapter or keep drilling on the Practice page.':(cnt[nx]?'Chapter '+(nx+1)+' in progress: '+cnt[nx]+' of '+T[nx]+' checks ticked.':'Next up: chapter '+(nx+1)+'.')+(done?' '+done+' of 13 chapters done.':'');
}
/* ---------- copy a link to the page as it is now ---------- */
function initCopy(){document.querySelectorAll('[data-copylink]').forEach(b=>{const t=b.textContent;b.onclick=async()=>{const u=location.href;let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){}
 if(!ok){try{const a=document.createElement('textarea');a.value=u;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e){}}
 b.textContent=ok?'Link copied':'Copy the address bar';setTimeout(()=>{b.textContent=t},1800)}})}
function init(){audioDebug();initBook();initCopy();initMetro();initChords();initScales();initTranspose();initCircle();initNav()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
