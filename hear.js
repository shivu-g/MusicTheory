/* Fret & Key: chords and intervals by ear (ear-trainer.html). Needs common.js (play, unlockAudio, btns, stopSound). */
(function(){
const $=id=>document.getElementById(id);if(!$('eqAns'))return;
const CH=[['Major',[0,4,7],'bright and settled'],['Minor',[0,3,7],'darker, a little sad'],['Diminished',[0,3,6],'tense and squeezed'],['Augmented',[0,4,8],'floating, unresolved'],
 ['Sus2',[0,2,7],'open, no 3rd'],['Sus4',[0,5,7],'open, wants to fall to major'],['Dominant 7',[0,4,7,10],'bluesy, wants to move'],['Major 7',[0,4,7,11],'soft and dreamy'],
 ['Minor 7',[0,3,7,10],'mellow minor'],['Half-diminished',[0,3,6,10],'dark, jazzy'],['Diminished 7',[0,3,6,9],'spooky, very tense']];
const IV=[['Minor 2nd',1],['Major 2nd',2],['Minor 3rd',3],['Major 3rd',4],['Perfect 4th',5],['Tritone',6],['Perfect 5th',7],['Minor 6th',8],['Major 6th',9],['Minor 7th',10],['Major 7th',11],['Octave',12]];
const LV={c:[['Major or minor',[0,1]],['Add dim and aug',[0,1,2,3]],['Sus chords',[0,1,4,5]],['Three 7ths',[6,7,8]],['All 7ths',[6,7,8,9,10]]],
 i:[['2nds and 3rds',[0,1,2,3]],['4ths and 5ths',[4,5,6,11]],['6ths and 7ths',[7,8,9,10]],['All 12',[0,1,2,3,4,5,6,7,8,9,10,11]]]};
let st={mode:'c',lvl:0,how:0};try{Object.assign(st,JSON.parse(localStorage.getItem('fk-hear')||'{}'))}catch(e){}
{const q=new URLSearchParams(location.search),h=q.get('hear'),l=parseInt(q.get('lvl'),10);if(h==='c'||h==='i'){if(h!==st.mode){st.mode=h;st.how=h==='i'?1:0}st.lvl=l>=0&&l<5?l:0;setTimeout(()=>{const e=$('hear');if(e)e.scrollIntoView()},300)}}
const Q={cur:null,root:0,tries:0,right:0,asked:0,last:[]};
const save=()=>{try{localStorage.setItem('fk-hear',JSON.stringify(st))}catch(e){}};
const set=()=>LV[st.mode][Math.min(st.lvl,LV[st.mode].length-1)][1];
const item=k=>st.mode==='c'?CH[k]:IV[k];
const notes=(k,r)=>st.mode==='c'?CH[k][1].map(x=>r+x):[r,r+IV[k][1]];
// chords: together strums; intervals: one after another rises, together sounds both
const hear=(k,r)=>{stopSound();const ns=notes(k,r);play((st.how===0?'c':'m')+':'+ns.join(','))};
function ui(){btns('eqMode',['Chords','Intervals'],st.mode==='c'?0:1,i=>{st.mode=i?'i':'c';st.lvl=0;st.how=i?1:0;reset()});
 btns('eqLvl',LV[st.mode].map(x=>x[0]),Math.min(st.lvl,LV[st.mode].length-1),i=>{st.lvl=i;reset()});
 btns('eqHow',['Together','One after another'],st.how,i=>{st.how=i;save();ui()});
 $('eqAns').innerHTML=set().map(k=>`<button type="button" class="etb eqb" data-k="${k}"${Q.cur==null?' disabled':''}>${item(k)[0]}</button>`).join('');
 $('eqAgain').disabled=Q.cur==null;
 $('eqStats').textContent=Q.asked?`${Q.right} of ${Q.asked} right first time`+(Q.last.length>=10?`, ${Q.last.slice(-10).filter(Boolean).length} of your last 10`+(Q.last.slice(-10).filter(Boolean).length>=8&&st.lvl<LV[st.mode].length-1?'. Ready for the next level.':'.'):'.'):''}
function reset(){save();Q.cur=null;Q.right=0;Q.asked=0;Q.last=[];$('eqMsg').textContent='Press New question to hear the first one.';ui()}
function ask(){unlockAudio(true);const s=set();let k;do{k=s[Math.floor(Math.random()*s.length)]}while(s.length>1&&k===Q.cur&&Math.random()<.6);
 Q.cur=k;Q.tries=0;Q.root=48+Math.floor(Math.random()*12);ui();$('eqMsg').textContent=st.mode==='c'?'Which chord is this?':'Which interval is this?';hear(k,Q.root)}
$('eqNew').onclick=ask;
$('eqAgain').onclick=()=>{if(Q.cur!=null){unlockAudio(true);hear(Q.cur,Q.root)}};
$('eqAns').addEventListener('click',e=>{const b=e.target.closest('.eqb');if(!b||Q.cur==null||b.disabled)return;const k=+b.dataset.k;
 if(k===Q.cur){const first=Q.tries===0;if(first)Q.right++;Q.asked++;Q.last.push(first);const it=item(k);b.classList.add('ok');
  $('eqMsg').textContent=`Yes, ${it[0].toLowerCase()}${st.mode==='c'?': '+it[2]:''}. Next one coming.`;const was=Q.cur;Q.cur=null;
  [...$('eqAns').children].forEach(x=>x.disabled=true);setTimeout(()=>{if(Q.cur==null&&was!=null)ask()},1500);$('eqStats').textContent='';return}
 Q.tries++;b.classList.add('bad');b.disabled=true;unlockAudio(true);hear(k,Q.root);
 $('eqMsg').textContent=`Not quite. That was how a ${item(k)[0].toLowerCase()} sounds. Press Hear it again and try another answer.`});
reset();
})();
