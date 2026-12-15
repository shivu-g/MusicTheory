// Fret & Key song sheet: paste lyrics with chords, move the song to a new key or capo, see every shape, scroll while you play.
// Reads chords written on their own line above the words, or inline in brackets like [G]. Needs common.js, neck.js and home.js (window.GTHome).
(function(){
'use strict';
const g=id=>document.getElementById(id);
const H=window.GTHome;if(!g('ss')||!H)return;
const NOTES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],SHN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FLN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const KEYMAJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],KEYMIN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const FLATMAJ=new Set([5,10,3,8,1]);
const namesFor=maj=>FLATMAJ.has(maj)?FLN:[2,4,6,7,9,11].includes(maj)?SHN:NOTES;
const m12=x=>((x%12)+12)%12;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// a chord symbol: capital letter root, a suffix made only of chord words and numbers, optional slash bass
const CRE=/^([A-G])([#b♯♭]?)((?:maj|min|m|M|-|dim|°|o|aug|\+|sus|add|Δ|ø|[0-9]|b|#|♭|♯|\(|\)|,)*)(?:\/([A-G])([#b♯♭]?))?$/;
const SKIP=/^(\|+|-+|\/+|%|\.+|x\d+|\(x\d+\)|N\.?C\.?|\*+)$/i;
const HEAD=/^\s*\[?\s*(verse|chorus|pre-?chorus|bridge|intro|outro|solo|interlude|instrumental|tag|coda|ending|refrain|hook|break)\b[^\]]*\]?\s*:?\s*$/i;
function chordOf(tok){const t=tok.replace(/^\(|\)$/g,'');if(!CRE.test(t))return null;const c=H.parseChords(t)[0];return c&&!c.bad?c:null}
const EXAMPLE=`Amazing Grace (traditional)

[Verse 1]
G           G7        C       G
Amazing grace, how sweet the sound
G                   D
That saved a wretch like me
G          G7       C        G
I once was lost, but now am found
G         D        G
Was blind but now I see

[Verse 2]
'Twas [G]grace that taught my [C]heart to [G]fear
And grace my fears re[D]lieved
How [G]precious did that [C]grace ap[G]pear
The [G]hour I [D]first be[G]lieved`;

const KEY='fk-sheet';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){S={}}
const st={txt:typeof S.txt==='string'?S.txt:EXAMPLE,shift:Number.isInteger(S.shift)?m12(S.shift):0,cp:Number.isInteger(S.cp)&&S.cp>=0&&S.cp<=9?S.cp:0,fs:[0,1,2,3].includes(S.fs)?S.fs:1,sp:[0,1,2].includes(S.sp)?S.sp:1};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

// ---------- reading the sheet ----------
function parse(txt){const lines=txt.replace(/\r/g,'').replace(/\t/g,'    ').split('\n'),out=[],all=[];
 lines.forEach(L=>{const raw=L.replace(/\s+$/,'');
  if(!raw.trim()){out.push({k:'blank'});return}
  // a line of chords only (a label such as "Intro:" may sit at its start)
  const toks=[];let re=/\S+/g,m,chords=0,bad=0;while((m=re.exec(raw))){const c=chordOf(m[0]);if(c){chords++;toks.push({col:m.index,c,raw:m[0]})}else if(SKIP.test(m[0])||/^\[?(\d+x|x\d+)\]?$/i.test(m[0])||(!chords&&HEAD.test(m[0])))toks.push({col:m.index,raw:m[0]});else bad++}
  if(chords&&!bad){toks.forEach(t=>t.c&&all.push(t.c));out.push({k:'chords',toks});return}
  if(HEAD.test(raw)){out.push({k:'head',text:raw.trim().replace(/^\[\s*|\s*\]$/g,'').replace(/:$/,'')});return}
  // inline [G] chords
  if(/\[[^\]]+\]/.test(raw)){const segs=[];let last=0,pos=0,any=false;const r2=/\[([^\]]+)\]/g;let q;
   while((q=r2.exec(raw))){const before=raw.slice(last,q.index);segs.push({t:before});pos+=before.length;const c=chordOf(q[1].trim());if(c){segs.push({c,pos});all.push(c);any=true}else{segs.push({t:q[0]});pos+=q[0].length}last=q.index+q[0].length}
   segs.push({t:raw.slice(last)});if(any){out.push({k:'inline',segs});return}}
  out.push({k:'text',text:raw})});
 return{lines:out,chords:all}}

