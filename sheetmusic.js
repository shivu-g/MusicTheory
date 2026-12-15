// Fret & Key: Reading sheet music (a side lesson). Draws treble-staff examples with an optional tab staff
// underneath and plays them. Guitar music is written an octave above how it sounds, so every written
// pitch here sounds 12 semitones lower.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11],OPEN=[64,59,55,50,45,40],SN=['high e','B','G','D','A','low E'];
const G=10,YT=46,YB=YT+4*G;
const BEATS={w:4,h:2,q:1,e:.5,s:.25};

// ---------- pitch ----------
function parse(p){const m=/^([A-G])([#b]?)(\d)$/.exec(p);const l=LET.indexOf(m[1]),a=m[2]==='#'?1:m[2]==='b'?-1:0,o=+m[3];
 return {l,a,o,dn:o*7+l,midi:(o+1)*12+LPC[l]+a-12}}
const pname=q=>LET[q.l]+(q.a>0?'♯':q.a<0?'♭':'');
const yOf=dn=>YB-(dn-30)*G/2;
function spot(m){let best=null;OPEN.forEach((om,s)=>{const f=m-om;if(f>=0&&f<=15&&(!best||f<best.f))best={s,f}});return best}
function where(m){const out=[];OPEN.forEach((om,s)=>{const f=m-om;if(f>=0&&f<=12)out.push([f,SN[s]+' string '+(f?'fret '+f:'open')])});return out.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
function lineName(dn){if(dn<30)return 'below the staff';if(dn>38)return 'above the staff';
 const L=['bottom line','first space','second line','second space','middle line','third space','fourth line','top space','top line'];return L[dn-30]}

// ---------- glyphs ----------
function clef(x,y,k){return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path d="M2.2 1.6C-1.6 2.6-4.2-1.2-1.4-3.8C2.4-6.6 8-3 7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6C-11.8 2.2-9.6-6.4-3.4-12.2C1.8-17.2 6.8-22.4 6.2-30.6C5.8-36.8 2.6-40.6 0.2-37.6C-2.8-33.8-2.6-25 -0.6-16.6L4 12.2C5 18.2 0.4 21.6-3.4 18.4" stroke-width="2"/>
<path d="M7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6" stroke-width="3.2"/><circle cx="-2.6" cy="16.4" r="2.6" fill="currentColor" stroke="none"/></g>`}
const sharp=(x,y)=>`<g stroke="currentColor" stroke-linecap="round"><path d="M${x-2.2} ${y-9}v17M${x+2.2} ${y-10}v17" stroke-width="1.1"/><path d="M${x-5} ${y-2}l10-2.8M${x-5} ${y+3.8}l10-2.8" stroke-width="2.5"/></g>`;
const flat=(x,y)=>`<g stroke="currentColor" fill="none" stroke-linecap="round"><path d="M${x-2.5} ${y-12.5}v16.5" stroke-width="1.2"/><path d="M${x-2.5} ${y+4}C${x+1} ${y+1.6} ${x+6} ${y-1.6} ${x+4.2} ${y-4.2}C${x+2.5} ${y-6.6} ${x-1} ${y-4.2} ${x-2.5} ${y-1.6}" stroke-width="1.9"/></g>`;
const natural=(x,y)=>`<g stroke="currentColor" stroke-linecap="round"><path d="M${x-2.6} ${y-10}v13M${x+2.6} ${y-3}v13" stroke-width="1.1"/><path d="M${x-2.6} ${y-2.2}l5.2-1.5M${x-2.6} ${y+4.4}l5.2-1.5" stroke-width="2.4"/></g>`;
const accG=(a,x,y)=>a>0?sharp(x,y):a<0?flat(x,y):natural(x,y);
function rest(d,x){const c='currentColor';
 if(d==='w')return `<rect x="${x-6}" y="${YT+G}" width="12" height="5" fill="${c}"/>`;
 if(d==='h')return `<rect x="${x-6}" y="${YT+2*G-5}" width="12" height="5" fill="${c}"/>`;
 if(d==='q')return `<path d="M${x-3} ${YT+3}l6 8l-5 6l6 8c-5-2.4-8 .8-3.6 6" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
 const hook=(yy)=>`<circle cx="${x-3}" cy="${yy}" r="2.4" fill="${c}"/><path d="M${x-3} ${yy+1.6}c3 1 5.4.4 7.6-2.8" fill="none" stroke="${c}" stroke-width="1.6"/>`;
 if(d==='e')return hook(YT+1.5*G)+`<path d="M${x+4.6} ${YT+1.2*G}L${x-.6} ${YT+3.2*G}" stroke="${c}" stroke-width="1.6"/>`;
 return hook(YT+1.5*G)+hook(YT+2.5*G-1)+`<path d="M${x+4.6} ${YT+1.2*G}L${x-2} ${YT+4.1*G}" stroke="${c}" stroke-width="1.6"/>`}
function timeSig(t,x){if(t==='C'||t==='cut'){let s=`<path d="M${x+6} ${YT+2*G-7}A8.5 8.5 0 1 0 ${x+6} ${YT+2*G+7}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`;
  if(t==='cut')s+=`<path d="M${x} ${YT-5}V${YB+5}" stroke="currentColor" stroke-width="1.6"/>`;return s}
 const [a,b]=t.split('/');return `<text x="${x}" y="${YT+2*G-1.5}" class="smts">${a}</text><text x="${x}" y="${YB-1.5}" class="smts">${b}</text>`}
const SH=[38,35,39,36,33,37,34],FL=[34,37,33,36,32,35,31];
const KEYLET={};// letter -> accidental for each key signature
function keyAcc(k){const out=[0,0,0,0,0,0,0];const sh='FCGDAEB',fl='BEADGCF';
 for(let i=0;i<Math.abs(k);i++){const l=LET.indexOf(k>0?sh[i]:fl[i]);out[l]=k>0?1:-1}return out}

// ---------- staff renderer ----------
// spec: {items, time, key, tab, clef(default true), eight, w, label, endings:[{from,to,label}], tight}
// item: {p:'C5', d:'q', dot, tie, beam:1|2, lab, cnt} | {r:'q', dot, lab} | {bar:'|'|'||'|'end'|'rs'|'re'}
function render(spec){const items=spec.items,k=spec.key||0,ka=keyAcc(k);
 const SP={w:44,h:34,q:28,e:24,s:20};let x=10;const parts=[];let pre='';
 if(spec.clef!==false){pre+=clef(x+16,YB-G,1.02);if(spec.eight)pre+=`<text x="${x+13}" y="${YB+3.3*G}" class="sm8">8</text>`;x+=34}
 for(let i=0;i<Math.abs(k);i++){const dn=k>0?SH[i]:FL[i];pre+=k>0?sharp(x+6,yOf(dn)):flat(x+6,yOf(dn));x+=10}
 if(k)x+=8;
 if(spec.time){pre+=timeSig(spec.time,x+10);x+=26}
 x+=10;
 let bar={};const pos=[],barX=[x-8];
 items.forEach((it,i)=>{
  if(it.bar){const w=it.bar==='|'?14:18;pos.push({x:x-2,it,i});x+=w;bar={};barX.push(x-8);return}
  if(it.r){pos.push({x:x+6,it,i});x+=(SP[it.r]||28)*(it.dot?1.2:1)*(spec.tight||1);return}
  const q=parse(it.p),cur=(q.dn in bar)?bar[q.dn]:ka[q.l],show=q.a!==cur;bar[q.dn]=q.a;
  if(show)x+=11;pos.push({x:x+6,it,i,q,show});x+=(SP[it.d]||28)*(it.dot?1.25:1)*(spec.tight||1)+(it.lab&&it.lab.length>3?6:0)});
 // beams: collect groups
 const groups=[];let g=null;pos.forEach(p=>{if(p.q&&p.it.beam===1){g=[p];groups.push(g)}else if(g&&p.q){g.push(p);if(p.it.beam===2)g=null}});
 const inBeam=new Map();groups.forEach(gr=>{const avg=gr.reduce((a,p)=>a+p.q.dn,0)/gr.length,up=avg<34;
  const ys=gr.map(p=>yOf(p.q.dn)),tip=up?Math.min(...ys)-30:Math.max(...ys)+30;gr.forEach(p=>inBeam.set(p,{up,tip,gr}))});
 let lowY=YB+14,topY=32;pos.forEach(p=>{if(!p.q)return;const y=yOf(p.q.dn),bm=inBeam.get(p),up=bm?bm.up:p.q.dn<34;
  if(p.it.d!=='w'){if(up)topY=Math.min(topY,(bm?bm.tip:y-32)-6);else lowY=Math.max(lowY,(bm?bm.tip:y+32)+6)}lowY=Math.max(lowY,y+9);topY=Math.min(topY,y-9)});
 if(spec.eight)lowY=Math.max(lowY,YB+36);if(spec.endings)topY=Math.min(topY,YT-26);
 const hasLab=spec.labels!==false&&items.some(it=>it.lab),labY=lowY+12,tabY=spec.tab?(hasLab?labY+16:lowY+14):0;
 const W=Math.max(spec.w||0,x+6),H=spec.tab?tabY+5*9+10:(hasLab?labY+6:lowY+4);
 let s=`<svg viewBox="0 ${topY} ${W} ${H-topY}" class="smsvg" role="img" aria-label="${spec.label||'Music on a treble staff'}">`;
 for(let i=0;i<5;i++)s+=`<line x1="4" y1="${YT+i*G}" x2="${W-3}" y2="${YT+i*G}" stroke="var(--string)" stroke-width="1.1"/>`;
 s+=`<line x1="4" y1="${YT}" x2="4" y2="${YB}" stroke="var(--string)" stroke-width="1.1"/>`;
 if(spec.tab){for(let i=0;i<6;i++)s+=`<line x1="4" y1="${tabY+i*9}" x2="${W-3}" y2="${tabY+i*9}" stroke="var(--string)" stroke-width="1"/>`;
  s+=`<line x1="4" y1="${tabY}" x2="4" y2="${tabY+45}" stroke="var(--string)" stroke-width="1"/>`;
  s+=`<text x="${22}" y="${tabY+11}" class="smtab">T</text><text x="${22}" y="${tabY+25}" class="smtab">A</text><text x="${22}" y="${tabY+39}" class="smtab">B</text>`}
 s+=`<g class="smink">${pre}`;
 const out=[];
 pos.forEach((p,n)=>{const it=p.it,x0=p.x;
  if(it.bar){const tb=spec.tab?`<line x1="${x0}" x2="${x0}" y1="${tabY}" y2="${tabY+45}" stroke="var(--string)" stroke-width="1"/>`:'';
   if(it.bar==='|')s+=`<line x1="${x0}" x2="${x0}" y1="${YT}" y2="${YB}" stroke="currentColor" stroke-width="1.2"/>`+tb;
   else if(it.bar==='||')s+=`<path d="M${x0-3} ${YT}V${YB}M${x0+1} ${YT}V${YB}" stroke="currentColor" stroke-width="1.2"/>`+tb;
   else if(it.bar==='end')s+=`<path d="M${x0-4} ${YT}V${YB}" stroke="currentColor" stroke-width="1.2"/><rect x="${x0-1}" y="${YT}" width="4" height="${4*G}" fill="currentColor"/>`+tb;
   else if(it.bar==='rs')s+=`<rect x="${x0-6}" y="${YT}" width="4" height="${4*G}" fill="currentColor"/><path d="M${x0+1} ${YT}V${YB}" stroke="currentColor" stroke-width="1.2"/><circle cx="${x0+6}" cy="${YT+1.5*G}" r="1.9" fill="currentColor"/><circle cx="${x0+6}" cy="${YT+2.5*G}" r="1.9" fill="currentColor"/>`+tb;
   else if(it.bar==='re')s+=`<circle cx="${x0-9}" cy="${YT+1.5*G}" r="1.9" fill="currentColor"/><circle cx="${x0-9}" cy="${YT+2.5*G}" r="1.9" fill="currentColor"/><path d="M${x0-4} ${YT}V${YB}" stroke="currentColor" stroke-width="1.2"/><rect x="${x0-1}" y="${YT}" width="4" height="${4*G}" fill="currentColor"/>`+tb;
   return}
  let e=`<g data-i="${it.i!=null?it.i:p.i}" class="smn">`;
  if(it.r){e+=rest(it.r,x0);if(it.dot)e+=`<circle cx="${x0+10}" cy="${YT+1.5*G}" r="1.9" fill="currentColor"/>`}
  else{const q=p.q,y=yOf(q.dn),hollow=it.d==='w'||it.d==='h';
   for(let ld=28;ld>=q.dn;ld-=2)e+=`<line x1="${x0-11}" x2="${x0+11}" y1="${yOf(ld)}" y2="${yOf(ld)}" stroke="currentColor" stroke-width="1.3"/>`;
   for(let ld=40;ld<=q.dn;ld+=2)e+=`<line x1="${x0-11}" x2="${x0+11}" y1="${yOf(ld)}" y2="${yOf(ld)}" stroke="currentColor" stroke-width="1.3"/>`;
   if(p.show)e+=accG(q.a,x0-16,y);
   if(hollow)e+=`<ellipse cx="${x0}" cy="${y}" rx="${it.d==='w'?7.4:6.4}" ry="4.6" fill="none" stroke="currentColor" stroke-width="${it.d==='w'?2.4:1.8}" transform="rotate(${it.d==='w'?-18:-22} ${x0} ${y})"/>`;
   else e+=`<ellipse cx="${x0}" cy="${y}" rx="6.4" ry="4.5" fill="currentColor" transform="rotate(-22 ${x0} ${y})"/>`;
   if(it.d!=='w'){const bm=inBeam.get(p),up=bm?bm.up:q.dn<34,sx=up?x0+5.6:x0-5.6,tip=bm?bm.tip:(up?y-32:y+32);
    e+=`<line x1="${sx}" x2="${sx}" y1="${y+(up?-1:1)}" y2="${tip}" stroke="currentColor" stroke-width="1.3"/>`;
    if(!bm&&(it.d==='e'||it.d==='s')){const fl=(yy)=>up?`<path d="M${sx} ${yy}c0 7 9.5 9 8.4 20c-.4-6.4-3.6-10-8.4-11z" fill="currentColor"/>`:`<path d="M${sx} ${yy}c0-7 9.5-9 8.4-20c-.4 6.4-3.6 10-8.4 11z" fill="currentColor"/>`;
     e+=fl(tip);if(it.d==='s')e+=fl(tip+(up?7:-7))}}
   if(it.dot)e+=`<circle cx="${x0+11}" cy="${q.dn%2===0?y-G/2:y}" r="1.9" fill="currentColor"/>`;
   if(spec.tab){const sp=it.s!=null?{s:it.s,f:OPEN[it.s]!==undefined?q.midi-OPEN[it.s]:0}:spot(q.midi);
    if(sp){const ty=tabY+sp.s*9;e+=`<rect x="${x0-6}" y="${ty-6}" width="12" height="12" fill="var(--card,#fff)"/><text x="${x0}" y="${ty+4}" class="smfret">${sp.f}</text>`}}}
  if(it.lab!=null&&spec.labels!==false)e+=`<text x="${x0}" y="${labY}" class="smlab">${it.lab}</text>`;
  e+=`<rect x="${x0-12}" y="${topY}" width="24" height="${H-topY}" fill="transparent" class="smhit"/></g>`;
  out.push(e)});
 // beams
 groups.forEach(gr=>{const b=inBeam.get(gr[0]),x1=b.up?gr[0].x+5.6:gr[0].x-5.6,x2=b.up?gr[gr.length-1].x+5.6:gr[gr.length-1].x-5.6,d=b.up?1:-1;
  s+=`<path d="M${x1} ${b.tip}H${x2}V${b.tip+4.5*d}H${x1}z" fill="currentColor"/>`;
  if(gr.every(p=>p.it.d==='s'))s+=`<path d="M${x1} ${b.tip+7*d}H${x2}V${b.tip+11.5*d}H${x1}z" fill="currentColor"/>`});
 // ties
 pos.forEach((p,n)=>{if(!p.it.tie||!p.q)return;const nx=pos.slice(n+1).find(z=>z.q);if(!nx)return;const y=yOf(p.q.dn),up=p.q.dn<34,d=up?1:-1;
  s+=`<path d="M${p.x+4} ${y+5*d}Q${(p.x+nx.x)/2} ${y+13*d} ${nx.x-4} ${y+5*d}Q${(p.x+nx.x)/2} ${y+10*d} ${p.x+4} ${y+5*d}z" fill="currentColor" stroke="currentColor" stroke-width=".8"/>`});
 // endings
 (spec.endings||[]).forEach(en=>{const a=barX[en.from],b=barX[en.to+1]!=null?barX[en.to+1]:W-4;
  s+=`<path d="M${a+4} ${YT-8}V${YT-20}H${b-6}${en.open?'':'V'+(YT-8)}" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="${a+8}" y="${YT-10}" class="smend">${en.label}</text>`});
 s+=out.join('')+'</g></svg>';return s}

// ---------- sound ----------
let timers=[],token=0;
function clk(when,acc){try{ctx();const t=ac.currentTime+.05+when,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=acc?1600:1050;
 g.gain.setValueAtTime(acc?.24:.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(AUD.bus||ac.destination);o.start(t);o.stop(t+.07)}catch(e){}}
function stopAll(){token++;timers.forEach(clearTimeout);timers=[];try{stopSound()}catch(e){}document.querySelectorAll('.smnow').forEach(n=>n.classList.remove('smnow'))}
// seq: [{midi|null, beats, el}] ; opts {bpm, click:true, beatsPerBar, countIn}
function playSeq(seq,o,done){stopAll();try{unlockAudio(true)}catch(e){}const my=token,bt=60/(o.bpm||80);let t=0;
 const ci=o.countIn||0,bpb=o.beatsPerBar||4;
 for(let i=0;i<ci;i++)clk(i*bt,i===0);t=ci*bt;
 let total=seq.reduce((a,n)=>a+n.beats,0);
 if(o.click!==false)for(let b=0;b<Math.ceil(total-1e-6);b++)clk(t+b*bt,b%bpb===0);
 seq.forEach(n=>{const d=n.beats*bt;if(n.midi!=null)tone(n.midi,t+.02,Math.min(1.6,Math.max(.25,d*.95)));
  if(n.el){const el=n.el,on=t;timers.push(setTimeout(()=>{if(token!==my)return;el.classList.add('smnow')},(on+.05)*1000));timers.push(setTimeout(()=>el.classList.remove('smnow'),(on+Math.max(.12,d)*.92+.05)*1000))}
  t+=d});
 timers.push(setTimeout(()=>{if(token===my&&done)done()},(t+.2)*1000))}
// turn a rendered example into a play sequence (ties merge into the first note)
function seqOf(items,host){const els=host?[...host.querySelectorAll('.smn')]:[];let k=0;const seq=[];let held=null;
 items.forEach((it,i)=>{if(it.bar)return;const el=els[k++]||null,b=BEATS[it.d||it.r]*(it.dot?1.5:1);
  if(it.r){seq.push({midi:null,beats:b,el});held=null;return}
  const m=parse(it.p).midi;if(held&&held.midi===m){held.beats+=b;seq.push({midi:null,beats:0,el});held.extra=(held.extra||[]).concat(el);return}
  const n={midi:m,beats:b,el};seq.push(n);held=it.tie?n:null});
 // a tied note keeps sounding: give its followers a highlight at the right moment
 const out=[];seq.forEach(n=>{if(n.beats===0)return;out.push(n);if(n.extra){/* light the tied notes with the first */const first=n.el;n.el={classList:{add:()=>{first&&first.classList.add('smnow');n.extra.forEach(x=>x&&x.classList.add('smnow'))},remove:()=>{first&&first.classList.remove('smnow');n.extra.forEach(x=>x&&x.classList.remove('smnow'))}}}}});
 return out}
function mount(id,spec){const el=$(id);if(!el)return null;el.innerHTML=render(spec);return el}
function playBtn(btnId,hostId,items,o){const b=$(btnId);if(!b)return;const lab=b.textContent;
 b.onclick=()=>{if(b.dataset.on){stopAll();b.textContent=lab;delete b.dataset.on;return}
  document.querySelectorAll('[data-on]').forEach(x=>{x.textContent=x.dataset.lab;delete x.dataset.on});
  b.dataset.on='1';b.dataset.lab=lab;b.textContent='■ Stop';
  const ob=typeof o==='function'?o():o;playSeq(seqOf(typeof items==='function'?items():items,$(hostId)),ob,()=>{b.textContent=lab;delete b.dataset.on})}}
const N=(p,d,x)=>Object.assign({p,d},x||{}),R=(r,x)=>Object.assign({r},x||{}),B=v=>({bar:v||'|'});

// ---------- lesson 1: the staff ----------
(function(){const host=$('sm1');if(!host)return;const P=['E4','F4','G4','A4','B4','C5','D5','E5','F5'];let names=false;
 const draw=()=>{host.innerHTML=render({items:P.map(p=>N(p,'w',{lab:names?pname(parse(p)):''})),eight:true,tight:.72,label:'The nine notes on the treble staff, bottom line to top line'});
  host.querySelectorAll('.smn').forEach((g,i)=>{const q=parse(P[i]);g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',pname(q)+', '+lineName(q.dn))})};
 draw();
 const info=$('sm1info'),say=i=>{const q=parse(P[i]);info.innerHTML=`<b>${pname(q)}</b>, on the ${lineName(q.dn)}. On guitar: ${where(q.midi).slice(0,2).join(', or ')}.`;try{unlockAudio(true);tone(q.midi,0,1)}catch(e){}
  host.querySelectorAll('.smn').forEach((g,j)=>g.classList.toggle('smnow',j===i))};
 host.addEventListener('click',e=>{const g=e.target.closest('.smn');if(g)say(+g.dataset.i)});
 host.addEventListener('keydown',e=>{const g=e.target.closest('.smn');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();say(+g.dataset.i)}});
 $('sm1names').onclick=function(){names=!names;this.setAttribute('aria-pressed',String(names));this.textContent=names?'Hide names':'Show names';draw()};
})();

// ---------- lesson 2: open strings and ledger lines ----------
(function(){const tap=(id,P,labs,infoId)=>{const host=$(id);if(!host)return;
  host.innerHTML=render({items:P.map((p,i)=>N(p,'w',{lab:labs[i]})),tight:.8,label:'Notes with their guitar places'});
  host.querySelectorAll('.smn').forEach((g,i)=>{const q=parse(P[i]);g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',pname(q)+', '+labs[i])});
  const say=i=>{const q=parse(P[i]);$(infoId).innerHTML=`<b>${pname(q)}</b>, ${lineName(q.dn)==='below the staff'||lineName(q.dn)==='above the staff'?lineName(q.dn)+(Math.abs(q.dn<30?(30-q.dn):(q.dn-38))>1?' on ledger lines':''):'on the '+lineName(q.dn)}. Play it on the ${where(q.midi)[0]}.`;try{unlockAudio(true);tone(q.midi,0,1.2)}catch(e){}
   host.querySelectorAll('.smn').forEach((g,j)=>g.classList.toggle('smnow',j===i))};
  host.addEventListener('click',e=>{const g=e.target.closest('.smn');if(g)say(+g.dataset.i)});
  host.addEventListener('keydown',e=>{const g=e.target.closest('.smn');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();say(+g.dataset.i)}})};
 tap('sm2a',['E3','A3','D4','G4','B4','E5'],['low E','A','D','G','B','high e'],'sm2ainfo');
 tap('sm2b',['G5','A5','B5','C6','D6','E6'],['fret 3','5','7','8','10','12'],'sm2binfo');
})();

// ---------- lesson 3: note lengths and rests ----------
(function(){const host=$('sm3');if(!host)return;
 const ROWS=[
  ['Whole note','4 beats',[N('G4','w',{lab:'1 2 3 4'})]],
  ['Half notes','2 beats each',[N('G4','h',{lab:'1 2'}),N('G4','h',{lab:'3 4'})]],
  ['Quarter notes','1 beat each',['1','2','3','4'].map(c=>N('G4','q',{lab:c}))],
  ['Eighth notes','half a beat each',['1','&','2','&','3','&','4','&'].map((c,i)=>N('G4','e',{lab:c,beam:i%2?2:1}))],
  ['Sixteenth notes','a quarter of a beat each',['1','e','&','a','2','e','&','a'].map((c,i)=>N('G4','s',{lab:c,beam:i%4===0?1:i%4===3?2:undefined}))]];
 host.innerHTML=ROWS.map(([n,d,it],r)=>`<div class="smrow"><div class="ctl"><b>${n}</b><span class="cap">${d}</span><button type="button" class="pbtn" id="sm3p${r}">▶</button></div><div id="sm3s${r}"></div></div>`).join('');
 ROWS.forEach(([n,d,it],r)=>{mount('sm3s'+r,{items:it.concat([B('end')]),time:r===4?'2/4':'4/4',label:n,tight:r===4?1.1:1});playBtn('sm3p'+r,'sm3s'+r,it,{bpm:72,beatsPerBar:r===4?2:4})});
 mount('sm3r',{items:[R('w',{lab:'4'}),B(),R('h',{lab:'2'}),R('q',{lab:'1'}),R('e',{lab:'½'}),R('s',{lab:'¼'}),R('s',{lab:''}),B('end')],label:'Whole, half, quarter, eighth and sixteenth rests',w:300})})();

// ---------- lesson 4: dots and ties ----------
(function(){const it=[N('G4','h',{dot:1,lab:'1 2 3'}),N('A4','q',{lab:'4'}),B(),N('B4','q',{dot:1,lab:'1 (&)'}),N('A4','e',{lab:'2&'}),N('G4','h',{lab:'3 4'}),B(),N('D5','h',{tie:1,lab:'1 2'}),N('D5','q',{lab:'3'}),N('B4','q',{lab:'4'}),B('end')];
 mount('sm4',{items:it,time:'4/4',label:'Dotted notes and a tie'});playBtn('sm4p','sm4',it,{bpm:76})})();

// ---------- lesson 5: time signatures ----------
(function(){if(!$('sm5'))return;const T=[
  ['4/4','4/4',[N('G4','q',{lab:'1'}),N('A4','q',{lab:'2'}),N('B4','q',{lab:'3'}),N('C5','q',{lab:'4'})],4,96,'Four quarter-note beats in a bar. Most rock, pop, blues and folk songs.'],
  ['3/4','3/4',[N('G4','q',{lab:'1'}),N('B4','q',{lab:'2'}),N('B4','q',{lab:'3'})],3,108,'Three quarter-note beats. The waltz: strong, weak, weak.'],
  ['6/8','6/8',[N('G4','e',{lab:'1',beam:1}),N('B4','e',{lab:'2'}),N('D5','e',{lab:'3',beam:2}),N('G4','e',{lab:'4',beam:1}),N('B4','e',{lab:'5'}),N('D5','e',{lab:'6',beam:2})],2,66,'Six eighth notes in a bar, felt as two groups of three. The eighths are beamed in threes so you can see the two beats.'],
  ['C','C',[N('G4','q',{lab:'1'}),N('A4','q',{lab:'2'}),N('B4','q',{lab:'3'}),N('C5','q',{lab:'4'})],4,96,'This C is short for common time. It means exactly the same as 4/4.'],
  ['Cut time','cut',[N('G4','h',{lab:'1'}),N('D5','h',{lab:'2'})],2,72,'The C with a line through it is cut time, the same as 2/2: two half-note beats in a bar. You count it in 2, so it feels quicker than 4/4.']];
 let cur=0;const draw=()=>{btns('sm5b',T.map(t=>t[0]),cur,i=>{cur=i;stopAll();draw()});const t=T[cur];
  mount('sm5',{items:t[2].concat([B()],t[2],[B('end')]),time:t[1],label:'Two bars in '+t[0]});$('sm5i').innerHTML=`<b>${t[0]}.</b> ${t[5]}`};
 draw();
 playBtn('sm5p','sm5',()=>T[cur][2].concat(T[cur][2]),()=>{const t=T[cur];return {bpm:t[0]==='6/8'?t[4]*3:t[0]==='Cut time'?t[4]*2:t[4],beatsPerBar:t[0]==='6/8'?6:t[0]==='Cut time'?4:t[3]}});
})();

// ---------- lesson 6: accidentals ----------
(function(){const it=[N('F#4','q',{lab:'F♯'}),N('G4','q',{lab:'G'}),N('F#4','q',{lab:'F♯'}),N('G4','q',{lab:'G'}),B(),N('F4','q',{lab:'F'}),N('G4','q',{lab:'G'}),N('F#4','q',{lab:'F♯'}),N('F4','q',{lab:'F'}),B('end')];
 mount('sm6',{items:it,time:'4/4',label:'Sharps and naturals across two bars'});playBtn('sm6p','sm6',it,{bpm:84});
 mount('sm6b',{items:[N('C#5','w',{lab:'C♯'}),N('Db5','w',{lab:'D♭'})],label:'C sharp and D flat, the same fret'})})();

// ---------- lesson 7: key signatures ----------
(function(){if(!$('sm7'))return;const K=[['C',0,'C5','A minor'],['G',1,'G4','E minor'],['D',2,'D5','B minor'],['A',3,'A4','F♯ minor'],['E',4,'E4','C♯ minor'],['F',-1,'F4','D minor'],['B♭',-2,'Bb4','G minor'],['E♭',-3,'Eb4','C minor']];
 const STEPS=[2,2,1,2,2,2,1];
 const scale=(t,k)=>{const q=parse(t);let l=q.l,o=q.o,m=q.midi+12;const out=[];const ka=keyAcc(k);
  for(let i=0;i<8;i++){const a=ka[l];out.push(N(LET[l]+(a>0?'#':a<0?'b':'')+o,'q',{lab:LET[l]+(a>0?'♯':a<0?'♭':'')}));l++;if(l===7){l=0;o++}}return out};
 let cur=1;const draw=()=>{btns('sm7b',K.map(x=>x[0]+' major'),cur,i=>{cur=i;stopAll();draw()});const [n,k,t,mi]=K[cur];const sc=scale(t,k);
  mount('sm7',{items:sc.slice(0,4).concat([B()],sc.slice(4),[B('end')]),key:k,time:'4/4',label:n+' major scale with its key signature'});
  const ka=keyAcc(k),list=[];const ord=k>0?'FCGDAEB':'BEADGCF';for(let i=0;i<Math.abs(k);i++)list.push(ord[i]+(k>0?'♯':'♭'));
  $('sm7i').innerHTML=k===0?`<b>C major</b> has no sharps or flats, and neither does its relative minor, <b>A minor</b>.`:
   `<b>${n} major</b>: ${list.length===1?'one '+(k>0?'sharp':'flat'):['','','two','three'][list.length]+' '+(k>0?'sharps':'flats')}, ${list.join(', ')}. ${list.length===1?'That note is':'Each of those notes is'} played ${k>0?'sharp':'flat'} in every octave, all the way through the piece, unless a natural sign cancels it. The same key signature also stands for <b>${mi}</b>.`};
 draw();playBtn('sm7p','sm7',()=>{const [n,k,t]=K[cur];return scale(t,k)},{bpm:100})})();

// ---------- lesson 8: a melody with tab ----------
(function(){if(!$('sm8a'))return;
 const ROWS=[[N('E5','q'),N('E5','q'),N('F5','q'),N('G5','q'),B(),N('G5','q'),N('F5','q'),N('E5','q'),N('D5','q'),B()],
  [N('C5','q'),N('C5','q'),N('D5','q'),N('E5','q'),B(),N('E5','q',{dot:1}),N('D5','e'),N('D5','h'),B()],
  [N('E5','q'),N('E5','q'),N('F5','q'),N('G5','q'),B(),N('G5','q'),N('F5','q'),N('E5','q'),N('D5','q'),B()],
  [N('C5','q'),N('C5','q'),N('D5','q'),N('E5','q'),B(),N('D5','q',{dot:1}),N('C5','e'),N('C5','h'),B('end')]],IDS=['sm8a','sm8b','sm8c','sm8d'];
 let tab=true,names=false,bpm=80;
 const lab=it=>it.map(x=>x.p?Object.assign({},x,{lab:names?pname(parse(x.p)):undefined}):x);
 const draw=()=>ROWS.forEach((it,r)=>mount(IDS[r],{items:lab(it),time:r===0?'4/4':null,tab,eight:r===0,w:336,label:'Melody, bars '+(r*2+1)+' and '+(r*2+2)+(tab?', with tab':'')}));
 draw();
 $('sm8tab').onclick=function(){tab=!tab;this.setAttribute('aria-pressed',String(!tab));this.textContent=tab?'Hide the tab':'Show the tab';stopAll();draw()};
 $('sm8nm').onclick=function(){names=!names;this.setAttribute('aria-pressed',String(names));this.textContent=names?'Hide note names':'Show note names';stopAll();draw()};
 const setB=i=>{bpm=[60,80,100][i];btns('sm8bpm',['60 bpm','80 bpm','100 bpm'],i,setB)};setB(1);
 const b=$('sm8p'),L0=b.textContent;
 b.onclick=()=>{if(b.dataset.on){stopAll();b.textContent=L0;delete b.dataset.on;return}b.dataset.on='1';b.dataset.lab=L0;b.textContent='■ Stop';
  const s=[].concat(...ROWS.map((it,r)=>seqOf(it,$(IDS[r]))));playSeq(s,{bpm,countIn:4},()=>{b.textContent=L0;delete b.dataset.on})};
})();
// ---------- lesson 9: repeats and endings ----------
(function(){if(!$('sm9'))return;
 const bars=[[N('G4','q',{lab:'A'}),N('B4','q'),N('D5','h')],[N('C5','q',{lab:'B'}),N('B4','q'),N('A4','h')],[N('B4','q',{lab:'C'}),N('A4','q'),N('G4','q'),N('A4','q')],[N('B4','q',{lab:'D'}),N('A4','q'),N('G4','h')]];
 const items=[B('rs')].concat(bars[0],[B()],bars[1],[B()],bars[2],[B('re')],bars[3],[B('end')]);
 mount('sm9',{items,time:'4/4',label:'Four bars with a repeat and first and second endings',endings:[{from:3,to:3,label:'1.'},{from:4,to:4,label:'2.',open:true}]});
 const b=$('sm9p'),L0=b.textContent;
 b.onclick=()=>{if(b.dataset.on){stopAll();b.textContent=L0;delete b.dataset.on;return}b.dataset.on='1';b.textContent='■ Stop';
  const els=[...$('sm9').querySelectorAll('.smn')];let k=0;const barEls=bars.map(br=>br.map(()=>els[k++]));
  const seq=[];[0,1,2,0,1,3].forEach(bi=>bars[bi].forEach((n,j)=>seq.push({midi:parse(n.p).midi,beats:BEATS[n.d],el:barEls[bi][j]})));
  playSeq(seq,{bpm:96},()=>{b.textContent=L0;delete b.dataset.on})};
})();

window.GTSheet={render,parse,playSeq,stopAll};
})();
