// Fret & Key chord quiz: learn the common guitar chord shapes by naming them from a chord box, or by building
// them yourself on a blank box. Built shapes are checked by their notes, so any correct voicing counts.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('cq');if(!root)return;
const OPEN=[40,45,50,55,59,64],SN=['low E','A','D','G','B','high e'];
const QI={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus2:[0,2,7],sus4:[0,5,7],add9:[0,2,4,7],dim:[0,3,6]};
const QN={'':'major',m:'minor','7':'dominant 7th',m7:'minor 7th',maj7:'major 7th',sus2:'sus2',sus4:'sus4',add9:'add9'};
const PC={C:0,'C♯':1,'D♭':1,D:2,'E♭':3,E:4,F:5,'F♯':6,G:7,'A♭':8,A:9,'B♭':10,B:11};
// [name, root, quality, frets low E to high e (-1 = muted)]
const L=[
 {n:'First chords',a:'The eight open chords most songs start with.',c:[['C','C','',[-1,3,2,0,1,0]],['A','A','',[-1,0,2,2,2,0]],['G','G','',[3,2,0,0,0,3]],['E','E','',[0,2,2,1,0,0]],['D','D','',[-1,-1,0,2,3,2]],['Am','A','m',[-1,0,2,2,1,0]],['Em','E','m',[0,2,2,0,0,0]],['Dm','D','m',[-1,-1,0,2,3,1]]]},
 {n:'Sevenths',a:'Seventh chords add one note and a bluesy pull. Each one is a small change from a chord you know.',c:[['A7','A','7',[-1,0,2,0,2,0]],['B7','B','7',[-1,2,1,2,0,2]],['C7','C','7',[-1,3,2,3,1,0]],['D7','D','7',[-1,-1,0,2,1,2]],['E7','E','7',[0,2,0,1,0,0]],['G7','G','7',[3,2,0,0,0,1]],['Am7','A','m7',[-1,0,2,0,1,0]],['Em7','E','m7',[0,2,0,0,0,0]],['Dm7','D','m7',[-1,-1,0,2,1,1]]]},
 {n:'Sus, add9 and maj7',a:'Colour chords: one note moved or added to a plain chord. Great for intros and endings.',c:[['Dsus2','D','sus2',[-1,-1,0,2,3,0]],['Dsus4','D','sus4',[-1,-1,0,2,3,3]],['Asus2','A','sus2',[-1,0,2,2,0,0]],['Asus4','A','sus4',[-1,0,2,2,3,0]],['Esus4','E','sus4',[0,2,2,2,0,0]],['Cadd9','C','add9',[-1,3,2,0,3,0]],['Cmaj7','C','maj7',[-1,3,2,0,0,0]],['Fmaj7','F','maj7',[-1,-1,3,2,1,0]],['Amaj7','A','maj7',[-1,0,2,1,2,0]]]},
 {n:'Barre chords',a:'Barre chords move one shape up the neck. Your first finger lies across the strings and does the job of the nut.',c:[['F','F','',[1,3,3,2,1,1]],['Fm','F','m',[1,3,3,1,1,1]],['B♭','B♭','',[-1,1,3,3,3,1]],['Bm','B','m',[-1,2,4,4,3,2]],['B','B','',[-1,2,4,4,4,2]],['C♯m','C♯','m',[-1,4,6,6,5,4]],['F♯m','F♯','m',[2,4,4,2,2,2]],['G','G','',[3,5,5,4,3,3]],['Gm','G','m',[3,5,5,3,3,3]],['Cm','C','m',[-1,3,5,5,4,3]]]}
];
const KEY='fk-chordquiz';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const qs=new URLSearchParams(location.search),ql=parseInt(qs.get('lvl'),10),qm=qs.get('mode');
const st={lv:Number.isInteger(ql)&&ql>=0&&ql<L.length?ql:Number.isInteger(S.lv)&&S.lv>=0&&S.lv<L.length?S.lv:0,
 mode:qm==='build'?1:qm==='name'?0:S.mode===1?1:0,best:S.best&&typeof S.best==='object'?S.best:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({lv:st.lv,mode:st.mode,best:st.best}))}catch(e){}};
