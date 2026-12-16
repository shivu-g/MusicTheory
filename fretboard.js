// Fret & Key fretboard note trainer: learn every note on the neck, one string or fret range at a time.
// Two games: "Find it" (tap where a named note is) and "Name it" (name the marked note).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('fbt');if(!root)return;
const OPEN=[64,59,55,50,45,40]; // high E on top, as in tab
const SNAME=['high E','B','G','D','A','low E'];
const SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const NAT=[0,2,4,5,7,9,11];
const RANGES=[[0,5,'Frets 0 to 5'],[5,9,'Frets 5 to 9'],[0,12,'Frets 0 to 12']];
const KEY='fk-fbt';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={mode:S.mode==='name'?'name':'find',str:Array.isArray(S.str)&&S.str.some(Boolean)&&S.str.length===6?S.str:[0,0,0,0,1,1].map(Boolean),
 rng:[0,1,2].includes(S.rng)?S.rng:0,nat:S.nat!==false,best:S.best||0};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const R={right:0,tries:0,streak:0,q:null,t0:0,times:[],lock:false,marks:[]};
const lab=pc=>NAT.includes(pc)?SH[pc]:SH[pc]+'/'+FL[pc];

function cells(){const [a,b]=RANGES[st.rng],out=[];st.str.forEach((on,s)=>{if(!on)return;for(let f=Math.max(1,a);f<=b;f++){const pc=(OPEN[s]+f)%12;if(!st.nat||NAT.includes(pc))out.push({s,f,pc})}});return out}
function draw(){const [a,b]=RANGES[st.rng],n=b-a+1,open=a===0,fw=open?Math.max(44,600/n):Math.max(48,600/n),x0=open?62:40,sh=34,y0=22,W=x0+(open?n-1:n)*fw+14,Hh=y0+5*sh+30;
 const X=f=>open?(f===0?x0-22:x0+(f-.5)*fw):x0+(f-a+.5)*fw,Y=s=>y0+s*sh;
 let g=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Guitar neck, frets ${a} to ${b}">`;
 const first=open?x0:x0;g+=`<rect x="${first}" y="${y0-8}" width="${W-first-14}" height="${5*sh+16}" rx="4" fill="var(--t-peach)"/>`;
 for(let f=(open?1:a);f<=b+(open?0:1);f++){const x=open?x0+f*fw:x0+(f-a)*fw;g+=`<line x1="${x}" y1="${y0-8}" x2="${x}" y2="${y0+5*sh+8}" stroke="var(--muted)" stroke-width="${open&&f===0?0:1.4}" opacity=".55"/>`}
 if(open)g+=`<rect x="${x0-4}" y="${y0-8}" width="5" height="${5*sh+16}" fill="var(--ink)"/>`;
 [3,5,7,9].forEach(f=>{if(f>=a&&f<=b&&(f>0))g+=`<circle cx="${X(f)}" cy="${y0+2.5*sh}" r="5" fill="var(--muted)" opacity=".3"/>`});
 if(12>=a&&12<=b)[1.5,3.5].forEach(k=>g+=`<circle cx="${X(12)}" cy="${y0+k*sh}" r="5" fill="var(--muted)" opacity=".3"/>`);
 OPEN.forEach((m,s)=>g+=`<line x1="${open?x0-34:x0}" y1="${Y(s)}" x2="${W-14}" y2="${Y(s)}" stroke="var(--ink)" stroke-width="${1+s*.35}" opacity="${st.str[s]?.85:.25}"/><text x="10" y="${Y(s)+4}" class="fbsn${st.str[s]?'':' off'}">${['e','B','G','D','A','E'][s]}</text>`);
 for(let f=a;f<=b;f++)g+=`<text x="${X(f)}" y="${Hh-4}" text-anchor="middle" class="fbnum">${f}</text>`;
 // tap targets
 for(let s=0;s<6;s++)for(let f=a;f<=b;f++){const on=st.str[s];g+=`<rect class="fbcell${on?'':' off'}" data-s="${s}" data-f="${f}"${on?` role="button" aria-label="${SNAME[s]} string, fret ${f}"`:''} x="${X(f)-(f===0&&open?18:fw/2)}" y="${Y(s)-sh/2}" width="${f===0&&open?36:fw}" height="${sh}" fill="transparent"/>`}
 g+='<g id="fbMarks"></g></svg>';$('fbNeck').innerHTML=g;R.X=X;R.Y=Y;marks()}