// ---------- drawing ----------
let P=null,KEYI=null;
const shapeFor=(pc,t,bassPc)=>{const bi=bassPc>=0?t.iv.findIndex(x=>m12(x)===m12(bassPc-pc)):-1;let v=bi>0?H.standard(pc,t.iv,t.iv[bi]):null;return v||H.standard(pc,t.iv,0)};
function shown(c){const sh=st.shift-st.cp,N=namesFor(m12(KEYI.majPc+sh)),pc=m12(c.pc+sh),bp=c.bass>=0?m12(c.bass+sh):-1;return{name:N[pc]+c.suf+(bp>=0?'/'+N[bp]:''),pc,bp,t:c.t}}
function sounding(c){const N=namesFor(m12(KEYI.majPc+st.shift));return N[m12(c.pc+st.shift)]+c.suf+(c.bass>=0?'/'+N[m12(c.bass+st.shift)]:'')}
function playSpec(s){const v=shapeFor(s.pc,s.t,s.bp),ms=v?v.midis:H.pianoVoicing(s.pc,s.t,0);return 'c:'+ms.map(m=>m+st.cp).join(',')}
function chordSpan(c){const s=shown(c);return{len:s.name.length,html:`<span class="ssch" data-play="${playSpec(s)}" role="button" tabindex="0" aria-label="${esc(s.name)}, tap to hear">${esc(s.name)}</span>`,text:s.name}}
function render(){P=parse(st.txt);KEYI=H.detectKey(P.chords);const have=P.chords.length>0;
 // key line
 const kn=(pc,mi)=>(mi?KEYMIN:KEYMAJ)[m12(pc)]+(mi?' minor':' major'),sg=st.shift>6?st.shift-12:st.shift;
 g('ssKey').textContent=!have?'No chords found yet.':sg===0?`Key: ${kn(KEYI.pc,KEYI.minor)}`:`Key: ${kn(KEYI.pc,KEYI.minor)} moved ${sg>0?'up':'down'} ${Math.abs(sg)} to ${kn(KEYI.pc+st.shift,KEYI.minor)}`;
 // capo choices, with the easiest marked
 const uniq=[],seen=new Set();P.chords.forEach(c=>{const k=c.pc+'|'+c.suf+'|'+c.bass;if(!seen.has(k)){seen.add(k);uniq.push(c)}});
 let best=null;if(uniq.length){const ct=H.capoTable(uniq,st.shift),b0=ct.best,mx=Math.max(...ct.rows.map(r=>r.easy));best=mx?ct.rows.find(r=>r.easy===mx):b0;
  g('ssCapo').innerHTML=ct.rows.map(r=>`<option value="${r.cp}"${r.cp===st.cp?' selected':''}>${r.cp?'Capo '+r.cp:'No capo'}: ${r.easy} of ${r.shapes.length} easy${r.cp===best.cp?' ★':''}</option>`).join('')}
 else g('ssCapo').innerHTML='<option value="0">No capo</option>';
 g('ssCapoTip').innerHTML=!best?'':best.cp===st.cp?(st.cp?'★ This capo gives the easiest shapes for these chords.':'★ No capo is already the easiest way to play these chords.'):`★ Easiest: ${best.cp?'capo '+best.cp:'no capo'}. <button type="button" class="sscapogo" data-cp="${best.cp}">Use ${best.cp?'capo '+best.cp:'no capo'}</button>`;
 // the sheet
 const plain=[];let h='';
 P.lines.forEach(L=>{if(L.k==='blank'){h+='\n';plain.push('');return}
  if(L.k==='head'){h+=`<b class="sshead">${esc(L.text)}</b>\n`;plain.push('['+L.text+']');return}
  if(L.k==='text'){h+=esc(L.text)+'\n';plain.push(L.text);return}
  if(L.k==='chords'){let len=0,row='',pt='';L.toks.forEach(t=>{const col=len?Math.max(t.col,len+1):t.col,pad=' '.repeat(Math.max(0,col-len));if(t.c){const s=chordSpan(t.c);row+=pad+s.html;pt+=pad+s.text;len=col+s.len}else{row+=pad+esc(t.raw);pt+=pad+t.raw;len=col+t.raw.length}});
   h+=`<span class="ssrow">${row}</span>\n`;plain.push(pt);return}
  if(L.k==='inline'){let len=0,crow='',ct='',words='';L.segs.forEach(sg=>{if(sg.c){const s=chordSpan(sg.c),col=len?Math.max(sg.pos,len+1):sg.pos,pad=' '.repeat(Math.max(0,col-len));crow+=pad+s.html;ct+=pad+s.text;len=col+s.len}else words+=sg.t});
   h+=`<span class="ssrow">${crow}</span>\n${esc(words)}\n`;plain.push(ct,words)}});
 g('ssOut').innerHTML=h.replace(/\n$/,'')||'<span class="sshint">Paste a song above to see it here.</span>';g('ssOut').dataset.fs=st.fs;P.plain=plain.join('\n');
 // capo note
 g('ssCapoNote').textContent=st.cp&&have?`Capo on fret ${st.cp}. The sheet shows the shapes you finger; the song sounds in ${kn(KEYI.pc+st.shift,KEYI.minor)}.`:'';
 // shapes
 const done=new Set();let cards='';P.chords.forEach(c=>{const s=shown(c);if(done.has(s.name))return;done.add(s.name);const v=shapeFor(s.pc,s.t,s.bp);
  cards+=`<div class="trway"><b>${esc(s.name)}${st.cp?` <span class="cap">sounds ${esc(sounding(c))}</span>`:''}</b>${v?H.boxFor(v,s.pc,s.t,s.name+(st.cp?' shape, capo '+st.cp:''),st.cp):'<p class="cap">no shape</p>'}${v?`<span class="frs">${H.fretStr(v)}</span><span class="cap"><i class="dif ${v.label}"></i>${v.label}</span>`:''}</div>`});
 g('ssShapes').innerHTML=cards;g('ssShapesCard').hidden=!cards;
 fsBtns();
 save()}

