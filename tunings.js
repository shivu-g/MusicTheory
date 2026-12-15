// Fret & Key alternate tunings: how to tune from standard, every note on the neck, and chord shapes found for the tuning.
(function(){
'use strict';
const g=id=>document.getElementById(id);
if(!g('tg'))return;
// m: open strings low to high (MIDI)
const TUN=[
 {id:'std',name:'Standard',m:[40,45,50,55,59,64],about:'The tuning most songs and lessons use. Every other tuning here is measured from it.'},
 {id:'dropd',name:'Drop D',m:[38,45,50,55,59,64],about:'Only the low string moves, down a whole step. Power chords on the three lowest strings take one finger, which is why it is common for heavy riffs. Open D chords get a deep low root.'},
 {id:'ddropd',name:'Double drop D',m:[38,45,50,55,59,62],about:'Both E strings go down to D. D chords ring with two open D strings, and it suits folk and fingerstyle songs in D.'},
 {id:'dadgad',name:'DADGAD',m:[38,45,50,55,57,62],about:'Three strings move down. The open strings make a Dsus4 sound that is neither major nor minor, so melodies can float over it. It is common in Celtic and folk playing, and Led Zeppelin’s "Kashmir" uses it.'},
 {id:'opend',name:'Open D',m:[38,45,50,54,57,62],about:'The open strings make a D major chord. A finger laid flat across one fret gives a major chord there, which makes it a favourite for slide guitar.'},
 {id:'openg',name:'Open G',m:[38,43,50,55,59,62],about:'The open strings make a G major chord. Like Open D, one finger across a fret gives a major chord. Keith Richards plays many Rolling Stones riffs in Open G, with the low string taken off.'},
 {id:'opene',name:'Open E',m:[40,47,52,56,59,64],about:'Open D moved up a whole step, so the open strings make an E major chord. Three strings go up, which puts more tension on the neck, so many players use Open D with a capo at fret 2 instead.'},
 {id:'openc',name:'Open C',m:[36,43,48,55,60,64],about:'The open strings make a C major chord with a very low root. It sounds big and full, and the low strings are slack, so lighter playing works best.'},
 {id:'dropc',name:'Drop C',m:[36,43,48,53,57,62],about:'Drop D moved down a whole step. One-finger power chords stay, everything sounds lower and heavier.'},
 {id:'half',name:'Half step down',m:[39,44,49,54,58,63],flat:1,about:'Every string down one fret. Shapes stay the same and songs sound a half step lower; the strings are a little easier to bend.'},
 {id:'whole',name:'Whole step down',m:[38,43,48,53,57,62],about:'Every string down two frets. Shapes stay the same and songs sound a whole step lower.'}
];
const STD=TUN[0].m;
const SNAME=['6th (low)','5th','4th','3rd','2nd','1st (high)'];
const SH=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const ROOTS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const FLATR=[1,3,5,8,10];
// chord types: id, label, suffix, intervals, which tones can be left out
const QT=[['maj','major','',[0,4,7],[]],['m','minor','m',[0,3,7],[]],['7','7','7',[0,4,7,10],[7]],['m7','m7','m7',[0,3,7,10],[7]],['maj7','maj7','maj7',[0,4,7,11],[7]],
 ['sus2','sus2','sus2',[0,2,7],[]],['sus4','sus4','sus4',[0,5,7],[]],['5','power','5',[0,7],[]],['add9','add9','add9',[0,4,7,14],[7]]];
const IVL=['R','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const KEY='fk-tun';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={t:TUN.some(t=>t.id===S.t)?S.t:'dadgad',r:Number.isInteger(S.r)&&S.r>=0&&S.r<12?S.r:2,q:QT.some(x=>x[0]===S.q)?S.q:'maj',v:S.v==='all'?'all':'ct'};
const P=new URLSearchParams(location.search);
if(P.has('t')&&TUN.some(t=>t.id===P.get('t')))st.t=P.get('t');
if(P.has('r')){const r=+P.get('r');if(r>=0&&r<12)st.r=r}
if(P.has('q')&&QT.some(x=>x[0]===P.get('q')))st.q=P.get('q');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
 try{history.replaceState(null,'',location.pathname+`?t=${st.t}&r=${st.r}&q=${encodeURIComponent(st.q)}`)}catch(e){}};
const m12=x=>((x%12)+12)%12;
const tun=()=>TUN.find(t=>t.id===st.t);
const qt=()=>QT.find(x=>x[0]===st.q);
const nm=(pc,flat)=>(flat?FL:SH)[m12(pc)];
const useFlat=()=>FLATR.includes(st.r)||(tun().flat&&st.t==='half');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function chips(id,items,cur,on){const el=g(id);el.innerHTML=items.map(([v,l])=>`<button type="button" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(l)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('[data-v]');if(b)on(b.dataset.v)}}

// ---- how to get there from standard ----
function drawSteps(){const t=tun(),fl=!!t.flat;let moved=0;
 const rows=t.m.map((m,i)=>{const d=m-STD[i];if(d)moved++;
  const what=d===0?'stays':(d<0?'down ':'up ')+(Math.abs(d)===1?'a half step (1 fret)':Math.abs(d)===2?'a whole step (2 frets)':Math.abs(d)+' half steps ('+Math.abs(d)+' frets)');
  return `<tr${d?' class="tgmv"':''}><th scope="row">${SNAME[i]}</th><td>${nm(STD[i])}</td><td>${d?'→ <b>'+nm(m,fl)+'</b>':nm(m,fl)}</td><td>${what}</td><td><button type="button" class="tgpl snd" data-play="m:${m}" aria-label="Hear the ${SNAME[i]} string in ${esc(t.name)}">▶</button></td></tr>`}).reverse();
 g('tgSteps').innerHTML=`<table class="tgtab"><thead><tr><th scope="col">String</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Change</th><th scope="col"><span class="sr">Hear</span></th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
 g('tgSum').textContent=st.t==='std'?'Pick another tuning to see which strings move.':`${moved} of 6 strings move. Tune each one against a tuner, or use the ▶ buttons to match by ear. Strings tuned up add tension, so go slowly.`;
 g('tgAbout').textContent=t.about;
 g('tgOpen').dataset.play='c:'+t.m.join(',');
 g('tgTuner').href='tuner.html?t='+st.t}

// ---- neck with every note or the chord tones ----
function drawNeck(){const t=tun(),q=qt(),fl=useFlat(),ivs=q[3].map(m12),n=12,x0=84,fw=(864-x0)/n,y0=28,sh=32;
 let s=`<svg viewBox="0 0 880 236" role="img" aria-label="${esc(ROOTS[st.r]+q[2])} notes in ${esc(t.name)} tuning, frets 0 to 12"><rect x="${x0}" y="${y0-12}" width="${fw*n}" height="${sh*5+24}" rx="4" fill="var(--wood)"/>`;
 [3,5,7,9].forEach(f=>s+=`<circle cx="${x0+(f-.5)*fw}" cy="${y0+sh*2.5}" r="6" fill="var(--line)"/>`);
 s+=`<circle cx="${x0+11.5*fw}" cy="${y0+sh*1.5}" r="6" fill="var(--line)"/><circle cx="${x0+11.5*fw}" cy="${y0+sh*3.5}" r="6" fill="var(--line)"/>`;
 for(let f=0;f<=n;f++){s+=`<line x1="${x0+f*fw}" y1="${y0-12}" x2="${x0+f*fw}" y2="${y0+sh*5+12}" stroke="${f?'var(--string)':'var(--ink)'}" stroke-width="${f?1.5:5}"/>`;
  if(f)s+=`<text x="${x0+(f-.5)*fw}" y="226" text-anchor="middle" font-size="12" font-weight="600" fill="var(--muted)">${f}</text>`}
 for(let i=0;i<6;i++){const y=y0+(5-i)*sh;s+=`<line x1="${x0}" y1="${y}" x2="${x0+fw*n}" y2="${y}" stroke="var(--string)" stroke-width="${1+(5-i)*.25}"/>`;
  s+=`<text x="12" y="${y+4}" font-size="12" font-weight="700" fill="${t.m[i]!==STD[i]?'var(--acc)':'var(--muted)'}">${nm(t.m[i],t.flat)}</text>`}
 const dots=[];
 for(let i=0;i<6;i++)for(let f=0;f<=n;f++){const m=t.m[i]+f,iv=m12(m-st.r),inC=ivs.includes(iv);
  if(!inC&&st.v==='ct')continue;
  const x=f?x0+(f-.5)*fw:x0-28,y=y0+(5-i)*sh;
  const txt=st.v==='ct'?IVL[iv]:nm(m,fl);
  dots.push({dim:!inC,svg:dot(x,y,txt,inC?FAM[iv]:'perfect',inC?13:10,m)})}
 dots.sort((a,b)=>(b.dim?1:0)-(a.dim?1:0)).forEach(d=>s+=d.dim?`<g opacity=".38">${d.svg}</g>`:d.svg);
 g('tgNeck').innerHTML=s+'</svg>';
 const names=q[3].map(x=>nm(st.r+x,fl));
 g('tgCap').textContent=`${ROOTS[st.r]}${q[2]} is ${names.join(', ')}. `+(st.v==='ct'?'Each dot shows its place in the chord (R is the root). Tap a dot to hear it.':'Every note is named; the chord’s notes are bright. Tap a dot to hear it.')}

// ---- chord shapes found for this tuning ----
// Each string is muted, open, or fretted inside a 4-fret window. Muted strings sit at the edges only,
// the lowest sounding note is the root, every needed chord tone is there, and it takes 4 fingers or fewer.
function findShapes(m,rootPc,iv,omit){const pcs=iv.map(m12),need=pcs.filter(p=>!omit.map(m12).includes(p)),out=[],seen=new Set();
 for(let base=0;base<=12;base++){const lo=Math.max(1,base),hi=lo+3;
  const opts=m.map(o=>{const a=[-1];if(pcs.includes(m12(o-rootPc))&&base<=1)a.push(0);if(pcs.includes(m12(o-rootPc))&&base>1)a.push(0);for(let f=lo;f<=hi;f++)if(pcs.includes(m12(o+f-rootPc)))a.push(f);return a});
  const cur=new Array(6);
  (function rec(i){if(i===6){test(cur.slice());return}for(const f of opts[i]){cur[i]=f;rec(i+1)}})(0)}
 function test(fr){const on=fr.map((f,i)=>f>=0?i:-1).filter(i=>i>=0);if(on.length<(pcs.length<3?3:4))return;
  const a=on[0],b=on[on.length-1];if(b-a+1!==on.length)return;
  const ms=on.map(i=>m[i]+fr[i]),bass=m12(ms[0]-rootPc);
  // the root in the bass, or an open 5th under it (the way open tunings are strummed)
  if(bass!==0&&!(bass===7&&fr[a]===0&&on.length===6&&pcs.includes(7)))return;
  const got=new Set(ms.map(x=>m12(x-rootPc)));if(!need.every(p=>got.has(p)))return;
  const fretted=on.filter(i=>fr[i]>0).map(i=>fr[i]);
  if(fretted.length){const mn=Math.min(...fretted),mx=Math.max(...fretted);if(mx-mn>3)return;
   let fingers=fretted.length;const atMin=on.filter(i=>fr[i]===mn);
   // a barre: the lowest fret on two or more strings, with nothing open between them, takes one finger
   if(atMin.length>1){const f0=atMin[0],f1=atMin[atMin.length-1];let ok=true;for(let i=f0;i<=f1;i++)if(fr[i]<mn&&fr[i]>=0)ok=false;if(ok)fingers-=atMin.length-1}
   if(fingers>4)return;fr.fingers=fingers}
  const key=fr.join(',');if(seen.has(key))return;seen.add(key);
  const mn=fretted.length?Math.min(...fretted):0,opens=on.filter(i=>fr[i]===0).length;
  const fingers=fr.fingers||0;
  const score=fingers*.9+mn*.55+(6-on.length)*1.3-opens*.3+(got.size<pcs.length?.8:0)+(mn>0&&fretted.length?0:-.4)+(bass?1.8:0);
  out.push({fr,ms,score,mn,opens,full:got.size===pcs.length})}
 out.sort((x,y)=>x.score-y.score);
 // keep variety: no two picks start on the same lowest fret
 const pick=[],used=new Set();for(const s of out){const k=s.mn>4?Math.floor(s.mn/3):'lo'+s.mn;if(used.has(k))continue;used.add(k);pick.push(s);if(pick.length===4)break}
 return pick}

function box(sh,label,ivs){const fr=sh.fr,fretted=fr.filter(f=>f>0),mn=fretted.length?Math.min(...fretted):1,base=Math.max(1,mn<=2?1:mn),W=128,H=182,x0=34,dx=15.6,y0=36,dy=24;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}. Tap to hear." class="tgbox snd" data-play="c:${sh.ms.join(',')}">`;
 for(let i=0;i<6;i++)s+=`<line x1="${x0+i*dx}" y1="${y0}" x2="${x0+i*dx}" y2="${y0+dy*5}" stroke="var(--string)" stroke-width="1.4"/>`;
 for(let k=0;k<=5;k++)s+=`<line x1="${x0}" y1="${y0+k*dy}" x2="${x0+5*dx}" y2="${y0+k*dy}" stroke="${k===0&&base===1?'var(--ink)':'var(--string)'}" stroke-width="${k===0&&base===1?5:1.4}"/>`;
 if(base>1)s+=`<text x="${x0-11}" y="${y0+dy*.65}" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--muted)">${base}fr</text>`;
 fr.forEach((f,i)=>{const x=x0+i*dx;if(f<0)s+=`<text x="${x}" y="${y0-10}" text-anchor="middle" font-size="12" fill="var(--muted)">×</text>`;
  else if(f===0)s+=`<circle cx="${x}" cy="${y0-14}" r="5" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
  else{const y=y0+(f-base+.5)*dy,iv=m12(tun().m[i]+f-st.r);s+=`<circle cx="${x}" cy="${y}" r="7.6" fill="${col(FAM[iv])}"${iv===0?' stroke="#2a2925" stroke-width="1.6"':''}/><text x="${x}" y="${y+3.4}" text-anchor="middle" font-size="${IVL[iv].length>1?7.5:9}" font-weight="700" fill="${iv===0?'var(--root-ink)':'#fff'}">${IVL[iv]}</text>`}});
 s+=`<text x="${W/2}" y="${H-8}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)" letter-spacing="1">${fr.map(f=>f<0?'x':f).join(' ')}</text>`;
 return s+'</svg>'}

function drawShapes(){const t=tun(),q=qt(),name=ROOTS[st.r]+q[2];
 const list=findShapes(t.m,st.r,q[3],q[4]);
 if(!list.length){g('tgShapes').innerHTML=`<p class="cap">No shape with four fingers or fewer turned up for ${esc(name)} in ${esc(t.name)}. Try another chord.</p>`;return}
 g('tgShapes').innerHTML=list.map((sh,k)=>{const fretted=sh.fr.filter(f=>f>0),lab=`${name} in ${t.name}, shape ${k+1}`;
  const tag=!fretted.length?'All open strings':sh.opens>=2?sh.opens+' open strings ring':'';
  return `<figure class="tgfig">${box(sh,lab)}<figcaption>${!sh.full?'5th left out':tag||'&nbsp;'}</figcaption></figure>`}).join('');
 g('tgShapeCap').textContent=st.t==='std'?`Shapes for ${name} in standard tuning that take four fingers or fewer. Switch the tuning above to compare. Tap a shape to hear it.`:`Shapes for ${name} that take four fingers or fewer, found for ${t.name}. The ones with open strings ringing are the reason people use this tuning. Tap a shape to hear it.`}

function drawAll(){chips('tgT',TUN.map(t=>[t.id,t.name]),st.t,v=>{st.t=v;up()});
 chips('tgR',ROOTS.map((r,i)=>[i,r]),st.r,v=>{st.r=+v;up()});
 chips('tgQ',QT.map(x=>[x[0],x[1]]),st.q,v=>{st.q=v;up()});
 chips('tgV',[['ct','Chord tones'],['all','Every note']],st.v,v=>{st.v=v;up()});
 drawSteps();drawNeck();drawShapes()}
function up(){save();drawAll()}
// a sensible first chord when the tuning changes from the URL: its open-string chord
drawAll();save();
})();
