/* Learning helpers shared by chapter pages: a tap-to-hear fretboard, quick quizzes and practice drills.
   Needs common.js (tone, play, $). Everything renders into an element by id, so a chapter only adds markup and one call. */
(function(){
const SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const DUAL=['C','C♯ / D♭','D','D♯ / E♭','E','F','F♯ / G♭','G','G♯ / A♭','A','A♯ / B♭','B'];
const STR=[['E',40,'low E (thickest)'],['A',45,'A'],['D',50,'D'],['G',55,'G'],['B',59,'B'],['e',64,'high e (thinnest)']];
const el=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pluck=m=>{try{tone(m,0,1.4)}catch(e){}};

/* A small fretboard you tap: every spot plays its note and says where you are. */
function tapBoard(id,frets){const box=el(id);if(!box)return;frets=frets||5;
 const x0=56,fw=Math.min(92,560/frets),sy=30,y0=20,W=x0+fw*frets+16,H=y0+sy*5+40;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Fretboard, tap any spot to hear it"><rect x="${x0}" y="${y0-12}" width="${fw*frets}" height="${sy*5+24}" rx="4" fill="var(--wood)"/>`;
 for(let f=0;f<=frets;f++)s+=`<line x1="${x0+f*fw}" y1="${y0-12}" x2="${x0+f*fw}" y2="${y0+sy*5+12}" stroke="${f?'var(--string)':'var(--ink)'}" stroke-width="${f?1.5:6}"/>`+(f?`<text x="${x0+(f-.5)*fw}" y="${H-6}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--muted)">${f}</text>`:'');
 [3,5].forEach(f=>{if(f<=frets)s+=`<circle cx="${x0+(f-.5)*fw}" cy="${y0+sy*2.5}" r="5" fill="var(--string)" opacity=".5"/>`});
 for(let i=0;i<6;i++){const st=STR[5-i],y=y0+i*sy;s+=`<line x1="${x0}" y1="${y}" x2="${x0+fw*frets}" y2="${y}" stroke="var(--string)" stroke-width="${1+ (i)*.45}"/>`+
  `<g class="tb" role="button" tabindex="0" data-s="${5-i}" data-f="0" aria-label="${st[2]} string, open"><circle cx="${x0-26}" cy="${y}" r="13" fill="var(--card)" stroke="var(--line)"/><text x="${x0-26}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${st[0]}</text></g>`;
  for(let f=1;f<=frets;f++)s+=`<g class="tb" role="button" tabindex="0" data-s="${5-i}" data-f="${f}" aria-label="${st[2]} string, fret ${f}"><rect x="${x0+(f-1)*fw+2}" y="${y-13}" width="${fw-4}" height="26" fill="transparent"/><circle class="tbd" cx="${x0+(f-.5)*fw}" cy="${y}" r="11" fill="transparent"/><text class="tbt" x="${x0+(f-.5)*fw}" y="${y+4.5}" text-anchor="middle" font-size="11" font-weight="700" fill="transparent"></text></g>`}
 box.innerHTML=s+'</svg><p class="tbsay" aria-live="polite">Tap a string or a fret.</p>';
 const hit=g=>{const si=+g.dataset.s,f=+g.dataset.f,st=STR[si],m=st[1]+f,n=DUAL[m%12];pluck(m);
  box.querySelectorAll('.tbd').forEach(c=>c.setAttribute('fill','transparent'));box.querySelectorAll('.tbt').forEach(t=>t.setAttribute('fill','transparent'));
  const d=g.querySelector('.tbd'),t=g.querySelector('.tbt');if(d){d.setAttribute('fill','var(--gold)');t.textContent=SHARP[m%12];t.setAttribute('fill','#1c1a14')}
  box.querySelector('.tbsay').innerHTML=`<b>${esc(st[2])} string, ${f?'fret '+f:'played open'}</b> = ${esc(n)}`};
 box.addEventListener('click',e=>{const g=e.target.closest('.tb');if(g)hit(g)});
 box.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('.tb');if(g){e.preventDefault();hit(g)}})}

