// Fret & Key 12-bar blues: a shuffle backing in any key, played in time with the metronome. The bar grid lights the
// chord you are on, the boogie riff for each chord is shown as tab so you can play it, and a solo panel says which
// notes to use and which note to aim for on each chord.
(function(){
'use strict';
const root=$('bl');if(!root||!window.GTHome)return;
const H=window.GTHome;
const KEYS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const STYLES=[{n:'5th and 6th',d:'The classic shuffle: two notes on each string pair, rocking between the 5th and the 6th.',p:[2,2,4,4,2,2,4,4]},
 {n:'Up to the ♭7',d:'The same riff with a stretch up to the ♭7 in the middle of the bar. Reach with the little finger.',p:[2,2,4,4,5,5,4,4]},
 {n:'Root and 5th only',d:'The easiest version: the same two notes all bar. Learn this first if the stretch is hard.',p:[2,2,2,2,2,2,2,2]}];
const KEY='fk-blues';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={r:ok(qi('r'),12)?qi('r'):ok(S.r,12)?S.r:9,sty:ok(qi('s'),3)?qi('s'):ok(S.sty,3)?S.sty:0,
 swing:S.swing!==false,qc:qs.get('qc')==='1'||(!qs.has('qc')&&S.qc===true),ta:S.ta!==false,chords:S.chords!==false,riff:S.riff!==false,cnt:S.cnt!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- the form and the riff ----------
const form=()=>[0,st.qc?1:0,0,0,1,1,0,0,2,1,0,st.ta?2:0]; // 0 = I7, 1 = IV7, 2 = V7
function riffPlace(){const e=mod12(st.r-4),a=mod12(st.r-9),s0=a<e?1:0,f=a<e?a:e; // the lower of the two places
 // I on string s0; IV on the next string up at the same fret; V on that string two frets higher
 return [{s:s0,f},{s:s0+1,f},{s:s0+1,f:f+2}]}
const names=()=>[KEYS[st.r],spell(KEYS[st.r],3,5),spell(KEYS[st.r],4,7)];
const ROMAN=['I7','IV7','V7'];

// ---------- drawing ----------
function draw(){
 btns('blKey',KEYS,st.r,i=>{st.r=i;change()});
 btns('blSty',STYLES.map(x=>x.n),st.sty,i=>{st.sty=i;change()});
 [['blSwing','swing'],['blQc','qc'],['blTa','ta'],['blChords','chords'],['blRiff','riff'],['blCnt','cnt']].forEach(([id,k])=>$(id).setAttribute('aria-pressed',String(st[k])));
 const nm=names(),f=form();
 $('blName').textContent='12-bar blues in '+KEYS[st.r];
 $('blGrid').innerHTML=f.map((c,i)=>'<div class="blbar c'+c+'" data-bar="'+i+'"><b>'+nm[c]+'7</b><span>'+ROMAN[c]+'</span><i>'+(i+1)+'</i></div>').join('');
 $('blGrid').setAttribute('aria-label','The 12 bars: '+f.map(c=>nm[c]+'7').join(', '));
 $('blStyAbout').textContent=STYLES[st.sty].d;
 drawRiff();drawSolo();
 try{history.replaceState(null,'','blues.html?r='+st.r+'&s='+st.sty+(st.qc?'&qc=1':''))}catch(e){}}
function drawRiff(){const P=riffPlace(),nm=names(),pat=STYLES[st.sty].p;let h='';
 P.forEach((pl,c)=>{h+='<div class="blriff" data-c="'+c+'"><p class="blrname">'+nm[c]+'7 <span>'+ROMAN[c]+(c===0?', root on the '+SNM[pl.s]+' string':'')+'</span></p><div class="bltab">';
  for(let s=5;s>=0;s--){h+='<div class="blrow"><span class="blstr">'+SNM[s]+'</span>';
   for(let k=0;k<8;k++){const v=s===pl.s?pl.f:s===pl.s+1?pl.f+pat[k]:null;h+='<span class="blcell'+(v!==null?' hit':'')+'" data-k="'+k+'">'+(v!==null?v:'')+'</span>'}h+='</div>'}
  h+='<div class="blrow blcount"><span class="blstr"></span>'+[1,'&',2,'&',3,'&',4,'&'].map((x,k)=>'<span class="blcell" data-k="'+k+'">'+x+'</span>').join('')+'</div></div></div>'});
 $('blRiffs').innerHTML=h}
function drawSolo(){const k=KEYS[st.r],nm=names();
 const pent=[[0,0],[2,3],[3,5],[4,7],[6,10]].map(([l,s])=>spell(k,l,s)),blue=spell(k,4,6);
 $('blScale').innerHTML=pent.map((n,i)=>'<span class="blchip'+(i===0?' rt':'')+'">'+n+'</span>').join('')+'<span class="blchip bn">'+blue+'</span>';
 $('blScaleTxt').textContent=k+' minor pentatonic is the safe choice over all 12 bars. Add '+blue+', the blue note, as a passing note between '+pent[2]+' and '+pent[3]+'.';
 $('blAim').innerHTML=nm.map((n,c)=>'<li><b>'+n+'7:</b> aim for '+spell(n,2,4)+', its 3rd'+(c===0?'. Bend the minor 3rd ('+pent[1]+') up a little toward it':'')+'.</li>').join('');
 const pcs=[0,3,5,7,10].map(x=>mod12(st.r+x)).sort((a,b)=>a-b).join('-');
 $('blLinks').innerHTML='Learn phrases for this with <a href="licks.html?l=0&amp;r='+st.r+'">Guitar licks</a> in '+k+', or see the whole box in the <a href="scale-finder.html?notes='+pcs+'&amp;home='+st.r+'&amp;pos=1">Scale finder</a>.'}
function change(){const was=J.on;if(was)halt();save();draw();if(was)go()}
[['blSwing','swing'],['blQc','qc'],['blTa','ta'],['blChords','chords'],['blRiff','riff'],['blCnt','cnt']].forEach(([id,k])=>{$(id).onclick=()=>{st[k]=!st[k];if(k==='qc'||k==='ta')change();else{save();draw()}}});

// ---------- sound ----------
const hz=m=>440*Math.pow(2,(m-69)/12);
function pluck(m,t,dur,pk,bright){const c=ctx();if(gtrNote(voiceFor('clean'),{m},t,dur,{vel:Math.min(1,pk/.17)}))return;try{
 const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter();
 o.type='triangle';o2.type='sawtooth';g2.gain.value=.25;lp.type='lowpass';o.frequency.value=o2.frequency.value=hz(m);
 lp.frequency.setValueAtTime(bright||1400,t);lp.frequency.exponentialRampToValueAtTime(380,t+Math.max(.06,dur));
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.006);g.gain.exponentialRampToValueAtTime(pk*.35,t+dur*.8);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.04);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(AUD.bus||c.destination);o.start(t);o2.start(t);o.stop(t+dur+.08);o2.stop(t+dur+.08);
 const nd={o,o2,g};AUD.nodes.add(nd);o.onended=()=>AUD.nodes.delete(nd)}catch(e){}}
function stab(c,t,dur){const rt=mod12(st.r+[0,5,7][c]),lo=52+mod12(rt-4);[0,4,10,16].forEach((x,i)=>pluck(lo+x,t+i*.008,dur,.045,2600))}

// ---------- playing ----------
const J={on:false,ph:'wait',beat:0,watch:0,started:false};
const later=(t,f)=>setTimeout(()=>{if(J.on)f()},Math.max(0,(t-ac.currentTime)*1000));
function light(bar,c,k,t){later(t,()=>{
 if(k===0){document.querySelectorAll('#blGrid .blbar.now,#blRiffs .blriff.now').forEach(el=>el.classList.remove('now'));
  const b=document.querySelector('#blGrid .blbar[data-bar="'+bar+'"]');if(b)b.classList.add('now');
  const r=document.querySelector('#blRiffs .blriff[data-c="'+c+'"]');if(r)r.classList.add('now');
  $('blStat').textContent='Bar '+(bar+1)+' of 12: '+names()[c]+'7'}
 document.querySelectorAll('#blRiffs .blcell.now').forEach(el=>el.classList.remove('now'));
 document.querySelectorAll('#blRiffs .blriff[data-c="'+c+'"] .blcell[data-k="'+k+'"]').forEach(el=>el.classList.add('now'))})}
function tick(t,i,pb,td,lv){if(!J.on||lv<0)return;
 if(J.ph==='wait'){if(i!==0)return;if(st.cnt){J.ph='count';$('blStat').textContent='Count in: 1 bar';return}J.ph='play';J.beat=0}
 else if(J.ph==='count'){if(i!==0)return;J.ph='play';J.beat=0}
 const b=J.beat%48,bar=Math.floor(b/4),beat=b%4,c=form()[bar],P=riffPlace()[c],pat=STYLES[st.sty].p,bd=H.beatDur();
 const off=bd*(st.swing?2/3:1/2);
 [0,1].forEach(h=>{const k=beat*2+h,tt=t+(h?off:0),len=(h?bd-off:off)*.92;light(bar,c,k,tt);
  if(st.riff){pluck(LOWM[P.s]+P.f,tt,len,.17);pluck(LOWM[P.s+1]+P.f+pat[k],tt+.004,len,.13)}});
 if(st.chords&&(beat===1||beat===3))stab(c,t,Math.min(.3,bd*.45));
 J.beat++}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds(voiceFor('clean'),()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('blGo'));return}
 unlockAudio(true);const tp=parseInt(($('mTop')||{}).textContent,10),bt=parseInt(($('mBot')||{}).textContent,10);if(tp!==4||bt!==4)H.setMeter(4,4);
 J.on=true;J.ph='wait';J.beat=0;J.started=!H.metroRunning();H.onTick(tick);H.start();
 $('blGo').textContent='■ Stop';$('blGo').setAttribute('aria-pressed','true');
 $('blStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);H.offTick(tick);if(was&&J.started&&!fromMetro)H.stop();
 $('blGo').textContent='▶ Play the backing';$('blGo').setAttribute('aria-pressed','false');
 $('blStat').textContent='Tempo comes from the metronome at the top. A slow shuffle is about 70 to 90 bpm.';
 document.querySelectorAll('#bl .now').forEach(el=>el.classList.remove('now'))}
$('blGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
draw();halt();
})();
// fetch the electric guitar notes early so the first play uses them
setTimeout(()=>{try{loadVoice(voiceFor('clean'))}catch(e){}},1500);
