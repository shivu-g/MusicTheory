// Fret & Key Barre chords: the E shape and the A shape for six chord types in any key, with the barre drawn,
// finger numbers or intervals, a strip of the notes on the two root strings, progressions that keep the hand
// in one area of the neck, and a quick quiz on where to put the barre.
(function(){
'use strict';
const root=$('br');if(!root)return;
const KEYS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
// f: frets above the barre (null = not played), g: finger (1 index, 2 middle, 3 ring, 4 little), low E to high e
const TYPES=[
 {n:'Major',x:'',E:{f:[0,2,2,1,0,0],g:[1,3,4,2,1,1]},A:{f:[null,0,2,2,2,0],g:[null,1,3,3,3,1]}},
 {n:'Minor',x:'m',E:{f:[0,2,2,0,0,0],g:[1,3,4,1,1,1]},A:{f:[null,0,2,2,1,0],g:[null,1,3,4,2,1]}},
 {n:'7',x:'7',E:{f:[0,2,0,1,0,0],g:[1,3,1,2,1,1]},A:{f:[null,0,2,0,2,0],g:[null,1,3,1,4,1]}},
 {n:'Minor 7',x:'m7',E:{f:[0,2,0,0,0,0],g:[1,3,1,1,1,1]},A:{f:[null,0,2,0,1,0],g:[null,1,3,1,2,1]}},
 {n:'Major 7',x:'maj7',E:{f:[0,2,1,1,0,0],g:[1,4,2,3,1,1]},A:{f:[null,0,2,1,2,0],g:[null,1,3,2,4,1]}},
 {n:'Sus4',x:'sus4',E:{f:[0,2,2,2,0,0],g:[1,2,3,4,1,1]},A:{f:[null,0,2,2,3,0],g:[null,1,2,3,4,1]}}];
const SH=['E','A'],RS=[4,9],RSTR=['low E','A'];
const FN=['','first','second','third','little'];
const PROGS=[
 {n:'I IV V I',d:[[0,0],[5,0],[7,0],[0,0]],rn:['I','IV','V','I']},
 {n:'I vi IV V',d:[[0,0],[9,1],[5,0],[7,0]],rn:['I','vi','IV','V']},
 {n:'vi IV I V',d:[[9,1],[5,0],[0,0],[7,0]],rn:['vi','IV','I','V']},
 {n:'ii V I',d:[[2,3],[7,2],[0,4]],rn:['ii7','V7','Imaj7']},
 {n:'i iv v i',d:[[0,1],[5,1],[7,1],[0,1]],rn:['i','iv','v','i']},
 {n:'i ♭VI ♭VII i',d:[[0,1],[8,0],[10,0],[0,1]],rn:['i','♭VI','♭VII','i']}];
const KEY='fk-barre';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),qi=k=>parseInt(qs.get(k),10),ok=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const st={r:ok(qi('r'),12)?qi('r'):ok(S.r,12)?S.r:5,t:ok(qi('t'),TYPES.length)?qi('t'):ok(S.t,TYPES.length)?S.t:0,
 lab:S.lab==='iv'?'iv':'fing',k:ok(qi('k'),12)?qi('k'):ok(S.k,12)?S.k:7,p:ok(qi('p'),PROGS.length)?qi('p'):ok(S.p,PROGS.length)?S.p:0,best:Number.isInteger(S.best)?S.best:0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

const barreAt=(sh,pc)=>{const b=mod12(pc-RS[sh]);return b===0?12:b};
const nameOf=(pc,t)=>KEYS[pc]+TYPES[t].x;
function voicing(sh,t,b){const T=TYPES[t][SH[sh]];return T.f.map((o,s)=>o==null?null:{s,f:b+o,g:T.g[s]})}
const midisOf=v=>v.filter(Boolean).map(d=>LOWM[d.s]+d.f);
const spec=v=>'c:'+midisOf(v).join(',');

// chord box with the barre drawn as a bar across the strings it covers
function cbox(v,pc,b,label,small){const fw=small?24:30,sy=small?13:16,x0=small?26:32,y0=10,cols=4,W=x0+cols*fw+10,Hh=y0+5*sy+(small?20:26);
 const bar=v.filter(d=>d&&d.g===1&&d.f===b),lo=bar.length>1?Math.min(...bar.map(d=>d.s)):null,hi=bar.length>1?Math.max(...bar.map(d=>d.s)):null;
 let s='';
 for(let i=0;i<=cols;i++)s+='<line x1="'+(x0+i*fw)+'" y1="'+y0+'" x2="'+(x0+i*fw)+'" y2="'+(y0+5*sy)+'" stroke="var(--string)" stroke-width="1.2"/>';
 for(let i=0;i<6;i++){const y=y0+(5-i)*sy;s+='<line x1="'+x0+'" y1="'+y+'" x2="'+(x0+cols*fw)+'" y2="'+y+'" stroke="var(--string)" stroke-width="'+(2.4-i*.3)+'"/>';
  if(!small)s+='<text x="7" y="'+(y+4)+'" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted)">'+SNM[i]+'</text>';
  if(!v[i])s+='<text x="'+(x0-11)+'" y="'+(y+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tritone)">×</text>'}
 const cx=f=>x0+(f-b+.5)*fw,r=small?6.5:8.5;
 if(lo!=null){const x=cx(b),y1=y0+(5-hi)*sy,y2=y0+(5-lo)*sy;s+='<rect x="'+(x-r)+'" y="'+(y1-r)+'" width="'+(2*r)+'" height="'+(y2-y1+2*r)+'" rx="'+r+'" fill="var(--ink)" opacity=".82"/>'}
 v.forEach(d=>{if(!d)return;const iv=mod12(LOWM[d.s]+d.f-pc),x=cx(d.f),y=y0+(5-d.s)*sy,onBar=lo!=null&&d.f===b&&d.g===1;
  if(st.lab==='iv'){const fam=famOf(iv),t=IVL[iv];s+='<circle cx="'+x+'" cy="'+y+'" r="'+(r-(onBar?1.2:0))+'" fill="'+col(fam)+'"'+(onBar?' stroke="#fff" stroke-width="1.2"':'')+'/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="'+(t.length>1?(small?6.5:8):(small?8:10))+'" font-weight="700" fill="'+(fam==='root'?'var(--root-ink)':'#fff')+'">'+t+'</text>'}
  else if(!onBar){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--ink)" opacity=".82"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="'+(small?8:10)+'" font-weight="700" fill="#fff">'+d.g+'</text>'}});
 if(lo!=null&&st.lab!=='iv')s+='<text x="'+cx(b)+'" y="'+(y0+(5-lo)*sy+3.5)+'" text-anchor="middle" font-size="'+(small?8:10)+'" font-weight="700" fill="#fff">1</text>';
 s+='<text x="'+(x0+fw/2)+'" y="'+(y0+5*sy+(small?15:19))+'" text-anchor="middle" font-size="'+(small?10:11)+'" font-weight="700" fill="var(--muted)">fret '+b+'</text>';
 return '<svg class="snd brbox" data-play="'+spec(v)+'" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="'+label+'. Tap to hear.">'+lefty(s,W)+'</svg>'}

function howTo(sh,t,b){const v=voicing(sh,t,b);
 let txt='Lay your first finger flat across all '+(sh===0?'six':'five')+' strings at fret '+b+'.';
 const by={};v.forEach(d=>{if(d&&d.g>1)(by[d.g]=by[d.g]||[]).push(d)});
 Object.keys(by).sort().forEach(g=>{const L=by[g],fr=L[0].f;
  txt+=' '+FN[g].charAt(0).toUpperCase()+FN[g].slice(1)+' finger on fret '+fr+' of the '+L.map(d=>SNM[d.s]==='e'?'high e':SNM[d.s]==='E'?'low E':SNM[d.s]).join(', ').replace(/, ([^,]*)$/,' and $1')+(L.length>1?' strings (flatten it across them, or use three fingers)':' string')+'.'});
 if(sh===1)txt+=' Let the tip of your first finger touch the low E so it stays quiet.';
 return txt}

function drawShapes(){const pc=st.r,t=st.t;
 btns('brRoot',KEYS,pc,i=>{st.r=i;save();draw()});
 btns('brType',TYPES.map(x=>x.n),t,i=>{st.t=i;save();draw()});
 btns('brLab',['Fingers','Intervals'],st.lab==='iv'?1:0,i=>{st.lab=i?'iv':'fing';save();draw()});
 $('brName').textContent=nameOf(pc,t);
 let h='';[0,1].forEach(sh=>{const b=barreAt(sh,pc),v=voicing(sh,t,b),open=mod12(pc-RS[sh])===0;
  h+='<div class="brshape"><p class="brsh"><b>'+SH[sh]+' shape</b><span>root on the '+RSTR[sh]+' string</span></p>'+cbox(v,pc,b,nameOf(pc,t)+', '+SH[sh]+' shape, barre at fret '+b)+
   '<p class="muted brfing">'+howTo(sh,t,b)+(open?' This is the open '+SH[sh]+' chord shape moved up an octave; at the nut the nut itself is your barre.':'')+'</p>'+
   '<button type="button" class="brhear" data-play="'+spec(v)+'">▶ Hear it</button></div>'});
 $('brShapes').innerHTML=h;
 const e=barreAt(0,pc),a=barreAt(1,pc);
 $('brWhy').textContent='Both shapes are the open '+SH[0]+TYPES[t].x+' and '+SH[1]+TYPES[t].x+' chords with your first finger standing in for the nut. Slide the E shape to fret '+e+' and the A shape to fret '+a+' and they both become '+nameOf(pc,t)+'.';
 drawStrip()}

function drawStrip(){let h='<div class="brrow brhd"><span></span>';for(let f=1;f<=12;f++)h+='<span>'+f+'</span>';h+='</div>';
 [0,1].forEach(sh=>{h+='<div class="brrow"><span class="brst">'+RSTR[sh]+'</span>';
  for(let f=1;f<=12;f++){const pc=mod12(RS[sh]+f),on=pc===st.r;h+='<span class="brn'+(on?' on':'')+([3,5,7,9,12].includes(f)?' dot':'')+'">'+KEYS[pc]+'</span>'}h+='</div>'});
 $('brStrip').innerHTML=h;
 $('brStrip').setAttribute('aria-label','Notes on the low E and A strings, frets 1 to 12. '+KEYS[st.r]+' is at fret '+barreAt(0,st.r)+' on the low E and fret '+barreAt(1,st.r)+' on the A string.')}

// progressions: first chord at its lowest barre, each next chord on whichever shape keeps the hand closest
function placeProg(){const P=PROGS[st.p],out=[];let anchor=null;
 P.d.forEach(([iv,t])=>{const pc=mod12(st.k+iv),c=[0,1].map(sh=>({sh,b:barreAt(sh,pc)}));
  const best=anchor===null?c.slice().sort((x,y)=>x.b-y.b)[0]:c.slice().sort((x,y)=>Math.abs(x.b-anchor)-Math.abs(y.b-anchor)||x.sh-y.sh)[0];
  if(anchor===null)anchor=best.b;out.push({pc,t,sh:best.sh,b:best.b})});
 return out}
function drawProg(){btns('brProgPick',PROGS.map(x=>x.n),st.p,i=>{st.p=i;save();draw()});
 btns('brKey',KEYS,st.k,i=>{st.k=i;save();draw()});
 const P=PROGS[st.p],L=placeProg();
 $('brProg').innerHTML=L.map((c,i)=>'<div class="brpc"><p><b>'+nameOf(c.pc,c.t)+'</b> <span>'+P.rn[i]+'</span></p>'+cbox(voicing(c.sh,c.t,c.b),c.pc,c.b,nameOf(c.pc,c.t)+', '+SH[c.sh]+' shape at fret '+c.b,true)+'<p class="muted">'+SH[c.sh]+' shape</p></div>').join('');
 const fr=L.map(c=>c.b),span=Math.max(...fr)-Math.min(...fr);
 $('brProgNote').textContent=span===0?'Every chord sits at fret '+fr[0]+': only the shape changes, your first finger stays put.':'All the chords sit between frets '+Math.min(...fr)+' and '+Math.max(...fr)+', so your hand moves '+span+' fret'+(span>1?'s':'')+' at most.'+(span<=3?' Mixing the two shapes is what keeps it that close.':' With one shape alone some of these jumps would be twice as far.');
 $('brProgPlay').dataset.play=L.map(()=>'c').join('')+':'+L.map(c=>midisOf(voicing(c.sh,c.t,c.b)).join(',')).join('|')}

// quiz: where does the barre go?
const Q={pc:0,sh:0,t:0,streak:0,done:false};
function newQ(){let pc,sh;do{pc=Math.floor(Math.random()*12);sh=Math.random()<.5?0:1}while(mod12(pc-RS[sh])===0||(pc===Q.pc&&sh===Q.sh));
 Q.pc=pc;Q.sh=sh;Q.t=Math.random()<.5?0:1;Q.done=false;
 $('brQ').textContent='Where does the barre go for '+nameOf(pc,Q.t)+' with the '+SH[sh]+' shape?';
 $('brQFb').textContent='';$('brQNext').hidden=true;
 const g=$('brQBtns');g.innerHTML='';for(let f=1;f<=12;f++){const b=document.createElement('button');b.type='button';b.textContent=f;b.setAttribute('aria-label','Fret '+f);b.onclick=()=>answer(f,b);g.appendChild(b)}}
function answer(f,btn){if(Q.done)return;Q.done=true;const b=barreAt(Q.sh,Q.pc),right=f===b;
 $('brQBtns').querySelectorAll('button').forEach(x=>{const n=+x.textContent;x.disabled=true;if(n===b)x.classList.add('right');else if(x===btn)x.classList.add('wrong')});
 if(right){Q.streak++;if(Q.streak>st.best){st.best=Q.streak;save()}}else Q.streak=0;
 const walk=[];for(let k=0;k<=b;k++)walk.push(KEYS[mod12(RS[Q.sh]+k)]);
 $('brQFb').textContent=(right?'Yes, fret '+b+'. ':'It is fret '+b+'. ')+'Up the '+RSTR[Q.sh]+' string: '+walk.join(', ')+'.';
 $('brQScore').textContent='Streak '+Q.streak+' · best '+st.best;
 const v=voicing(Q.sh,Q.t,b);try{unlockAudio(true);play(spec(v))}catch(e){}
 $('brQNext').hidden=false;$('brQNext').focus()}
$('brQNext').onclick=newQ;

function draw(){drawShapes();drawProg();
 try{history.replaceState(null,'','barre.html?r='+st.r+'&t='+st.t+'&k='+st.k+'&p='+st.p)}catch(e){}}
draw();newQ();$('brQScore').textContent='Streak 0 · best '+st.best;
})();