/* Quick quiz: one question at a time, tap an answer, see why, then move on. */
function quiz(id,qs){const box=el(id);if(!box||!qs.length)return;let i=0,right=0,done=false;
 function show(){const q=qs[i];done=false;
  box.innerHTML=`<div class="qhead"><b>Check yourself</b><span>${i+1} of ${qs.length}</span></div><p class="qq">${q.q}</p>${q.play?`<button type="button" class="pbtn" data-play="${q.play}">▶ Listen</button>`:''}<div class="qopts">${q.o.map((o,k)=>`<button type="button" data-k="${k}">${o}</button>`).join('')}</div><p class="qwhy" aria-live="polite"></p><div class="qnext"></div>`}
 box.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&!done){const q=qs[i],k=+b.dataset.k,ok=k===q.a;done=true;if(ok)right++;
   box.querySelectorAll('[data-k]').forEach(x=>{const kk=+x.dataset.k;x.disabled=true;if(kk===q.a)x.classList.add('right');else if(kk===k)x.classList.add('wrong')});
   box.querySelector('.qwhy').innerHTML=(ok?'<b>Right.</b> ':'<b>Not quite.</b> ')+q.why;
   box.querySelector('.qnext').innerHTML=i<qs.length-1?'<button type="button" class="go" data-nx="1">Next question</button>':`<p><b>${right} of ${qs.length} right.</b> ${right===qs.length?'You have this lesson down.':'Read the part above again, then try once more.'}</p><button type="button" data-nx="0">Start again</button>`;return}
  const n=e.target.closest('[data-nx]');if(n){if(n.dataset.nx==='1')i++;else{i=0;right=0}show()}});
 show()}

