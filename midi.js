/* midi.js: play a MIDI keyboard into Fret & Key.
   Uses the Web MIDI API (Chrome and Edge on computers and Android; iPhone and Safari can't read MIDI).
   - A MIDI light sits in the metronome bar (or bottom-left on pages without one, if the page has a piano).
     Tap it to turn MIDI on or off. Off: grey. On with no keyboard: hollow. Keyboard found: green, blinks on each note.
   - Held notes light up every on-screen piano key ([data-play="m:N"]) and note picker button ([data-pc]).
   - Pages listen for the "fkmidi" event: detail = {held:[midi...], on:midi|null, off:midi|null}.
   - Test without a keyboard: add #midi-test to the address to play a short made-up sequence through the same code. */
(function(){
'use strict';
const HAS=typeof navigator!=='undefined'&&typeof navigator.requestMIDIAccess==='function';
const KEY='fk-midi';
const held=new Map();          // midi note -> velocity
let access=null,enabled=false,btn=null,lightT=0,names=[];
const NM=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];

function store(v){try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}}
function wanted(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
function toast(msg){const old=document.querySelector('.mtoast.fkm');if(old)old.remove();
 const t=document.createElement('div');t.className='mtoast fkm';t.setAttribute('role','status');t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),4200)}

/* ---------- the light / switch ---------- */
function makeButton(){
 const pianos=document.querySelector('[data-play^="m:"],.octave [data-pc],#sfKeys,#chfNotes');
 const bar=document.querySelector('.metro2')||document.querySelector('nav .metro');
 if(!bar&&!pianos)return null;
 const b=document.createElement('button');b.type='button';b.className='midibtn'+(bar?'':' float');
 b.innerHTML='<span class="mlight" aria-hidden="true"></span><span class="mlab">MIDI</span>';
 const more=bar&&bar.querySelector('.mmore');
 if(bar){more?bar.insertBefore(b,more):bar.appendChild(b)}else document.body.appendChild(b);
 b.addEventListener('click',()=>{if(!HAS){toast("This browser can't read MIDI. iPhone and Safari don't allow it. Use Chrome or Edge on a computer or an Android phone.");return}
  enabled?turnOff():turnOn(true)});
 return b}
function paint(){if(!btn)return;
 const dev=names.length>0;
 btn.dataset.state=!HAS?'none':!enabled?'off':dev?'on':'wait';
 btn.setAttribute('aria-pressed',String(enabled));
 const lab=btn.querySelector('.mlab');
 lab.textContent=enabled&&dev?(names.length>1?names.length+' MIDI':shortName(names[0])):'MIDI';
 btn.title=!HAS?"MIDI isn't available in this browser":!enabled?'MIDI is off. Tap to connect a MIDI keyboard.':dev?'MIDI connected: '+names.join(', ')+'. Tap to turn MIDI off.':'MIDI is on, but no keyboard is plugged in. Tap to turn MIDI off.';
 btn.setAttribute('aria-label',btn.title)}
function shortName(n){n=String(n||'MIDI').replace(/\s*(MIDI|USB)\s*\d*$/i,'').trim()||'MIDI';return n.length>14?n.slice(0,13)+'…':n}
function blink(){if(!btn)return;btn.classList.add('hit');clearTimeout(lightT);lightT=setTimeout(()=>btn.classList.remove('hit'),110)}

/* ---------- connecting ---------- */
function bindInputs(){names=[];if(!access)return;
 access.inputs.forEach(inp=>{inp.onmidimessage=enabled?(e=>handle(e.data)):null;if(inp.state!=='disconnected')names.push(inp.name||'MIDI keyboard')})}
async function turnOn(byUser){if(!HAS)return;
 try{if(!access)access=await navigator.requestMIDIAccess({sysex:false})}
 catch(e){enabled=false;store(false);paint();if(byUser)toast("MIDI wasn't allowed. Allow MIDI for this site in the browser's site settings, then tap the light again.");return}
 enabled=true;store(true);
 access.onstatechange=e=>{const before=names.length;bindInputs();paint();
  if(e.port&&e.port.type==='input'){if(e.port.state==='connected'&&names.length>before)toast('MIDI connected: '+(e.port.name||'keyboard'));
   if(e.port.state==='disconnected'&&names.length<before){toast('MIDI keyboard unplugged');clearHeld()}}};
 bindInputs();paint();
 if(byUser)toast(names.length?'MIDI connected: '+names.join(', '):'MIDI is on. Plug in your keyboard and it will connect.')}
function turnOff(){enabled=false;store(false);if(access)access.inputs.forEach(i=>{i.onmidimessage=null});clearHeld();names=[];paint();toast('MIDI is off')}

/* ---------- messages ---------- */
function handle(d){if(!d||d.length<2)return;const st=d[0]&0xf0,n=d[1],v=d.length>2?d[2]:0;
 if(st===0x90&&v>0){held.set(n,v);blink();changed(n,null)}
 else if(st===0x80||(st===0x90&&v===0)){if(held.delete(n))changed(null,n)}
 else if(st===0xB0&&(n===123||n===120)){clearHeld()}}   // all notes off / all sound off
function clearHeld(){if(!held.size)return;held.clear();changed(null,null)}
function changed(on,off){const h=[...held.keys()].sort((a,b)=>a-b);light(h);
 document.dispatchEvent(new CustomEvent('fkmidi',{detail:{held:h,on:on,off:off}}))}

/* ---------- lighting on-screen keys ---------- */
function light(h){
 document.querySelectorAll('.midi-on').forEach(el=>el.classList.remove('midi-on'));
 if(!h.length)return;
 const pcs=new Set(h.map(m=>m%12));
 h.forEach(m=>{
  // one key per piano: the exact key if that piano has it, else the same note in the octave nearest to it
  const groups=new Map();
  document.querySelectorAll('[data-play^="m:"]').forEach(el=>{if(!/^m:\d+$/.test(el.dataset.play))return;const v=+el.dataset.play.slice(2);if(v%12!==m%12)return;
   const g=el.closest('svg')||el.parentElement;const d=Math.abs(v-m);const cur=groups.get(g);
   if(!cur||d<cur.d||(d===cur.d&&v<cur.v))groups.set(g,{el:el,d:d,v:v})});
  groups.forEach(x=>x.el.classList.add('midi-on'))});
 document.querySelectorAll('.octave [data-pc],#sfKeys [data-pc]').forEach(el=>{if(pcs.has(+el.dataset.pc))el.classList.add('midi-on')})}

/* ---------- start ---------- */
function test(){if(location.hash!=='#midi-test')return;
 names=['Test keyboard'];enabled=true;paint();toast('MIDI test: playing C E G, then G B D F');
 const seq=[[400,[0x90,60,90]],[450,[0x90,64,90]],[500,[0x90,67,90]],[4500,[0x80,60,0]],[4500,[0x90,64,0]],[4500,[0x80,67,0]],
  [5000,[0x90,55,80]],[5050,[0x90,59,80]],[5100,[0x90,62,80]],[5150,[0x90,65,80]],[9500,[0xB0,123,0]]];
 seq.forEach(([t,m])=>setTimeout(()=>handle(m),t))}
function init(){btn=makeButton();paint();if(HAS&&wanted())turnOn(false);test()}
window.FKMidi={held:()=>[...held.keys()],handle,name:p=>NM[p%12]};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
