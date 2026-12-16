// Fret & Key Power chords: the two-finger shapes with the root on the low E or A string, every place on the neck,
// and short practice riffs in any key that play in time with the metronome, with palm muting marked in the tab.
(function(){
'use strict';
const root=$('pw');if(!root||!window.GTHome)return;
const H=window.GTHome;
const KEYS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
// riffs: each bar is [semitones above the key, 16 slots]. X = chord, let it ring. m = palm-muted chord. - = keep holding. . = silence
const RIFFS=[
 {n:'Muted eighths',d:'Eight palm-muted chugs in every bar, all downstrokes. The first thing to get steady before anything else.',rn:['I','I','IV','V'],
  bars:[[0,'m-m-m-m-m-m-m-m-'],[0,'m-m-m-m-m-m-m-m-'],[5,'m-m-m-m-m-m-m-m-'],[7,'m-m-m-m-m-m-m-m-']]},
 {n:'Open eighths',d:'The same eighths with the palm off, so every chord rings into the next. Keep the picking hand moving down.',rn:['I','V','vi','IV'],
  bars:[[0,'X-X-X-X-X-X-X-X-'],[7,'X-X-X-X-X-X-X-X-'],[9,'X-X-X-X-X-X-X-X-'],[5,'X-X-X-X-X-X-X-X-']]},
 {n:'Accent and chug',d:'A ringing chord on beats 1 and 3 with muted chugs between. Lift the palm for the accents and drop it back for the chugs.',rn:['I','♭VII','IV','I'],
  bars:[[0,'X---m-m-X---m-m-'],[10,'X---m-m-X---m-m-'],[5,'X---m-m-X---m-m-'],[0,'X---m-m-X-------']]},
 {n:'Push on the and',d:'The second chord comes early, on the and of 2, and rings through beat 3. Count out loud so the push lands where you mean it.',rn:['i','♭VI','♭VII','i'],
  bars:[[0,'m-m-m-X-----m-m-'],[8,'m-m-m-X-----m-m-'],[10,'m-m-m-X-----m-m-'],[0,'m-m-m-X---------']]},
 {n:'Gallop',d:'One eighth and two sixteenths on every beat: down, down-up. Keep it muted and start slow, around 70 bpm.',rn:['i','i','♭VI','♭VII'],
  bars:[[0,'m-mmm-mmm-mmm-mm'],[0,'m-mmm-mmm-mmm-mm'],[8,'m-mmm-mmm-mmm-mm'],[10,'m-mmm-mmm-mmm-mm']]},
 {n:'Stops',d:'Hit and stop. Let go of the strings a little after each chord so the silence is clean, then come back in on time.',rn:['I','IV','I','V'],
  bars:[[0,'X--.X--.X-......'],[5,'X--.X--.X-......'],[0,'X--.X--.X-......'],[7,'X-X-X-X-X-......']]}];
const KEY='fk-power';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={r:ok(qi('r'),12)?qi('r'):ok(S.r,12)?S.r:7,n3:qs.has('n3')?qs.get('n3')==='1':S.n3===true,
 k:ok(qi('k'),12)?qi('k'):ok(S.k,12)?S.k:4,l:ok(qi('l'),RIFFS.length)?qi('l'):ok(S.l,RIFFS.length)?S.l:0,cnt:S.cnt!==false,loop:S.loop!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- shapes ----------
const fretOn=(s,pc)=>mod12(pc-[4,9][s]);
function shape(s,f){const d=[{s,f,txt:'R',fam:'root'},{s:s+1,f:f+2,txt:'5',fam:'perfect'}];if(st.n3)d.push({s:s+2,f:f+2,txt:'R',fam:'root'});return d}
const midis=d=>d.map(x=>LOWM[x.s]+x.f).sort((a,b)=>a-b);
const nm=pc=>KEYS[pc]+'5';
function fingerText(s,f){const str=['low E','A'][s],next=['A','D'][s],third=['D','G'][s];
 if(f===0)return 'Play the open '+str+' string with your first finger on fret 2 of the '+next+' string'+(st.n3?' and your second finger on fret 2 of the '+third+' string.':'.');
 return 'First finger on fret '+f+' of the '+str+' string, third finger on fret '+(f+2)+' of the '+next+' string'+
  (st.n3?', little finger on fret '+(f+2)+' of the '+third+' string (or flatten your third finger over both).':'.')}
function drawShapes(){const pc=st.r;
 $('pwShapeName').textContent=nm(pc)+': '+KEYS[pc]+' and '+spell(KEYS[pc],4,7);
 let h='';[0,1].forEach(s=>{const f=fretOn(s,pc),d=shape(s,f);
  h+='<div class="pwshape"><p class="pwsh"><b>Root on the '+['low E','A'][s]+' string</b></p>'+box(d,nm(pc)+' with the root on the '+['low E','A'][s]+' string, fret '+f)+
   '<p class="muted pwfing">'+fingerText(s,f)+'</p><button type="button" class="pwhear" data-s="'+s+'">▶ Hear it with drive</button></div>'});
 $('pwShapes').innerHTML=h;
 $('pwShapes').querySelectorAll('.pwhear').forEach(b=>b.onclick=()=>{unlockAudio(true);const s=+b.dataset.s,d=shape(s,fretOn(s,pc));const t=ctx().currentTime+.03;power(midis(d),t,1.4,false,1)});
 const dots=[];[0,1].forEach(s=>{let f=fretOn(s,pc);[f,f+12].filter(x=>x<=15).forEach(x=>shape(s,x).forEach(q=>{if(q.f<=15&&!dots.some(z=>z.s===q.s&&z.f===q.f))dots.push(q)}))});
 neck('pwNeck',dots,'Every place to play '+nm(pc)+' with the root on the low E or A string',{frets:15})}

// ---------- riffs ----------
function place(){const R=RIFFS[st.l],out=[];let anchor=null;
 R.bars.forEach(([iv])=>{const pc=mod12(st.k+iv),c=[];[0,1].forEach(s=>{const f=fretOn(s,pc);c.push({s,f});if(f+12<=12)c.push({s,f:f+12})});
  let best;if(anchor===null){best=c.slice().sort((a,b)=>a.f-b.f||a.s-b.s)[0];anchor=best.f}
  else best=c.slice().sort((a,b)=>Math.abs(a.f-anchor)-Math.abs(b.f-anchor)||a.s-b.s)[0];
  out.push({pc,s:best.s,f:best.f})});
 return out}
const COUNT=['1','e','&','a','2','e','&','a','3','e','&','a','4','e','&','a'];
function drawRiff(){const R=RIFFS[st.l],P=place();
 btns('pwRiffPick',RIFFS.map(x=>x.n),st.l,i=>{st.l=i;change()});
 btns('pwKey',KEYS,st.k,i=>{st.k=i;change()});
 $('pwRiffAbout').textContent=R.d;
 $('pwChords').innerHTML=P.map((p,i)=>'<span class="pwchip"><b>'+nm(p.pc)+'</b> '+R.rn[i]+'<i>'+(p.f===0?'open ':'fret '+p.f+', ')+['low E','A'][p.s]+(p.f===0?' string':'')+'</i></span>').join('');
 let h='';R.bars.forEach(([iv,pat],bi)=>{const p=P[bi],d=shape(p.s,p.f);
  h+='<div class="pwbar" data-bar="'+bi+'"><p class="pwbname">Bar '+(bi+1)+': '+nm(p.pc)+' <span>'+R.rn[bi]+'</span></p><div class="pwtab">';
  h+='<div class="pwrow pwpm"><span class="pwstr"></span>';let run=false;
  for(let k=0;k<16;k++){const m=pat[k]==='m'||(pat[k]==='-'&&run&&pat.slice(0,k).replace(/-/g,'').slice(-1)==='m');const start=pat[k]==='m'&&!run;run=m;
   h+='<span class="pwcell'+(m?' on':'')+'">'+(start?'PM':'')+'</span>'}h+='</div>';
  for(let s=5;s>=0;s--){h+='<div class="pwrow"><span class="pwstr">'+SNM[s]+'</span>';
   for(let k=0;k<16;k++){const q=d.find(x=>x.s===s),hit=q&&(pat[k]==='X'||pat[k]==='m');h+='<span class="pwcell'+(hit?' hit'+(pat[k]==='X'?' acc':''):'')+'" data-k="'+k+'">'+(hit?q.f:'')+'</span>'}h+='</div>'}
  h+='<div class="pwrow pwcount"><span class="pwstr"></span>'+COUNT.map((x,k)=>'<span class="pwcell'+(k%4?' sm':'')+'" data-k="'+k+'">'+x+'</span>').join('')+'</div></div></div>'});
 $('pwBars').innerHTML=h;
 $('pwBars').setAttribute('aria-label',R.n+' in '+KEYS[st.k]+': '+P.map(p=>nm(p.pc)).join(', '))}
function draw(){btns('pwRoot',KEYS,st.r,i=>{st.r=i;save();draw()});
 $('pwN3').setAttribute('aria-pressed',String(st.n3));$('pwCnt').setAttribute('aria-pressed',String(st.cnt));$('pwLoop').setAttribute('aria-pressed',String(st.loop));
 drawShapes();drawRiff();
 try{history.replaceState(null,'','power.html?r='+st.r+'&k='+st.k+'&l='+st.l+(st.n3?'&n3=1':''))}catch(e){}}
function change(){const was=J.on;if(was)halt();save();draw();if(was)go()}
$('pwN3').onclick=()=>{st.n3=!st.n3;change()};
$('pwCnt').onclick=()=>{st.cnt=!st.cnt;save();draw()};
$('pwLoop').onclick=()=>{st.loop=!st.loop;save();draw()};

// ---------- sound: sawtooth through a soft clipper, like a small amp with some drive ----------
const hz=m=>440*Math.pow(2,(m-69)/12);let curve=null;
function getCurve(){if(curve)return curve;const n=1024,k=18;curve=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;curve[i]=(1+k)*x/(1+k*Math.abs(x))}return curve}
function power(ms,t,dur,muted,acc){const c=ctx();
 // recorded overdriven guitar; a palm mute is the same note cut short and darkened
 if(VOICE!=='synth'&&ms.every(m=>SMP.buf['drive'+smpKey('drive',m)])){let dest=AUD.inst||AUD.bus;if(muted){dest=c.createBiquadFilter();dest.type='lowpass';dest.frequency.value=900;dest.Q.value=.6;dest.connect(AUD.inst||AUD.bus)}
  ms.forEach((m,i)=>sampleNote('drive',m,t+i*.006,muted?Math.min(dur,.11):dur,{vel:(muted?.8:.9)*(acc||1),dest,rel:muted?.03:.07}));return}
 loadVoice('drive');try{
 const pre=c.createGain(),sh=c.createWaveShaper(),lp=c.createBiquadFilter(),g=c.createGain(),oscs=[];
 sh.curve=getCurve();sh.oversample='2x';pre.gain.value=muted?.5:.8;lp.type='lowpass';lp.Q.value=.7;
 const top=muted?850:3200;lp.frequency.setValueAtTime(top,t);lp.frequency.exponentialRampToValueAtTime(muted?320:1300,t+Math.max(.08,dur));
 const pk=(muted?.07:.1)*(acc||1);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.005);
 g.gain.exponentialRampToValueAtTime(pk*(muted?.15:.55),t+dur*.85);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.05);
 ms.forEach((m,i)=>[0,-6].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;const og=c.createGain();og.gain.value=.22;o.connect(og);og.connect(pre);o.start(t+i*.006);o.stop(t+dur+.1);oscs.push(o)}));
 pre.connect(sh);sh.connect(lp);lp.connect(g);g.connect(AUD.bus||c.destination);
 const nd={o:oscs[0],g,stop(){oscs.forEach(o=>{try{o.stop()}catch(e){}})}};AUD.nodes.add(nd);oscs[0].onended=()=>AUD.nodes.delete(nd)}catch(e){}}