/* Drills that never run out: a new question each time, with a running score. */
function drill(id,make,title){const box=el(id);if(!box)return;let score=0,tries=0,cur=null,locked=false;
 function next(){cur=make();locked=false;
  box.innerHTML=`<div class="qhead"><b>${esc(title)}</b><span class="dscore">${score} of ${tries}</span></div><p class="qq">${cur.q}</p>${cur.play?`<button type="button" class="pbtn go dplay">▶ Play it again</button>`:''}<div class="qopts">${cur.o.map((o,k)=>`<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="qwhy" aria-live="polite"></p>`;
  if(cur.play)cur.play()}
 box.addEventListener('click',e=>{if(e.target.closest('.dplay')){cur.play();return}
  const b=e.target.closest('[data-k]');if(!b||locked)return;locked=true;const k=+b.dataset.k,ok=k===cur.a;tries++;if(ok)score++;
  box.querySelectorAll('[data-k]').forEach(x=>{const kk=+x.dataset.k;x.disabled=true;if(kk===cur.a)x.classList.add('right');else if(kk===k)x.classList.add('wrong')});
  box.querySelector('.dscore').textContent=score+' of '+tries;
  box.querySelector('.qwhy').innerHTML=(ok?'<b>Right.</b> ':'<b>It was '+esc(cur.o[cur.a])+'.</b> ')+(cur.why||'')+' <button type="button" class="go dnext">Next</button>'});
 box.addEventListener('click',e=>{if(e.target.closest('.dnext'))next()});
 box.innerHTML=`<div class="qhead"><b>${esc(title)}</b></div><button type="button" class="go dstart">Start</button>`;
 box.querySelector('.dstart').onclick=next}
const pickN=(arr,n,keep)=>{const out=[keep];const pool=arr.filter(x=>x!==keep);while(out.length<n&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return out.sort(()=>Math.random()-.5)};

/* note at a fret on the low E or A string */
function noteDrill(id){drill(id,()=>{const si=Math.random()<.5?0:1,f=Math.floor(Math.random()*13),m=STR[si][1]+f,ans=DUAL[m%12];
 const o=pickN(DUAL,4,ans);return{q:`What note is <b>fret ${f}</b> on the <b>${si?'A':'low E'} string</b>?`,o,a:o.indexOf(ans),why:`${si?'A':'E'} plus ${f} half step${f===1?'':'s'} is ${ans}.${f===12?' Fret 12 is always the open note, one octave up.':''}`}},'Name the note')}
/* hear two notes, name the gap */
const EAR=[[3,'Minor 3rd','dark and sweet'],[4,'Major 3rd','bright and sweet'],[5,'Perfect 4th','open, leaning forward'],[7,'Perfect 5th','hollow and strong'],[12,'Octave','the same note, higher']];
function earDrill(id){drill(id,()=>{const pick=EAR[Math.floor(Math.random()*EAR.length)],lo=55+Math.floor(Math.random()*8),names=EAR.map(x=>x[1]);
 return{q:'Listen to two notes, one after the other. How far apart are they?',o:names,a:names.indexOf(pick[1]),why:`A ${pick[1].toLowerCase()} is ${pick[0]} half steps: ${pick[2]}.`,play:()=>{try{tone(lo,0,.9);tone(lo+pick[0],.75,1.2)}catch(e){}}}},'Hear the interval')}


/* major keys: spell a scale degree, name a chord in the key */
const KEYS={C:'C D E F G A B',G:'G A B C D E F♯',D:'D E F♯ G A B C♯',A:'A B C♯ D E F♯ G♯',E:'E F♯ G♯ A B C♯ D♯',F:'F G A B♭ C D E','B♭':'B♭ C D E♭ F G A','E♭':'E♭ F G A♭ B♭ C D','A♭':'A♭ B♭ C D♭ E♭ F G'};
const ORD=['1st','2nd','3rd','4th','5th','6th','7th'],ROM=['I','ii','iii','IV','V','vi','vii°'],QS=['','m','m','','','m','dim'];
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function keyDrill(id){drill(id,()=>{const k=rnd(Object.keys(KEYS)),sc=KEYS[k].split(' '),d=1+Math.floor(Math.random()*6),ans=sc[d];
 const o=pickN(sc,4,ans);return{q:`What is the <b>${ORD[d]} note</b> of <b>${k} major</b>?`,o,a:o.indexOf(ans),why:`${k} major is ${sc.join(' ')}. Steps: whole, whole, half, whole, whole, whole, half.`}},'Spell the key')}
function triadDrill(id){drill(id,()=>{const k=rnd(Object.keys(KEYS)),sc=KEYS[k].split(' '),d=1+Math.floor(Math.random()*6),ch=sc.map((n,i)=>n+QS[i]),ans=ch[d];
 const wrong=[sc[d]+(QS[d]?'':'m'),sc[(d+1)%7]+QS[(d+1)%7],sc[(d+6)%7]+QS[(d+6)%7]];
 const o=[ans,...wrong.filter(x=>x!==ans)].slice(0,4).sort(()=>Math.random()-.5);
 return{q:`In <b>${k} major</b>, which chord is <b>${ROM[d]}</b>?`,o,a:o.indexOf(ans),why:`The chords of ${k} major are ${ch.map((c,i)=>ROM[i]+' '+c).join(', ')}. Major on I, IV and V; minor on ii, iii and vi; diminished on vii°.`}},'Chords in a key')}

/* chord jobs (ch5) */
const JOB=['Home (tonic)','Away (subdominant)','Home (tonic)','Away (subdominant)','Tension (dominant)','Home (tonic)','Tension (dominant)'];
function funcDrill(id){drill(id,()=>{const k=rnd(Object.keys(KEYS)),sc=KEYS[k].split(' '),d=Math.floor(Math.random()*7),c=sc[d]+QS[d],o=['Home (tonic)','Away (subdominant)','Tension (dominant)'];
 return{q:`In <b>${k} major</b>, what job does <b>${c}</b> do?`,o,a:o.indexOf(JOB[d]),why:`${c} is the ${ROM[d]} chord. I, iii and vi feel like home; ii and IV move away; V and vii° create tension.`}},'Chord jobs')}
/* missing pentatonic note (ch6) */
const PENT={A:'A C D E G',E:'E G A B D',D:'D F G A C',G:'G B♭ C D F',C:'C E♭ F G B♭',B:'B D E F♯ A'};
const PF=['root','minor 3rd','4th','5th','minor 7th'];
function pentaDrill(id){drill(id,()=>{const k=rnd(Object.keys(PENT)),sc=PENT[k].split(' '),d=1+Math.floor(Math.random()*4),ans=sc[d],all='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
 const o=pickN(all.filter(x=>!sc.includes(x)||x===ans),4,ans);
 return{q:`Fill the gap in <b>${k} minor pentatonic</b>: ${sc.map((n,i)=>i===d?'<b>_</b>':n).join(' ')}`,o,a:o.indexOf(ans),why:`Minor pentatonic is root, minor 3rd, 4th, 5th and minor 7th. The gap is the ${PF[d]}, ${ans}.`}},'Pentatonic gaps')}
/* seventh chord spelling (ch8) */
const SEV={C:['C E G B','C E G B♭','C E♭ G B♭','C E♭ G♭ B♭'],G:['G B D F♯','G B D F','G B♭ D F','G B♭ D♭ F'],D:['D F♯ A C♯','D F♯ A C','D F A C','D F A♭ C'],A:['A C♯ E G♯','A C♯ E G','A C E G','A C E♭ G'],E:['E G♯ B D♯','E G♯ B D','E G B D','E G B♭ D']};
const SQ=['maj7','7','m7','m7♭5'],SF=['1 3 5 7','1 3 5 ♭7','1 ♭3 5 ♭7','1 ♭3 ♭5 ♭7'];
function seventhDrill(id){drill(id,()=>{const r=rnd(Object.keys(SEV)),q=Math.floor(Math.random()*4),o=SEV[r].slice().sort(()=>Math.random()-.5),ans=SEV[r][q];
 return{q:`Which notes make <b>${r}${SQ[q]}</b>?`,o,a:o.indexOf(ans),why:`${SQ[q]} is ${SF[q]}, so ${r}${SQ[q]} is ${ans}.`,play:()=>{try{const base={C:48,G:43,D:50,A:45,E:52}[r],iv=[[0,4,7,11],[0,4,7,10],[0,3,7,10],[0,3,6,10]][q];iv.forEach((x,i)=>tone(base+x,i*.28,1.6))}catch(e){}}}},'Spell the seventh chord')}
/* parent key of a mode (ch10) */
const MODES=['Ionian','Dorian','Phrygian','Lydian','Mixolydian','Aeolian','Locrian'];
function modeDrill(id){drill(id,()=>{const ks=Object.keys(KEYS),k=rnd(ks),sc=KEYS[k].split(' '),d=1+Math.floor(Math.random()*6),o=pickN(ks,4,k);
 return{q:`<b>${sc[d]} ${MODES[d]}</b> uses the notes of which major scale?`,o:o.map(x=>x+' major'),a:o.indexOf(k),why:`${MODES[d]} starts on the ${ORD[d]} note of its parent major scale, and ${sc[d]} is the ${ORD[d]} note of ${k} major (${sc.join(' ')}).`}},'Find the parent key')}

/* barre chord names (ch4) */
function barreDrill(id){drill(id,()=>{const a=Math.random()<.5,f=1+Math.floor(Math.random()*10),m=Math.random()<.5,root=DUAL[((a?9:4)+f)%12].split(' / ')[0],ans=root+(m?'m':'');
 const o=pickN(DUAL.map(x=>x.split(' / ')[0]+(m?'m':'')),4,ans);
 return{q:`You play an <b>${a?'A':'E'}-shape ${m?'minor':'major'}</b> barre chord with the barre at <b>fret ${f}</b>. Which chord is it?`,o,a:o.indexOf(ans),why:`The root sits on the ${a?'A':'low E'} string under the barre. ${a?'A':'E'} plus ${f} half step${f===1?'':'s'} is ${root}, so the chord is ${ans}.`}},'Name the barre chord')}
/* chord quality by ear (ch7) */
const TQ=[['Major',[0,4,7],'bright and settled'],['Minor',[0,3,7],'darker, still settled'],['Diminished',[0,3,6],'tight and tense'],['Augmented',[0,4,8],'floating, unresolved']];
function chordEarDrill(id){drill(id,()=>{const pick=rnd(TQ),lo=48+Math.floor(Math.random()*7),o=TQ.map(x=>x[0]);
 return{q:'Listen to the chord, first one note at a time, then together. What kind of chord is it?',o,a:o.indexOf(pick[0]),why:`${pick[0]} triads sound ${pick[2]}.`,play:()=>{try{pick[1].forEach((x,i)=>tone(lo+x,i*.32,.9));pick[1].forEach(x=>tone(lo+x,1.1,1.6))}catch(e){}}}},'Hear the chord type')}
/* tritone substitution (ch9) */
const DOM=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
function tritoneDrill(id){drill(id,()=>{const i=Math.floor(Math.random()*12),ans=DOM[(i+6)%12]+'7';
 const o=[ans,DOM[(i+7)%12]+'7',DOM[(i+1)%12]+'7',DOM[(i+5)%12]+'7'].sort(()=>Math.random()-.5);
 return{q:`What is the <b>tritone substitute</b> for <b>${DOM[i]}7</b>?`,o,a:o.indexOf(ans),why:`Move the root a tritone (six half steps): ${DOM[i]} to ${DOM[(i+6)%12]}. Both chords share the same 3rd and 7th, swapped.`}},'Tritone swaps')}
/* altered dominant (ch11) */
function alteredDrill(id){drill(id,()=>{const i=Math.floor(Math.random()*12),ans=DOM[(i+1)%12]+' melodic minor';
 const o=[ans,DOM[i]+' melodic minor',DOM[(i+5)%12]+' melodic minor',DOM[(i+7)%12]+' melodic minor'].sort(()=>Math.random()-.5);
 return{q:`Over <b>${DOM[i]}7alt</b>, the altered scale uses the notes of which scale?`,o,a:o.indexOf(ans),why:`The altered scale is the 7th mode of melodic minor, so take the melodic minor a half step above the root: ${DOM[(i+1)%12]}.`}},'Altered scale source')}
/* chord tones to target (ch12) */
const TN=['root','3rd','5th','7th'];
function chordToneDrill(id){drill(id,()=>{const r=rnd(Object.keys(SEV)),q=[0,1,2][Math.floor(Math.random()*3)],notes=SEV[r][q].split(' '),t=1+Math.floor(Math.random()*3),ans=notes[t];
 const o=notes.slice().sort(()=>Math.random()-.5);
 return{q:`Which note is the <b>${TN[t]}</b> of <b>${r}${SQ[q]}</b>?`,o,a:o.indexOf(ans),why:`${r}${SQ[q]} is ${notes.join(' ')} (root, 3rd, 5th, 7th). The 3rd and 7th are the strongest notes to land on.`}},'Find the chord tone')}

/* ii - V - I in a key (ch13) */
const IIK=[0,5,10,3,8,7,2,9];
function twoFive(i){return `${DOM[(i+2)%12]}m7 · ${DOM[(i+7)%12]}7 · ${DOM[i]}maj7`}
function iiVIDrill(id){drill(id,()=>{const i=rnd(IIK),ans=twoFive(i);
 const o=[ans,twoFive((i+7)%12),twoFive((i+5)%12),`${DOM[(i+2)%12]}7 · ${DOM[(i+7)%12]}m7 · ${DOM[i]}maj7`].sort(()=>Math.random()-.5);
 return{q:`Which chords make a ii – V – I in <b>${DOM[i]} major</b>?`,o,a:o.indexOf(ans),why:`Count up from ${DOM[i]}: the 2nd note is ${DOM[(i+2)%12]} (minor 7), the 5th is ${DOM[(i+7)%12]} (dominant 7), then home on ${DOM[i]}maj7.`}},'Name the ii – V – I')}

// rhythm reading: 8 eighth-note slots, hear one, pick the grid
const RH=[[1,0,1,0,1,0,1,0],[1,1,1,1,1,1,1,1],[1,0,0,0,1,0,0,0],[1,0,1,1,1,0,1,1],[1,1,1,0,1,1,1,0],[1,0,0,1,0,0,1,0],[0,1,0,1,0,1,0,1],[1,0,1,0,0,1,1,0],[1,1,0,1,1,0,1,0],[1,0,0,1,1,0,1,0]];
const CNT=['1','&','2','&','3','&','4','&'];
function grid(p){return '<span class="rg">'+p.map((x,i)=>`<i class="${x?'on':''}${i%2?'':' bt'}"><em>${CNT[i]}</em></i>`).join('')+'</span>'}
function playRh(p,bpm){const e=60/bpm/2;try{for(let i=0;i<8;i++)synthTone(i%2?79:84,i*e,.05);p.forEach((x,i)=>{if(x)tone(52,i*e,.32)})}catch(err){}}
function rhythmDrill(id){const box=el(id);if(!box)return;let score=0,tries=0,cur,opts,ans;
 function make(){const idx=[...RH.keys()].sort(()=>Math.random()-.5).slice(0,3);opts=idx.map(i=>RH[i]);ans=Math.floor(Math.random()*3);cur=opts[ans]}
 function show(){make();box.innerHTML=`<div class="qhead"><b>Read the rhythm</b><span class="dscore">${score} of ${tries}</span></div><p class="qq">The high clicks count 1 & 2 & 3 & 4 &. Which grid matches the low notes?</p><button type="button" class="pbtn go dplay">▶ Play it</button><div class="qopts">${opts.map((o,k)=>`<button type="button" data-k="${k}" aria-label="Pattern ${k+1}">${grid(o)}</button>`).join('')}</div><p class="qwhy" aria-live="polite"></p>`;setTimeout(()=>playRh(cur,84),80)}
 box.addEventListener('click',e=>{if(e.target.closest('.dplay')){playRh(cur,84);return}if(e.target.closest('.dstart,.dnext')){show();return}
  const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const k=+b.dataset.k,ok=k===ans;tries++;if(ok)score++;
  box.querySelectorAll('[data-k]').forEach(x=>{const kk=+x.dataset.k;x.disabled=true;if(kk===ans)x.classList.add('right');else if(kk===k)x.classList.add('wrong')});
  box.querySelector('.dscore').textContent=score+' of '+tries;
  box.querySelector('.qwhy').innerHTML=(ok?'<b>Right.</b> ':'<b>The green one is right.</b> ')+'Count it out loud while it plays: '+cur.map((x,i)=>x?'<b>'+CNT[i]+'</b>':CNT[i]).join(' ')+'. <button type="button" class="go dnext">Next</button>'});
 box.innerHTML='<div class="qhead"><b>Read the rhythm</b></div><p class="qq">Hear a one-bar rhythm and pick the grid that shows it. Turn your sound on.</p><button type="button" class="go dstart">Start</button>'}
function auto(){const Q=window.GTQ;if(!Q)return;Object.entries(Q).forEach(([sec,qs])=>{const s=document.getElementById(sec);if(!s||!qs||!qs.length)return;const d=document.createElement('div');d.className='quiz';d.id='q-'+sec;s.appendChild(d);quiz(d.id,qs)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
window.GTLearn={tapBoard,quiz,drill,noteDrill,earDrill,rhythmDrill,keyDrill,triadDrill,funcDrill,pentaDrill,seventhDrill,modeDrill,barreDrill,chordEarDrill,tritoneDrill,alteredDrill,chordToneDrill,iiVIDrill,auto};
})();
