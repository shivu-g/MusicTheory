// Fret & Key: Key signatures. See any key signature drawn on the staff with the scale it makes,
// the two rules for reading it, and a quiz that shows a signature and asks for the key (or the reverse).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('ks');if(!root)return;
const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11];
const SHO='FCGDAEB',FLO='BEADGCF';
const SHD=[38,35,39,36,33,37,34],FLD=[34,37,33,36,32,35,31];// staff positions (C0 = 0) on the treble staff
const m12=n=>((n%12)+12)%12,m7=n=>((n%7)+7)%7;
const ACC=a=>a>0?'♯':a<0?'♭':'';
function keyAcc(k){const out=[0,0,0,0,0,0,0];for(let i=0;i<Math.abs(k);i++){out[LET.indexOf(k>0?SHO[i]:FLO[i])]=k>0?1:-1}return out}
const majL=k=>m7(4*k),minL=k=>m7(4*k+5);
const nm=(l,k)=>LET[l]+ACC(keyAcc(k)[l]);
const majName=k=>nm(majL(k),k),minName=k=>nm(minL(k),k);
const keyName=(k,mi)=>mi?minName(k)+' minor':majName(k)+' major';
const accList=k=>{const s=k>0?SHO:FLO;return s.slice(0,Math.abs(k)).split('').map(c=>c+(k>0?'♯':'♭'))};
const count=k=>k===0?'no sharps or flats':Math.abs(k)===1?(k>0?'one sharp':'one flat'):Math.abs(k)+(k>0?' sharps':' flats');
const asc=t=>t.replace(/♯/g,'#').replace(/♭/g,'b');

// ---------- staff ----------
const G=12,YT=40,YB=YT+4*G;
const yOf=d=>YB-(d-30)*G/2;
function clef(x,y,k){return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path d="M2.2 1.6C-1.6 2.6-4.2-1.2-1.4-3.8C2.4-6.6 8-3 7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6C-11.8 2.2-9.6-6.4-3.4-12.2C1.8-17.2 6.8-22.4 6.2-30.6C5.8-36.8 2.6-40.6 0.2-37.6C-2.8-33.8-2.6-25 -0.6-16.6L4 12.2C5 18.2 0.4 21.6-3.4 18.4" stroke-width="2"/>
<path d="M7.2 2.6C6.4 8.6-2.6 11.2-7.4 6.6" stroke-width="3.2"/><circle cx="-2.6" cy="16.4" r="2.6" fill="currentColor" stroke="none"/></g>`}
const sharp=(x,y)=>`<g stroke="currentColor" stroke-linecap="round"><path d="M${x-2.6} ${y-11}v21M${x+2.6} ${y-12}v21" stroke-width="1.3"/><path d="M${x-6} ${y-2.5}l12-3.4M${x-6} ${y+4.5}l12-3.4" stroke-width="3"/></g>`;
const flat=(x,y)=>`<g stroke="currentColor" fill="none" stroke-linecap="round"><path d="M${x-3} ${y-15}v20" stroke-width="1.4"/><path d="M${x-3} ${y+5}C${x+1} ${y+2} ${x+7} ${y-2} ${x+5} ${y-5}C${x+3} ${y-8} ${x-1} ${y-5} ${x-3} ${y-2}" stroke-width="2.2"/></g>`;
// notes: array of {d (staff position), lab, hi}
function staff(k,notes,label,opt){opt=opt||{};const n=Math.abs(k),sigW=n*13,x0=50,nx=x0+sigW+(n?14:6),step=opt.step||(n>4?31:36);
 const W=notes.length?nx+notes.length*step+8:Math.max(opt.min||170,nx+30),H=notes.length?132:118;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">`;
 for(let i=0;i<5;i++)s+=`<line x1="4" y1="${YT+i*G}" x2="${W-4}" y2="${YT+i*G}" stroke="var(--string)" stroke-width="1.4"/>`;
 s+=`<line x1="${W-4}" y1="${YT}" x2="${W-4}" y2="${YB}" stroke="var(--string)" stroke-width="1.4"/>`;
 s+=clef(26,YB-G,1.22);
 for(let i=0;i<n;i++){const d=k>0?SHD[i]:FLD[i],x=x0+i*13+6;s+=`<g class="ksacc${opt.hiAcc===i?' hi':''}">${k>0?sharp(x,yOf(d)):flat(x,yOf(d))}</g>`}
 notes.forEach((o,i)=>{const x=nx+i*step+step/2,y=yOf(o.d);s+=`<g class="ksnote${o.hi?' hi':''}">`;
  for(let ld=28;ld>=o.d;ld-=2)s+=`<line x1="${x-13}" x2="${x+13}" y1="${yOf(ld)}" y2="${yOf(ld)}" stroke="var(--ink)" stroke-width="1.5"/>`;
  for(let ld=40;ld<=o.d;ld+=2)s+=`<line x1="${x-13}" x2="${x+13}" y1="${yOf(ld)}" y2="${yOf(ld)}" stroke="var(--ink)" stroke-width="1.5"/>`;
  s+=`<ellipse cx="${x}" cy="${y}" rx="8.2" ry="5.6" fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(-22 ${x} ${y})"/>`;
  if(o.lab)s+=`<text x="${x}" y="${H-10}" class="kslab">${o.lab}</text>`;s+='</g>'});
 return s+'</svg>'}

