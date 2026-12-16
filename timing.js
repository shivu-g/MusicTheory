// Fret & Key timing check: the metronome plays, the microphone hears each note's attack (an AudioWorklet onset
// detector on the shared AudioContext clock) and each note is placed against the nearest beat or 8th note.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('tm');if(!root||!window.GTHome)return;
const KEY='fk-timing';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={grid:S.grid===1?1:0,sens:[0,1,2].includes(S.sens)?S.sens:1,loop:typeof S.loop==='number'&&S.loop>=0&&S.loop<.6?S.loop:null,best:+S.best||0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({grid:st.grid,sens:st.sens,loop:st.loop,best:st.best}))}catch(e){}};
const TH=[.045,.022,.011];
const TEST=location.hash==='#timing-test';

// ---------- onset detector ----------
const WORKLET=`class O extends AudioWorkletProcessor{constructor(){super();this.avg=0;this.last=-1;this.th=.022;this.n=0;this.pk=0;
this.port.onmessage=e=>{if(e.data&&e.data.th)this.th=e.data.th}}
process(ins){const x=ins[0]&&ins[0][0];if(!x)return true;let s=0;for(let i=0;i<x.length;i++)s+=x[i]*x[i];const r=Math.sqrt(s/x.length),t=currentTime;
if(r>this.th&&r>this.avg*3+.002&&t-this.last>.09){let k=0;const h=r*.5;for(;k<x.length;k++)if(Math.abs(x[k])>h)break;this.last=t;this.port.postMessage({t:t+k/sampleRate})}
this.avg=this.avg*.9+r*.1;this.pk=Math.max(this.pk,r);if(++this.n>=12){this.port.postMessage({lv:this.pk});this.n=0;this.pk=0}return true}}
registerProcessor('fk-onset',O);`;
let modReady=null;
function loadMod(c){if(!modReady){const u=URL.createObjectURL(new Blob([WORKLET],{type:'application/javascript'}));modReady=c.audioWorklet.addModule(u)}return modReady}

let dbgOff=[],dbg=[],mode='',stream=null,src=null,node=null,sink=null,startedMetro=false,ticks=[],tickN=0,perBar=4,hits=[],cal=[],testOsc=null;
const loopNow=c=>st.loop!=null?st.loop:Math.min(.4,(c.outputLatency||0)+(c.baseLatency||0)+.01);

function onTick(t,i,pb,dur){perBar=pb;tickN++;ticks.push(t);if(st.grid===1&&mode==='play')ticks.push(t+dur/2);if(ticks.length>64)ticks.splice(0,ticks.length-64);
 if(TEST&&src&&src._test)src._test(t,dur)}
function onMsg(e){const d=e.data;if(d.lv!=null){$('tmLv').style.width=Math.min(100,d.lv*400)+'%';return}
 if(d.t==null)return;const c=ctx();
 if(mode==='cal'){// the device hears its own clicks: the gap from each click to when it is heard is the round-trip delay
  let best=null;for(const t of ticks){const g=d.t-t;if(g>=0&&g<.5&&(best==null||g<best))best=g}if(best!=null)cal.push(best);
  $('tmCalOut').textContent='Listening… '+cal.length+' of 8';if(cal.length>=8)finishCal(true);return}
 if(mode!=='play'||tickN<=perBar)return;
 const tt=d.t-loopNow(c);let g=null;for(const t of ticks)if(g==null||Math.abs(tt-t)<Math.abs(tt-g))g=t;if(g==null)return;
 const step=GTHome.beatDur()/(st.grid===1?2:1),er=tt-g;if(Math.abs(er)>Math.min(.25,step*.5))return;
 hits.push(er);if(hits.length>400)hits.shift();show(er);
 if(TEST){const raw=d.t-g;dbg.push(Math.round(raw*1000));$('tmBest').textContent='Test: raw '+dbg.slice(-6).join(', ')+' ms; delay '+Math.round(loopNow(c)*1000)+'; sent '+dbgOff.join(',')+'; out '+Math.round((c.outputLatency||0)*1000)+' base '+Math.round((c.baseLatency||0)*1000)}}

// ---------- display ----------
const ms=e=>Math.round(Math.abs(e)*1000);
function show(e){const ok=Math.abs(e)<=.02;
 $('tmRead').textContent=Math.abs(e)<=.012?'Right on the beat':ms(e)+' ms '+(e<0?'early':'late');
 const lane=$('tmLane'),dot=document.createElement('i');dot.className='tmdot'+(ok?' ok':'');
 dot.style.left=(50+Math.max(-1,Math.min(1,e/.1))*48)+'%';lane.appendChild(dot);
 const ds=lane.querySelectorAll('.tmdot');ds.forEach((x,k)=>{x.style.opacity=Math.max(.12,1-(ds.length-1-k)*.07)});if(ds.length>14)ds[0].remove();
 stats()}
function stats(){const n=hits.length,el=$('tmStats');if(!n){el.innerHTML='';$('tmSub').textContent='';return}
 const avg=hits.reduce((a,b)=>a+b,0)/n,spread=hits.reduce((a,b)=>a+Math.abs(b-avg),0)/n,inT=Math.round(hits.filter(x=>Math.abs(x)<=.02).length/n*100);
 el.innerHTML='<div><b>'+n+'</b><span>notes heard</span></div><div><b>'+inT+'%</b><span>within 20 ms</span></div>'+
  '<div><b>'+(ms(avg)<4?'On':ms(avg)+' ms')+'</b><span>'+(ms(avg)<4?'on average':'on average '+(avg<0?'early':'late'))+'</span></div><div><b>±'+ms(spread)+' ms</b><span>spread</span></div>';
 $('tmSub').textContent=n<8?'Keep going':spread<.012?'Very steady':spread<.025?'Steady':'Wandering a bit, try a slower tempo';
 if(n>=16&&inT>st.best){st.best=inT;save()}showBest()}
