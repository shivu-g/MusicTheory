// Fret & Key interval shapes: see where every interval sits from any root, and a quiz that names the shape.
(function(){
'use strict';
const g=id=>document.getElementById(id);
if(!g('iv'))return;
const ROOTS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const STR=['low E','A','D','G','B','high e'];
// semitones -> [short label, long name, letter steps, colour family]
const IV={1:['♭2','minor 2nd',1,'minor'],2:['2','major 2nd',1,'major'],3:['♭3','minor 3rd',2,'minor'],4:['3','major 3rd',2,'major'],5:['4','perfect 4th',3,'perfect'],6:['♭5','tritone',4,'tritone'],
 7:['5','perfect 5th',4,'perfect'],8:['♭6','minor 6th',5,'minor'],9:['6','major 6th',5,'major'],10:['♭7','minor 7th',6,'minor'],11:['7','major 7th',6,'major'],12:['8','octave',0,'perfect']};
const KS=[1,2,3,4,5,6,7,8,9,10,11,12];
const LV=[['2nds and 3rds',[1,2,3,4]],['4ths, 5ths and octaves',[5,7,12]],['Add 6ths and the tritone',[5,6,7,8,9,12]],['All twelve',KS]];
const KEY='fk-ivl';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={mode:S.mode==='quiz'?'quiz':'see',root:Number.isInteger(S.root)&&S.root>=0&&S.root<12?S.root:9,str:[0,1,2,3,4].includes(S.str)?S.str:0,k:KS.includes(S.k)||S.k===0?S.k:7,lvl:[0,1,2,3].includes(S.lvl)?S.lvl:0};
const q=new URLSearchParams(location.search);
if(q.has('iv')){const k=+q.get('iv');if(k===0||KS.includes(k))st.k=k;st.mode='see'}
if(q.has('root')){const r=+q.get('root');if(r>=0&&r<12)st.root=r}
if(q.has('str')){const s=+q.get('str');if([0,1,2,3,4].includes(s))st.str=s}
if(q.has('quiz')){st.mode='quiz';const l=+q.get('lvl');if([0,1,2,3].includes(l))st.lvl=l}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
 const u=st.mode==='quiz'?`?quiz=1&lvl=${st.lvl}`:`?iv=${st.k}&root=${st.root}&str=${st.str}`;try{history.replaceState(null,'',location.pathname+u)}catch(e){}};
const m12=x=>((x%12)+12)%12;
// root fret: the lowest fretted spot; an open-string root moves up to fret 12 so shapes can sit around it
const rootFret=(pc,s)=>{let f=m12(pc-LOWM[s]);if(f<1)f+=12;return f};
function spots(s,rf,k,lo,hi,maxT){const out=[],m=LOWM[s]+rf+k;for(let t=s;t<=Math.min(5,maxT);t++){const f=m-LOWM[t];if(f>=Math.max(0,lo)&&f<=hi&&!(t===s&&f===rf))out.push({t,f,m})}return out}
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function shape(s,rf,p){const dt=p.t-s,df=p.f-rf,str=['Same string','One string up','Two strings up','Three strings up','Four strings up'][dt];
 const fr=df===0?'same fret':df>0?plural(df,'fret')+' up':plural(-df,'fret')+' back';return dt===0?str+', '+plural(df,'fret')+' up':str+', '+fr}
const crossesB=(s,t)=>s<=3&&t>=4;
const BNOTE='Shapes that cross from the G string onto the B string move one fret higher, because those two strings are a major 3rd apart instead of a 4th.';
function drawNeck(dots,label,lo){const mx=Math.max(...dots.map(d=>d.f)),n=Math.max(15,mx+1);neck('ivNeck',dots,label,{frets:n});
 if(!LEFTY()){const w=g('ivNeck').parentElement;requestAnimationFrame(()=>{w.scrollLeft=lo<1?0:Math.max(0,(60+(lo-1)*792/n)/880*w.scrollWidth-24)})}}
const nameOf=k=>spell(ROOTS[st.root],IV[k][2],k%12);

// ---------- see the shapes ----------
const PL={};
function see(){const s=st.str,rf=rootFret(st.root,s),r=ROOTS[st.root],rm=LOWM[s]+rf;
 const dots=[{s,f:rf,txt:'R',fam:'root'}];let cap='',crossed=false;
 if(st.k===0){const lo=rf-4,hi=rf+4;KS.forEach(k=>spots(s,rf,k,lo,hi,s+2).forEach(p=>{dots.push({s:p.t,f:p.f,txt:IV[k][0],fam:IV[k][3]});if(crossesB(s,p.t))crossed=true}));
  cap=`Every interval above ${r} on the ${STR[s]} string, within one hand position. Tap a dot to hear it. A few intervals show in two places, and both are right.`;
  g('ivPlays').hidden=true;drawNeck(dots,`Guitar neck: root ${r} on the ${STR[s]} string at fret ${rf}, with every interval above it`,lo)}
 else{const k=st.k,ps=spots(s,rf,k,rf-5,rf+5,5),nm=nameOf(k);ps.forEach(p=>{dots.push({s:p.t,f:p.f,txt:IV[k][0],fam:IV[k][3]});if(crossesB(s,p.t))crossed=true});
  cap=`${r} up to ${nm} is a ${IV[k][1]}, ${plural(k,'half step')}. `+(ps.length?'Shapes: '+ps.map(p=>shape(s,rf,p).toLowerCase()).join('; ')+'.':'');
  PL.a=`m:${rm},${rm+k}`;PL.t=`c:${rm},${rm+k}`;g('ivPlays').hidden=false;g('ivApart').hidden=false;g('ivTog').hidden=false;g('ivNew').hidden=true;
  drawNeck(dots,`Guitar neck: root ${r} on the ${STR[s]} string at fret ${rf}, and every ${IV[k][1]} above it within reach`,rf-5)}
 g('ivCap').textContent=cap+(crossed?' '+BNOTE:'')}

// ---------- quiz ----------
const Q={cur:null,last:null,first:true,right:0,asked:0,hist:[]};
function stats(){const l=Q.hist.slice(-10),n=l.filter(Boolean).length;
 g('ivStats').textContent=Q.asked?`${Q.right} of ${Q.asked} right first time`+(l.length>=10?`. Last 10: ${n}`+(n>=8&&st.lvl<3?'. Ready for the next level.':'.'):'.'):''}
function answers(){const set=LV[st.lvl][1];g('ivAns').innerHTML=set.map(k=>`<button type="button" class="etb" data-k="${k}"${Q.cur?'':' disabled'}>${IV[k][1]}</button>`).join('')}
function ask(){const set=LV[st.lvl][1];let k;for(let i=0;i<20;i++){k=set[Math.floor(Math.random()*set.length)];if(k!==Q.last||set.length<2)break}
 let s,rf,ps;for(let i=0;i<40;i++){s=Math.floor(Math.random()*5);rf=3+Math.floor(Math.random()*10);ps=spots(s,rf,k,Math.max(1,rf-5),rf+5,5);if(ps.length)break}
 const xs=ps.filter(c=>c.t>s),pool=xs.length&&Math.random()<.8?xs:ps,p=pool[Math.floor(Math.random()*pool.length)],rm=LOWM[s]+rf;Q.cur={k,s,rf,p,rm};Q.last=k;Q.first=true;
 drawNeck([{s,f:rf,txt:'R',fam:'root'},{s:p.t,f:p.f,txt:'?',fam:'perfect'}],`Quiz: root on the ${STR[s]} string at fret ${rf}, and a marked note on the ${STR[p.t]} string at fret ${p.f}. Which interval is it?`,Math.min(rf,p.f)-1);
 g('ivCap').textContent='Which interval is the marked note above the root? Tap R or the ? to hear them.';g('ivMsg').textContent='';answers();play(`m:${rm},${p.m}`)}
function answer(b){if(!Q.cur||b.disabled)return;const k=+b.dataset.k,c=Q.cur;
 if(k===c.k){b.classList.add('ok');if(Q.first){Q.right++;Q.hist.push(true)}Q.asked+=Q.first?1:0;
  g('ivMsg').textContent=`Yes, a ${IV[k][1]}: ${shape(c.s,c.rf,c.p).toLowerCase()}.`+(crossesB(c.s,c.p.t)?' It crosses onto the B string, so it sits one fret higher.':'');
  drawNeck([{s:c.s,f:c.rf,txt:'R',fam:'root'},{s:c.p.t,f:c.p.f,txt:IV[k][0],fam:IV[k][3]}],`Answer: a ${IV[k][1]}`,Math.min(c.rf,c.p.f)-1);
  g('ivAns').querySelectorAll('button').forEach(x=>x.disabled=true);play(`m:${c.rm},${c.p.m}`);Q.cur=null;stats();setTimeout(()=>{if(st.mode==='quiz'&&!Q.cur)ask()},1700)}
 else{b.classList.add('bad');b.disabled=true;if(Q.first){Q.asked++;Q.hist.push(false);Q.first=false;stats()}g('ivMsg').textContent=`Not a ${IV[k][1]}. Try another.`}}

function render(){btns('ivMode',['See the shapes','Quiz'],st.mode==='quiz'?1:0,i=>{st.mode=i?'quiz':'see';save();render()});
 const quiz=st.mode==='quiz';g('ivSee').hidden=quiz;g('ivQuizOpts').hidden=!quiz;g('ivAns').hidden=!quiz;g('ivMsg').hidden=!quiz;g('ivStats').hidden=!quiz;
 if(quiz){btns('ivLvl',LV.map(l=>l[0]),st.lvl,i=>{st.lvl=i;save();Q.hist=[];render()});g('ivPlays').hidden=false;g('ivApart').hidden=true;g('ivTog').hidden=true;g('ivNew').hidden=false;
  if(!Q.cur){g('ivCap').textContent='Press New question. You will see a root and a marked note, and you name the interval between them.';g('ivNeck').innerHTML='';answers()}else answers();stats()}
 else{btns('ivRoot',ROOTS,st.root,i=>{st.root=i;save();render()});btns('ivStr',STR.slice(0,5),st.str,i=>{st.str=i;save();render()});
  btns('ivPick',['All'].concat(KS.map(k=>IV[k][0])),st.k,i=>{st.k=i;save();render()});
  g('ivPick').querySelectorAll('button').forEach((b,i)=>{if(i)b.title=IV[i][1];b.setAttribute('aria-label',i?IV[i][1]:'All intervals')});see()}}
g('ivApart').onclick=()=>{if(PL.a)play(PL.a)};g('ivTog').onclick=()=>{if(PL.t)play(PL.t)};
g('ivNew').onclick=()=>{Q.cur=null;ask()};
g('ivAns').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(b)});
save();render();
})();
