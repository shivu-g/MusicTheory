/* Fret & Key extra tools. Each block runs only on a page that has its markup. */
(function(){function openHash(){var h=location.hash.slice(1);if(!h)return;var d=document.querySelector('details[id="'+h.replace(/[^\w-]/g,'')+'"]');if(d){d.open=true;setTimeout(function(){d.scrollIntoView({block:'start'})},30)}}openHash();window.addEventListener('hashchange',openHash);})();
// 1. Scale harmonizer
(function(){if(!document.querySelector("#bDia"))return;
const SC=[
 {n:'Major',s:MAJ,minor:0,m:['Ionian','Dorian','Phrygian','Lydian','Mixolydian','Aeolian','Locrian']},
 {n:'Natural minor',s:[0,2,3,5,7,8,10],minor:1,m:['Aeolian','Locrian','Ionian','Dorian','Phrygian','Lydian','Mixolydian']},
 {n:'Harmonic minor',s:[0,2,3,5,7,8,11],minor:1,m:['Harmonic minor','Locrian ♮6','Ionian ♯5','Dorian ♯4','Phrygian dominant','Lydian ♯2','Ultralocrian']},
 {n:'Melodic minor',s:[0,2,3,5,7,9,11],minor:1,m:['Melodic minor','Dorian ♭2','Lydian augmented','Lydian dominant','Mixolydian ♭6','Locrian ♮2','Altered']},
 {n:'Harmonic major',s:[0,2,4,5,7,8,11],minor:0,m:['Harmonic major','Dorian ♭5','Phrygian ♭4','Lydian ♭3','Mixolydian ♭2','Lydian augmented ♯2','Locrian ♭♭7']},
 {n:'Double harmonic',s:[0,1,4,5,7,8,11],minor:0,m:['Double harmonic major','Lydian ♯2 ♯6','Ultraphrygian','Hungarian minor','Oriental','Ionian ♯2 ♯5','Locrian ♭♭3 ♭♭7']}];
const DEG=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'], RN=['I','II','III','IV','V','VI','VII'];
let B={scale:0,root:0,sev:1};
function renderB(){const sc=SC[B.scale],roots=sc.minor?RMIN:RMAJ,r=roots[B.root],s=sc.s;
 btns('bScales',SC.map(x=>x.n),B.scale,i=>{B.scale=i;renderB()});btns('bSev',['Triads','Seventh chords'],B.sev,i=>{B.sev=i;renderB()});btns('bRoots',roots,B.root,i=>{B.root=i;renderB()});
 const names=s.map((x,i)=>spell(r,i,x));const bm=48+pcOf(r),cm=i=>[0,2,4].concat(B.sev?[6]:[]).map(k=>bm+s[(i+k)%7]+(i+k>6?12:0));
 document.getElementById('bPlayScale').dataset.play='m:'+s.concat(12).map(x=>bm+x).join(',');document.getElementById('bPlayAll').dataset.play='ccccccc:'+s.map((x,i)=>cm(i).join(',')).join('|');
 let st='';s.forEach((x,i)=>{st+=`<span class="nchip" style="background:${i?col(FAM[x]):'var(--root)'};color:${i?INK(FAM[x]):'var(--root-ink)'}">${DEG[x]}</span>`;const g=(i<6?s[i+1]:12)-x;st+=`<i>${g===1?'H':g===2?'W':'W+H'}</i>`});
 st+=`<span class="nchip" style="background:var(--root);color:var(--root-ink)">1</span>`;document.getElementById('bSteps').innerHTML=st;
 const iv=(i,k)=>((s[(i+k)%7]-s[i])%12+12)%12;
 document.getElementById('bDia').innerHTML=s.map((x,i)=>{const t=iv(i,2),f=iv(i,4),v=iv(i,6);
  const tri=t===4?(f===7?'maj':'aug'):(f===7?'min':'dim');let suf,rs,fam;const odd=![3,4].includes(t)||(t===4&&![7,8].includes(f))||(t===3&&![6,7].includes(f))||(B.sev&&!({maj:[10,11],min:[10,11],dim:[9,10],aug:[11]})[tri].includes(v));
  if(odd){suf=' *';rs='';fam='ghost'}else if(!B.sev){suf={maj:'',min:'m',dim:'°',aug:'+'}[tri];rs={maj:'',min:'',dim:'°',aug:'+'}[tri];fam={maj:'major',min:'minor',dim:'tritone',aug:'tritone'}[tri]}
  else if(tri==='maj'){if(v===11){suf='maj7';rs='maj7';fam='major'}else{suf='7';rs='7';fam='go'}}
  else if(tri==='min'){if(v===10){suf='m7';rs='7';fam='minor'}else{suf='m(maj7)';rs='(maj7)';fam='minor'}}
  else if(tri==='dim'){if(v===10){suf='m7♭5';rs='ø7';fam='tritone'}else{suf='°7';rs='°7';fam='tritone'}}
  else{suf='maj7♯5';rs='+maj7';fam='tritone'}
  let rn=RN[i];if(t===3)rn=rn.toLowerCase();rn=(x<MAJ[i]?'♭':'')+rn;
  const ns=[0,2,4].concat(B.sev?[6]:[]).map(k=>names[(i+k)%7]).join(' ');
  return `<button type="button" class="deg" data-play="${BOTH(cm(i))}" style="background:${col(fam)}"><span class="rn">${rn}<small>${rs}</small></span><span class="cn">${names[i]}${suf}</span><span class="ns">${ns}</span><span class="md">${sc.m[i]}</span></button>`}).join('');
 const map={};s.forEach((x,i)=>map[x]=[DEG[x],i?FAM[x]:'root']);
 drawFret('bFret',pcOf(r),map,r+' '+sc.n+' scale');drawPiano('bPiano',pcOf(r),map,r+' '+sc.n+' scale')}
renderB();
})();
// 2. Drop voicing builder
(function(){if(!document.querySelector("#vbOut"))return;
const VT=[['maj7',[0,4,7,11]],['7',[0,4,7,10]],['m7',[0,3,7,10]],['m7♭5',[0,3,6,10]],['°7',[0,3,6,9]],['m(maj7)',[0,3,7,11]],['maj7♯5',[0,4,8,11]],['7♯5',[0,4,8,10]],['7♭5',[0,4,6,10]],['7sus4',[0,5,7,10]],['6',[0,4,7,9]],['m6',[0,3,7,9]]];
const KD=[['Drop 2',[2,0,1,3],'the 2nd note from the top'],['Drop 3',[1,0,2,3],'the 3rd note from the top'],['Drop 2 and 3',[1,2,0,3],'the 2nd and 3rd notes from the top'],['Drop 2 and 4',[0,2,1,3],'the 2nd and 4th notes from the top']];
const COMBOS=[];
for(let a=0;a<3;a++)for(let b=a+1;b<4;b++)for(let c=b+1;c<5;c++)for(let d=c+1;d<6;d++)COMBOS.push([a,b,c,d]);
const lab=(iv,x)=>({8:iv.includes(7)?'♭6':'♯5',6:iv.includes(7)?'♯4':'♭5',9:iv.includes(10)||iv.includes(11)?'13':iv.includes(6)?'°7':'6'})[x]||IVL[x];
let V={root:0,t:0,k:0,set:0};
function inv(pc,iv,k,set){return[0,1,2,3].map(r=>{const close=[0,1,2,3].map(j=>(r+j)%4),ord=KD[k][1].map(i=>close[i]),fr=voiceOn(pc,iv,ord,set);return{ord,fr,span:Math.max(...fr)-Math.min(...fr)}})}
function drawVB(){const r=RMAJ[V.root],pc=pcOf(r),[nm,iv]=VT[V.t];
 const sets=COMBOS.filter(s=>inv(pc,iv,V.k,s).every(x=>x.span<=4)).sort((a,b)=>(a[3]-a[0])-(b[3]-b[0])||b[0]-a[0]);if(V.set>=sets.length)V.set=0;
 btns('vbRoot',RMAJ,V.root,i=>{V.root=i;drawVB()});btns('vbType',VT.map(x=>x[0]),V.t,i=>{V.t=i;drawVB()});btns('vbKind',KD.map(x=>x[0]),V.k,i=>{V.k=i;V.set=0;drawVB()});
 btns('vbSet',sets.map(s=>s.map(i=>SNM[i].toUpperCase()).join(' ')),V.set,i=>{V.set=i;drawVB()});
 $('vbInfo').innerHTML=`<b>${r}${nm}, ${KD[V.k][0].toLowerCase()}</b>: take the close-position chord and lower ${KD[V.k][2]} by an octave.`;
 if(!sets.length){$('vbOut').innerHTML='<p class="cap">No comfortable string group for this combination.</p>';return}
 const set=sets[V.set];$('vbOut').innerHTML=inv(pc,iv,V.k,set).sort((a,b)=>Math.min(...a.fr)-Math.min(...b.fr)).map(x=>{const dots=x.fr.map((f,j)=>{const v=iv[x.ord[j]];return{s:set[j],f,txt:lab(iv,v),fam:v===0?'root':[6,8].includes(v)?'tritone':FAM[v]}});
  return `<div class="shape">${box(dots,r+nm)}<b>${r}${nm}</b><span>${['root',iv[1]===5?'4th':'3rd','5th',iv[3]===9&&!iv.includes(6)?'6th':'7th'][x.ord[0]]} in the bass · frets ${x.fr.join(' ')}</span></div>`}).join('')}
drawVB();
})();
// 3. Open-string shapes
(function(){if(!document.querySelector("#osOut"))return;
const OT=[['major',[4],[0,4,7]],['minor',[3],[0,3,7]],['add9',[4,2],[0,2,4,7]],['maj7',[4,11],[0,4,7,11,2]],['6/9',[4,9],[0,2,4,7,9]],['sus2',[2],[0,2,7]],['sus4',[5],[0,5,7]],['m7',[3,10],[0,3,7,10,5]],['m9',[3,10,2],[0,2,3,7,10]],['7',[4,10],[0,4,7,10,2]],['maj7♯11',[4,11,6],[0,4,6,7,11,2]]];
let O={root:4,t:2};
function drawOS(){const r=RMAJ[O.root],pc=pcOf(r),[nm,req,ok]=OT[O.t];btns('osRoot',RMAJ,O.root,i=>{O.root=i;drawOS()});btns('osType',OT.map(x=>x[0]),O.t,i=>{O.t=i;drawOS()});
 const found={};for(let b=0;b<3;b++){const rf=mod12(pc-LOWM[b]);if(rf>9)continue;for(let w=Math.max(1,rf-2);w<=Math.max(1,rf)+1&&w<=10;w++){
  const opts=[];for(let s=b+1;s<6;s++){const o=[];if(ok.includes(mod12(LOWM[s]-pc)))o.push(0);for(let f=w;f<=w+3;f++)if(ok.includes(mod12(LOWM[s]+f-pc)))o.push(f);opts.push(o)}
  if(opts.some(o=>!o.length))continue;const rec=(i,cur)=>{if(i===opts.length){const fr=[rf].concat(cur),tones=new Set(fr.map((f,j)=>mod12(LOWM[b+j]+f-pc))),opens=cur.filter(f=>f===0).length,fretted=fr.filter(f=>f>0);
    if(!req.every(x=>tones.has(x))||opens<1||fretted.length<1||fretted.length>4)return;const span=Math.max(...fretted)-Math.min(...fretted);if(span>3||(rf>0&&Math.min(...fretted)<rf-2))return;
    if(Math.max(...fretted)<4&&rf===0&&opens>3)return;const key=b+':'+fr.join(','),score=tones.size*3+opens*2-span+(Math.max(...fretted)>=4?3:0);found[key]={b,fr,score};return}
   opts[i].forEach(f=>rec(i+1,cur.concat(f)))};rec(0,[])}}
 const list=Object.values(found).sort((x,y)=>y.score-x.score).slice(0,6);
 $('osInfo').innerHTML=`<b>${r}${nm==='major'?'':nm==='minor'?'m':nm}</b>: ${list.length?`${list.length} shape${list.length>1?'s':''} found.`:'no shapes found. This chord shares too few notes with the open strings; try a root of E, A, D or G.'}`;
 $('osOut').innerHTML=list.map(x=>{const dots=x.fr.map((f,j)=>{const v=mod12(LOWM[x.b+j]+f-pc);return{s:x.b+j,f,txt:v===0?'R':TENS[v],fam:v===0?'root':FAM[v]}});return `<div class="shape">${box(dots,r+nm+' with open strings')}<b>${r}${nm==='major'?'':nm==='minor'?'m':nm}</b><span>frets ${'×'.repeat(x.b).split('').concat(x.fr).join(' ')}</span></div>`}).join('')}
drawOS();
})();
// 4. Fourths voicing generator
(function(){if(!document.querySelector("#qxOut"))return;
const QS=[['Major',[0,2,4,5,7,9,11]],['Melodic minor',[0,2,3,5,7,9,11]],['Harmonic minor',[0,2,3,5,7,8,11]]];
let Q={sc:0,parts:0,root:0};
function drawQX(){const r=(Q.sc?RMIN:RMAJ)[Q.root],pc=pcOf(r),S=QS[Q.sc][1],n=Q.parts?4:3;btns('qxScale',QS.map(x=>x[0]),Q.sc,i=>{Q.sc=i;drawQX()});btns('qxParts',['3','4'],Q.parts,i=>{Q.parts=i;drawQX()});btns('qxRoot',Q.sc?RMIN:RMAJ,Q.root,i=>{Q.root=i;drawQX()});
 let f0=mod12(pc-9),set=[1,2,3,4];if(f0>=7){f0-=7;set=[0,1,2,3]}set=set.slice(0,n);const all=[];
 $('qxOut').innerHTML=S.map((x,i)=>{let prev=LOWM[set[0]]+f0+x;const ms=[prev];for(let k=1;k<n;k++){const p=mod12(pc+S[(i+3*k)%7]);let m=prev+1;while(mod12(m)!==p)m++;ms.push(m);prev=m}
  const gaps=ms.slice(1).map((m,j)=>m-ms[j]),odd=gaps.some(g=>g!==5),dots=ms.map((m,j)=>{const v=mod12(m-pc);return{s:set[j],f:m-LOWM[set[j]],txt:lbl7(S,S.indexOf(v)),fam:odd?'tritone':v?FAM[v]:'root'}});all.push(ms);
  return `<div class="shape">${box(dots,'Fourth voicing '+(i+1))}<b>${i+1}. from ${spell(r,i,x)}</b><span>${odd?'gaps of '+gaps.join(', ')+' half steps':'all perfect 4ths'}</span></div>`}).join('');
 $('qxPlay').dataset.play='c'.repeat(7)+':'+all.map(m=>m.join(',')).join('|')}
function lbl7(S,i){const d=S[i]-MAJ[i];return i?(d<0?'♭':d>0?'♯':'')+(i+1):'R'}
drawQX();
})();
// 5. Arpeggio library
(function(){if(!document.querySelector("#alNeck"))return;
const AL=[['major',[0,4,7]],['minor',[0,3,7]],['diminished',[0,3,6]],['augmented',[0,4,8]],['sus4',[0,5,7]],['6',[0,4,7,9]],['m6',[0,3,7,9]],['maj7',[0,4,7,11]],['7',[0,4,7,10]],['m7',[0,3,7,10]],['m7♭5',[0,3,6,10]],['°7',[0,3,6,9]],['m(maj7)',[0,3,7,11]],['maj7♯5',[0,4,8,11]],['7sus4',[0,5,7,10]],['add9',[0,2,4,7]]],ORD=[3,4,0,1,2];
let A={root:0,t:7,pos:0};
function drawAL(){const r=RMAJ[A.root],pc=pcOf(r),[nm,iv]=AL[A.t],win=posWin(CAGED[ORD[A.pos]],pc),map={};btns('alRoot',RMAJ,A.root,i=>{A.root=i;drawAL()});btns('alType',AL.map(x=>x[0]),A.t,i=>{A.t=i;drawAL()});btns('alPos',ORD.map((o,i)=>`${i+1} (${CAGED[o].n} shape)`),A.pos,i=>{A.pos=i;drawAL()});
 const L=x=>({8:'♯5',6:'♭5',9:iv.includes(6)?'°7':'6',2:'9'})[x]||IVL[x];iv.forEach(x=>map[x]=[L(x),x?([6,8].includes(x)?'tritone':FAM[x]):'root']);
 const dots=scaleDots(pc,map,win).filter(d=>d.f>=win[0]&&d.f<=win[1]).map(d=>({...d,dim:false}));
 neck('alNeck',dots,r+' '+nm+' arpeggio',{win});$('alPlay').dataset.play='m:'+dots.map(d=>LOWM[d.s]+d.f).sort((a,b)=>a-b).filter((x,i,a)=>x!==a[i-1]).join(',');
 $('alInfo').innerHTML=`<b>${r} ${nm}</b>: ${iv.map(L).join(' ')}. Position ${A.pos+1}, frets ${win[0]} to ${win[1]}.`}
drawAL();
})();
// 6. Notes-per-string explorer
(function(){if(!document.querySelector("#npNeck"))return;
const lbl=(S,i)=>{const d=S[i]-MAJ[i];return i?(d<0?(d<-1?'♭♭':'♭'):d>0?'♯':'')+(i+1):'R'};
const NS=[['Major',[0,2,4,5,7,9,11]],['Natural minor',[0,2,3,5,7,8,10]],['Melodic minor',[0,2,3,5,7,9,11]],['Harmonic minor',[0,2,3,5,7,8,11]]];
let N={sc:0,n:0,root:0,deg:0};
function drawNP(){const S=NS[N.sc][1],roots=N.sc?RMIN:RMAJ,r=roots[N.root],pc=pcOf(r),k=[2,3,4][N.n];
 btns('npScale',NS.map(x=>x[0]),N.sc,i=>{N.sc=i;drawNP()});btns('npN',['2','3','4'],N.n,i=>{N.n=i;drawNP()});btns('npRoot',roots,N.root,i=>{N.root=i;drawNP()});btns('npDeg',[1,2,3,4,5,6,7].map(String),N.deg,i=>{N.deg=i;drawNP()});
 let m=40+mod12(pc+S[N.deg]-4),d=N.deg;if(k===2&&m-40<5)m+=12;const ms=[];for(let i=0;i<6*k;i++){ms.push([m,d%7]);m+=mod12(S[(d+1)%7]-S[d%7])||12;d++}
 let dots=ms.map(([mm,dg],i)=>{const s=Math.floor(i/k);return{s,f:mm-LOWM[s],txt:dg?String(dg+1):'R',fam:dg?FAM[S[dg]]:'root'}});
 const mn=Math.min(...dots.map(x=>x.f));if(mn<0)dots=dots.map(x=>({...x,f:x.f+12}));const cut=dots.findIndex(x=>x.f>20);if(cut>=0)dots=dots.slice(0,Math.floor(cut/k)*k);
 neck('npNeck',dots,r+' '+NS[N.sc][0]+', '+k+' notes per string',{frets:20});$('npPlay').dataset.play='m:'+dots.map(x=>LOWM[x.s]+x.f).join(',')}
drawNP();
})();
// 7. Melodic and harmonic minor modes
(function(){if(!document.querySelector("#mmInfo"))return;
const lbl=(S,i)=>{const d=S[i]-MAJ[i];return i?(d<0?(d<-1?'♭♭':'♭'):d>0?'♯':'')+(i+1):'R'};
const FAMS=[['Melodic minor',[0,2,3,5,7,9,11],['Melodic minor','Dorian ♭2','Lydian augmented','Lydian dominant','Mixolydian ♭6','Locrian ♮2','Altered']],['Harmonic minor',[0,2,3,5,7,8,11],['Harmonic minor','Locrian ♮6','Ionian ♯5','Dorian ♯4','Phrygian dominant','Lydian ♯2','Ultralocrian']]];
let M={f:0,m:0,root:0};
function drawMM(){const [fn,P,names]=FAMS[M.f],r=RMAJ[M.root],pc=pcOf(r),S=P.map((x,i)=>mod12(P[(i+M.m)%7]-P[M.m])),b=48+pc,map={};
 btns('mmFam',FAMS.map(x=>x[0]),M.f,i=>{M.f=i;drawMM()});btns('mmMode',names,M.m,i=>{M.m=i;drawMM()});btns('mmRoot',RMAJ,M.root,i=>{M.root=i;drawMM()});
 const ct=[S[0],S[2],S[4],S[6]],t=ct[1],f=ct[2],v=ct[3];
 const cn=t===4?(f===8?(v===11?'maj7♯5':'7♯5'):f===6?(v===10?'7♭5':'maj7♭5'):(v===11?'maj7':'7')):t===3?(f===6?(v===9?'°7':v===10?'m7♭5':'°(maj7)'):(v===11?'m(maj7)':'m7')):'(unusual stack)';
 S.forEach((x,i)=>map[x]=[lbl(S,i),i?(i%2===0?(([6,8].includes(x)||(i===6&&x===9))?'tritone':FAM[x]):'ghost'):'root']);
 drawFret('mmFret',pc,map,r+' '+names[M.m]);drawPiano('mmPiano',pc,map,r+' '+names[M.m]);
 $('mmPlay').dataset.play='cm:'+ct.map(x=>b+x).join(',')+'|'+S.concat(12).map(x=>b+x).join(',');
 $('mmInfo').innerHTML=`<b>${r} ${names[M.m]}</b>: ${S.map((x,i)=>lbl(S,i)==='R'?'1':lbl(S,i)).join(' ')}. Notes: ${S.map((x,i)=>spell(r,i,x)).join(' ')}. Home chord: <b>${r}${cn}</b>. ${M.m?`Same notes as ${RMAJ[mod12(pc-P[M.m])]} ${fn.toLowerCase()}, started from its ${['1st','2nd','3rd','4th','5th','6th','7th'][M.m]} note.`:''}${names[M.m]==='Altered'?' In practice it is played over '+r+'7alt: its ♭4 sounds as the major 3rd of that chord.':''}<br><span class="cap">Coloured dots are the home chord's tones; grey dots are the other scale notes.</span>`}
drawMM();
})();
// 8. Triad sets across all 12 notes
(function(){if(!document.querySelector("#ttOut"))return;
const TRI=[];
for(let p=0;p<12;p++){TRI.push({p,q:'',n:[p,(p+4)%12,(p+7)%12]});TRI.push({p,q:'m',n:[p,(p+3)%12,(p+7)%12]})}
const SETS=[];
(function find(start,used,cur){if(cur.length===4){SETS.push(cur.slice());return}for(let i=start;i<TRI.length;i++){const t=TRI[i];if(t.n.some(x=>used.has(x)))continue;t.n.forEach(x=>used.add(x));cur.push(t);find(i+1,used,cur);cur.pop();t.n.forEach(x=>used.delete(x))}})(0,new Set(),[]);
const SIG=s=>{const z=s.find(t=>t.n.includes(0)&&t.p===0);return z?s.map(t=>mod12(t.p)+t.q).sort().join(' '):null},UNI=[...new Map(SETS.filter(s=>s.some(t=>t.p===0)).map(s=>[SIG(s),s])).values()].slice(0,6);
let Tt={root:0,set:0};
function drawTT(){const pc=pcOf(RMAJ[Tt.root]);btns('ttRoot',RMAJ,Tt.root,i=>{Tt.root=i;drawTT()});btns('ttSet',UNI.map((x,i)=>String(i+1)),Tt.set,i=>{Tt.set=i;drawTT()});
 const s=UNI[Tt.set].slice().sort((a,b)=>a.p-b.p),ch=s.map(t=>chordOf(RMAJ[mod12(pc+t.p)],0,0,t.q?'m':'M'));
 $('ttOut').innerHTML=ch.map(c=>`<div class="sdc" style="border-top-color:var(--perfect)"><span class="rn">${c.name}</span><span class="ns">${c.notes}</span>${PB(BOTH(c.midi),'Play '+c.name)}</div>`).join('');
 $('ttPlay').dataset.play='mmmm:'+ch.map(c=>c.midi.join(',')).join('|');$('ttInfo').textContent=`${SETS.length} such sets exist using only major and minor triads; ${UNI.length} that include a triad on the starting note are shown. Between them the four triads contain all twelve notes once each.`}
drawTT();
})();
// 9. Chord library
(function(){if(!document.querySelector("#clSym"))return;
const Q=[
{id:'maj',label:'Maj',sym:'',full:'Major',fam:'M',iv:[[1,0],[3,4],[5,7]],txt:'The foundation of Western harmony: stable, bright, at rest. It stacks a major 3rd and a minor 3rd. Nearly every progression begins or resolves on a major chord.'},
{id:'min',label:'Min',sym:'m',full:'Minor',fam:'m',iv:[[1,0],[3,3],[5,7]],txt:'One note different from major (♭3), but the mood flips to dark and inward. Each minor chord shares its key with the major chord a minor 3rd above it (Am and C).'},
{id:'dom7',label:'7',sym:'7',full:'Dominant 7th',fam:'M',iv:[[1,0],[3,4],[5,7],[7,10]],txt:'A major triad plus ♭7. The tritone between the 3 and the ♭7 creates tension that resolves down a 5th: G7 to C. This V7 to I pull drives blues, jazz and functional harmony.'},
{id:'maj7',label:'Maj7',sym:'maj7',full:'Major 7th',fam:'M',iv:[[1,0],[3,4],[5,7],[7,11]],txt:'A major triad with the 7 on top. Dreamy and at rest despite the extra colour. The default I and IV chord in jazz, bossa nova and neo-soul.'},
{id:'min7',label:'Min7',sym:'m7',full:'Minor 7th',fam:'m',iv:[[1,0],[3,3],[5,7],[7,10]],txt:'A minor triad plus ♭7, which softens the minor edge. The classic ii chord of ii – V – I and the backbone of funk, R&B and lo-fi vamps.'},
{id:'six',label:'6',sym:'6',full:'Major 6th',fam:'M',iv:[[1,0],[3,4],[5,7],[6,9]],txt:'A major triad plus the 6: sweet without the pull of a 7th. The classic closing chord of swing-era jazz. C6 contains exactly the same notes as Am7.'},
{id:'m6',label:'m6',sym:'m6',full:'Minor 6th',fam:'m',iv:[[1,0],[3,3],[5,7],[6,9]],txt:'Minor with a natural 6, which forms a tritone against the ♭3: bittersweet and noir. The home chord of Dorian and a staple of gypsy jazz.'},
{id:'sus4',label:'sus4',sym:'sus4',full:'Suspended 4th',fam:'M',iv:[[1,0],[4,5],[5,7]],txt:'The 4 replaces the 3, so the chord is neither major nor minor: open and unresolved. The 4 usually falls to the 3 (Gsus4 to G), a move pop and rock use constantly.'},
{id:'sus2',label:'sus2',sym:'sus2',full:'Suspended 2nd',fam:'M',iv:[[1,0],[2,2],[5,7]],txt:'The 2 replaces the 3: airy and ambiguous. Good for adding movement without changing the harmonic function. Dsus2 to D to Dsus4 is a whole style of campfire guitar.'},
{id:'add9',label:'add9',sym:'add9',full:'Added 9th',fam:'M',iv:[[1,0],[3,4],[5,7],[9,14]],txt:'A plain triad with the 9 added for shimmer. There is no 7th, so it stays consonant but lush. The default pretty chord of modern pop and worship music.'},
{id:'nine',label:'9',sym:'9',full:'Dominant 9th',fam:'M',iv:[[1,0],[3,4],[5,7],[7,10],[9,14]],txt:'A dominant 7 with the 9 stacked on top: a funkier, jazzier dominant. Think horn stabs, blues turnarounds and gospel V chords.'},
{id:'dim',label:'Dim',sym:'dim',full:'Diminished',fam:'m',iv:[[1,0],[3,3],[5,6]],txt:'Two minor 3rds stacked: very unstable, it wants to resolve at once. Usually a chromatic passing chord between two stable chords (C, C♯dim, Dm).'},
{id:'m7b5',label:'m7♭5',sym:'m7♭5',full:'Half-Diminished',fam:'m',iv:[[1,0],[3,3],[5,6],[7,10]],txt:'A diminished triad with ♭7. The ii chord of every minor-key ii – V – i, and jazz at its most wistful.'},
{id:'dim7',label:'Dim7',sym:'dim7',full:'Diminished 7th',fam:'m',iv:[[1,0],[3,3],[5,6],[7,9]],txt:'Three minor 3rds divide the octave evenly, so any of its four notes can act as the root. The same shape repeats every 3 frets on guitar.'},
{id:'aug',label:'Aug',sym:'+',full:'Augmented',fam:'M',iv:[[1,0],[3,4],[5,8]],txt:'Two major 3rds. It is symmetric like dim7 and repeats every 4 frets. The ♯5 pushes upward, which makes it a dramatic passing chord: C, C+, then Am or F.'},
{id:'mMaj7',label:'mMaj7',sym:'m(maj7)',full:'Minor-Major 7th',fam:'m',iv:[[1,0],[3,3],[5,7],[7,11]],txt:'A minor triad with a major 7: haunted and cinematic. A classic step in a descending minor line: Am, Am(maj7), Am7, Am6.'}];
// CAGED-style movable shapes. off = fret offsets from the root fret, low string first; null = muted
const SH={
maj:[{r:6,o:[0,2,2,1,0,0]},{r:5,o:[null,0,2,2,2,0]},{r:4,o:[null,null,0,2,3,2]}],
min:[{r:6,o:[0,2,2,0,0,0]},{r:5,o:[null,0,2,2,1,0]},{r:4,o:[null,null,0,2,3,1]}],
dom7:[{r:6,o:[0,2,0,1,0,0]},{r:5,o:[null,0,2,0,2,0]},{r:4,o:[null,null,0,2,1,2]}],
maj7:[{r:6,o:[0,2,1,1,0,0]},{r:5,o:[null,0,2,1,2,0]},{r:4,o:[null,null,0,2,2,2]}],
min7:[{r:6,o:[0,2,0,0,0,0]},{r:5,o:[null,0,2,0,1,0]},{r:4,o:[null,null,0,2,1,1]}],
six:[{r:6,o:[0,2,2,1,2,0]},{r:5,o:[null,0,2,2,2,2]},{r:4,o:[null,null,0,2,0,2]}],
m6:[{r:6,o:[0,2,2,0,2,0]},{r:5,o:[null,0,2,2,1,2]},{r:4,o:[null,null,0,2,0,1]}],
sus4:[{r:6,o:[0,2,2,2,0,0]},{r:5,o:[null,0,2,2,3,0]},{r:4,o:[null,null,0,2,3,3]}],
sus2:[{r:5,o:[null,0,2,2,0,0]},{r:4,o:[null,null,0,2,3,0]}],
add9:[{r:6,o:[0,2,2,1,0,2]},{r:5,o:[null,0,2,4,2,0]}],
nine:[{r:6,o:[0,2,0,1,0,2]},{r:5,o:[null,0,-1,0,0,0]}],
dim:[{r:6,o:[0,1,2,0,null,null]},{r:5,o:[null,0,1,2,1,null]},{r:4,o:[null,null,0,1,3,1]}],
m7b5:[{r:6,o:[0,1,0,0,null,null]},{r:5,o:[null,0,1,0,1,null]}],
dim7:[{r:6,o:[0,1,2,0,2,0]},{r:5,o:[null,0,1,2,1,2]}],
aug:[{r:6,o:[0,3,2,1,1,0]},{r:5,o:[null,0,3,2,2,1]},{r:4,o:[null,null,0,3,3,2]}],
mMaj7:[{r:6,o:[0,2,1,0,0,0]},{r:5,o:[null,0,2,1,1,0]}]};
const OPENPC=[4,9,2,7,11,4],RS={6:0,5:1,4:2},FORM={6:'E',5:'A',4:'D'};
// C- and G-shapes are generated for triads only, from open C and open G
const GAP={5:[null,0,5,10,14,19],6:[0,5,10,15,19,24]},ROLE={5:[null,0,1,2,0,1],6:[0,1,2,0,1,0]},FN={5:'C',6:'G'};
const nearest=(t,c)=>{let b=null;[t-12,t,t+12,t+24].forEach(x=>{const o=x-c;if(b===null||Math.abs(o)<Math.abs(b))b=o});return b};
function gen(r,iv){if(iv.length!==3)return null;return{r,f:FN[r],o:GAP[r].map((g,i)=>g===null?null:nearest(iv[ROLE[r][i]][1],g))}}
function hard(fr){const f=fr.filter(x=>x!==null),mx=Math.max(...f);if(fr.includes(0)&&mx<=4)return 'Easy';const p=f.filter(x=>x>0),sp=p.length?Math.max(...p)-Math.min(...p):0;let sw=false;for(let i=1;i<5;i++)if(fr[i]===null&&fr[i-1]!==null&&fr[i+1]!==null)sw=true;return sw||sp>=3?'Hard':'Medium'}
function voicings(q,pc){const sh=(SH[q.id]||[]).slice(),c=gen(5,q.iv),g=gen(6,q.iv);if(c)sh.push(c);if(g)sh.push(g);const found=[];
 sh.forEach(s=>{const b=mod12(pc-OPENPC[RS[s.r]]);[b,b+12].forEach(rf=>{const fr=s.o.map(o=>o===null?null:rf+o),f=fr.filter(x=>x!==null);if(Math.min(...f)<0||Math.max(...f)>15)return;const mx=Math.max(...f),p=f.filter(x=>x>0);
  found.push({form:s.f||FORM[s.r],r:s.r,fr,mx,pos:fr.includes(0)&&mx<=4?'Open':Math.min(...p)+'fr',dif:hard(fr)})})});
 found.sort((a,b)=>a.mx-b.mx);const seen=new Set(),out=[];found.forEach(v=>{if(!seen.has(v.form)){seen.add(v.form);out.push(v)}});return out}
const MS={1:0,2:2,3:4,4:5,5:7,6:9,7:11,9:14},GL={'-2':'𝄫','-1':'♭','0':'','1':'♯'};
const lab=(d,s)=>(GL[s-MS[d]]||'')+d;
const NM={'1:0':'Root','2:2':'Major 2nd','3:3':'Minor 3rd','3:4':'Major 3rd','4:5':'Perfect 4th','5:6':'Diminished 5th','5:7':'Perfect 5th','5:8':'Augmented 5th','6:9':'Major 6th','7:9':'Diminished 7th','7:10':'Minor 7th','7:11':'Major 7th','9:14':'Major 9th'};
const LET='CDEFGAB',INV=['Root position','1st inversion','2nd inversion','3rd inversion'];
const st={l:'C',a:'',q:'maj',v:0,i:0,m:'note'};
function chord(){const q=Q.find(x=>x.id===st.q),root=st.l+st.a,pc=pcOf(root);
 const tones=q.iv.map(([d,s])=>{let nt=spell(root,d-1,s);if(pcOf(nt)!==mod12(pc+s))nt=RMAJ[mod12(pc+s)];return{d,s,l:lab(d,s),nt,pc:mod12(pc+s),name:NM[d+':'+s]||'Degree '+d,fam:famOf(mod12(s))}});
 return{q,root,pc,tones}}
function render(){
 const c=chord(),vs=voicings(c.q,c.pc);if(st.v>=vs.length)st.v=0;const inv=Math.min(c.tones.length,4);if(st.i>=inv)st.i=0;
 btns('clLet',LET.split(''),LET.indexOf(st.l),i=>{st.l=LET[i];st.v=0;st.i=0;render()});
 btns('clAcc',['♯','♭'],st.a==='♯'?0:st.a==='♭'?1:-1,i=>{const a=i?'♭':'♯';st.a=st.a===a?'':a;st.v=0;st.i=0;render()});
 btns('clQual',Q.map(q=>q.label),Q.findIndex(q=>q.id===st.q),i=>{st.q=Q[i].id;st.v=0;st.i=0;render()});
 $('clSym').textContent=c.root+c.q.sym;$('clFull').textContent=c.root+' '+c.q.full;$('clNotes').textContent=c.tones.map(t=>t.nt).join(' · ');
 btns('clLab',['Notes','Intervals'],st.m==='note'?0:1,i=>{st.m=i?'int':'note';render()});
 // guitar
 const vl=$('clVoc');vl.innerHTML='';vs.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(i===st.v));b.innerHTML='<span class="dif '+v.dif+'" aria-hidden="true"></span>'+v.pos+' · '+v.form+' shape';b.title=v.dif;b.onclick=()=>{st.v=i;render()};vl.appendChild(b)});
 const v=vs[st.v];
 if(v){const dots=[],ms=[];v.fr.forEach((f,si)=>{if(f===null)return;const p=mod12(LOWM[si]+f),t=c.tones.find(x=>x.pc===p);if(!t)return;dots.push({s:si,f,txt:st.m==='note'?t.nt:t.l,fam:t.fam});ms.push(LOWM[si]+f)});
  $('clBox').innerHTML=box(dots,c.root+c.q.sym+' shape');
  $('clGtrPlay').innerHTML=PB(BOTH(ms),'Play '+c.root+c.q.sym+' on guitar');
  $('clForm').textContent='Root on the '+(v.r===6?'low E':v.r===5?'A':'D')+' string · '+v.form+' shape · '+v.dif+'. The box shows the lowest string at the bottom and the nut on the left.'}
 else{$('clBox').innerHTML='';$('clGtrPlay').innerHTML='';$('clForm').textContent='No guitar shape for this chord at this root.'}
 // piano
 const base=48+c.pc,mid=c.tones.map(t=>base+t.s);let ord=mid.slice();for(let k=0;k<st.i;k++)ord[k]+=12;
 const lbl={};c.tones.forEach((t,k)=>{lbl[ord[k]]=[st.m==='note'?t.nt:t.l,t.fam]});
 btns('clInv',INV.slice(0,inv),st.i,i=>{st.i=i;render()});
 $('clPnoPlay').innerHTML=PB('mc:'+ord.slice().sort((a,b)=>a-b).join(',')+'|'+ord.slice().sort((a,b)=>a-b).join(','),'Play '+c.root+c.q.sym+' on piano');
 const ww=30,h=112,top=48,nO=3;let s='<svg viewBox="0 0 '+(ww*21+2)+' '+(h+6)+'" role="img" aria-label="'+c.root+c.q.sym+', '+INV[st.i].toLowerCase()+', on the piano">',tops='';
 for(let o=0;o<nO;o++){NAT.forEach((p,k)=>{const x=1+(o*7+k)*ww,mi=top+o*12+p;s+='<rect class="snd" data-play="m:'+mi+'" x="'+x+'" y="1" width="'+ww+'" height="'+h+'" rx="4" fill="var(--key-white)" stroke="var(--string)"/>';
   if(lbl[mi])tops+=dot(x+ww/2,h-18,lbl[mi][0],lbl[mi][1],11,mi)});
  [[0,1],[1,3],[3,6],[4,8],[5,10]].forEach(([k,p])=>{const x=1+(o*7+k+1)*ww-9,mi=top+o*12+p;tops+='<rect class="snd" data-play="m:'+mi+'" x="'+x+'" y="1" width="18" height="'+h*.62+'" rx="3" fill="var(--key-black)"/>';
   if(lbl[mi])tops+=dot(x+9,h*.62-15,lbl[mi][0],lbl[mi][1],9.5,mi)})}
 $('clPiano').innerHTML=s+tops+'</svg>';
 // theory
 const maj=c.q.fam==='M',rel=maj?spell(c.root,5,9)+' minor':spell(c.root,2,3)+' major',par=c.root+(maj?' minor':' major');
 const chip=(t,x)=>'<span class="clchip" style="background:'+col(t.fam)+'">'+x+'</span>';
 $('clTheory').innerHTML='<div class="clrow"><b>Formula</b>'+c.tones.map(t=>chip(t,t.l)).join('')+'</div><div class="clrow"><b>Notes</b>'+c.tones.map(t=>chip(t,t.nt)).join('')+'</div>'
  +'<table class="cltab"><tbody>'+c.tones.map(t=>'<tr><td>'+t.l+'</td><td>'+t.nt+'</td><td>'+t.name+'</td></tr>').join('')+'</tbody></table>'
  +'<p><b>Relative:</b> '+rel+' &nbsp; <b>Parallel:</b> '+par+'</p><p>'+c.q.txt+'</p>'}
