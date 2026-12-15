// Fret & Key practice page: "Your progress" pulls the best scores the tools have saved on this device into one list.
// It only reads what each tool already stores; nothing new is saved here.
(function(){
'use strict';
const box=document.getElementById('prog');if(!box)return;
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const maxOf=o=>{if(typeof o==='number')return o;if(!o||typeof o!=='object')return 0;let m=0;for(const k in o){const v=o[k];if(typeof v==='number'&&v>m)m=v}return m};
const rows=[];
// Learning: checkpoint ticks are stored as { 'ch3-0': true, ... }
const P=get('gtm_progress_v2')||{},ticks=Object.keys(P).filter(k=>P[k]===true&&/^ch\d+-\d+$/.test(k));
if(ticks.length){const chs=new Set(ticks.map(k=>k.split('-')[0]));rows.push(['Learning','learning.html',ticks.length+' item'+(ticks.length>1?'s':'')+' ticked, '+chs.size+' chapter'+(chs.size>1?'s':'')])}
const streak=(name,href,key,field,unit)=>{const s=get(key),m=s?maxOf(s[field||'best']):0;if(m>0)rows.push([name,href,'best streak '+m+(unit||'')])};
streak('Fretboard notes','fretboard.html','fk-fbt');
streak('Note reader','notereader.html','fk-notereader');
const nr=get('fk-notereader'),run=nr?maxOf(nr.runBest):0;if(run>0)rows.push(['Note reader, 60 seconds','notereader.html',run+' notes in one run']);
const cq=get('fk-chordquiz'),cqm=cq?maxOf(cq.best):0;if(cqm>0)rows.push(['Chord quiz','chordquiz.html','best run '+cqm]);
streak('Rhythm reader','rhythm.html','fk-rhythm',null,' clean bars');
streak('Play it back','echo.html','fk-echo',null,' melodies');
streak('Drone and modes quiz','drone.html?quiz=1','fk-drone');
streak('Barre chords quiz','barre.html','fk-barre');
streak('Key signatures quiz','keysig.html?quiz=1','fk-keysig');
// one-minute changes: best per chord pair
const ch=get('fk-changes');if(ch&&ch.pairs){let bk=null,b=0;for(const k in ch.pairs){const v=ch.pairs[k]&&ch.pairs[k].best;if(typeof v==='number'&&v>b){b=v;bk=k}}
 if(bk)rows.push(['One-minute changes','#chg',b+' changes, '+bk])}
// finger warm-ups: best clean tempo across exercises
const WN=['1 2 3 4 up the strings','Finger order','The spider','Hammer-ons and pull-offs'];
const wl=get('fk-warm-log');if(wl){let best=null;for(const k in wl){(wl[k]||[]).forEach(x=>{if(x&&typeof x.bpm==='number'&&(!best||x.bpm>best.bpm))best={bpm:x.bpm,k}})}
 if(best){const [x,o]=best.k.split('-'),n=WN[+x]||'Warm-up';rows.push(['Finger warm\u2011ups','warmup.html',best.bpm+' bpm, '+n+(o?' '+o.split('').join(' '):'')])}}
const list=document.getElementById('progList'),none=document.getElementById('progNone');
if(!rows.length){none.hidden=false;list.hidden=true;return}
none.hidden=true;list.hidden=false;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
list.innerHTML=rows.map(r=>'<a class="chgrow progrow" href="'+esc(r[1])+'"><b>'+esc(r[0])+'</b><span>'+esc(r[2])+'</span></a>').join('');
})();
