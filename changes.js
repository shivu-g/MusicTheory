// Fret & Key one-minute chord changes: pick two chords, switch between them for one minute,
// count the changes, and keep a best score for every pair so you can watch it grow day by day.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('chg');if(!root||!window.GTHome)return;
const H=window.GTHome;
const CH=[['A','maj',9],['Am','m',9],['A7','7',9],['C','maj',0],['D','maj',2],['Dm','m',2],['D7','7',2],['E','maj',4],['Em','m',4],['E7','7',4],['G','maj',7],['F','maj',5]];
const START=[['A','D'],['D','E'],['A','E'],['G','C'],['C','Em'],['G','D'],['Am','E'],['C','F']];
const KEY='fk-changes';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
if(!S.pairs||typeof S.pairs!=='object')S.pairs={};
const idx=n=>CH.findIndex(c=>c[0]===n);
const st={a:idx(S.a)>=0?idx(S.a):4,b:idx(S.b)>=0?idx(S.b):7};
const save=()=>{S.a=CH[st.a][0];S.b=CH[st.b][0];try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const pairKey=()=>[CH[st.a][0],CH[st.b][0]].sort().join(' and ');
const shape=i=>{const c=CH[i];return H.standard(c[2],H.CTX[c[1]].iv,0)};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

// ---------- drawing ----------
function drawPick(){btns('cA',CH.map(c=>c[0]),st.a,i=>{if(R.on)return;if(i===st.b)st.b=st.a;st.a=i;save();drawAll()});
 btns('cB',CH.map(c=>c[0]),st.b,i=>{if(R.on)return;if(i===st.a)st.a=st.b;st.b=i;save();drawAll()})}
function drawShapes(){const box=$('cShapes');box.innerHTML='';[st.a,st.b].forEach(i=>{const c=CH[i],v=shape(i),d=document.createElement('div');d.className='chgshape';
  d.innerHTML='<b>'+c[0]+'</b>'+(v?H.boxFor(v,c[2],H.CTX[c[1]],c[0]+' '+H.fretStr(v))+'<span class="frs">'+H.fretStr(v)+'</span>':'<p class="muted">No shape found.</p>');box.appendChild(d)})}
function drawBest(){const p=S.pairs[pairKey()],el=$('cBestNow');
 el.textContent=p?'Your best for '+pairKey()+': '+p.best+' changes'+(p.last!=null&&p.last!==p.best?'. Last time: '+p.last+'.':'.'):'No score yet for '+pairKey()+'. Anything you get today is your first best.';
 const list=$('cList'),keys=Object.keys(S.pairs).sort((x,y)=>(S.pairs[y].d||'').localeCompare(S.pairs[x].d||''));
 list.innerHTML='';$('cListBox').hidden=!keys.length;
 keys.forEach(k=>{const p=S.pairs[k],b=document.createElement('button');b.type='button';b.className='chgrow';
  const h=(p.h||[]).slice(-7);const mx=Math.max(1,...h.map(x=>x.c));
  b.innerHTML='<b>'+k+'</b><span class="chgspark" aria-hidden="true">'+h.map(x=>'<i style="height:'+Math.max(8,Math.round(x.c/mx*100))+'%"></i>').join('')+'</span><span>best '+p.best+'</span>';
  b.setAttribute('aria-label',k+', best '+p.best+' changes, '+h.length+' recent '+(h.length===1?'score':'scores'));
  b.onclick=()=>{if(R.on)return;const [x,y]=k.split(' and ');const ix=idx(x),iy=idx(y);if(ix<0||iy<0)return;st.a=ix;st.b=iy;save();drawAll();root.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
  list.appendChild(b)})}
function drawStart(){const box=$('cStart');box.innerHTML='';START.forEach(([x,y])=>{const b=document.createElement('button');b.type='button';b.textContent=x+' and '+y;
 b.onclick=()=>{if(R.on)return;st.a=idx(x);st.b=idx(y);save();drawAll()};box.appendChild(b)})}
function drawAll(){drawPick();drawShapes();drawBest();drawStart();if(!R.on&&!R.done)setClock(60)}

// ---------- the minute ----------
const R={on:false,done:false,end:0,count:0,timer:null,phase:'',next:0};
function setClock(s){s=Math.max(0,Math.ceil(s));$('cTime').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function setCount(){$('cCount').textContent=R.count;$('cCountWord').textContent=R.count===1?'change':'changes'}
function strum(i,when){const v=shape(i);if(!v||!v.midis)return;v.midis.forEach((m,k)=>tone(m,when+k*.018,.9))}
function blip(m,when,dur){tone(m,when,dur||.12,undefined,"piano")}
function start(){unlockAudio(true);H.stop&&H.stop();R.on=true;R.done=false;R.count=0;R.next=0;setCount();$('cAfter').hidden=true;$('cTap').disabled=false;$('cTap').focus({preventScroll:true});
 $('cGo').textContent='■ Stop';$('cGo').setAttribute('aria-pressed','true');root.classList.add('run');
 // three count-in clicks a second apart, then the minute
 R.phase='count';const t0=performance.now();[0,1,2].forEach(k=>blip(k<2?84:91,k));R.end=t0+3000+60000;
 $('cStat').textContent='Get ready: 3';strum(st.a,3);
 clearInterval(R.timer);R.timer=setInterval(tick,100);tick()}
function tick(){const now=performance.now(),left=(R.end-now)/1000;
 if(left>60){$('cStat').textContent='Get ready: '+Math.ceil(left-60);setClock(60);return}
 if(R.phase==='count'){R.phase='go';$('cStat').textContent='Go. Switch back and forth, and tap +1 for each change if you like.'}
 setClock(left);root.style.setProperty('--left',(Math.max(0,left)/60).toFixed(3));
 if(left<=0)finish(true)}
function finish(full){clearInterval(R.timer);R.timer=null;R.on=false;root.classList.remove('run');$('cTap').disabled=true;
 $('cGo').textContent='▶ Start the minute';$('cGo').setAttribute('aria-pressed','false');root.style.removeProperty('--left');
 if(!full){R.done=false;setClock(60);$('cStat').textContent='Stopped. Start again whenever you are ready.';return}
 R.done=true;setClock(0);[0,.18,.36].forEach(w=>blip(96,w,.2));
 $('cStat').textContent='Time. How many changes did you make?';$('cAfter').hidden=false;$('cNum').value=R.count;$('cNum').focus()}
function tap(){if(!R.on||R.phase!=='go')return;R.count++;setCount();R.next=1-R.next;strum(R.next?st.b:st.a,0);
 const t=$('cTap');t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}
function record(){const n=Math.round(+$('cNum').value);if(!(n>=0&&n<=400)){$('cStat').textContent='Type a number of changes from 0 to 400.';return}
 const k=pairKey(),p=S.pairs[k]||{best:0,h:[]},was=S.pairs[k]?p.best:null;
 p.last=n;p.d=today();p.h=(p.h||[]).concat({d:p.d,c:n}).slice(-30);p.best=Math.max(p.best||0,n);S.pairs[k]=p;save();
 R.done=false;$('cAfter').hidden=true;setClock(60);R.count=0;setCount();drawBest();
 $('cStat').textContent=was==null?'Saved. '+n+' is your first score for '+k+'.':n>was?'New best for '+k+': '+n+', up from '+was+'.':n===was?'Saved. You matched your best of '+was+'.':'Saved. Your best is still '+was+'. Changes get faster over days, not minutes.'}

$('cGo').onclick=()=>{if(R.on)finish(false);else start()};
$('cTap').onclick=tap;
$('cSave').onclick=record;
$('cMinus').onclick=()=>{$('cNum').value=Math.max(0,(+$('cNum').value||0)-1)};
$('cPlus').onclick=()=>{$('cNum').value=Math.min(400,(+$('cNum').value||0)+1)};
$('cNum').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();record()}});
$('cHear').onclick=()=>{unlockAudio(true);strum(st.a,0);strum(st.b,1.1)};
document.addEventListener('keydown',e=>{if(!R.on||e.repeat||e.code!=='Space')return;const t=e.target;if(t&&/^(INPUT|TEXTAREA|BUTTON|SELECT)$/.test(t.tagName))return;
 e.preventDefault();tap()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&R.on)finish(false)});
$('cTap').disabled=true;setCount();drawAll();
})();