// ---------- sound ----------
const majPc=k=>m12(7*k);
const snd=spec=>{try{unlockAudio(true);play(spec)}catch(e){}};
function scaleSpec(k,mi){const MAJ=[0,2,4,5,7,9,11,12],MIN=[0,2,3,5,7,8,10,12];
 const pc=mi?m12(majPc(k)+9):majPc(k),base=(mi?57:55)+m12(pc-(mi?9:7));return 'm:'+(mi?MIN:MAJ).map(i=>base+i).join(',')}
function chordSpec(k,mi){const pc=mi?m12(majPc(k)+9):majPc(k),b=48+m12(pc-4)+4;return 'c:'+(mi?[0,3,7,12]:[0,4,7,12]).map(i=>b+i).join(',')}

// ---------- the rule for each signature ----------
function rule(k,mi){const rel=mi?`, and its relative minor, three half steps lower, is <b>${minName(k)} minor</b>`:'';
 if(k===0)return `No sharps or flats is <b>C major</b>${mi?', or its relative minor <b>A minor</b>':''}.`;
 if(k>0){const last=SHO[k-1]+'♯';return `The last sharp is <b>${last}</b>. One half step above it is ${majName(k)}, so the key is <b>${majName(k)} major</b>${rel}.`}
 if(k===-1)return `One flat is <b>F major</b>. That one you just remember${mi?'. Its relative minor is <b>D minor</b>':''}.`;
 const sec=FLO[-k-2]+'♭';return `The second-to-last flat is <b>${sec}</b>, and that is the key: <b>${sec} major</b>${rel}.`}
const ENH={5:-7,6:-6,7:-5,'-5':7,'-6':6,'-7':5};

