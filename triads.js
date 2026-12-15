// Fret & Key triads up the neck: every major, minor and diminished triad on each group of three strings,
// in all three inversions, and a quiz that shows a shape and asks for the chord and its inversion.
(function(){
'use strict';
const g=id=>document.getElementById(id);
if(!g('tr'))return;
const ROOTS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
// spelling of the root by quality, so no chord needs a double flat or sharp
const RN={maj:RMAJ,m:RMIN,dim:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']};
const Q={maj:{name:'major',suf:'',iv:[0,4,7],lab:['R','3','5'],ls:[0,2,4]},m:{name:'minor',suf:'m',iv:[0,3,7],lab:['R','♭3','5'],ls:[0,2,4]},dim:{name:'diminished',suf:'dim',iv:[0,3,6],lab:['R','♭3','♭5'],ls:[0,2,4]}};
const SETS=[[0,1,2,'low E, A, D'],[1,2,3,'A, D, G'],[2,3,4,'D, G, B'],[3,4,5,'G, B, high e']];
const INV=[['Root position','root on the bottom',[0,1,2]],['1st inversion','3rd on the bottom',[1,2,0]],['2nd inversion','5th on the bottom',[2,0,1]]];
const LV=[['Major and minor, top strings',['maj','m'],[2,3]],['Major and minor, any strings',['maj','m'],[0,1,2,3]],['Add diminished',['maj','m','dim'],[0,1,2,3]]];
const KEY='fk-triads';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={mode:S.mode==='quiz'?'quiz':'see',r:Number.isInteger(S.r)&&S.r>=0&&S.r<12?S.r:0,q:Q[S.q]?S.q:'maj',set:[0,1,2,3].includes(S.set)?S.set:3,lvl:[0,1,2].includes(S.lvl)?S.lvl:0};
const P=new URLSearchParams(location.search);
if(P.has('r')){const r=+P.get('r');if(r>=0&&r<12)st.r=r;st.mode='see'}
if(P.has('q')&&Q[P.get('q')])st.q=P.get('q');
if(P.has('set')){const s=+P.get('set');if([0,1,2,3].includes(s))st.set=s}
if(P.has('quiz')){st.mode='quiz';const l=+P.get('lvl');if([0,1,2].includes(l))st.lvl=l}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
 const u=st.mode==='quiz'?`?quiz=1&lvl=${st.lvl}`:`?r=${st.r}&q=${st.q}&set=${st.set}`;try{history.replaceState(null,'',location.pathname+u)}catch(e){}};
const m12=x=>((x%12)+12)%12;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rootName=(r,q)=>RN[q][r];
const toneName=(r,q,k)=>{const R=rootName(r,q);return k?spell(R,Q[q].ls[k],Q[q].iv[k]):R};
const chordName=(r,q)=>rootName(r,q)+Q[q].suf;
const slashName=(r,q,inv)=>chordName(r,q)+(inv?'/'+toneName(r,q,INV[inv][2][0]):'');
function chips(id,items,cur,on){const el=g(id);el.innerHTML=items.map(([v,l])=>`<button type="button" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${esc(l)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('[data-v]');if(b)on(b.dataset.v)}}
// every placement of the three inversions on a string set, frets 0 to 15, lowest first
function shapes(r,q,set){const strs=SETS[set].slice(0,3),out=[];
 INV.forEach((inv,k)=>{const fr=voiceOn(r,Q[q].iv,inv[2],strs);[0,12,-12].forEach(sh=>{const f=fr.map(x=>x+sh);if(Math.min(...f)>=0&&Math.max(...f)<=15&&!out.some(o=>o.inv===k&&o.fr.join()===f.join()))out.push({inv:k,fr:f,strs})})});
 return out.sort((a,b)=>Math.min(...a.fr)-Math.min(...b.fr))}
const midis=sh=>sh.strs.map((s,j)=>LOWM[s]+sh.fr[j]);

// ---- see mode ----
function drawSee(){const q=Q[st.q],list=shapes(st.r,st.q,st.set),dots=[];
 list.forEach(sh=>sh.strs.forEach((s,j)=>{const t=INV[sh.inv][2][j];dots.push({s,f:sh.fr[j],txt:q.lab[t],fam:famOf(q.iv[t])})}));
 const name=chordName(st.r,st.q);
 neck('trNeck',dots,`${name} triads on the ${SETS[st.set][3]} strings`,{frets:15});
 g('trCap').textContent=`${name} is ${[0,1,2].map(k=>toneName(st.r,st.q,k)).join(', ')}. On the ${SETS[st.set][3]} strings its three inversions take turns up the neck, then repeat 12 frets higher.`;
 g('trList').innerHTML=list.map(sh=>{const lo=Math.min(...sh.fr);return `<li><button type="button" class="pbtn trpl" data-play="c:${midis(sh).join(',')}" aria-label="Play ${esc(slashName(st.r,st.q,sh.inv))}">▶</button><span><b>${INV[sh.inv][0]}</b>, ${esc(slashName(st.r,st.q,sh.inv))}: ${INV[sh.inv][1]}, from fret ${lo}</span></li>`}).join('');
 g('trWalk').dataset.play='c'.repeat(list.length)+':'+list.map(sh=>midis(sh).join(',')).join('|')}

// ---- quiz ----
const R={q:null,step:0,right:0,tries:0,miss:false,timer:0};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function newQ(){clearTimeout(R.timer);const lv=LV[st.lvl];let q;
 do{const qq=pick(lv[1]),set=pick(lv[2]),r=Math.floor(Math.random()*12),list=shapes(r,qq,set),sh=pick(list);q={r,q:qq,set,sh}}while(R.q&&q.r===R.q.r&&q.q===R.q.q&&q.sh.inv===R.q.sh.inv);
 R.q=q;R.step=0;R.miss=false;drawQ(false);askName();play('c:'+midis(q.sh).join(','))}
function drawQ(reveal){const q=R.q,qq=Q[q.q];
 const dots=q.sh.strs.map((s,j)=>{const t=INV[q.sh.inv][2][j];return reveal?{s,f:q.sh.fr[j],txt:qq.lab[t],fam:famOf(qq.iv[t])}:{s,f:q.sh.fr[j],txt:'',fam:'perfect'}});
 neck('trNeck',dots,reveal?slashName(q.r,q.q,q.sh.inv)+' triad':'A triad to name',{frets:15});
 const w=g('trNeck').parentElement,mid=(Math.min(...q.sh.fr)+Math.max(...q.sh.fr))/2,x=(60+(mid-.5)*792/15)/880;requestAnimationFrame(()=>{w.scrollLeft=Math.max(0,x*w.scrollWidth-w.clientWidth/2)});
 g('trCap').textContent=reveal?'':`Three strings: ${SETS[q.set][3]}. Tap a dot to hear one note, or play the chord again.`}
function answers(opts,ok,onRight){const el=g('trAns');el.hidden=false;
 el.innerHTML=opts.map((o,i)=>`<button type="button" class="etb" data-i="${i}">${esc(o)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('.etb');if(!b||b.disabled)return;const i=+b.dataset.i;
  if(i===ok){b.classList.add('ok');[...el.querySelectorAll('.etb')].forEach(x=>x.disabled=true);onRight()}
  else{b.classList.add('bad');b.disabled=true;R.miss=true;g('trMsg').textContent=wrongTip(i,opts)}}}
function wrongTip(i,opts){const q=R.q;if(R.step===0){const bass=midis(q.sh)[0];return `Not ${opts[i]}. Listen again: the lowest note is ${ROOTS[m12(bass)]}, but it may not be the root.`}
 return `Not that one. Find the root first, then see which chord note sits on the lowest string.`}
function askName(){const q=R.q,right=chordName(q.r,q.q),set=new Set([right]);
 const lowPc=m12(midis(q.sh)[0]);
 // tempting wrong answers: a chord built on the lowest note, the same root with another quality, and any other
 const cands=[[lowPc,q.q],[q.r,q.q==='maj'?'m':'maj'],[lowPc,q.q==='maj'?'m':'maj'],[m12(q.r+5),q.q],[m12(q.r+7),q.q],[m12(q.r+9),q.q==='maj'?'m':'maj']];
 cands.forEach(([r,qq])=>{if(set.size<4&&LV[st.lvl][1].includes(qq))set.add(chordName(r,qq))});
 while(set.size<4)set.add(chordName(Math.floor(Math.random()*12),pick(LV[st.lvl][1])));
 const opts=[...set].sort(()=>Math.random()-.5);
 g('trAsk').textContent='Which chord is this?';g('trMsg').textContent='';
 answers(opts,opts.indexOf(right),()=>{R.step=1;g('trMsg').textContent=`Yes, ${right}.`;setTimeout(askInv,700)})}
function askInv(){const q=R.q;g('trAsk').textContent=`Which inversion of ${chordName(q.r,q.q)}?`;
 answers(INV.map(x=>x[0]+' ('+x[1]+')'),q.sh.inv,()=>{R.tries++;if(!R.miss)R.right++;
  g('trMsg').textContent=`Yes: ${slashName(q.r,q.q,q.sh.inv)}, ${INV[q.sh.inv][0].toLowerCase()}, from fret ${Math.min(...q.sh.fr)}.`;
  drawQ(true);g('trStats').textContent=`${R.right} of ${R.tries} right first time`;R.timer=setTimeout(newQ,2600)})}

function drawAll(){chips('trMode',[['see','See them'],['quiz','Quiz']],st.mode,v=>{st.mode=v;up()});
 const see=st.mode==='see';g('trSee').hidden=!see;g('trQuiz').hidden=see;g('trListWrap').hidden=!see;g('trQuizPlays').hidden=see;
 if(see){clearTimeout(R.timer);chips('trRoot',ROOTS.map((r,i)=>[i,r]),st.r,v=>{st.r=+v;up()});
  chips('trQ',Object.keys(Q).map(k=>[k,Q[k].name]),st.q,v=>{st.q=v;up()});
  chips('trSet',SETS.map((s,i)=>[i,s[3]]),st.set,v=>{st.set=+v;up()});
  g('trAns').hidden=true;g('trAsk').textContent='';g('trMsg').textContent='';g('trStats').textContent='';drawSee()}
 else{chips('trLvl',LV.map((l,i)=>[i,l[0]]),st.lvl,v=>{st.lvl=+v;R.right=R.tries=0;R.q=null;g('trStats').textContent='';save();drawAll()});if(!R.q)newQ();else drawQ(R.step===2)}}
function up(){save();drawAll()}
g('trAgain').onclick=()=>{if(R.q)play('c:'+midis(R.q.sh).join(','))};
g('trApart').onclick=()=>{if(R.q)play('m:'+midis(R.q.sh).join(','))};
g('trNext').onclick=()=>newQ();
drawAll();save();
})();
