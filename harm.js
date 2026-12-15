// Fret & Key Harmonics: where the natural harmonics sit on each string, what note each one gives, and how to tune
// with them by listening for the beats between two harmonics that should match.
(function(){
'use strict';
const root=$('hm');if(!root)return;
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nn=m=>NN[m%12]+(Math.floor(m/12)-1);
const H=[{f:12,x:12,add:12,iv:'octave',fam:'root',where:'right over the 12th fret wire',easy:1},
 {f:7,x:7,add:19,iv:'octave and a 5th',fam:'perfect',where:'over the 7th fret wire (the 19th gives the same note)',easy:1},
 {f:5,x:5,add:24,iv:'two octaves',fam:'root',where:'over the 5th fret wire (the 24th gives the same note)',easy:1},
 {f:4,x:4,add:28,iv:'two octaves and a major 3rd',fam:'major',where:'over the 4th fret wire; the 9th and 16th give the same note',easy:0},
 {f:9,x:9,add:28,iv:'two octaves and a major 3rd',fam:'major',where:'over the 9th fret wire',easy:0},
 {f:3.2,x:3.16,add:31,iv:'two octaves and a 5th',fam:'perfect',where:'a little toward the nut from the 3rd fret wire',easy:0}];
const PAIRS=[[[0,5],[1,7]],[[1,5],[2,7]],[[2,5],[3,7]],[[3,4],[4,5]],[[4,5],[5,7]]];
const KEY='fk-harm';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={all:S.all===true,lab:S.lab==='iv'?'iv':'note',off:[0,4,10,25].includes(S.off)?S.off:10};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const hz=m=>440*Math.pow(2,(m-69)/12);

// a harmonic: mostly a pure tone with a soft bell attack and a long fade
function bell(m,t,dur,cents,pk){const c=ctx();try{
 const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();
 o.type='sine';o2.type='sine';o.frequency.value=hz(m);o2.frequency.value=hz(m)*2;o.detune.value=o2.detune.value=cents||0;g2.gain.value=.12;
 const p=pk||.16;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+.004);g.gain.exponentialRampToValueAtTime(p*.4,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);o2.connect(g2);g2.connect(g);g.connect(AUD.bus||c.destination);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);
 const nd={o,g,stop(){try{o.stop();o2.stop()}catch(e){}}};AUD.nodes.add(nd);o.onended=()=>AUD.nodes.delete(nd)}catch(e){}}

// ---------- the neck, drawn with harmonics sitting on the fret wires ----------
function drawNeck(){const list=H.filter(h=>st.all||h.easy),W=620,x0=40,fw=(W-x0-12)/12.4,y0=26,sh=32;
 const X=f=>x0+f*fw;let s='<rect x="'+x0+'" y="'+(y0-12)+'" width="'+(fw*12.4)+'" height="'+(sh*5+24)+'" rx="4" fill="var(--wood)"/>';
 [3,5,7,9].forEach(f=>s+='<circle cx="'+X(f-.5)+'" cy="'+(y0+sh*2.5)+'" r="5" fill="var(--line)"/>');
 s+='<circle cx="'+X(11.5)+'" cy="'+(y0+sh*1.5)+'" r="5" fill="var(--line)"/><circle cx="'+X(11.5)+'" cy="'+(y0+sh*3.5)+'" r="5" fill="var(--line)"/>';
 for(let f=0;f<=12;f++){s+='<line x1="'+X(f)+'" y1="'+(y0-12)+'" x2="'+X(f)+'" y2="'+(y0+sh*5+12)+'" stroke="'+(f?'var(--string)':'var(--ink)')+'" stroke-width="'+(f?1.5:5)+'"/>';
  if(f)s+='<text x="'+X(f)+'" y="'+(y0+sh*5+30)+'" text-anchor="middle" font-size="12" font-weight="600" fill="var(--muted)">'+f+'</text>'}
 for(let i=0;i<6;i++){s+='<line x1="'+x0+'" y1="'+(y0+i*sh)+'" x2="'+X(12.4)+'" y2="'+(y0+i*sh)+'" stroke="var(--string)" stroke-width="'+(1+(5-i)*.45)+'"/>';
  s+='<text x="'+(x0-22)+'" y="'+(y0+i*sh+4)+'" text-anchor="middle" font-size="12" font-weight="700" fill="var(--muted)">'+SNM[5-i]+'</text>'}
 for(let st6=0;st6<6;st6++)list.forEach(h=>{const m=LOWM[st6]+h.add,x=X(h.x),y=y0+(5-st6)*sh,txt=st.lab==='iv'?{12:'R',19:'5',24:'R',28:'3',31:'5'}[h.add]:NN[m%12];
  s+='<g class="hmdot" tabindex="0" role="button" data-m="'+m+'" aria-label="'+SNM[st6]+' string harmonic at fret '+(h.f===3.2?'3.2':h.f)+': '+nn(m)+'"><circle cx="'+x+'" cy="'+y+'" r="13" fill="var(--paper,#fff)" stroke="'+col(h.fam)+'" stroke-width="3"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="'+(txt.length>1?11:13)+'" font-weight="700" fill="var(--ink)">'+txt+'</text></g>'});
 $('hmNeck').innerHTML='<svg viewBox="0 0 '+W+' '+(y0+sh*5+40)+'" role="group" aria-label="Natural harmonics on each string">'+lefty(s,W)+'</svg>';
 $('hmNeck').querySelectorAll('.hmdot').forEach(g=>{const play=()=>{unlockAudio(true);bell(+g.dataset.m,ctx().currentTime+.02,2.6)};g.onclick=play;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}}})}
