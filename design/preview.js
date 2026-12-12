/* Fret & Key design previews: shared demo behaviour for option-1.html to option-5.html.
   Needs clicks.js first. Wires up, by data attributes:
   - the metronome: [data-fk-metro] (gets data-beat="1".."n" while playing), [data-fk-play], [data-fk-down], [data-fk-up],
     [data-fk-bpm], [data-fk-sig] with [data-fk-top] and [data-fk-bot] inside, [data-fk-lights] (filled with one <i> per beat),
     and any [data-fk-beatlight="k"] element, which gets the class "lit" on beat k
   - single-choice button groups: [data-fk-group]
   - the sharp/flat toggle [data-fk-spell] (swaps [data-sharp]/[data-flat] labels) and the left-handed toggle [data-fk-lefty]
   The space bar starts and stops the metronome when focus is not on a control. */
(function(){
'use strict';
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var SIGS=[[4,4],[3,4],[6,8],[2,4]];
var S={bpm:100,si:0,running:false,ctx:null,next:0,beat:0,timer:null,raf:0,q:[]};
try{var b=+localStorage.getItem('fk-preview-bpm');if(b>=30&&b<=260)S.bpm=b}catch(e){}

function ac(){
  if(!S.ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;S.ctx=new C()}
  if(S.ctx.state!=='running'){try{var p=S.ctx.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}
  return S.ctx;
}
// iPhone only lets audio start inside a tap: make and resume the context on the first one, with a silent blip
var unlocked=false;
function unlock(){if(unlocked)return;var c=ac();if(!c)return;unlocked=true;
  try{var s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}catch(e){}}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);

var root=document.querySelector('[data-fk-metro]');
function sig(){return SIGS[S.si]}
function sched(){var c=S.ctx;if(!c||!S.running)return;
  if(S.next<c.currentTime)S.next=c.currentTime+0.04;
  var n=sig()[0],step=60/S.bpm;
  while(S.next<c.currentTime+0.15){var k=S.beat%n;
    window.FKClick.play(window.FKClick.get(),k===0,S.next,c);
    S.q.push({t:S.next,k:k});S.next+=step;S.beat++}
}
function frame(){if(!S.running)return;var c=S.ctx;
  while(S.q.length&&S.q[0].t<=c.currentTime){show(S.q.shift().k+1)}
  S.raf=requestAnimationFrame(frame)}
function show(k){
  if(root){if(k>0)root.setAttribute('data-beat',String(k));else root.removeAttribute('data-beat')}
  $$('[data-fk-lights] i').forEach(function(d,i){d.classList.toggle('on',i===k-1)});
  $$('[data-fk-beatlight]').forEach(function(d){d.classList.toggle('lit',+d.getAttribute('data-fk-beatlight')===k)});
}
function start(){var c=ac();if(!c)return;S.running=true;S.beat=0;S.q.length=0;
  var go=function(){if(!S.running||S.timer)return;S.next=c.currentTime+0.06;sched();S.timer=setInterval(sched,25);S.raf=requestAnimationFrame(frame)};
  if(c.state==='running')go();else{c.resume().then(go,go);setTimeout(go,300)}
  ui()}
function stop(){S.running=false;clearInterval(S.timer);S.timer=null;cancelAnimationFrame(S.raf);S.q.length=0;show(0);ui()}
function ui(){
  $$('[data-fk-play]').forEach(function(p){p.setAttribute('aria-pressed',String(S.running));p.setAttribute('aria-label',S.running?'Stop the metronome':'Start the metronome')});
  $$('[data-fk-bpm]').forEach(function(o){o.textContent=S.bpm});
  var s=sig();
  $$('[data-fk-top]').forEach(function(e){e.textContent=s[0]});
  $$('[data-fk-bot]').forEach(function(e){e.textContent=s[1]});
  $$('[data-fk-sig]').forEach(function(e){e.setAttribute('aria-label','Time signature '+s[0]+' over '+s[1]+'. Tap to change.')});
  $$('[data-fk-lights]').forEach(function(l){if(l.childElementCount!==s[0]){l.innerHTML=new Array(s[0]+1).join('<i></i>')}});
}
function setBpm(v){S.bpm=Math.max(30,Math.min(260,Math.round(v)));try{localStorage.setItem('fk-preview-bpm',S.bpm)}catch(e){}ui()}

$$('[data-fk-play]').forEach(function(p){p.addEventListener('click',function(){S.running?stop():start()})});
$$('[data-fk-down]').forEach(function(p){p.addEventListener('click',function(){setBpm(S.bpm-1)})});
$$('[data-fk-up]').forEach(function(p){p.addEventListener('click',function(){setBpm(S.bpm+1)})});
$$('[data-fk-sig]').forEach(function(p){p.addEventListener('click',function(){var was=S.running;if(was)stop();S.si=(S.si+1)%SIGS.length;ui();if(was)start()})});
document.addEventListener('keydown',function(e){
  if(e.code!=='Space'&&e.key!==' ')return;var t=e.target;
  if(t&&t.closest&&t.closest('button,a,input,select,textarea,[contenteditable]'))return;
  e.preventDefault();S.running?stop():start()});

// demo controls
$$('[data-fk-group]').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!g.contains(b))return;
  $$('button',g).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
$$('[data-fk-spell]').forEach(function(t){t.addEventListener('click',function(){var flats=t.getAttribute('aria-pressed')!=='true';
  t.setAttribute('aria-pressed',String(flats));
  $$('[data-fk-glyph]',t).forEach(function(g){g.textContent=flats?'♭':'♯'});
  $$('[data-sharp]').forEach(function(e){e.textContent=flats?e.getAttribute('data-flat'):e.getAttribute('data-sharp')})})});
$$('[data-fk-lefty]').forEach(function(t){t.addEventListener('click',function(){var on=t.getAttribute('aria-pressed')!=='true';
  t.setAttribute('aria-pressed',String(on));$$('.shapes').forEach(function(s){s.classList.toggle('lefty',on)})})});
ui();
})();