// ---------- controls ----------
function fsBtns(){btns('ssFs',['A−','A','A+','A++'],st.fs,i=>{st.fs=i;save();g('ssOut').dataset.fs=i;fsBtns()})}
g('ssIn').value=st.txt;
let tm=null;g('ssIn').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{st.txt=g('ssIn').value;render()},200)});
g('ssUp').onclick=()=>{st.shift=m12(st.shift+1);render()};
g('ssDn').onclick=()=>{st.shift=m12(st.shift-1);render()};
g('ssReset').onclick=()=>{st.shift=0;st.cp=0;render()};
g('ssCapo').onchange=e=>{st.cp=+e.target.value;render()};
g('ssCapoTip').onclick=e=>{const b=e.target.closest('[data-cp]');if(b){st.cp=+b.dataset.cp;render()}};
g('ssEx').onclick=()=>{st.txt=EXAMPLE;st.shift=0;st.cp=0;g('ssIn').value=EXAMPLE;render()};
g('ssClear').onclick=()=>{st.txt='';g('ssIn').value='';render();g('ssIn').focus()};
g('ssCopy').onclick=()=>{const t=P&&P.plain||'';const done=()=>{g('ssCopy').textContent='Copied';setTimeout(()=>g('ssCopy').textContent='Copy the sheet',1500)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>{});else{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}};
g('ssOut').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('ssch')){e.preventDefault();e.target.click()}});
// auto-scroll for playing along: the page drifts down at a steady speed until you stop it or reach the end
const SPD=[['Slow',14],['Medium',26],['Fast',44]];let scr=null,lastT=0,acc=0;
function stopScroll(){if(scr){cancelAnimationFrame(scr);scr=null}g('ssScroll').textContent='▶ Scroll the sheet';g('ssScroll').setAttribute('aria-pressed','false')}
function step(t){if(!scr)return;const dt=lastT?Math.min(.1,(t-lastT)/1000):0;lastT=t;acc+=SPD[st.sp][1]*dt;const px=Math.floor(acc);if(px>=1){acc-=px;window.scrollBy(0,px)}
 if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2){stopScroll();return}scr=requestAnimationFrame(step)}
g('ssScroll').onclick=()=>{if(scr){stopScroll();return}lastT=0;acc=0;g('ssScroll').textContent='■ Stop scrolling';g('ssScroll').setAttribute('aria-pressed','true');
 const top=g('ssOut').getBoundingClientRect().top;if(top>window.innerHeight*.6||top<0)window.scrollBy({top:top-140,behavior:'smooth'});scr=requestAnimationFrame(step)};
const spd=()=>btns('ssSpd',SPD.map(s=>s[0]),st.sp,i=>{st.sp=i;save();spd()});spd();
['wheel','touchstart'].forEach(ev=>window.addEventListener(ev,()=>{if(scr&&ev==='touchstart')stopScroll()},{passive:true}));
render();
})();