// ---------- playing ----------
const J={on:false,ph:'wait',beat:0,watch:0,started:false};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(bar,k,t){later(t,()=>{
 if(k===0){document.querySelectorAll('#pwBars .pwbar.now').forEach(el=>el.classList.remove('now'));const b=document.querySelector('#pwBars .pwbar[data-bar="'+bar+'"]');if(b)b.classList.add('now');
  $('pwStat').textContent='Bar '+(bar+1)+' of '+RIFFS[st.l].bars.length+': '+nm(place()[bar].pc)}
 document.querySelectorAll('#pwBars .pwcell.now').forEach(el=>el.classList.remove('now'));
 document.querySelectorAll('#pwBars .pwbar[data-bar="'+bar+'"] .pwcell[data-k="'+k+'"]').forEach(el=>el.classList.add('now'))})}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('pwStat').textContent='Count in: 1 bar';return}J.ph='play';J.beat=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.beat=0}
 const R=RIFFS[st.l],nb=R.bars.length;
 if(!st.loop&&J.beat>=nb*4){halt();return}
 const b=J.beat%(nb*4),bar=Math.floor(b/4),beat=b%4,pat=R.bars[bar][1],p=place()[bar],ms=midis(shape(p.s,p.f)),sx=H.beatDur()/4;
 for(let j=0;j<4;j++){const k=beat*4+j,tt=t+j*sx,ch=pat[k];light(bar,k,tt);
  if(ch==='X'||ch==='m'){let n=1;while(k+n<16&&pat[k+n]==='-')n++;power(ms,tt,ch==='m'?Math.min(.12,n*sx*.9):n*sx*.95,ch==='m',ch==='X'?1.1:(j===0?1:.85))}}
 J.beat++}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds(VOICE==='synth'?'synth':'drive',()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('pwGo'));return}
 unlockAudio(true);const tp=parseInt(($('mTop')||{}).textContent,10),bt=parseInt(($('mBot')||{}).textContent,10);if(tp!==4||bt!==4)H.setMeter(4,4);
 J.on=true;J.ph='wait';J.beat=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('pwGo').textContent='■ Stop';$('pwGo').setAttribute('aria-pressed','true');
 $('pwStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);H.offTick(tick);if(was&&J.started&&!fromMetro)H.stop();
 $('pwGo').textContent='▶ Play along';$('pwGo').setAttribute('aria-pressed','false');
 $('pwStat').textContent='Tempo comes from the metronome at the top. Start around 80 bpm.';
 document.querySelectorAll('#pw .now').forEach(el=>el.classList.remove('now'))}
$('pwGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
draw();halt();
})();
setTimeout(()=>{try{if(VOICE!=='synth')loadVoice('drive')}catch(e){}},1500);