// ---------- state ----------
const SK='fk-keysig';
let S={};try{S=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
const LV=[2,4,7],LVN=['Up to 2','Up to 4','All 15 keys'],MODES=['Name the key','Count the sharps or flats'],KIND=['Major','Minor','Both'];
const qs=new URLSearchParams(location.search);
const okK=v=>Number.isInteger(v)&&v>=-7&&v<=7,okI=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const qk=parseInt(qs.get('k'),10),ql=parseInt(qs.get('lvl'),10);
const st={view:qs.get('quiz')==='1'?1:0,k:okK(qk)?qk:okK(S.k)?S.k:-3,mi:false,
 lv:okI(ql,3)?ql:okI(S.lv,3)?S.lv:0,mode:qs.get('mode')==='count'?1:okI(S.mode,2)?S.mode:0,kind:okI(S.kind,3)?S.kind:0,best:S.best&&typeof S.best==='object'?S.best:{}};
const save=()=>{try{localStorage.setItem(SK,JSON.stringify({k:st.k,lv:st.lv,mode:st.mode,kind:st.kind,best:st.best}))}catch(e){}};
const Q={k:0,mi:false,done:false,first:true,streak:0,last:null};

// ---------- explore ----------
function keyGrid(){const box=$('ksKeys');box.innerHTML='';
 for(let k=-7;k<=7;k++){const b=document.createElement('button');b.type='button';b.className='kskey';
  b.innerHTML=`<b>${st.mi?minName(k)+'m':majName(k)}</b><i>${k?Math.abs(k)+(k>0?'♯':'♭'):'none'}</i>`;
  b.setAttribute('aria-label',keyName(k,st.mi)+', '+count(k));b.setAttribute('aria-pressed',String(st.k===k));
  b.onclick=()=>{st.k=k;save();explore()};box.appendChild(b)}}
function explore(){keyGrid();const k=st.k,l=majL(k),ka=keyAcc(k);
 $('ksMi').setAttribute('aria-pressed',String(st.mi));
 const start=28+(st.mi?minL(k):l);
 const notes=[];for(let i=0;i<8;i++){const d=start+i,lt=m7(d);notes.push({d,lab:LET[lt]+ACC(ka[lt]),hi:i===0||i===7})}
 const list=accList(k);
 $('ksTitle').textContent=keyName(k,st.mi);
 $('ksAlso').innerHTML=`Same signature: <b>${keyName(k,!st.mi)}</b>`+(ENH[k]!==undefined?`. It sounds the same as ${keyName(ENH[k],st.mi)} (${count(ENH[k])}), just spelled differently.`:'.');
 $('ksStaff').innerHTML=staff(k,notes,keyName(k,st.mi)+' scale with its key signature, '+count(k)+(list.length?': '+list.join(' '):''));
 $('ksCount').innerHTML=`<b>${count(k).replace(/^./,c=>c.toUpperCase())}</b>`+(list.length?`: ${list.join(', ')}. Each of those notes is played ${k>0?'sharp':'flat'} all through the piece, in every octave, unless a natural sign cancels it.`:'. Every note in the scale is a natural note.');
 $('ksRule').innerHTML=rule(k,st.mi);
 const ord=k>=0?SHO:FLO,words=k>=0?['Father','Charles','Goes','Down','And','Ends','Battle']:['Battle','Ends','And','Down','Goes','Charles’','Father'];
 $('ksOrder').innerHTML=`${k>=0?'Sharps':'Flats'} always come in the same order: `+ord.split('').map((c,i)=>`<span class="${i<Math.abs(k)?'on':''}">${c}${k>=0?'♯':'♭'}</span>`).join(' ')+`. A way to remember it: <i>${words.join(' ')}</i>.`;
 $('ksPlayMaj').dataset.play=scaleSpec(k,false);$('ksPlayMaj').textContent='▶ '+majName(k)+' major scale';
 $('ksPlayMin').dataset.play=scaleSpec(k,true);$('ksPlayMin').textContent='▶ '+minName(k)+' minor scale';
 $('ksCircle').href='circle-of-fifths.html?key='+encodeURIComponent(asc(st.mi?minName(k)+'m':majName(k)));
 $('ksScale').href='scale-finder.html?notes='+[0,2,4,5,7,9,11].map(i=>m12(majPc(k)+i)).join('-')+'&home='+(st.mi?m12(majPc(k)+9):majPc(k));
 try{const u=new URL(location.href);u.searchParams.delete('quiz');u.searchParams.delete('lvl');u.searchParams.delete('mode');u.searchParams.set('k',k);history.replaceState(null,'',u)}catch(e){}}

// ---------- quiz ----------
const pool=()=>{const n=LV[st.lv],a=[];for(let k=-n;k<=n;k++)a.push(k);return a};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bestKey=()=>st.lv+':'+st.mode+':'+st.kind;
function score(){$('ksScore').textContent='Streak '+Q.streak+' · best '+(st.best[bestKey()]||0)}
function newQ(){const p=pool();let k;for(let i=0;i<30;i++){k=p[Math.floor(Math.random()*p.length)];if(k!==Q.last)break}
 Q.k=k;Q.last=k;Q.mi=st.kind===2?Math.random()<.5:st.kind===1;Q.done=false;Q.first=true;drawQ()}
function drawQ(){const k=Q.k,mi=Q.mi;$('ksRes').innerHTML='';$('ksNext').hidden=true;
 const opts=$('ksOpts');opts.innerHTML='';opts.className=st.mode?'ksopts count':'ksopts';
 if(st.mode===0){$('ksAsk').textContent=`Which ${mi?'minor':'major'} key has this key signature?`;
  $('ksQStaff').innerHTML=staff(k,[],'A key signature. Which key is it?',{min:200});$('ksQStaff').hidden=false;
  const near=[-k,k+1,k-1,k+2,k-2,k+3,k-3,k+5,k-5].filter((x,i,a)=>x!==k&&okK(x)&&Math.abs(x)<=LV[st.lv]&&a.indexOf(x)===i);
  shuffle([k].concat(near.slice(0,3))).forEach(x=>opts.appendChild(optBtn(keyName(x,mi),x)))}
 else{$('ksAsk').innerHTML=`How many sharps or flats does <b>${keyName(k,mi)}</b> have?`;$('ksQStaff').hidden=true;
  pool().forEach(x=>opts.appendChild(optBtn(x?Math.abs(x)+(x>0?'♯':'♭'):'None',x,count(x))))}
 score()}
function optBtn(t,x,aria){const b=document.createElement('button');b.type='button';b.textContent=t;if(aria)b.setAttribute('aria-label',aria);b.onclick=()=>answer(x,b);return b}
function answer(x,b){if(Q.done)return;const k=Q.k,mi=Q.mi;
 if(x===k){Q.done=true;b.classList.add('right');
  if(Q.first){Q.streak++;const bk=bestKey();if(Q.streak>(st.best[bk]||0)){st.best[bk]=Q.streak;save()}}
  $('ksRes').innerHTML=`<b>Yes, ${keyName(k,mi)}.</b> ${rule(k,mi)}`;
  if(st.mode===1){$('ksQStaff').innerHTML=staff(k,[],keyName(k,mi)+' key signature, '+count(k),{min:200});$('ksQStaff').hidden=false}
  $('ksNext').hidden=false;$('ksNext').focus({preventScroll:true});snd(chordSpec(k,mi));score();return}
 Q.first=false;Q.streak=0;b.classList.add('wrong');b.disabled=true;
 $('ksRes').innerHTML=st.mode===0?`Not that one: ${keyName(x,mi)} has ${count(x)}. Count this one again and try once more.`:`Not quite: that would be ${keyName(x,mi)}. Try again.`+(mi?' For a minor key, find its relative major first: three half steps up.':'');
 score()}

// ---------- views ----------
function view(){root.dataset.view=st.view;$('ksExplore').hidden=st.view!==0;$('ksQuiz').hidden=st.view!==1;
 btns('ksView',['Explore','Quiz'],st.view,i=>{st.view=i;view()});
 if(st.view===0)explore();else{btns('ksLv',LVN,st.lv,i=>{st.lv=i;save();Q.streak=0;view()});btns('ksMode',MODES,st.mode,i=>{st.mode=i;save();Q.streak=0;view()});
  btns('ksKind',KIND,st.kind,i=>{st.kind=i;save();Q.streak=0;view()});newQ();
  try{const u=new URL(location.href);u.searchParams.delete('k');u.searchParams.set('quiz','1');u.searchParams.set('lvl',st.lv);if(st.mode)u.searchParams.set('mode','count');else u.searchParams.delete('mode');history.replaceState(null,'',u)}catch(e){}}}
$('ksMi').onclick=()=>{st.mi=!st.mi;explore()};
$('ksNext').onclick=newQ;
view();
})();