const mod12=n=>((n%12)+12)%12;
const midis=fr=>fr.map((f,s)=>f<0?null:OPEN[s]+f).filter(m=>m!=null);
const strum=fr=>{try{unlockAudio(true);play('c:'+midis(fr).join(','))}catch(e){}};
const base=fr=>{const fs=fr.filter(f=>f>0);if(!fs.length)return 1;const hi=Math.max(...fs);return hi<=5?1:Math.min(...fs)};

// ---------- the chord box ----------
const BX={x0:38,dx:30,y0:46,dy:38,rows:5};
function boxSvg(fr,b,opt){opt=opt||{};const {x0,dx,y0,dy,rows}=BX,w=x0*2+dx*5,h=y0+dy*rows+30,xs=s=>x0+s*dx;
 let s=`<svg viewBox="0 0 ${w} ${h}" class="cqbox" role="${opt.edit?'group':'img'}" aria-label="${opt.label||'Chord box'}">`;
 for(let r=0;r<=rows;r++)s+=`<line x1="${xs(0)}" y1="${y0+r*dy}" x2="${xs(5)}" y2="${y0+r*dy}" stroke="var(--string)" stroke-width="${r===0&&b===1?6:1.6}"/>`;
 for(let k=0;k<6;k++)s+=`<line x1="${xs(k)}" y1="${y0}" x2="${xs(k)}" y2="${y0+rows*dy}" stroke="var(--ink)" stroke-width="${1.2+(5-k)*.25}"/>`;
 if(b>1)s+=`<text x="${xs(0)-14}" y="${y0+dy*.5+5}" class="cqfr">${b}fr</text>`;
 // a barre: the lowest fret, when it covers several strings in a row, drawn as one bar
 const played=fr.map((f,k)=>[f,k]).filter(x=>x[0]>0),lo=played.length?Math.min(...played.map(x=>x[0])):0;
 let bar=null;if(lo>0&&!opt.edit){const at=fr.map((f,k)=>f===lo?k:-1).filter(k=>k>=0);if(at.length>=3){const a=at[0],z=at[at.length-1];
  if(fr.slice(a,z+1).every(f=>f>=lo))bar=[a,z]}}
 if(bar)s+=`<rect x="${xs(bar[0])-11}" y="${y0+(lo-b+.5)*dy-11}" width="${xs(bar[1])-xs(bar[0])+22}" height="22" rx="11" fill="${opt.col||'var(--acc)'}"/>`;
 fr.forEach((f,k)=>{const x=xs(k);
  if(f<0)s+=`<path d="M${x-6} ${y0-22} l12 12 M${x+6} ${y0-22} l-12 12" stroke="var(--muted)" stroke-width="2.4" stroke-linecap="round"/>`;
  else if(f===0)s+=`<circle cx="${x}" cy="${y0-16}" r="6.5" fill="none" stroke="var(--ink)" stroke-width="2.2"/>`;
  else if(!(bar&&f===lo&&k>=bar[0]&&k<=bar[1])){const y=y0+(f-b+.5)*dy;if(f-b<rows)s+=`<circle cx="${x}" cy="${y}" r="12" fill="${opt.col||'var(--acc)'}"/>`}});
 ['E','A','D','G','B','e'].forEach((t,k)=>s+=`<text x="${xs(k)}" y="${y0+rows*dy+22}" class="cqsn">${t}</text>`);
 if(opt.edit){for(let k=0;k<6;k++){const sn=['Low E','A','D','G','B','High e'][k]+' string';s+=`<rect class="cqhit" data-s="${k}" data-r="-1" role="button" tabindex="0" aria-label="${sn}: ${fr[k]===0?'open, tap to mute':'tap to make it open'}" x="${xs(k)-dx/2}" y="0" width="${dx}" height="${y0-2}" fill="transparent"/>`;
  for(let r=0;r<rows;r++)s+=`<rect class="cqhit" data-s="${k}" data-r="${r}" role="button" tabindex="0" aria-label="${sn}, fret ${b+r}${fr[k]===b+r?' (placed)':''}" x="${xs(k)-dx/2}" y="${y0+r*dy}" width="${dx}" height="${dy}" fill="transparent"/>`}}
 return s+'</svg>'}