function marks(){const el=document.getElementById('fbMarks');if(!el)return;el.innerHTML=R.marks.map(k=>`<g class="fbm ${k.c}"><circle cx="${R.X(k.f)}" cy="${R.Y(k.s)}" r="15"/><text x="${R.X(k.f)}" y="${R.Y(k.s)+4.5}" text-anchor="middle">${k.t||''}</text></g>`).join('')}

function pick(){const c=cells();if(!c.length)return null;let q;
 for(let k=0;k<20;k++){q=c[Math.floor(Math.random()*c.length)];if(!R.q||q.s!==R.q.s||q.pc!==R.q.pc)break}
 return q}
function next(){R.lock=false;R.marks=[];const q=pick();R.q=q;if(!q){$('fbAsk').textContent='Turn on at least one string.';marks();return}
 R.t0=performance.now();
 if(st.mode==='find'){R.name=NAT.includes(q.pc)?SH[q.pc]:(Math.random()<.5?SH[q.pc]:FL[q.pc]);
  $('fbAsk').innerHTML=`Find <b>${R.name}</b> on the ${SNAME[q.s]} string`;$('fbAns').hidden=true}
 else{R.marks=[{s:q.s,f:q.f,c:'ask',t:'?'}];$('fbAsk').innerHTML=`Name the note on the ${SNAME[q.s]} string, fret ${q.f}`;drawAns();$('fbAns').hidden=false}
 $('fbSay').textContent='';marks();$('fbMicRow').style.display=st.mode==='find'?'flex':'none';if(st.mode!=='find'&&mic)mic.stop();else if(mic&&mic.play)mic.play(target())}
function drawAns(){const pcs=st.nat?NAT:[0,1,2,3,4,5,6,7,8,9,10,11];
 $('fbAns').innerHTML=pcs.map(p=>`<button type="button" data-pc="${p}">${lab(p)}</button>`).join('')}
function score(ok){R.tries++;if(ok){R.right++;R.streak++;R.times.push(performance.now()-R.t0);if(R.times.length>20)R.times.shift();if(R.streak>st.best){st.best=R.streak;save()}}else R.streak=0;
 const avg=R.times.length?(R.times.reduce((a,b)=>a+b,0)/R.times.length/1000).toFixed(1)+' s':'–';
 $('fbScore').innerHTML=`<span><b>${R.right}</b> / ${R.tries} right</span><span>Streak <b>${R.streak}</b></span><span>Best <b>${st.best}</b></span><span>Average <b>${avg}</b></span>`}
let muteTill=0,mic=null;
function sound(s,f){if(typeof tone==='function')tone(OPEN[s]+f,0,1.1);muteTill=performance.now()+1300}
function answer(ok,s,f,saidPc){const q=R.q;R.lock=true;score(ok);
 if(st.mode==='find'){if(ok)R.marks=[{s,f,c:'ok',t:R.name}];
  else{const all=[];const [a,b]=RANGES[st.rng];for(let k=a;k<=b;k++)if((OPEN[q.s]+k)%12===q.pc)all.push({s:q.s,f:k,c:'show',t:R.name});R.marks=[{s,f,c:'no',t:lab((OPEN[s]+f)%12).split('/')[0]}].concat(all)}}
 else R.marks=[{s:q.s,f:q.f,c:ok?'ok':'no',t:lab(q.pc).split('/')[0]}];
 marks();
 const fact=st.mode==='find'?(ok?'Right: '+R.name+' at fret '+f+'.':'That was '+lab((OPEN[s]+f)%12)+'. '+R.name+' is shown on the neck.'):(ok?'Right: '+lab(q.pc)+'.':'It is '+lab(q.pc)+', not '+lab(saidPc)+'.');
 $('fbSay').textContent=fact;$('fbSay').className='fbsay '+(ok?'good':'bad');
 setTimeout(next,ok?700:1800)}

