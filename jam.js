// Fret & Key progression player: pick a key and a chord progression, and it strums the chords in time with the
// metronome at the top of the page, showing the guitar shape of the chord now and the one coming next.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('jam');if(!root||!window.GTHome)return;
const H=window.GTHome;

// numerals: [label, semitones above the key note, scale-step offset for spelling, chord type id]
const NUM={
 'I':[0,0,'maj'],'ii':[2,1,'m'],'iii':[4,2,'m'],'IV':[5,3,'maj'],'V':[7,4,'maj'],'vi':[9,5,'m'],'vii°':[11,6,'dim'],
 'I7':[0,0,'7'],'IV7':[5,3,'7'],'V7':[7,4,'7'],'Imaj7':[0,0,'maj7'],'IVmaj7':[5,3,'maj7'],'ii7':[2,1,'m7'],'iii7':[4,2,'m7'],'vi7':[9,5,'m7'],
 '♭VII':[10,6,'maj'],'♭VI':[8,5,'maj'],'♭III':[3,2,'maj'],'iv':[5,3,'m'],'II':[2,1,'maj'],'III':[4,2,'maj'],
 'i':[0,0,'m'],'ii°':[2,1,'dim'],'IIIm':[3,2,'maj'],'v':[7,4,'m'],'VI':[8,5,'maj'],'VII':[10,6,'maj'],
 'i7':[0,0,'m7'],'iv7':[5,3,'m7'],'v7':[7,4,'m7'],'iiø7':[2,1,'m7b5'],'VImaj7':[8,5,'maj7']
};
// in a minor key the third, sixth and seventh chords are written without the flat sign
const LABEL={'IIIm':'III'};
const PRESETS={
 maj:[
  ['Pop','I V vi IV','The four chords behind a huge number of pop songs.'],
  ['Fifties','I vi IV V','Doo-wop and early rock and roll.'],
  ['Rock and folk','I IV V IV','Three chords, the backbone of rock, folk and country.'],
  ['Sad pop','vi IV I V','The pop progression started on the minor chord.'],
  ['Jazz two-five-one','ii7 V7 Imaj7 Imaj7','The most common move in jazz, with 7th chords.'],
  ['Twelve-bar blues','I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7','The blues form: four bars on I, two on IV, two on I, then V, IV, I and V to start again.'],
  ['Canon','I V vi iii IV I IV V','The bass line from Pachelbel, under many ballads.'],
  ['Rock with ♭VII','I ♭VII IV I','A chord borrowed from the minor key gives a classic rock sound.'],
  ['Ballad','I iii IV iv','The minor iv near the end adds a bittersweet turn.']
 ],
 min:[
  ['Epic minor','i VI IIIm VII','Big, cinematic and very common in pop and rock.'],
  ['Andalusian','i VII VI V','Steps down to a major V. Flamenco and surf rock.'],
  ['Minor rock','i VII VI VII','Rocks between the top chords of the minor key.'],
  ['Minor three-chord','i iv v i','The minor version of I IV V.'],
  ['Minor with major V','i iv V i','The major V pulls home strongly to i.'],
  ['Minor two-five-one','iiø7 V7 i7 i7','The jazz move in a minor key.'],
  ['Minor blues','i7 i7 i7 i7 iv7 iv7 i7 i7 VI V7 i7 V7','Twelve-bar blues in a minor key.']
 ]
};
const PICK={maj:['I','ii','iii','IV','V','vi','vii°','I7','IV7','V7','ii7','Imaj7','♭VII','♭VI','♭III','iv','II','III'],
            min:['i','ii°','IIIm','iv','v','VI','VII','V','V7','i7','iv7','iiø7','VImaj7','♭VI']};

const KEY='fk-jam';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={k:Number.isInteger(S.k)&&S.k>=0&&S.k<12?S.k:7,q:S.q==='min'?'min':'maj',p:Number.isInteger(S.p)?S.p:0,
 own:Array.isArray(S.own)?S.own.filter(n=>NUM[n]).slice(0,16):[],per:[0.5,1,2].includes(S.per)?S.per:1,
 sty:['bar','beat','pat','arp'].includes(S.sty)?S.sty:'beat',cnt:S.cnt!==false,tv:S.tv===1?1:0};