// ---------- checking a built shape by its notes ----------
const DEG={0:'root',2:'2nd',3:'minor 3rd',4:'3rd',5:'4th',6:'flat 5th',7:'5th',10:'7th',11:'major 7th'};
const STEP={0:0,2:1,3:2,4:2,5:3,6:4,7:4,10:6,11:6},LET='CDEFGAB',LPC=[0,2,4,5,7,9,11];
function nn(pc,r){const rp=PC[r],iv=mod12(pc-rp);if(!(iv in STEP))return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][pc];
 const li=(LET.indexOf(r[0])+STEP[iv])%7,d=((pc-LPC[li])%12+18)%12-6;return LET[li]+(d===0?'':d===1?'♯':d===-1?'♭':d===2?'𝄪':'𝄫')}
function judge(fr,ch){const [,r,q]=ch,rp=PC[r],want=QI[q].map(x=>mod12(rp+x)),ms=midis(fr);
 if(ms.length<3)return {ok:false,why:'Play at least three strings.'};
 const pcs=[...new Set(ms.map(mod12))],extra=pcs.filter(p=>!want.includes(p));
 if(extra.length){const bad=fr.map((f,k)=>f<0?null:{k,p:mod12(OPEN[k]+f)}).filter(o=>o&&extra.includes(o.p)).map(o=>SN[o.k]);
  return {ok:false,why:(extra.length>1?'Some notes are':'There is a note')+' not in '+ch[0]+': '+extra.map(p=>nn(p,r)).join(', ')+' on the '+bad.join(' and ')+' string'+(bad.length>1?'s':'')+'. '+ch[0]+' uses '+want.map(p=>nn(p,r)).join(', ')+'.'}}
 const need=want.filter((p,i)=>!(QI[q][i]===7&&q!==''&&q!=='m'&&q!=='sus2'&&q!=='sus4')),miss=need.filter(p=>!pcs.includes(p));
 if(miss.length)return {ok:false,why:'Close, but '+(miss.length>1?'these notes are':'this note is')+' missing: '+miss.map(p=>nn(p,r)+' (the '+DEG[mod12(p-rp)]+')').join(' and ')+'.'};
 if(mod12(Math.min(...ms))!==rp)return {ok:false,why:'Right notes, but the lowest string you play should be the root, '+r+'. Mute the strings below it.'};
 return {ok:true}}

// ---------- the quiz ----------
let cur=null,last=-1,answered=false,firstTry=true,run=0,built=[-1,-1,-1,-1,-1,-1],bb=1;
const pool=()=>L[st.lv].c;
function pick(){const p=pool();let i;do{i=Math.floor(Math.random()*p.length)}while(p.length>1&&i===last);last=i;return p[i]}
function next(){cur=pick();answered=false;firstTry=true;$('cqRes').textContent='';$('cqNext').hidden=true;
 if(st.mode===0){drawName()}else{built=[-1,-1,-1,-1,-1,-1];bb=st.lv===3?Math.max(1,base(cur[3])):1;drawBuild()}}
function drawName(){const ch=cur;$('cqAsk').textContent='Which chord is this?';
 $('cqBoxWrap').innerHTML=boxSvg(ch[3],base(ch[3]),{label:'A chord box. Tap it to hear the chord.'});$('cqBoxWrap').onclick=()=>strum(ch[3]);
 $('cqBuildCtl').hidden=true;
 const p=pool().filter(c=>c[0]!==ch[0]),score=c=>(c[1]===ch[1]?2:0)+(c[2]===ch[2]?1:0)+Math.random()*1.5;
 const opts=[ch,...p.sort((a,b)=>score(b)-score(a)).slice(0,3)].sort(()=>Math.random()-.5);
 const box=$('cqOpts');box.innerHTML='';box.hidden=false;
 opts.forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o[0];b.onclick=()=>{if(answered)return;
  if(o[0]===ch[0]){answered=true;b.classList.add('ok');done(true,'Yes, '+ch[0]+' ('+(QN[ch[2]]?ch[1]+' '+QN[ch[2]]:ch[0])+').')}
  else{firstTry=false;b.classList.add('bad');b.disabled=true;$('cqRes').textContent='Not '+o[0]+'. Tap the box to hear it, then try again.'}};box.appendChild(b)});
 strum(ch[3])}