function showBest(){$('tmBest').textContent=st.best?'Your best: '+st.best+'% of notes within 20 ms (16 notes or more).':''}
function showDelay(){const c=(()=>{try{return ctx()}catch(e){return null}})();
 $('tmDv').textContent=(st.loop!=null?Math.round(st.loop*1000)+' ms':c?Math.round(loopNow(c)*1000)+' ms (estimated)':'estimated')}

// ---------- start and stop ----------
async function open(m){unlockAudio(true);const c=ctx();
 if(!c.audioWorklet){$('tmStat').textContent='This browser can\'t time notes closely enough. Try Chrome, Edge, Firefox or a recent Safari.';return false}
 try{await loadMod(c)}catch(e){$('tmStat').textContent='The note detector could not start in this browser.';return false}
 if(TEST){// test hook: a short burst on each beat, a little late and uneven, standing in for a player
  const g=c.createGain();g.gain.value=1;src=g;src._test=(t,dur)=>{if(mode==='play'&&Math.random()<.12)return;
   const off=mode==='cal'?0:.008+(Math.random()-.5)*.04,o=c.createOscillator(),e=c.createGain();o.type='square';o.frequency.value=220;
   e.gain.setValueAtTime(0,t+off);e.gain.linearRampToValueAtTime(.6,t+off+.002);e.gain.exponentialRampToValueAtTime(.001,t+off+.08);o.connect(e);e.connect(g);o.start(t+off);dbgOff.push(Math.round(off*1000));if(dbgOff.length>6)dbgOff.shift();o.stop(t+off+.1)};
  stream={getTracks:()=>[]}}
 else{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('tmStat').textContent='This browser cannot use the microphone.';return false}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch(e){$('tmStat').textContent=e&&e.name==='NotAllowedError'?'The microphone is blocked. Allow it for this site in the browser settings, then try again.':'No microphone was found.';return false}
  src=c.createMediaStreamSource(stream)}
 node=new AudioWorkletNode(c,'fk-onset');node.port.onmessage=onMsg;node.port.postMessage({th:m==='cal'?.02:TH[st.sens]});
 sink=c.createGain();sink.gain.value=0;src.connect(node);node.connect(sink);sink.connect(c.destination);
 mode=m;ticks=[];tickN=0;GTHome.onTick(onTick);
 startedMetro=!GTHome.metroRunning();if(startedMetro)GTHome.start();return true}
function close(){GTHome.offTick(onTick);try{src&&src.disconnect()}catch(e){}try{node&&node.disconnect()}catch(e){}try{sink&&sink.disconnect()}catch(e){}
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=src=node=sink=null;if(startedMetro)GTHome.stop();startedMetro=false;mode='';$('tmLv').style.width='0'}
async function go(){const b=$('tmGo');if(mode==='play'){stopPlay();return}if(mode)close();
 b.disabled=true;$('tmStat').textContent='Waiting for the microphone…';const ok=await open('play');b.disabled=false;if(!ok)return;
 hits=[];$('tmLane').querySelectorAll('.tmdot').forEach(x=>x.remove());stats();$('tmRead').textContent='';
 b.textContent='■ Stop';b.setAttribute('aria-pressed','true');$('tmStat').textContent='Listen to one bar, then play along.';
 const wait=setInterval(()=>{if(mode!=='play'){clearInterval(wait);return}if(tickN>perBar){clearInterval(wait);$('tmStat').textContent='Listening. Play on every '+(st.grid?'8th note':'beat')+'.'}},100)}
function stopPlay(){close();const b=$('tmGo');b.textContent='▶ Start';b.setAttribute('aria-pressed','false');
 $('tmStat').textContent=hits.length?'Stopped. Press Start for a new run.':'Nothing heard. Turn the sensitivity up in Settings, or play a little louder.'}
async function startCal(){if(mode==='play')stopPlay();if(mode)close();cal=[];$('tmCalOut').textContent='Starting…';
 if(!await open('cal'))return;$('tmCalOut').textContent='Listening… 0 of 8';setTimeout(()=>{if(mode==='cal')finishCal(false)},9000)}
function finishCal(full){const got=cal.slice().sort((a,b)=>a-b);close();
 if(got.length<5){$('tmCalOut').textContent='I couldn\'t hear the clicks clearly. Turn the volume up, keep the room quiet and try again.';return}
 st.loop=got[got.length>>1];save();showDelay();$('tmCalOut').textContent='Measured '+Math.round(st.loop*1000)+' ms and saved for this device.'}
function nudge(d){unlockAudio(true);let c;try{c=ctx()}catch(e){return}st.loop=Math.max(0,Math.min(.5,Math.round(((st.loop!=null?st.loop:loopNow(c))+d)*100)/100));save();showDelay()}

function pick(){btns('tmGrid',['Every beat','8th notes'],st.grid,i=>{st.grid=i;save();pick()});
 btns('tmSens',['Low','Medium','High'],st.sens,i=>{st.sens=i;save();pick();if(node&&mode==='play')node.port.postMessage({th:TH[i]})})}
pick();
$('tmGo').onclick=go;$('tmCal').onclick=startCal;$('tmDm').onclick=()=>nudge(-.01);$('tmDp').onclick=()=>nudge(.01);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode){if(mode==='play')stopPlay();else close()}});
showDelay();showBest();
})();