function drawTable(){const list=H.filter(h=>st.all||h.easy);
 $('hmTable').innerHTML=list.map(h=>'<div class="hmrow"><b class="hmf" style="border-color:'+col(h.fam)+'">'+(h.f===3.2?'≈3.2':h.f)+'</b><span><b>'+h.iv[0].toUpperCase()+h.iv.slice(1)+' above the open string.</b> Touch '+h.where+'. On the low E string: '+nn(40+h.add)+'.</span></div>').join('')}
function drawPairs(){const off=st.off,bps=x=>(hz(x)*(Math.pow(2,off/1200)-1));
 btns('hmOff',['In tune','4 cents','10 cents','25 cents'],[0,4,10,25].indexOf(off),i=>{st.off=[0,4,10,25][i];save();drawPairs()});
 $('hmPairs').innerHTML=PAIRS.map((p,i)=>{const [a,b]=p,m=LOWM[a[0]]+H.find(h=>h.f===a[1]).add;
  return '<div class="hmpair"><p><b>'+SNM[a[0]]+' string fret '+a[1]+'</b> with <b>'+SNM[b[0]]+' string fret '+b[1]+'</b><span>both '+nn(m)+'</span></p><button type="button" data-i="'+i+'">▶ Hear both</button></div>'}).join('');
 $('hmBeat').textContent=off?'Out by '+off+' cents you hear about '+bps(64).toFixed(1)+' beats a second on the first pair, a slow wobble in the sound. Turn the peg until the wobble slows down and stops.':'In tune, the two harmonics blend into one steady note with no wobble.';
 $('hmPairs').querySelectorAll('button').forEach(b=>b.onclick=()=>{unlockAudio(true);stopSound&&stopSound();const [a,c]=PAIRS[+b.dataset.i],ma=LOWM[a[0]]+H.find(h=>h.f===a[1]).add,mc=LOWM[c[0]]+H.find(h=>h.f===c[1]).add,t=ctx().currentTime+.03;
  bell(ma,t,4.5,0,.13);bell(mc,t+.35,4.2,off,.13)})}
function draw(){$('hmAll').setAttribute('aria-pressed',String(st.all));btns('hmLab',['Note names','Intervals'],st.lab==='iv'?1:0,i=>{st.lab=i?'iv':'note';save();draw()});drawNeck();drawTable();drawPairs()}
$('hmAll').onclick=()=>{st.all=!st.all;save();draw()};
draw();
})();
