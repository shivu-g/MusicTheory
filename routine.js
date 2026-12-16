// Fret & Key practice routine: a 10, 20 or 30 minute plan that walks through tuning, a warm-up, chord changes,
// strumming, the fretboard, a scale and a theory drill, with a timer that chimes at each step.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('rtn');if(!root)return;
// [title, what to do, link, link text, minutes for 10 / 20 / 30]
const STEPS=[
 ['Tune up','Check every string before you start, so everything you play sounds right.','tuner.html','Open the tuner',[1,1,1]],
 ['Warm up','Play frets 1, 2, 3 and 4 on each string, one finger per fret, low E to high e and back. Go slowly with the metronome and keep each note clean.','warmup.html','Finger warm-ups',[2,3,3]],
 ['Chord changes','Switch between your slowest pair of chords for one minute, then try to beat the score.','#chg','One-minute changes',[2,3,4]],
 ['Rhythm','Read a bar, count it out loud, then tap it in time. Move up a level after three clean bars in a row.','rhythm.html','Rhythm reader',[1,2,2]],
 ['Strumming','Keep one pattern going over a progression without stopping, even if a chord goes wrong.','strum.html','Strumming patterns',[1,2,3]],
 ['Fretboard','Name notes on the neck until you can answer without counting up from the open string.','fretboard.html','Fretboard notes',[2,2,3]],
 ['Reading','Read notes on the staff and find each one on the neck, so sheet music and song books stop being a puzzle.','notereader.html?mode=find','Note reader',[0,0,2]],
 ['Scale','Play A minor pentatonic at the 5th fret up and down with the metronome, then make up a short phrase with it.','scale-finder.html?notes=0-2-4-7-9&home=9&pos=1','Open the scale',[0,3,4]],
 ['Ear','Name a few chords by ear: major or minor first, sevenths once those feel easy.','ear-trainer.html?hear=c&lvl=0','Open the ear trainer',[1,2,3]],
 ['Theory','Do one drill from the list below. Pick the one for the chapter you are reading.','#prPick','Choose a drill',[0,2,3]],
 ['Listen back','Record a minute of something you worked on today, then play it back. Listen for late chord changes and buzzing strings.','record.html','Record yourself',[0,0,2]]
];
const KEY='fk-routine';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const LENS=[10,20,30];let len=[0,1,2].includes(S.len)?S.len:1;
const R={on:false,paused:false,i:0,left:0,until:0,timer:null};
const plan=()=>STEPS.map((s,k)=>({s,k,m:s[4][len]})).filter(x=>x.m>0);
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function drawLen(){btns('rLen',LENS.map(n=>n+' min'),len,i=>{if(R.on)return;len=i;S.len=i;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}draw()})}
function draw(){drawLen();const p=plan(),ol=$('rList');ol.innerHTML='';
 p.forEach((x,j)=>{const li=document.createElement('li');li.className=R.on&&j===R.i?'now':R.on&&j<R.i?'done':'';
  const ext=x.s[2]&&x.s[2][0]!=='#';
  li.innerHTML='<div class="rhead"><b>'+esc(x.s[0])+'</b><span>'+x.m+' min</span></div><p>'+esc(x.s[1])+'</p>'+
   (x.s[2]?'<a href="'+esc(x.s[2])+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(x.s[3])+(ext?'<span class="vh"> (opens in a new tab)</span>':'')+'</a>':'');
  if(R.on&&j===R.i)li.setAttribute('aria-current','step');ol.appendChild(li)});
 $('rTotal').textContent=LENS[len]+' minutes in '+p.length+' steps.';
 if(!R.on){$('rClock').textContent=fmt(p[0].m*60);$('rNow').textContent='First: '+p[0].s[0]}}

// sound: a soft two-note chime at each step change, scheduled ahead in the audio clock so it still plays if
// the screen is on another tab; the timer itself works from the wall clock for the same reason
function chimes(){stopSound();const p=plan();let t=R.left;
 for(let j=R.i+1;j<p.length;j++){tone(79,t,.5,undefined,"piano");tone(84,t+.16,.7,undefined,"piano");t+=p[j].m*60}
 tone(84,t,.4,undefined,"piano");tone(88,t+.16,.4,undefined,"piano");tone(91,t+.32,.9,undefined,"piano")}
function start(){unlockAudio(true);const p=plan();R.on=true;R.paused=false;R.i=0;R.left=p[0].m*60;R.until=performance.now()+R.left*1000;chimes();run();draw();ui()}
function run(){clearInterval(R.timer);R.timer=setInterval(tick,250);tick()}
function tick(){const p=plan();let left=(R.until-performance.now())/1000;
 while(left<=0&&R.i<p.length-1){R.i++;left+=p[R.i].m*60;R.until=performance.now()+left*1000;draw();
  $('rStat').textContent='Next step: '+p[R.i].s[0]+'.'}
 if(left<=0){finish(true);return}
 R.left=left;$('rClock').textContent=fmt(left);$('rNow').textContent='Step '+(R.i+1)+' of '+p.length+': '+p[R.i].s[0];
 const tot=p.reduce((a,x)=>a+x.m*60,0),done=p.slice(0,R.i).reduce((a,x)=>a+x.m*60,0)+p[R.i].m*60-left;
 root.style.setProperty('--done',(done/tot).toFixed(4))}
function pause(){if(!R.on)return;if(R.paused){R.paused=false;R.until=performance.now()+R.left*1000;chimes();run()}
 else{R.paused=true;clearInterval(R.timer);R.timer=null;stopSound();R.left=Math.max(0,(R.until-performance.now())/1000)}ui()}
function skip(d){if(!R.on)return;const p=plan(),j=Math.min(p.length-1,Math.max(0,R.i+d));if(j===R.i&&d>0){finish(true);return}
 R.i=j;R.left=p[j].m*60;R.until=performance.now()+R.left*1000;if(!R.paused){chimes();tick()}else{$('rClock').textContent=fmt(R.left);$('rNow').textContent='Step '+(j+1)+' of '+p.length+': '+p[j].s[0]}draw()}
function finish(done){clearInterval(R.timer);R.timer=null;R.on=false;R.paused=false;root.style.removeProperty('--done');
 if(!done)stopSound();draw();ui();
 $('rStat').textContent=done?'Routine done. Nice work: same time tomorrow?':'Stopped. Your steps are still here when you want them.';
 if(done){$('rClock').textContent='0:00';$('rNow').textContent='All steps done'}}
function ui(){$('rGo').textContent=R.on?'■ Stop':'▶ Start the routine';$('rGo').setAttribute('aria-pressed',String(R.on));
 $('rPause').hidden=$('rBack').hidden=$('rNext').hidden=!R.on;$('rPause').textContent=R.paused?'Resume':'Pause';root.classList.toggle('run',R.on);
 if(R.on&&!R.paused)$('rStat').textContent='The chime marks each new step. The links open in a new tab, so the timer keeps going here.'}
$('rGo').onclick=()=>{if(R.on)finish(false);else start()};
$('rPause').onclick=pause;$('rNext').onclick=()=>skip(1);$('rBack').onclick=()=>skip(-1);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&R.on&&!R.paused)tick()});
ui();draw();
})();