// ---------- Find it on a real guitar: the microphone hears the note (FKTuner.micSwitch in tuner.js) ----------
// The microphone cannot tell strings apart, so the heard pitch is marked at the closest matching fret on the string asked for.
function spotFor(m){const q=R.q,[a,b]=RANGES[st.rng];let best=null;
 for(let k=a;k<=b;k++)if((OPEN[q.s]+k)%12===m%12&&(best===null||Math.abs(OPEN[q.s]+k-m)<Math.abs(OPEN[q.s]+best-m)))best=k;return best}
function target(){const q=R.q;if(!q)return 0;const [a,b]=RANGES[st.rng];for(let k=a;k<=b;k++)if((OPEN[q.s]+k)%12===q.pc)return OPEN[q.s]+k;return OPEN[q.s]+q.f}
function heardNote(m){if(st.mode!=='find'||R.lock||!R.q)return;const nm=lab(m%12).split('/')[0];$('fbHeard').textContent='Heard '+nm;
 const f=spotFor(m);if(f===null){$('fbSay').textContent='That was '+nm+'. It is not on the '+SNAME[R.q.s]+' string in these frets, so try again.';$('fbSay').className='fbsay';return}
 answer(m%12===R.q.pc,R.q.s,f)}
if(window.FKTuner&&FKTuner.micSwitch)mic=FKTuner.micSwitch($('fbMic'),$('fbHeard'),{onNote:heardNote,muted:()=>performance.now()<muteTill,
 test:location.hash==='#fb-test',ready:'Listening. Play the note.',onStart:L=>{if(L.play&&R.q&&!R.lock)L.play(target())}});
else $('fbMicRow').style.display='none';
$('fbNeck').addEventListener('click',e=>{const c=e.target.closest('.fbcell');if(!c||c.classList.contains('off'))return;const s=+c.dataset.s,f=+c.dataset.f;sound(s,f);
 if(st.mode!=='find'||R.lock||!R.q)return;
 if(s!==R.q.s){$('fbSay').textContent='Use the '+SNAME[R.q.s]+' string.';$('fbSay').className='fbsay';return}
 answer((OPEN[s]+f)%12===R.q.pc,s,f)});
$('fbAns').addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(!b||R.lock||!R.q)return;const pc=+b.dataset.pc;answer(pc===R.q.pc,R.q.s,R.q.f,pc);sound(R.q.s,R.q.f)});

function ctls(){btns('fbMode',['Find it','Name it'],st.mode==='name'?1:0,i=>{st.mode=i?'name':'find';save();ctls();score_reset();next()});
 const el=$('fbStr');el.innerHTML=SNAME.map((n,s)=>`<button type="button" data-s="${s}" aria-pressed="${!!st.str[s]}">${n}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=+b.dataset.s;st.str[s]=!st.str[s];if(!st.str.some(Boolean))st.str[s]=true;save();ctls();draw();next()};
 btns('fbRng',RANGES.map(r=>r[2]),st.rng,i=>{st.rng=i;save();ctls();draw();next()});
 const n=$('fbNat');n.setAttribute('aria-pressed',String(st.nat));n.onclick=()=>{st.nat=!st.nat;save();ctls();next()};
 $('fbAll').onclick=()=>{st.str=[1,1,1,1,1,1].map(Boolean);save();ctls();draw();next()}}
ctls();draw();score_reset();next();
function score_reset(){R.right=0;R.tries=0;R.streak=0;$('fbScore').innerHTML=`<span><b>0</b> / 0 right</span><span>Streak <b>0</b></span><span>Best <b>${st.best}</b></span><span>Average <b>–</b></span>`}
})();