function drawBuild(){const ch=cur;$('cqAsk').textContent='Build '+ch[0]+' on the neck.';$('cqOpts').hidden=true;$('cqBuildCtl').hidden=false;
 $('cqBoxWrap').onclick=null;$('cqBoxWrap').innerHTML=boxSvg(built,bb,{edit:1,label:'Blank chord box. Tap a fret to place a finger, tap above the nut to switch a string between open and muted.'});
 $('cqBase').textContent=bb===1?'Open position':'From fret '+bb;$('cqDn').disabled=bb<=1;$('cqUp').disabled=bb>=10;$('cqPos').hidden=st.lv!==3;
 $('cqBoxWrap').querySelectorAll('.cqhit').forEach(el=>{const tap=()=>{if(answered)return;const s=+el.dataset.s,r=+el.dataset.r;
  if(r<0)built[s]=built[s]===0?-1:0;else{const f=bb+r;built[s]=built[s]===f?-1:f}
  $('cqRes').textContent='';drawBuild();const n=$('cqBoxWrap').querySelector(`.cqhit[data-s="${s}"][data-r="${r}"]`);if(n&&document.activeElement===document.body)n.focus({preventScroll:true})};
  el.addEventListener('click',tap);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}})})}
function done(ok,msg){if(firstTry){run++;const b=st.best[st.lv+':'+st.mode]||0;if(run>b){st.best[st.lv+':'+st.mode]=run;save()}}else run=0;
 const best=st.best[st.lv+':'+st.mode]||0;
 $('cqRes').textContent=msg+(firstTry?' '+run+' right first time in a row.':'')+(best>1?' Best: '+best+'.':'');
 $('cqNext').hidden=false;$('cqNext').focus({preventScroll:true})}
$('cqCheck').onclick=()=>{if(answered)return;const j=judge(built,cur);
 if(j.ok){answered=true;const same=built.every((f,k)=>f===cur[3][k]);
  $('cqBoxWrap').innerHTML=boxSvg(built,bb,{col:'var(--go)',label:'Your chord, correct'})+(same?'':boxSvg(cur[3],base(cur[3]),{label:'The usual shape'}));
  strum(built);done(true,'Yes, that is '+cur[0]+'.'+(same?'':' The usual shape is on the right; yours works too.'))}
 else{firstTry=false;$('cqRes').textContent=j.why;if(midis(built).length)strum(built)}};
$('cqHear').onclick=()=>strum(built);
$('cqShow').onclick=()=>{if(answered)return;answered=true;firstTry=false;run=0;bb=base(cur[3]);built=cur[3].slice();
 $('cqBoxWrap').innerHTML=boxSvg(cur[3],bb,{label:cur[0]+' chord box'});strum(cur[3]);$('cqRes').textContent='This is '+cur[0]+'. Try to build it from memory next time it comes up.';$('cqNext').hidden=false};
$('cqClear').onclick=()=>{if(answered)return;built=[-1,-1,-1,-1,-1,-1];$('cqRes').textContent='';drawBuild()};
$('cqDn').onclick=()=>{if(bb>1){bb--;drawBuild()}};$('cqUp').onclick=()=>{if(bb<10){bb++;drawBuild()}};
$('cqNext').onclick=next;
function ui(){btns('cqMode',['Name it','Build it'],st.mode,i=>{st.mode=i;run=0;save();ui();next()});
 btns('cqLvl',L.map((l,i)=>(i+1)+'. '+l.n),st.lv,i=>{st.lv=i;run=0;save();ui();next()});
 $('cqAbout').textContent=L[st.lv].a+' '+(st.mode===0?'Look at the shape and pick its name. Tap the box to hear it.':'Tap the frets to place your fingers. Tap above the top line to make a string open (o) or muted (x). Any shape with the right notes counts.');
 const g=$('cqAll');g.innerHTML='';pool().forEach(c=>{const d=document.createElement('button');d.type='button';d.className='cqmini';
  d.innerHTML=boxSvg(c[3],base(c[3]),{label:c[0]})+'<b>'+c[0]+'</b>';d.onclick=()=>strum(c[3]);g.appendChild(d)})}
ui();next();
})();