if(st.p>=PRESETS[st.q].length&&st.p!==-1)st.p=0;
// links from other tools: jam.html?key=7&q=maj&prog=I-V-vi-IV opens that progression (a matching preset if there is one)
(function(){const q=new URLSearchParams(location.search),k=+q.get('key'),qq=q.get('q'),pr=q.get('prog');
 if(Number.isInteger(k)&&k>=0&&k<12&&q.get('key')!==null)st.k=k;if(qq==='maj'||qq==='min')st.q=qq;
 if(pr){const ns=pr.split('-').slice(0,16);if(ns.length&&ns.every(n=>NUM[n])){const i=PRESETS[st.q].findIndex(p=>p[1]===ns.join(' '));
  if(i>=0)st.p=i;else{st.p=-1;st.own=ns}}}
 if(q.get('key')!==null||pr)try{history.replaceState(null,'',location.pathname)}catch(e){}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

const keyName=()=>(st.q==='min'?RMIN:RMAJ)[st.k];
const seq=()=>st.p===-1?st.own:PRESETS[st.q][st.p][1].split(' ');
function chordOf(n){const [semi,step,t]=NUM[n],kn=keyName();let name=spell(kn,step,semi);
 if(/♯♯|♭♭|𝄪|𝄫/.test(name))name=RMAJ[(st.k+semi)%12];
 const ct=H.CTX[t],pc=(st.k+semi)%12,v=H.standard(pc,ct.iv,0);
 return {n,lab:LABEL[n]||n,name:name+ct.suf,pc,ct,v}}

// ---------- controls ----------
function drawKey(){btns('jKey',(st.q==='min'?RMIN:RMAJ).slice(),st.k,i=>{st.k=i;save();drawAll()});
 btns('jQual',['Major','Minor'],st.q==='min'?1:0,i=>{const q=i?'min':'maj';if(q===st.q)return;st.q=q;st.p=0;st.own=[];save();drawAll()})}
function drawPresets(){const el=$('jPre');const list=PRESETS[st.q];
 el.innerHTML=list.map((p,i)=>`<button type="button" class="jpre" data-i="${i}" aria-pressed="${st.p===i}"><b>${p[0]}</b><span>${p[1].split(' ').map(n=>LABEL[n]||n).join(' – ')}</span></button>`).join('')+
  `<button type="button" class="jpre" data-i="-1" aria-pressed="${st.p===-1}"><b>Make your own</b><span>Tap numerals to build one</span></button>`;
 el.onclick=e=>{const b=e.target.closest('.jpre');if(!b)return;st.p=+b.dataset.i;if(st.p===-1&&!st.own.length)st.own=PRESETS[st.q][0][1].split(' ').slice(0,4);save();drawAll()}}
// chords that usually sound natural after each one (by its numeral, ignoring 7ths)
const NEXT={maj:{I:['IV','V','vi','ii'],ii:['V','vii°','IV'],iii:['vi','IV'],IV:['V','I','ii'],V:['I','vi'],vi:['ii','IV','V'],'vii°':['I','iii'],'♭VII':['I','IV'],'♭VI':['♭VII','V'],'♭III':['♭VI','IV'],iv:['I'],II:['V'],III:['vi'],I7:['IV']},
 min:{i:['iv','VI','VII','v'],'ii°':['V','v'],IIIm:['VI','iv'],iv:['V','i','VII'],v:['i','VI'],VI:['VII','iv','ii°'],VII:['i','IIIm'],V:['i'],'♭VI':['VII','V']}};
const baseN=n=>n==='I7'?'I7':n==='iiø7'?'ii°':n.replace(/(maj7|7)$/,'');
function suggest(){const el=$('jSugg');if(!el)return;const last=st.own[st.own.length-1],nx=last?(NEXT[st.q][baseN(last)]||[]):[];
 $('jPick').querySelectorAll('[data-n]').forEach(b=>b.classList.toggle('nx',nx.includes(baseN(b.dataset.n))));
 el.textContent=last&&nx.length?`After ${LABEL[last]||last}, the chords marked with a dot usually sound natural next: ${nx.map(n=>LABEL[n]||n).join(', ')}. Any chord is allowed, so trust your ear.`:'Tap any chord to start.'}
function drawOwn(){const box=$('jOwn');box.hidden=st.p!==-1;if(box.hidden)return;
 $('jPick').innerHTML=PICK[st.q].map(n=>{const c=chordOf(n);return `<button type="button" data-n="${n}"><b>${c.lab}</b><span>${c.name}</span></button>`}).join('');
 $('jPick').onclick=e=>{const b=e.target.closest('[data-n]');if(!b||st.own.length>=16)return;st.own.push(b.dataset.n);save();drawSeq();drawShapes();suggest()};
 $('jUndo').onclick=()=>{st.own.pop();save();drawSeq();drawShapes();suggest()};
 $('jClear').onclick=()=>{st.own=[];save();drawSeq();drawShapes();suggest()};suggest()}
function drawOpts(){
 btns('jPer',['Half a bar','1 bar','2 bars'],[0.5,1,2].indexOf(st.per),i=>{st.per=[0.5,1,2][i];save();drawOpts()});
 btns('jSty',['One strum','Every beat','Down and up','Picked'],['bar','beat','pat','arp'].indexOf(st.sty),i=>{st.sty=['bar','beat','pat','arp'][i];save();drawOpts()});
 const c=$('jCount');c.setAttribute('aria-pressed',String(st.cnt));c.onclick=()=>{st.cnt=!st.cnt;c.setAttribute('aria-pressed',String(st.cnt));save()}}
function drawSeq(){const s=seq(),el=$('jSeq');
 el.innerHTML=s.length?s.map((n,i)=>{const c=chordOf(n);return `<li data-i="${i}"${J.on&&J.idx===i?' class="now"':''}><b>${c.lab}</b><span>${c.name}</span></li>`}).join(''):'<li class="empty">Tap the numerals above to add chords.</li>';
 const p=st.p>=0?PRESETS[st.q][st.p]:null;$('jAbout').textContent=p?p[2]:'Your own progression. It loops from the last chord back to the first.';
 $('jTitle').textContent='Key of '+keyName()+(st.q==='min'?' minor':' major');
 $('jGo').disabled=!s.length;drawSolo()}
// which scale to improvise with over the progression, with a link that opens it in the scale finder
function sfLink(iv,home,txt){const ns=[...new Set(iv.map(x=>(home+x)%12))].sort((a,b)=>a-b);return '<a href="scale-finder.html?notes='+ns.join('-')+'&amp;home='+home+'&amp;pos=1">'+txt+'</a>'}
function soloScale(){const k=st.k,MP=[0,2,4,7,9],mP=[0,3,5,7,10],name=st.q==='maj'&&st.p>=0?PRESETS.maj[st.p][0]:'';
 if(st.q==='min')return{iv:mP,home:k,name:RMIN[k]+' minor pentatonic'};
 if(name==='Twelve-bar blues')return{iv:mP,home:k,name:RMAJ[k]+' minor pentatonic'};
 if(name==='Rock with ♭VII')return{iv:[0,2,4,5,7,9,10],home:k,name:RMAJ[k]+' Mixolydian'};
 return{iv:MP,home:k,name:RMAJ[k]+' major pentatonic'}}
const LSTEP=[0,1,1,2,2,3,4,4,5,5,6,6];
function toneNames(c){const r=c.name.slice(0,c.name.length-c.ct.suf.length);return c.ct.iv.map(x=>({iv:x%12,lab:IVL[x%12],nm:spell(r,LSTEP[x%12],x%12)}))}
function drawTones(){const el=$('jTones');if(!el||typeof neck!=='function')return;const s=seq();
 btns('jTv',['Whole neck','Frets 5 to 12'],st.tv?1:0,i=>{st.tv=i;save();drawTones()});
 if(!s.length){el.innerHTML='';$('jTonesCap').textContent='';return}
 const i=J.on&&J.idx>=0?J.idx:0,c=chordOf(s[i]),sc=soloScale(),scPc=new Set(sc.iv.map(x=>(sc.home+x)%12)),tn=toneNames(c),byPc={};
 tn.forEach(t=>{byPc[(c.pc+t.iv)%12]=t});
 const lo=st.tv?5:0,hi=st.tv?12:12,dots=[];
 for(let str=0;str<6;str++)for(let f=lo;f<=hi;f++){const pc=(LOWM[str]+f)%12,t=byPc[pc];
  if(t)dots.push({s:str,f,txt:t.lab,fam:t.iv===0?'root':FAM[t.iv]});else if(scPc.has(pc))dots.push({s:str,f,txt:'',fam:'perfect',dim:true})}
 neck('jTones',dots,c.name+' chord tones over '+sc.name,{frets:12,win:st.tv?[5,12]:null});
 {const w=el.closest('.neckwrap');if(w&&!LEFTY())w.scrollLeft=st.tv?Math.max(0,(60+4*66)/880*el.offsetWidth-12):0}
 const out=tn.filter(t=>!scPc.has((c.pc+t.iv)%12));
 $('jTonesCap').innerHTML='<b>'+c.name+'</b>'+(J.on?'':' (first chord)')+': '+tn.map(t=>t.nm+' ('+t.lab+')').join(', ')+'. Scale: '+sc.name+'.'+
  (out.length?' '+out.map(t=>t.nm).join(' and ')+(out.length>1?' are not in the scale. They are the colour notes of this chord, so try them while it plays.':' is not in the scale. It is the colour note of this chord, so try it while it plays.'):'')}
function drawSolo(){const el=$('jSolo');if(!el)return;const k=st.k,MP=[0,2,4,7,9],mP=[0,3,5,7,10];
 if(st.q==='min'){const n=RMIN[k];el.innerHTML='To solo over it, try '+sfLink(mP,k,n+' minor pentatonic')+', or the full '+sfLink([0,2,3,5,7,8,10],k,n+' natural minor')+' scale once that feels easy.';return}
 const n=RMAJ[k],rel=RMIN[(k+9)%12],name=st.p>=0?PRESETS.maj[st.p][0]:'';
 if(name==='Twelve-bar blues'){el.innerHTML='To solo over it, try '+sfLink(mP,k,n+' minor pentatonic')+' for the classic blues sound, or '+sfLink(MP,k,n+' major pentatonic')+' for a sweeter one.';return}
 if(name==='Rock with ♭VII'){el.innerHTML='To solo over it, try '+sfLink([0,2,4,5,7,9,10],k,n+' Mixolydian')+', the major scale with a lowered 7th, which fits the ♭VII chord.';return}
 el.innerHTML='To solo over it, try '+sfLink(MP,k,n+' major pentatonic')+'. It has the same notes as '+rel+' minor pentatonic, so the same shapes work.'}
function shapeSvg(c,label){if(!c.v)return '<p class="muted">No shape found.</p>';return H.boxFor(c.v,c.pc,c.ct,label)}
function drawShapes(){const s=seq();if(!s.length){$('jNow').innerHTML='';$('jNext').innerHTML='';drawTones();return}
 const i=J.on&&J.idx>=0?J.idx:0,a=chordOf(s[i]),b=chordOf(s[(i+1)%s.length]);
 $('jNowName').textContent=a.name;$('jNowNum').textContent=a.lab;$('jNextName').textContent=b.name;$('jNextNum').textContent=b.lab;
 $('jNow').innerHTML=shapeSvg(a,a.name);$('jNext').innerHTML=shapeSvg(b,b.name);
 $('jNowFr').textContent=a.v?H.fretStr(a.v):'';$('jNextFr').textContent=b.v?H.fretStr(b.v):'';drawTones()}
function drawAll(){drawKey();drawPresets();drawOwn();drawOpts();drawSeq();drawShapes()}

// ---------- playing ----------
const J={on:false,started:false,units:-1,wait:0,idx:-1,watch:0,lastBeat:0};
// a down strum hits low to high, an up strum the top four strings high to low and softer, like a real hand
function strum(ms,t,dur,gap,vel){const n=ms.length;ms.forEach((m,k)=>tone(m,k*(gap||.022),dur,t,null,(vel||1)*(1-.05*k/n)))}
function upStrum(ms,t,dur){ms.slice(-4).reverse().forEach((m,k)=>tone(m,k*.013,dur,t,null,.62-.04*k))}
// "down, down up, up down up": the strum most songs use. Each slot is an eighth note; the number is how long it rings.
const PAT=[['D',2],0,['D',1],['U',2],0,['U',1],['D',1],['U',1]];
function show(i,t){const ms=Math.max(0,(t-ac.currentTime)*1000);setTimeout(()=>{if(!J.on)return;J.idx=i;
 document.querySelectorAll('#jSeq li').forEach(li=>li.classList.toggle('now',+li.dataset.i===i));drawShapes();
 $('jStat').textContent='Playing chord '+(i+1)+' of '+seq().length},ms)}
function tick(t,i,pb,td,lv){if(!J.on)return;const s=seq();if(!s.length)return;
 const half=st.per===0.5&&pb%2===0,bound=i===0||(half&&i===pb/2);
 if(J.units<0){if(i!==0)return;J.units=0;J.wait=st.cnt?(half?2:1):0;J.idx=-1}
 if(bound){if(J.wait>0){J.wait--;$('jStat').textContent='Count in: 1 bar';J.cur=null;J.cnt0=t;return}
  const per=half?1:Math.max(1,st.per),u=J.units++;
  if(u%per===0){const ci=(u/per)%s.length;J.cur=chordOf(s[ci]);J.curIdx=ci;show(ci,t)}}
 if(J.wait>0||!J.cur||!J.cur.v)return;
 const ms=J.cur.v.midis,beat=H.beatDur();
 if(st.sty==='bar'){if(bound&&(J.units-1)%(half?1:Math.max(1,st.per))===0)strum(ms,t,Math.min(4,td*pb*(half?.5:Math.max(1,st.per))*.97),.03);return}
 if(lv<0)return;
 if(st.sty==='beat'){// down-strum on each beat, the first beat of a chord a little fuller
  strum(bound?ms:ms.slice(-4),t,beat*.95,bound?.022:.014,bound?1:.85);return}
 if(st.sty==='pat'){// two eighth-note slots per beat
  [0,1].forEach(h=>{const p=PAT[((i*2)+h)%8];if(!p)return;const tt=t+h*beat/2,d=p[1]*beat/2*.96;
   if(p[0]==='D')strum(ms,tt,d,bound&&!h?.02:.014,bound&&!h?1:.82);else upStrum(ms,tt,d)});return}
 // picked: bass on the beat, then the top strings on the off-beat
 const top=ms.slice(1),k=(J.pick=(J.pick||0)+1);
 tone(bound?ms[0]:top[(k*2)%top.length],0,beat*1.6,t);
 tone(top[(k*2+1)%top.length],beat/2,beat*1.2,t)}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds(VOICE,()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('jGo'));return}
 if(!seq().length)return;unlockAudio(true);J.on=true;J.units=-1;J.pick=0;J.idx=-1;J.started=!H.metroRunning();
 H.onTick(tick);H.start();$('jGo').textContent='■ Stop';$('jGo').setAttribute('aria-pressed','true');root.classList.add('playing');
 $('jStat').textContent=J.started?'Starting…':'Starting at the next bar…';
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){J.on=false;clearInterval(J.watch);H.offTick(tick);if(J.started&&!fromMetro)H.stop();try{stopSound()}catch(e){}
 J.idx=-1;$('jGo').textContent='▶ Play along';$('jGo').setAttribute('aria-pressed','false');root.classList.remove('playing');$('jStat').textContent='Tempo and time signature come from the metronome at the top.';
 document.querySelectorAll('#jSeq li').forEach(li=>li.classList.remove('now'));drawShapes()}
$('jGo').onclick=go;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
drawAll();halt();
})();
