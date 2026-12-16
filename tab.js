// Tab player: paste guitar tab, hear it in time with the metronome, see each note on the neck.
(function(){
const H=window.GTHome,root=$('tp');if(!root||!H)return;
const NM=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const LABS=['e','B','G','D','A','E'];
// ---------- examples (written here as note lists so the columns always line up) ----------
// an event is a list of [string 0=low E .. 5=high e, token]; [] is a rest; 'bar' is a bar line
const E=(...a)=>a;
const EX=[
 {n:'First tune',cpb:4,about:'One note per beat on the top two strings. Count 1 2 3 4 with the metronome.',ev:[E([5,'0']),E([5,'1']),E([5,'3']),E([5,'1']),'bar',E([5,'0']),E([4,'3']),E([4,'1']),E([4,'0']),'bar',E([4,'1']),E([4,'3']),E([5,'0']),E([5,'1']),'bar',E([5,'3']),E([5,'1']),E([5,'0']),E()]},
 {n:'C major scale',cpb:4,about:'The C major scale in open position, up and back down, one note per beat.',ev:[E([1,'3']),E([2,'0']),E([2,'2']),E([2,'3']),'bar',E([3,'0']),E([3,'2']),E([4,'0']),E([4,'1']),'bar',E([4,'0']),E([3,'2']),E([3,'0']),E([2,'3']),'bar',E([2,'2']),E([2,'0']),E([1,'3']),E()]},
 {n:'A minor pentatonic',cpb:2,about:'Box 1 of the A minor pentatonic at fret 5, in 8th notes: two notes per beat.',ev:[E([0,'5']),E([0,'8']),E([1,'5']),E([1,'7']),E([2,'5']),E([2,'7']),E([3,'5']),E([3,'7']),'bar',E([4,'5']),E([4,'8']),E([5,'5']),E([5,'8']),E([5,'5']),E([4,'8']),E([4,'5']),E([3,'7']),'bar',E([3,'5']),E([2,'7']),E([2,'5']),E([1,'7']),E([1,'5']),E([0,'8']),E([0,'5']),E()]},
 {n:'Finger exercise',cpb:2,about:'Frets 1, 2, 3 and 4 on every string, one finger per fret. Go slowly and keep each finger down until you need it.',ev:(()=>{const a=[];for(let s=0;s<6;s++){for(let f=1;f<=4;f++)a.push(E([s,String(f)]));if(s%2)a.push('bar')}return a})()},
 {n:'Fingerpicking',cpb:2,about:'Thumb on the low strings, fingers on the G and B strings, over C, A minor, F and G. Hold each chord shape for the whole bar.',ev:[
  E([1,'3']),E([3,'0']),E([2,'2']),E([4,'1']),E([1,'3']),E([3,'0']),E([2,'2']),E([4,'1']),'bar',
  E([1,'0']),E([3,'2']),E([2,'2']),E([4,'1']),E([1,'0']),E([3,'2']),E([2,'2']),E([4,'1']),'bar',
  E([2,'3']),E([3,'2']),E([2,'3']),E([4,'1']),E([2,'3']),E([3,'2']),E([2,'3']),E([4,'1']),'bar',
  E([0,'3']),E([3,'0']),E([2,'0']),E([4,'0']),E([0,'3']),E([3,'0']),E([2,'0']),E([4,'0']),'bar',E([1,'3'],[2,'2'],[3,'0'],[4,'1'],[5,'0'])]},
 {n:'Hammer-ons and pull-offs',cpb:4,about:'Pick the first note, then sound the next one with the fretting hand alone: hammer down onto it (h) or pull off to it (p).',ev:[E([3,'5h7']),E([4,'5h8']),E([5,'5']),E(),'bar',E([4,'8p5']),E([3,'7p5']),E([2,'7']),E([2,'5']),'bar',E([1,'5h7']),E([2,'5h7']),E([3,'5h7']),E(),'bar',E([3,'7p5']),E([2,'7']),E([1,'7']),E([1,'5'])]},
 {n:'Slides, bends, vibrato',cpb:4,about:'Slide up without lifting (/), bend the string until it sounds two frets higher (b), and shake the last note (~).',ev:[E([3,'5/7']),E([4,'5']),E([4,'8b10']),E([4,'5']),'bar',E([3,'7']),E([3,'5']),E([2,'7/9']),E(),'bar',E([3,'5/7']),E([4,'8']),E([5,'5']),E([5,'5~']),'bar',E()]},
 {n:'Power chord riff',cpb:2,about:'Two-note power chords on the low strings. Stacked numbers are played together.',ev:[E([0,'0'],[1,'2']),E([0,'0'],[1,'2']),E([0,'3'],[1,'5']),E(),E([0,'5'],[1,'7']),E(),E([0,'3'],[1,'5']),E(),'bar',E([0,'0'],[1,'2']),E([0,'0'],[1,'2']),E([0,'3'],[1,'5']),E(),E([0,'7'],[1,'9']),E([0,'5'],[1,'7']),E(),E(),'bar',E([0,'0'],[1,'2'],[2,'2'])]}
];
function toTab(ev,cpb){const L=LABS.map(l=>l+'|-');
 ev.forEach(e=>{if(e==='bar'){for(let i=0;i<6;i++)L[i]+='|-';return}
  const w=Math.max(cpb,...e.map(x=>x[1].length+1));
  for(let i=0;i<6;i++){const hit=e.find(x=>x[0]===5-i),t=hit?hit[1]:'';L[i]+=t+'-'.repeat(w-t.length)}});
 return L.map(l=>l+'|').join('\n')}
// ---------- state ----------
const st={ex:0,cpb:4,loop:false,txt:''};
try{Object.assign(st,JSON.parse(localStorage.getItem('fk-tab')||'{}'))}catch(e){}
try{const q=new URLSearchParams(location.search);if(q.has('ex')){st.ex=Math.max(0,Math.min(EX.length-1,+q.get('ex')||0));st.txt=''}}catch(e){}
const save=()=>{try{localStorage.setItem('fk-tab',JSON.stringify(st))}catch(e){}};
let P=null;const J={on:false,pos:0,start:0,ph:'wait',started:false,ending:false,timers:[]};
// ---------- reading tab ----------
function pcOfLab(l){const b={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[l[0].toUpperCase()];let p=b;for(const c of l.slice(1))p+=(c==='#'||c==='♯')?1:-1;return mod12(p)}
const TABLINE=/^([A-Ga-g][#b♯♭]?)?\s*[|:]?[-0-9hpbr\/\\~xX|().^vs*=]{3,}$/;
function isTab(l){const t=l.trim().replace(/\s+x\d+$/i,'');return TABLINE.test(t)&&(t.match(/-/g)||[]).length>=3}
function parse(txt){const lines=txt.replace(/\t/g,'    ').split(/\r?\n/),groups=[];let cur=[];
 lines.forEach(l=>{if(isTab(l))cur.push(l.trim().replace(/\s+x\d+$/i,''));else{if(cur.length)groups.push(cur);cur=[]}});if(cur.length)groups.push(cur);
 const blocks=[],slots=[];let odd=0,labs=null;
 groups.forEach(g=>{if(g.length<6){odd++;return}
  for(let c0=0;c0+6<=g.length;c0+=6){const rows=g.slice(c0,c0+6),lab=[];
   const body=rows.map(r=>{const m=r.match(/^([A-Ga-g][#b♯♭]?)?\s*([|:])?/);lab.push(m[1]||'');return r.slice(m[0].length)});
   if(lab.every(x=>x))labs=labs||lab;
   const len=Math.max(...body.map(b=>b.length)),used=body.map(()=>new Set()),cols=[];
   for(let c=0;c<len;c++){const ch=body.map(b=>b[c]||'-');
    if(ch.filter(x=>x==='|').length>=4){cols.push({bar:true,ch});continue}
    const k=slots.length,notes=[];
    for(let si=0;si<6;si++){if(used[si].has(c))continue;const r=body[si],x=r[c]||'-';
     if(/\d/.test(x)){let fret=+x,j=c+1;if(/\d/.test(r[j]||'')&&+(x+r[j])<=24){fret=+(x+r[j]);used[si].add(j);j++}
      const pv=r[c-1]||'',n={li:5-si,fret,leg:/[hp]/i.test(pv)?'hp':/[\/\\s]/.test(pv)?'slide':''};
      if(r[j]==='b'&&/\d/.test(r[j+1]||'')){used[si].add(j);j++;let t=r[j];used[si].add(j);j++;if(/\d/.test(r[j]||'')&&+(t+r[j])<=24){t+=r[j];used[si].add(j);j++}n.bend=+t-fret;
       if(r[j]==='r'){used[si].add(j);j++;while(/\d/.test(r[j]||'')){used[si].add(j);j++}}}
      if(r[j]==='~')n.vib=true;notes.push(n)}
     else if(x==='x'||x==='X')notes.push({li:5-si,mute:true})}
    slots.push({notes,blk:blocks.length});cols.push({k,ch})}
   blocks.push({cols,lab})}});
 // tuning from the string letters, when every line has one
 let tun=LOWM.slice(),tname='';
 if(labs){const low=labs.slice().reverse(),t=low.map((l,i)=>{const pc=pcOfLab(l);let best=null;for(let m=LOWM[i]-7;m<=LOWM[i]+4;m++)if(mod12(m)===pc){best=m}return best});
  if(t.every(x=>x!=null)&&t.some((m,i)=>m!==LOWM[i])){tun=t;tname=low.map(l=>l[0].toUpperCase()+l.slice(1)).join(' ')}}
 // how long each note rings: until the next note on its string
 const last={};slots.forEach((s,k)=>s.notes.forEach(n=>{if(n.mute)return;n.m=tun[n.li]+n.fret;const p=last[n.li];if(p){p.n.dur=k-p.k;if(n.leg==='slide')n.from=p.n.m+(p.n.bend||0)}last[n.li]={n,k}}));
 slots.forEach((s,k)=>s.notes.forEach(n=>{if(!n.dur)n.dur=99}));
 return {slots,blocks,tun,tname,odd,maxF:Math.max(0,...slots.flatMap(s=>s.notes.map(n=>(n.fret||0)+(n.bend||0))))}}
// ---------- sound ----------
const hz=m=>440*Math.pow(2,(m-69)/12);
function pluck(n,t,dur){const c=ctx();if(gtrNote(voiceFor('clean'),n.mute?{m:P.tun[n.li]+5,mute:1}:n,t,n.mute?.06:Math.max(.1,dur),{vel:n.leg?.72:1}))return;try{
 const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter(),f=hz(n.mute?(P.tun[n.li]+5):n.m);
 o.type='triangle';o2.type='sawtooth';g2.gain.value=n.mute?.4:.22;lp.type='lowpass';
 const pk=n.mute?.14:n.leg?.12:.2,end=n.mute?.06:Math.max(.1,dur);
 lp.frequency.setValueAtTime(n.mute?1200:n.leg?2400:3400,t);lp.frequency.exponentialRampToValueAtTime(600,t+Math.max(.08,Math.min(end,1.8)));
 [o,o2].forEach(osc=>{if(n.from){osc.frequency.setValueAtTime(hz(n.from),t);osc.frequency.exponentialRampToValueAtTime(f,t+.07)}else osc.frequency.setValueAtTime(f,t);
  if(n.bend){osc.frequency.setValueAtTime(f,t+.06);osc.frequency.linearRampToValueAtTime(hz(n.m+n.bend),t+Math.min(.28,end*.6))}});
 if(n.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.018,t+.3);l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);l.start(t);l.stop(t+end+.1)}
 const D=1.9,v=pk*Math.pow(.0008/pk,Math.min(1,(end-.008)/D));
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.008);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+end);g.gain.exponentialRampToValueAtTime(.0001,t+end+.05);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(AUD.bus||c.destination);o.start(t);o2.start(t);o.stop(t+end+.1);o2.stop(t+end+.1);
 const nd={o,o2,g};AUD.nodes.add(nd);o.onended=()=>AUD.nodes.delete(nd)}catch(e){}}
// ---------- drawing ----------
function esc(c){return c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':c}
function drawView(){const v=$('tpView');
 if(!P.slots.length){v.innerHTML='';return}
 v.innerHTML=P.blocks.map((b,bi)=>{const lab=(b.lab.every(x=>x)?b.lab:LABS).map(x=>x.padEnd(2,' ')).join('\n');
  return `<div class="tpblk scroll" data-b="${bi}"><div class="tprow"><span class="tplab" aria-hidden="true">${lab}</span>`+b.cols.map(c=>{const t=c.ch.map(x=>/\d/.test(x)?'<b>'+x+'</b>':esc(x===' '?'-':x)).join('\n');
   return c.bar?`<span class="tpc bar" aria-hidden="true">${t}</span>`:`<span class="tpc${P.slots[c.k].notes.length?' hit':''}" data-k="${c.k}">${t}</span>`}).join('')+'</div></div>'}).join('');
 mark()}
function mark(){document.querySelectorAll('#tpView .tpc.sel').forEach(e=>e.classList.remove('sel'));const s=document.querySelector(`#tpView .tpc[data-k="${J.start}"]`);if(s&&J.start>0)s.classList.add('sel')}
let lastNeck=-1;
const sName=i=>{const n=NM[mod12(P.tun[i])];return i===0?'low '+n:i===5?'high '+n.toLowerCase():n};
function drawNeck(k){const s=P.slots[k];if(!s)return;const n=Math.min(24,Math.max(12,P.maxF+1));
 const notes=s.notes.filter(x=>!x.mute);
 neck('tpNeck',notes.map(x=>({s:x.li,f:x.fret,txt:NM[mod12(x.m+(x.bend||0))],fam:'perfect'})),notes.length?'Notes: '+notes.map(x=>NM[mod12(x.m)]).join(', '):'The neck',{frets:n});
 if(notes.length){$('tpNow').textContent=notes.map(x=>NM[mod12(x.m)]+(x.bend?' bent up to '+NM[mod12(x.m+x.bend)]:'')+' ('+sName(x.li)+' string, '+(x.fret?'fret '+x.fret:'open')+')').join(', ')}
 if(notes.length){const fs=notes.map(x=>x.fret).filter(f=>f>0),w=$('tpNeck').parentElement;
  if(fs.length&&w.scrollWidth>w.clientWidth){const mid=(Math.min(...fs)+Math.max(...fs))/2,x=(60+(mid-.5)*792/n)/880*w.scrollWidth,l=w.scrollLeft;
   if(x<l+w.clientWidth*.15||x>l+w.clientWidth*.85)w.scrollLeft=Math.max(0,x-w.clientWidth/2)}else if(!fs.length)w.scrollLeft=0}
 lastNeck=k}
function light(k,tt){const ms=Math.max(0,(tt-ctx().currentTime)*1000);J.timers.push(setTimeout(()=>{if(!J.on)return;
 document.querySelectorAll('#tpView .tpc.now').forEach(e=>e.classList.remove('now'));const el=document.querySelector(`#tpView .tpc[data-k="${k}"]`);
 if(el){el.classList.add('now');const w=el.closest('.tpblk'),x=el.offsetLeft-w.offsetLeft;if(x<w.scrollLeft+40||x>w.scrollLeft+w.clientWidth-60)w.scrollLeft=Math.max(0,x-w.clientWidth*.3)}
 if(P.slots[k].notes.some(n=>!n.mute))drawNeck(k)},ms))}
// ---------- playing ----------
function playSlot(k,tt,step){const s=P.slots[k];s.notes.forEach(n=>pluck(n,tt,Math.min(1.8,n.dur*step*.97)));light(k,tt)}
function tick(t,i,pb,td,lv){if(!J.on||lv<0||J.ending)return;
 if(J.ph==='wait'){if(i!==0)return;J.ph='play';$('tpStat').textContent='Playing. Tempo comes from the metronome at the top.'}
 const step=H.beatDur()/st.cpb;
 for(let q=0;q<st.cpb;q++){if(J.pos>=P.slots.length){if(st.loop)J.pos=J.start;else{J.ending=true;const at=t+q*step;J.timers.push(setTimeout(()=>halt(),Math.max(0,(at-ctx().currentTime)*1000)+700));return}}
  playSlot(J.pos,t+q*step,step);J.pos++}}
function go(){if(J.on){halt();return}
 if(!waitSounds.ok){waitSounds(voiceFor('clean'),()=>{waitSounds.ok=1;go();waitSounds.ok=0},$('tpGo'));return}
 if(!P||!P.slots.some(s=>s.notes.length)){$('tpStat').textContent='There are no notes to play yet.';return}
 unlockAudio(true);J.on=true;J.ending=false;J.pos=J.start;J.ph='wait';J.started=!H.metroRunning();
 $('tpGo').textContent='■ Stop';$('tpGo').setAttribute('aria-pressed','true');
 $('tpStat').textContent=J.started?'Starting…':'Starting at the next bar…';H.onTick(tick);H.start();
 J.watch=setInterval(()=>{if(J.on&&!H.metroRunning())halt(true)},400)}
function halt(fromMetro){const was=J.on;J.on=false;clearInterval(J.watch);J.timers.forEach(clearTimeout);J.timers=[];H.offTick(tick);
 if(was&&J.started&&!fromMetro)H.stop();if(was)try{stopSound()}catch(e){}
 $('tpGo').textContent='▶ Play';$('tpGo').setAttribute('aria-pressed','false');
 $('tpStat').textContent=J.start>0?'Plays from the marked column. Tap the first column to start from the top.':'Tempo comes from the metronome at the top.';
 document.querySelectorAll('#tpView .tpc.now').forEach(e=>e.classList.remove('now'))}
// ---------- controls ----------
function load(txt){halt();P=parse(txt);J.start=0;J.pos=0;
 const notes=P.slots.reduce((a,s)=>a+s.notes.length,0),lines=P.blocks.length;
 let cap='';
 if(!lines)cap='No tab found yet. Each string needs its own line, high e on top, like e|---0---|. Six lines make one row of tab.';
 else{cap=`${notes} note${notes===1?'':'s'} on ${lines} row${lines===1?'':'s'} of tab. Tap any column to hear it and play from there.`;
  if(P.tname)cap+=` The string letters say the tuning is ${P.tname}, so the notes are played in that tuning.`;
  if(P.odd)cap+=' Rows with fewer than 6 lines were left out: this player reads 6-string guitar tab.'}
 $('tpCap').textContent=cap;drawView();
 const first=P.slots.findIndex(s=>s.notes.some(n=>!n.mute));if(first>=0)drawNeck(first);else{neck('tpNeck',[],'The neck',{frets:12});$('tpNow').textContent=''}}
function pickEx(i){st.ex=i;st.txt='';st.cpb=EX[i].cpb;save();$('tpText').value=toTab(EX[i].ev,EX[i].cpb);$('tpAbout').textContent=EX[i].about;drawCtl();load($('tpText').value)}
function drawCtl(){btns('tpEx',EX.map(e=>e.n),st.txt?-1:st.ex,pickEx);
 btns('tpDash',['a 16th note','an 8th note','a beat'],[4,2,1].indexOf(st.cpb),i=>{st.cpb=[4,2,1][i];save();drawCtl()});
 $('tpLoop').setAttribute('aria-pressed',String(!!st.loop));$('tpLoop').textContent=st.loop?'↻ Loop: on':'↻ Loop: off'}
$('tpGo').onclick=go;
$('tpLoop').onclick=()=>{st.loop=!st.loop;save();drawCtl()};
$('tpRead').onclick=()=>{st.txt=$('tpText').value;save();$('tpAbout').textContent='Your tab. Set how long each dash lasts, then press Play.';drawCtl();load(st.txt)};
$('tpClear').onclick=()=>{$('tpText').value='';$('tpText').focus()};
let deb;$('tpText').addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(()=>{st.txt=$('tpText').value;save();$('tpAbout').textContent='Your tab. Set how long each dash lasts, then press Play.';drawCtl();load(st.txt)},600)});
$('tpView').addEventListener('click',e=>{const el=e.target.closest('.tpc[data-k]');if(!el)return;const k=+el.dataset.k;
 if(J.on)halt();J.start=k;J.pos=k;mark();const s=P.slots[k];unlockAudio(false);ctx();const t=ac.currentTime+.03;
 s.notes.forEach(n=>pluck(n,t,1.2));if(s.notes.some(n=>!n.mute))drawNeck(k);
 $('tpStat').textContent=k>0?'Play now starts from the marked column. Tap the first column to start from the top.':'Play starts from the top.'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.on)halt()});
// ---------- start ----------
if(st.txt){$('tpText').value=st.txt;$('tpAbout').textContent='Your tab. Set how long each dash lasts, then press Play.';drawCtl();load(st.txt)}else pickEx(st.ex);
halt();
})();
// fetch the electric guitar notes early so the first play uses them
setTimeout(()=>{try{loadVoice(voiceFor('clean'))}catch(e){}},1500);