render();
})();
// 10. Scale-degree ear trainer
(function(){if(!document.querySelector("#etSetup"))return;
const MAJ7=[0,2,4,5,7,9,11],MM=[0,2,3,5,7,9,11],HM=[0,2,3,5,7,8,11],HMAJ=[0,2,4,5,7,8,11];
const rot=(p,k)=>p.map((_,i)=>mod12(p[(k+i)%p.length]-p[k]));
const modes=(id,p,names)=>names.map((name,i)=>({id:id+'-'+i,name,semis:rot(p,i)}));
const DL={'-2':'𝄫','-1':'♭','0':'','1':'♯'},DM={1:0,2:2,3:4,4:5,5:7,6:9,7:11};
const prep=s=>{const deg=s.degrees||s.semis.map((_,i)=>i+1);return Object.assign({},s,{degrees:deg,labels:s.semis.map((x,i)=>(DL[x-DM[deg[i]]]||'')+deg[i])})};
const GROUPS=[
{t:'Pentatonic',s:[{id:'pent-0',name:'Major Pentatonic',semis:[0,2,4,7,9],degrees:[1,2,3,5,6]},{id:'pent-1',name:'Minor Pentatonic',semis:[0,3,5,7,10],degrees:[1,3,4,5,7]}]},
{t:'Major modes',s:modes('maj',MAJ7,['Ionian (major)','Dorian','Phrygian','Lydian','Mixolydian','Aeolian (natural minor)','Locrian'])},
{t:'Melodic minor modes',s:modes('mm',MM,['Melodic minor','Dorian ♭2','Lydian augmented','Lydian dominant','Mixolydian ♭6','Locrian ♮2','Altered'])},
{t:'Harmonic minor modes',s:modes('hm',HM,['Harmonic minor','Locrian ♮6','Ionian ♯5','Dorian ♯4','Phrygian dominant','Lydian ♯2','Ultralocrian'])},
{t:'Harmonic major modes',s:modes('hmaj',HMAJ,['Harmonic major','Dorian ♭5','Phrygian ♭4','Lydian ♭3','Mixolydian ♭2','Lydian augmented ♯2','Locrian 𝄫7'])},
{t:'Other',s:[{id:'o-0',name:'Blues',semis:[0,3,5,6,7,10],degrees:[1,3,4,5,5,7]},{id:'o-1',name:'Whole tone',semis:[0,2,4,6,8,10],degrees:[1,2,3,4,5,7]},{id:'o-2',name:'Diminished (half–whole)',semis:[0,1,3,4,6,7,9,10],degrees:[1,2,3,3,4,5,6,7]},{id:'o-3',name:'Diminished (whole–half)',semis:[0,2,3,5,6,8,9,11],degrees:[1,2,3,4,5,6,6,7]},{id:'o-4',name:'Chromatic',semis:[0,1,2,3,4,5,6,7,8,9,10,11],degrees:[1,2,2,3,3,4,5,5,6,6,7,7]}]}
].map(g=>({t:g.t,s:g.s.map(prep)}));
const ALL=GROUPS.flatMap(g=>g.s),find=id=>ALL.find(s=>s.id===id)||ALL[0];
const ROOTS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const DIRS=[['up','Ascending','1 2 3 4 5 6 7 1'],['down','Descending','1 7 6 5 4 3 2 1'],['random','Random','1 4 3 5 2 7 6 1']];
const MOVES=[['static','Stays put',0],['up','Up a half step',1],['down','Down a half step',-1]];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function seq(sc,sp,dir){const n=sc.semis.length,out=[];
 if(dir==='down'){for(let i=0;i<=n;i++){const k=sp-i;out.push({pos:((k%n)+n)%n,oct:Math.floor(k/n)+1})}}
 else if(dir==='random'){out.push({pos:sp,oct:0});shuf(Array.from({length:n},(_,i)=>i).filter(i=>i!==sp)).forEach(pos=>out.push({pos,oct:0}));out.push({pos:sp,oct:1})}
 else{for(let i=0;i<=n;i++){const k=sp+i;out.push({pos:k%n,oct:Math.floor(k/n)})}}
 return out}
const offOf=(sc,s)=>sc.semis[s.pos]+12*s.oct;
function baseFor(pc,offs){const mid=(Math.min(...offs)+Math.max(...offs))/2;let best=null;for(let k=2;k<=6;k++){const b=pc+12*k,d=Math.abs(b+mid-64);if(!best||d<best.d)best={b,d}}return best.b}
// a wrong guess is played in the octave nearest the target so the two can be compared
function guessOff(sc,pos,target,octs){let b=null;octs.forEach(k=>{const o=sc.semis[pos]+12*k,d=Math.abs(o-target);if(!b||d<b.d)b={o,d}});return b.o}
const cfg={scale:'maj-0',root:0,dir:'up',move:'static',start:0};
const sel=$('etScale'),rsel=$('etRoot');
sel.innerHTML=GROUPS.map(g=>'<optgroup label="'+g.t+'">'+g.s.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')+'</optgroup>').join('');
rsel.innerHTML=ROOTS.map((r,i)=>'<option value="'+i+'">'+r+'</option>').join('');
sel.onchange=()=>{cfg.scale=sel.value;cfg.start=Math.min(cfg.start,find(cfg.scale).semis.length-1);setup()};
rsel.onchange=()=>{cfg.root=+rsel.value};
function setup(){const sc=find(cfg.scale);sel.value=cfg.scale;rsel.value=cfg.root;
 btns('etDir',DIRS.map(d=>d[1]),DIRS.findIndex(d=>d[0]===cfg.dir),i=>{cfg.dir=DIRS[i][0];setup()});
 btns('etMove',MOVES.map(m=>m[1]),MOVES.findIndex(m=>m[0]===cfg.move),i=>{cfg.move=MOVES[i][0];setup()});
 btns('etStart',sc.labels.map((l,i)=>l+(sc.labels.indexOf(l)!==i||sc.labels.lastIndexOf(l)!==i?' (#'+(i+1)+')':'')),cfg.start,i=>{cfg.start=i;setup()});
 const run=cfg.dir==='random'?'every degree once, in random order, ending back on '+sc.labels[cfg.start]:seq(sc,cfg.start,cfg.dir).map(x=>sc.labels[x.pos]).join(' ');
 $('etInfo').textContent=sc.name+' has the degrees '+sc.labels.join(' ')+'. Each round: '+run+'.'}
let rd=null,idx=0,num=1,clean=0,miss=0,missedHere=false,timers=[];
const after=(ms,f)=>timers.push(setTimeout(f,ms)),clear=()=>{timers.forEach(clearTimeout);timers=[]};
const note=(r,off)=>tone(r.base+off,0,1.0);
function make(pc){const sc=find(cfg.scale),steps=seq(sc,cfg.start,cfg.dir),offs=steps.map(s=>offOf(sc,s));return{sc,pc,steps,offs,octs:[...new Set(steps.map(s=>s.oct))].sort((a,b)=>a-b),base:baseFor(pc,offs)}}
const nextPc=(pc)=>mod12(pc+MOVES.find(m=>m[0]===cfg.move)[2]);
function showRound(){const r=rd;$('etRound').textContent='Round '+num;$('etRootBig').textContent=ROOTS[r.pc];$('etName').textContent=r.sc.name;$('etNext').textContent='next root: '+ROOTS[nextPc(r.pc)];
 $('etAns').innerHTML='';r.sc.labels.forEach((l,pos)=>{const b=document.createElement('button');b.type='button';b.className='etb';b.textContent=l;b.onclick=()=>answer(pos);$('etAns').appendChild(b)});
 draw();clear();note(r,0);after(900,()=>note(r,r.offs[0]))}
function draw(){const r=rd,done=idx>=r.steps.length;
 $('etBoxes').innerHTML=r.steps.map((s,i)=>'<span class="etbox'+(i<idx?' ok':i===idx?' on':'')+'">'+(i<idx?r.sc.labels[s.pos]:i===idx?'♪':'')+'</span>').join('');
 $('etStats').textContent='Clean '+clean+' · misses '+miss;$('etReplay').disabled=done;
 $('etAns').querySelectorAll('button').forEach(b=>b.disabled=done)}
function answer(pos){const r=rd;if(idx>=r.steps.length)return;const target=r.offs[idx];note(r,guessOff(r.sc,pos,target,r.octs));
 const btn=$('etAns').children[pos];
 if(pos!==r.steps[idx].pos){missedHere=true;miss++;btn.classList.add('bad');$('etMsg').textContent='Not '+r.sc.labels[pos]+'. Listen again.';after(600,()=>btn.classList.remove('bad'));draw();return}
 if(!missedHere)clean++;missedHere=false;idx++;$('etMsg').textContent=idx<r.steps.length?'Yes, '+r.sc.labels[r.steps[idx-1].pos]+'. Next note…':'Round complete. Moving to '+ROOTS[nextPc(r.pc)]+'…';draw();
 if(idx<r.steps.length)after(550,()=>note(r,r.offs[idx]));
 else after(1400,()=>{rd=make(nextPc(r.pc));idx=0;num++;$('etMsg').textContent='';showRound()})}
$('etGo').onclick=()=>{rd=make(cfg.root);idx=0;num=1;clean=0;miss=0;missedHere=false;$('etMsg').textContent='';$('etSetup').hidden=true;$('etRun').hidden=false;showRound();$('etRun').scrollIntoView({block:'nearest'})};
$('etEnd').onclick=()=>{clear();stopSound();$('etRun').hidden=true;$('etSetup').hidden=false};
$('etReplay').onclick=()=>{if(idx<rd.steps.length)note(rd,rd.offs[idx])};
$('etTonic').onclick=()=>note(rd,0);
setup();
})();
// 12. What chord is this?
(function(){if(!document.querySelector("#chfOut"))return;
const FLn=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],SHn=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nmWith=sharp=>p=>(sharp?SHn:FLn)[mod12(p)];
const spellSafe=(rootName,lo,semi)=>{const n=spell(rootName,lo,semi),want=mod12(pcOf(rootName)+semi);return pcOf(n)===want?n:FLn[want]};
function noteToggles(id,sel,nm,on){const el=$(id);el.innerHTML='';for(let p=0;p<12;p++){const b=document.createElement('button');b.type='button';b.textContent=nm(p);b.setAttribute('aria-pressed',String(sel.has(p)));b.onclick=()=>{sel.has(p)?sel.delete(p):sel.add(p);on()};el.appendChild(b)}}
// ===== 12 chord finder =====
const CD=[['',[0,4,7]],['m',[0,3,7]],['dim',[0,3,6]],['aug',[0,4,8]],['sus2',[0,2,7]],['sus4',[0,5,7]],['5',[0,7]],['6',[0,4,7,9]],['m6',[0,3,7,9]],['7',[0,4,7,10]],['maj7',[0,4,7,11]],['m7',[0,3,7,10]],['m7♭5',[0,3,6,10]],['dim7',[0,3,6,9]],['mMaj7',[0,3,7,11]],['7sus4',[0,5,7,10]],['add9',[0,2,4,7]],['m(add9)',[0,2,3,7]],['7♯5',[0,4,8,10]],['7♭5',[0,4,6,10]],['maj7♯5',[0,4,8,11]],['9',[0,2,4,7,10]],['maj9',[0,2,4,7,11]],['m9',[0,2,3,7,10]],['6/9',[0,2,4,7,9]]];
const cSel=new Set();let cSharp=false,cBass=-1;
const cNm=p=>nmWith(cSharp)(p);
function findChords(sel,bass){const out=[];const pcs=[...sel];pcs.forEach(r=>{const iv=pcs.map(p=>mod12(p-r)).sort((a,b)=>a-b);CD.forEach(([s,set])=>{if(set.length===iv.length&&set.every((x,i)=>x===iv[i]))out.push({r,s,set})})});
 out.sort((a,b)=>((b.r===bass)-(a.r===bass))||(a.set.length-b.set.length));return out}
const voiceSpec=(pcs,bass)=>{const b=bass;return 'c:'+[48+b].concat(pcs.filter(p=>p!==b).map(p=>48+b+mod12(p-b)).sort((x,y)=>x-y)).join(',')};
function chfRender(){
 if(cBass>=0&&!cSel.has(cBass))cBass=-1;
 noteToggles('chfNotes',cSel,cNm,chfRender);
 btns('chfAcc',['♯','♭'],cSharp?0:1,i=>{cSharp=i===0;chfRender()});
 const sel=$('chfBass');sel.innerHTML='<option value="-1">Root (no slash)</option>'+[...cSel].sort((a,b)=>a-b).map(p=>`<option value="${p}"${p===cBass?' selected':''}>${cNm(p)}</option>`).join('');
 const out=$('chfOut');
 if(cSel.size<2){out.innerHTML='<span class="cap">Select at least two notes.</span>'}
 else{const res=findChords(cSel,cBass);
  out.innerHTML=res.length?res.map(r=>{const slash=cBass>=0&&cBass!==r.r?'/'+cNm(cBass):'',notes=r.set.map(x=>cNm(r.r+x)).join(' ');
   return `<div class="clchip"><b>${cNm(r.r)+r.s+slash}</b> <span class="cap">${notes}</span> ${PB(voiceSpec([...cSel],cBass>=0?cBass:r.r),'Play '+cNm(r.r)+r.s)}</div>`}).join(''):'<span class="cap">No standard chord name for these notes. Try adding or removing a note.</span>'}
 const map={};cSel.forEach(p=>{map[p]=[cNm(p),p===cBass?'root':'major']});drawPiano('chfPiano',0,map,'Selected notes')}
$('chfBass').onchange=e=>{cBass=+e.target.value;chfRender()};
$('chfClear').onclick=()=>{cSel.clear();cBass=-1;chfRender()};
$('chfUse').onclick=()=>{const raw=$('chfFrets').value.trim().toLowerCase();let t=raw.split(/[\s,.\-]+/).filter(Boolean);if(t.length===1&&t[0].length===6)t=t[0].split('');
 if(t.length!==6||t.some(x=>x!=='x'&&!/^\d{1,2}$/.test(x))){$('chfOut').innerHTML='<span class="cap">Type six values, low string first: a fret number or x, for example x 3 2 0 1 0.</span>';return}
 const ms=t.map((x,i)=>x==='x'?null:LOWM[i]+(+x)).filter(x=>x!=null);if(!ms.length){$('chfOut').innerHTML='<span class="cap">All strings are muted.</span>';return}
 cSel.clear();ms.forEach(m=>cSel.add(mod12(m)));cBass=mod12(Math.min(...ms));chfRender()};
chfRender();
// MIDI: name the chord you hold. A new chord starts once every key was let go; the last chord stays shown.
let chfFresh=true,chfOpened=false;
document.addEventListener('fkmidi',ev=>{const h=ev.detail.held;if(!h.length){chfFresh=true;return}
 if(chfFresh||ev.detail.on==null){cSel.clear()}chfFresh=false;h.forEach(m=>cSel.add(mod12(m)));cBass=mod12(h[0]);
 if(!chfOpened&&cSel.size>1){const d=document.querySelector('#what-chord');if(d&&!d.open)d.open=true;chfOpened=true}
 chfRender()});
})();
// 15. Inversions and string sets
(function(){if(!document.querySelector("#invOut"))return;
const FLn=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],SHn=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nmWith=sharp=>p=>(sharp?SHn:FLn)[mod12(p)];
const spellSafe=(rootName,lo,semi)=>{const n=spell(rootName,lo,semi),want=mod12(pcOf(rootName)+semi);return pcOf(n)===want?n:FLn[want]};
function noteToggles(id,sel,nm,on){const el=$(id);el.innerHTML='';for(let p=0;p<12;p++){const b=document.createElement('button');b.type='button';b.textContent=nm(p);b.setAttribute('aria-pressed',String(sel.has(p)));b.onclick=()=>{sel.has(p)?sel.delete(p):sel.add(p);on()};el.appendChild(b)}}
// ===== 15 inversions and string-set voicings =====
const TRI=[['Major','',[0,4,7]],['Minor','m',[0,3,7]],['Diminished','°',[0,3,6]],['Augmented','+',[0,4,8]]],SEV=[['maj7','maj7',[0,4,7,11]],['Dominant 7','7',[0,4,7,10]],['m7','m7',[0,3,7,10]],['m7♭5','m7♭5',[0,3,6,10]],['°7','°7',[0,3,6,9]]];
const VT=['Triads','Close 7th','Drop 2','Drop 3'],SETS=[[[0,1,2],[1,2,3],[2,3,4],[3,4,5]],[[0,1,2,3],[1,2,3,4],[2,3,4,5]],[[0,1,2,3],[1,2,3,4],[2,3,4,5]],[[0,2,3,4],[1,3,4,5]]];
const INV=['Root position','1st inversion','2nd inversion','3rd inversion'],INVB=['root','3rd','5th','7th'];
let iT=0,iQ=0,iR=0,iS=0;
const iList=()=>iT===0?TRI:SEV;
function solve(S,pcs){const res=[],f=[];(function go(k,prev){if(k===S.length){const fr=f.filter(x=>x>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>3)return;res.push(f.slice());return}
  for(let x=0;x<=15;x++){const m=LOWM[S[k]]+x;if(mod12(m)!==pcs[k]||m<=prev)continue;f[k]=x;go(k+1,m)}})(0,-1);
 res.sort((a,b)=>Math.min(...a.filter(x=>x>0).concat([99]))-Math.min(...b.filter(x=>x>0).concat([99])));return res}
function invRender(){
 btns('invType',VT,iT,i=>{iT=i;iQ=0;iS=0;invRender()});
 const Ql=iList();btns('invQual',Ql.map(q=>q[0]),iQ,i=>{iQ=i;invRender()});
 btns('invRoot',RMAJ,iR,i=>{iR=i;invRender()});
 const sets=SETS[iT];if(iS>=sets.length)iS=0;btns('invSet',sets.map(s=>s.map(i=>6-i).join('-')),iS,i=>{iS=i;invRender()});
 const [qn,suf,iv]=Ql[iQ],rn=RMAJ[iR],n=iv.length,tones=iv.map((x,k)=>({pc:mod12(iR+x),iv:x,name:spellSafe(rn,k*2,x)}));
 let html='',any=false;
 for(let inv=0;inv<n;inv++){const o=tones.slice(inv).concat(tones.slice(0,inv));let ord=o;if(iT===2)ord=[o[2],o[0],o[1],o[3]];if(iT===3)ord=[o[1],o[0],o[2],o[3]];
  const shapes=solve(sets[iS],ord.map(t=>t.pc)).slice(0,3);
  const bx=shapes.map(fr=>`<div style="width:150px">${box(fr.map((x,k)=>({s:sets[iS][k],f:x,txt:IVL[ord[k].iv],fam:famOf(ord[k].iv)})),rn+suf+' '+INV[inv].toLowerCase())}</div>`).join('');if(bx)any=true;
  html+=`<div class="clbox"><b>${INV[inv]}</b> <span class="cap">${INVB[inv]} in the bass${iT>1?' of the close chord before dropping':''} · bottom to top: ${ord.map(t=>t.name).join(' – ')}</span><div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:6px">${bx||'<span class="cap">No shape within a four-fret reach on these strings.</span>'}</div></div>`}
 $('invOut').innerHTML=`<div class="clhead"><span class="clsym">${rn}${suf}</span> <span class="cap">${VT[iT]} · strings ${sets[iS].map(i=>6-i).join('-')}</span></div>`+html;
 const map={};tones.forEach(t=>{map[t.iv]=[t.name,famOf(t.iv)]});drawPiano('invPiano',iR,map,rn+suf+' chord tones')}
invRender();
})();
